import mongoose, { Schema, Document } from 'mongoose';

export interface ICategoryVideoItem {
  title: string;
  youtubeId: string;
  active: boolean;
}

export interface ICategoryVideoSection extends Document {
  enabled: boolean;
  heading: string;
  subheading: string;
  videos: ICategoryVideoItem[];
}

const VideoItemSchema = new Schema<ICategoryVideoItem>({
  title:     { type: String, default: '' },
  youtubeId: { type: String, required: true },
  active:    { type: Boolean, default: true },
});

const CategoryVideoSectionSchema = new Schema<ICategoryVideoSection>(
  {
    enabled:    { type: Boolean, default: true },
    heading:    { type: String, default: 'Explore Our World' },
    subheading: { type: String, default: 'Discover the beauty of VISTORA collections.' },
    videos:     { type: [VideoItemSchema], default: [] },
  },
  { timestamps: true }
);

export const CategoryVideoSection =
  mongoose.models.CategoryVideoSection ??
  mongoose.model<ICategoryVideoSection>('CategoryVideoSection', CategoryVideoSectionSchema);
