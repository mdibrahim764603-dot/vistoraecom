import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalyticsPageView extends Document {
  visitorId: string;
  path: string;
  referrer: string;
  device: 'mobile' | 'tablet' | 'desktop';
  country: string;
  createdAt: Date;
}

const AnalyticsPageViewSchema = new Schema<IAnalyticsPageView>(
  {
    visitorId: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    referrer: { type: String, default: 'Direct' },
    device: { type: String, enum: ['mobile', 'tablet', 'desktop'], default: 'desktop' },
    country: { type: String, default: 'Unknown' },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

export const AnalyticsPageView =
  mongoose.models.AnalyticsPageView ||
  mongoose.model<IAnalyticsPageView>('AnalyticsPageView', AnalyticsPageViewSchema);
