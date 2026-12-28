import mongoose, { Document, Schema } from 'mongoose';

export interface IBrandingConfig extends Document {
  logo: string;
  favicon: string;
}

const BrandingConfigSchema = new Schema<IBrandingConfig>(
  {
    logo: { type: String, default: '' },
    favicon: { type: String, default: '' },
  },
  { timestamps: true }
);

export const BrandingConfig =
  mongoose.models.BrandingConfig ??
  mongoose.model<IBrandingConfig>('BrandingConfig', BrandingConfigSchema);