import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig } from "@/models/Game";

const DEFAULT_TET_WISHES = [
  "Chúc bạn năm mới an khang thịnh vượng! 🎊",
  "Vạn sự như ý, phát tài phát lộc! 💰",
  "Sức khỏe dồi dào, công việc thuận lợi! 🌟",
  "Gia đình hạnh phúc, tình duyên viên mãn! ❤️",
  "Tiền vào như nước, của cải đầy nhà! 🏠",
  "Học hành tiến bộ, sự nghiệp thăng tiến! 📚",
  "Phúc lộc thọ đầy đủ, tài lộc kéo đến! 🎁",
  "Năm mới nhiều niềm vui, ít lo âu! 😊",
  "Mọi điều ước đều thành hiện thực! ✨",
  "Cát tường như ý, bình an vạn sự! 🍀",
];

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
            id: "gold",
            name: "Giải Vàng",
            amount: 500000,
            remaining: 5,
            color: "gold",
            icon: "🏆",
          },
          {
            id: "silver",
            name: "Giải Bạc",
            amount: 200000,
            remaining: 10,
            color: "silver",
            icon: "🥈",
          },
          {
            id: "bronze",
            name: "Giải Đồng",
            amount: 50000,
            remaining: 20,
            color: "bronze",
            icon: "🥉",
          },
          {
            id: "empty",
            name: "Chúc bạn may mắn lần sau",
            amount: 0,
            remaining: 65,
            color: "gray",
            icon: "🍀",
          },
        ],
        tetWishes: DEFAULT_TET_WISHES,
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
      tetWishes: body.tetWishes || DEFAULT_TET_WISHES,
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
