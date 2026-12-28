import mongoose, { Schema, Document } from 'mongoose';

export interface IStatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface IStatsConfig extends Document {
  enabled: boolean;
  backgroundImage: string;
  stats: IStatItem[];
}

const StatItemSchema = new Schema<IStatItem>({
  value:  { type: Number, required: true },
  suffix: { type: String, default: '' },
  label:  { type: String, required: true },
});

const StatsConfigSchema = new Schema<IStatsConfig>(
  {
    enabled:         { type: Boolean, default: true },
    backgroundImage: { type: String, default: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80' },
    stats:           { type: [StatItemSchema], default: [] },
  },
  { timestamps: true }
);

export const StatsConfig =
  mongoose.models.StatsConfig ??
  mongoose.model<IStatsConfig>('StatsConfig', StatsConfigSchema);
