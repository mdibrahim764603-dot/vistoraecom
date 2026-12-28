import mongoose, { Schema, Document } from 'mongoose';

export interface IVideoItem {
  title: string;
  youtubeId: string;
  active: boolean;
}

export interface IVideoSection extends Document {
  enabled: boolean;
  heading: string;
  subheading: string;
  videos: IVideoItem[];
}

const VideoItemSchema = new Schema<IVideoItem>({
  title:     { type: String, default: '' },
  youtubeId: { type: String, required: true },
  active:    { type: Boolean, default: true },
});

const VideoSectionSchema = new Schema<IVideoSection>(
  {
    enabled:    { type: Boolean, default: true },
    heading:    { type: String, default: 'See It In Action' },
    subheading: { type: String, default: 'Watch our products transform real spaces.' },
    videos:     { type: [VideoItemSchema], default: [] },
  },
  { timestamps: true }
);

export const VideoSection =
  mongoose.models.VideoSection ??
  mongoose.model<IVideoSection>('VideoSection', VideoSectionSchema);
