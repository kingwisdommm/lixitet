import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig } from "@/models/Game";

export async function GET() {
  try {
    await dbConnect();

    let config = await GameConfig.findOne({ isActive: true });

    // Create default config if none exists
    if (!config) {
      config = await GameConfig.create({
        totalRedEnvelopes: 100,
        prizes: [
          {
            type: "gold",
            amount: 500000,
            remaining: 5,
            displayName: "500,000đ",
          },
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
    }

    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error("Error fetching config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch config" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();

    // Deactivate all existing configs
    await GameConfig.updateMany({}, { isActive: false });

    // Create new config
    const config = await GameConfig.create({
      totalRedEnvelopes: body.totalRedEnvelopes,
      prizes: body.prizes,
      isActive: true,
    });

    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error("Error creating config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create config" },
      { status: 500 },
    );
  }
}
