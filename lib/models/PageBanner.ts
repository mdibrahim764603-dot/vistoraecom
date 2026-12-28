import mongoose, { Schema, Document } from 'mongoose';

export interface IPageBanner extends Document {
  page: string;
  image: string;
  updatedAt: Date;
}

const PageBannerSchema = new Schema<IPageBanner>(
  {
    page:  { type: String, required: true, unique: true },
    image: { type: String, required: true },
  },
  { timestamps: true }
);

export const PageBanner =
  mongoose.models.PageBanner ?? mongoose.model<IPageBanner>('PageBanner', PageBannerSchema);
