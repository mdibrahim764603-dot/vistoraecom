import mongoose, { Document, Schema } from 'mongoose';

export interface ITrackingSettings extends Document {
  pixelId: string;
  enabled: boolean;
  testEventCode: string;
  capiTokenEncrypted: string;
}

const TrackingSettingsSchema = new Schema<ITrackingSettings>(
  {
    pixelId: { type: String, default: '' },
    enabled: { type: Boolean, default: false },
    testEventCode: { type: String, default: '' },
    capiTokenEncrypted: { type: String, default: '' },
  },
  { timestamps: true }
);

export const TrackingSettings =
  mongoose.models.TrackingSettings ??
  mongoose.model<ITrackingSettings>('TrackingSettings', TrackingSettingsSchema);
