import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig, Player } from "@/models/Game";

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
      (sum, prize) => sum + prize.remaining,
      0,
    );

    if (totalRemaining === 0) {
      return NextResponse.json(
        { success: false, error: "No more red envelopes available" },
        { status: 400 },
      );
    }

    // Select a random prize based on remaining quantities
    const availablePrizes = config.prizes.filter((p) => p.remaining > 0);
    const randomIndex = Math.floor(
      Math.random() * availablePrizes.reduce((sum, p) => sum + p.remaining, 0),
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
      (p) => p.type === selectedPrize.type,
    );
    config.prizes[prizeIndex].remaining -= 1;
    await config.save();

    // Save player result
    const player = await Player.create({
      name: playerName,
      prizeType: selectedPrize.type,
      prizeName: selectedPrize.displayName,
    });

    return NextResponse.json({
      success: true,
      prize: {
        type: selectedPrize.type,
        amount: selectedPrize.amount,
        displayName: selectedPrize.displayName,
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
