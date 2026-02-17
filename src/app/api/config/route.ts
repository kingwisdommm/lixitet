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
      const defaultPrizes = [
        {
          id: "diamond",
          name: "Giải Kim Cương",
          amount: 200000,
          remaining: 1,
          color: "blue",
          icon: "💎",
        },
        {
          id: "gold",
          name: "Giải Vàng",
          amount: 100000,
          remaining: 5,
          color: "gold",
          icon: "🏆",
        },
        {
          id: "silver",
          name: "Giải Bạc",
          amount: 50000,
          remaining: 10,
          color: "silver",
          icon: "🥈",
        },
        {
          id: "bronze",
          name: "Giải Đồng",
          amount: 20000,
          remaining: 15,
          color: "bronze",
          icon: "🥉",
        },
        {
          id: "lucky",
          name: "Giải May Mắn",
          amount: 10000,
          remaining: 20,
          color: "green",
          icon: "🍀",
        },
      ];

      // Calculate remaining envelopes for empty prize
      const totalPrizes = defaultPrizes.reduce(
        (sum, p) => sum + p.remaining,
        0,
      );
      const totalEnvelopes = 100;
      const remaining = totalEnvelopes - totalPrizes;

      const allPrizes = [...defaultPrizes];
      if (remaining > 0) {
        allPrizes.push({
          id: "empty",
          name: "Chúc bạn may mắn lần sau",
          amount: 0,
          remaining: remaining,
          color: "gray",
          icon: "🎁",
        });
      }

      config = await GameConfig.create({
        totalRedEnvelopes: totalEnvelopes,
        prizes: allPrizes,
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

    console.log("Received config data:", JSON.stringify(body, null, 2));

    // Calculate total prizes from submitted data
    const totalPrizesSubmitted = body.prizes.reduce(
      (sum: number, p: any) => sum + p.remaining,
      0,
    );

    // Prepare final prizes array
    let finalPrizes = [...body.prizes];

    // Auto-add empty prize if total is less than totalRedEnvelopes
    if (totalPrizesSubmitted < body.totalRedEnvelopes) {
      const remaining = body.totalRedEnvelopes - totalPrizesSubmitted;
      const emptyPrize = {
        id: `empty_${Date.now()}`,
        name: "Chúc bạn may mắn lần sau",
        amount: 0,
        remaining: remaining,
        color: "gray",
        icon: "🍀",
      };
      finalPrizes.push(emptyPrize);
      console.log(
        `Auto-added empty prize for ${remaining} remaining envelopes`,
      );
    } else if (totalPrizesSubmitted > body.totalRedEnvelopes) {
      // Reject if total exceeds
      return NextResponse.json(
        {
          success: false,
          error: `Tổng số lì xì vượt quá ${body.totalRedEnvelopes}! Hiện tại: ${totalPrizesSubmitted}`,
        },
        { status: 400 },
      );
    }

    // Deactivate all existing configs
    await GameConfig.updateMany({}, { isActive: false });

    // Create new config
    const configData = {
      totalRedEnvelopes: body.totalRedEnvelopes,
      prizes: finalPrizes,
      tetWishes:
        body.tetWishes && body.tetWishes.length > 0
          ? body.tetWishes
          : DEFAULT_TET_WISHES,
      isActive: true,
    };

    console.log(
      "Creating config with data:",
      JSON.stringify(configData, null, 2),
    );

    const config = await GameConfig.create(configData);

    console.log("Config created successfully:", config._id);

    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error("Error creating config:", error);
    // Log more details about the error
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    return NextResponse.json(
      { success: false, error: "Failed to create config" },
      { status: 500 },
    );
  }
}
