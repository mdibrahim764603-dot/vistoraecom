import mongoose, { Schema, Document } from 'mongoose';

export interface IMarqueeItem {
  name: string;
  link: string; // individual click URL for this category (empty = not clickable)
}

export interface IMarqueeConfig extends Document {
  enabled: boolean;
  items: IMarqueeItem[];
  speed: number; // seconds for one full loop (lower = faster)
}

const MarqueeItemSchema = new Schema<IMarqueeItem>(
  { name: { type: String, required: true }, link: { type: String, default: '' } },
  { _id: false }
);

const MarqueeConfigSchema = new Schema<IMarqueeConfig>(
  {
    enabled: { type: Boolean, default: true },
    items:   { type: [MarqueeItemSchema], default: [] },
    speed:   { type: Number, default: 30 },
  },
  { timestamps: true }
);

export const MarqueeConfig =
  mongoose.models.MarqueeConfig ??
  mongoose.model<IMarqueeConfig>('MarqueeConfig', MarqueeConfigSchema);
