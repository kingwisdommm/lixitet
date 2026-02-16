import mongoose, { Schema, models } from "mongoose";

export interface IPrize {
  id: string;
  name: string;
  amount: number;
  remaining: number;
  color: string; // Màu hiển thị (gold, silver, bronze, red, blue, green, purple, etc.)
  icon: string; // Emoji icon
}

export interface IGameConfig {
  totalRedEnvelopes: number;
  prizes: IPrize[];
  tetWishes: string[]; // Danh sách lời chúc tết cho lượt không trúng
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GameConfigSchema = new Schema<IGameConfig>(
  {
    totalRedEnvelopes: { type: Number, required: true, default: 100 },
    prizes: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        amount: { type: Number, required: true },
        remaining: { type: Number, required: true },
        color: { type: String, required: true },
        icon: { type: String, required: true },
      },
    ],
    tetWishes: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

export const GameConfig =
  models.GameConfig ||
  mongoose.model<IGameConfig>("GameConfig", GameConfigSchema);

export interface IPlayer {
  name: string;
  prizeId: string;
  prizeName: string;
  prizeAmount: number;
  prizeColor: string;
  prizeIcon: string;
  tetWish?: string; // Lời chúc tết (nếu không trúng thưởng)
  playedAt: Date;
}

const PlayerSchema = new Schema<IPlayer>({
  name: { type: String, required: true },
  prizeId: { type: String, required: true },
  prizeName: { type: String, required: true },
  prizeAmount: { type: Number, required: true },
  prizeColor: { type: String, required: true },
  prizeIcon: { type: String, required: true },
  tetWish: { type: String },
  playedAt: { type: Date, default: Date.now },
});

export const Player =
  models.Player || mongoose.model<IPlayer>("Player", PlayerSchema);
