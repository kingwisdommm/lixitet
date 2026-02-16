import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig, Player } from "@/models/Game";

export async function POST() {
  try {
    await dbConnect();

    // Delete all players
    await Player.deleteMany({});

    // Reset config to default
    await GameConfig.updateMany({}, { isActive: false });

    const config = await GameConfig.create({
      totalRedEnvelopes: 100,
      prizes: [
        { type: "gold", amount: 500000, remaining: 5, displayName: "500,000đ" },
        {
          type: "silver",
          amount: 200000,
          remaining: 10,
          displayName: "200,000đ",
        },
        {
          type: "bronze",
          amount: 50000,
          remaining: 20,
          displayName: "50,000đ",
        },
        {
          type: "empty",
          amount: 0,
          remaining: 65,
          displayName: "Chúc bạn may mắn lần sau!",
        },
      ],
      isActive: true,
    });

    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error("Error resetting game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to reset game" },
      { status: 500 },
    );
  }
}
