import mongoose, { Schema, models } from "mongoose";

export interface IGameConfig {
  totalRedEnvelopes: number;
  prizes: {
    type: "gold" | "silver" | "bronze" | "empty";
    amount: number;
    remaining: number;
    displayName: string;
  }[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GameConfigSchema = new Schema<IGameConfig>(
  {
    totalRedEnvelopes: { type: Number, required: true, default: 100 },
    prizes: [
      {
        type: {
          type: String,
          enum: ["gold", "silver", "bronze", "empty"],
          required: true,
        },
        amount: { type: Number, required: true },
        remaining: { type: Number, required: true },
        displayName: { type: String, required: true },
      },
    ],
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
  prizeType: "gold" | "silver" | "bronze" | "empty";
  prizeName: string;
  playedAt: Date;
}

const PlayerSchema = new Schema<IPlayer>({
  name: { type: String, required: true },
  prizeType: {
    type: String,
    enum: ["gold", "silver", "bronze", "empty"],
    required: true,
  },
  prizeName: { type: String, required: true },
  playedAt: { type: Date, default: Date.now },
});

export const Player =
  models.Player || mongoose.model<IPlayer>("Player", PlayerSchema);
