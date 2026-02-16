import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Player } from "@/models/Game";

export async function GET() {
  try {
    await dbConnect();

    const players = await Player.find({}).sort({ playedAt: -1 });

    return NextResponse.json({ success: true, players });
  } catch (error) {
    console.error("Error fetching results:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch results" },
      { status: 500 },
    );
  }
}
