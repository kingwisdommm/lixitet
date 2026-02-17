import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig, Player, IPrize } from "@/models/Game";

export async function POST(request: Request) {
  try {
    await dbConnect();
    const { playerName } = await request.json();

    if (!playerName || playerName.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Player name is required" },
        { status: 400 },
      );
    }

    // Get active config
    const config = await GameConfig.findOne({ isActive: true });

    if (!config) {
      return NextResponse.json(
        { success: false, error: "No active game configuration" },
        { status: 400 },
      );
    }

    // Check if there are any prizes left
    const totalRemaining = config.prizes.reduce(
      (sum: number, prize: IPrize) => sum + prize.remaining,
      0,
    );

    if (totalRemaining === 0) {
      return NextResponse.json(
        { success: false, error: "No more red envelopes available" },
        { status: 400 },
      );
    }

    // Select a random prize based on remaining quantities
    const availablePrizes = config.prizes.filter(
      (p: IPrize) => p.remaining > 0,
    );
    const randomIndex = Math.floor(
      Math.random() *
        availablePrizes.reduce(
          (sum: number, p: IPrize) => sum + p.remaining,
          0,
        ),
    );

    let currentSum = 0;
    let selectedPrize = availablePrizes[0];

    for (const prize of availablePrizes) {
      currentSum += prize.remaining;
      if (randomIndex < currentSum) {
        selectedPrize = prize;
        break;
      }
    }

    // Update the prize count
    const prizeIndex = config.prizes.findIndex(
      (p: IPrize) => p.id === selectedPrize.id,
    );
    config.prizes[prizeIndex].remaining -= 1;
    await config.save();

    // Get random Tet wish if prize amount is 0 (empty/no prize)
    let tetWish: string | undefined;
    if (
      selectedPrize.amount === 0 &&
      config.tetWishes &&
      config.tetWishes.length > 0
    ) {
      const randomWishIndex = Math.floor(
        Math.random() * config.tetWishes.length,
      );
      tetWish = config.tetWishes[randomWishIndex];
    }

    // Save player result
    const player = await Player.create({
      name: playerName,
      prizeId: selectedPrize.id,
      prizeName: selectedPrize.name,
      prizeAmount: selectedPrize.amount,
      prizeColor: selectedPrize.color,
      prizeIcon: selectedPrize.icon,
      tetWish: tetWish,
    });

    return NextResponse.json({
      success: true,
      prize: {
        id: selectedPrize.id,
        name: selectedPrize.name,
        amount: selectedPrize.amount,
        color: selectedPrize.color,
        icon: selectedPrize.icon,
        tetWish: tetWish,
      },
      player,
    });
  } catch (error) {
    console.error("Error playing game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to play game" },
      { status: 500 },
    );
  }
}
