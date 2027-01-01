import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalyticsVisitor extends Document {
  visitorId: string;
  firstSeenAt: Date;
  lastSeenAt: Date;
  lastPath: string;
  referrer: string;
  device: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  country: string;
  city: string;
  visitCount: number;
  pageViews: number;
}

const AnalyticsVisitorSchema = new Schema<IAnalyticsVisitor>(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    firstSeenAt: { type: Date, default: Date.now, index: true },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    lastPath: { type: String, default: '/' },
    referrer: { type: String, default: 'Direct' },
    device: { type: String, enum: ['mobile', 'tablet', 'desktop'], default: 'desktop' },
    browser: { type: String, default: 'Other' },
    country: { type: String, default: 'Unknown' },
    city: { type: String, default: '' },
    visitCount: { type: Number, default: 1 },
    pageViews: { type: Number, default: 1 },
  },
  { timestamps: false }
);

export const AnalyticsVisitor =
  mongoose.models.AnalyticsVisitor ||
  mongoose.model<IAnalyticsVisitor>('AnalyticsVisitor', AnalyticsVisitorSchema);
