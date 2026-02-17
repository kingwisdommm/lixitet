import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { GameConfig, Player } from "@/models/Game";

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

const DEFAULT_PRIZES = [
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

export async function POST() {
  try {
    await dbConnect();

    // Delete all players (reset game results)
    await Player.deleteMany({});

    // Get current active config
    const currentConfig = await GameConfig.findOne({ isActive: true });

    if (currentConfig) {
      // Keep current config but reset prize quantities
      // Calculate total from current prizes (excluding empty prizes)
      const prizesWithValue = currentConfig.prizes.filter(
        (p: any) => p.amount > 0,
      );
      const totalPrizesWithValue = prizesWithValue.reduce(
        (sum: number, p: any) => sum + p.remaining,
        0,
      );

      // Reset remaining quantities for all prizes
      const resetPrizes = currentConfig.prizes.map((prize: any) => ({
        ...prize,
        // Keep the same remaining value (this is the "initial" value)
      }));

      // Deactivate current config
      await GameConfig.updateMany({}, { isActive: false });

      // Create new config with same settings but fresh state
      const config = await GameConfig.create({
        totalRedEnvelopes: currentConfig.totalRedEnvelopes,
        prizes: resetPrizes,
        tetWishes: currentConfig.tetWishes,
        isActive: true,
      });

      return NextResponse.json({
        success: true,
        config,
        message:
          "Game reset! Đã xóa kết quả người chơi và giữ nguyên cấu hình.",
      });
    } else {
      // No existing config, create default
      await GameConfig.updateMany({}, { isActive: false });

      // Calculate total for default prizes
      const totalDefaultPrizes = DEFAULT_PRIZES.reduce(
        (sum, p) => sum + p.remaining,
        0,
      );
      const totalEnvelopes = 100;
      const remaining = totalEnvelopes - totalDefaultPrizes;

      // Add empty prize for remaining envelopes
      const allPrizes = [...DEFAULT_PRIZES];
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

      const config = await GameConfig.create({
        totalRedEnvelopes: totalEnvelopes,
        prizes: allPrizes,
        tetWishes: DEFAULT_TET_WISHES,
        isActive: true,
      });

      return NextResponse.json({
        success: true,
        config,
        message: "Game reset với cấu hình mặc định!",
      });
    }
  } catch (error) {
    console.error("Error resetting game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to reset game" },
      { status: 500 },
    );
  }
}
