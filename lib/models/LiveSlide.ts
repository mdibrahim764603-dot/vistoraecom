import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILiveSlide extends Document {
  label:    string;
  title:    string;
  subtitle: string;
  desc:     string;
  img:      string;
  cta:      string;
  href:     string;
  accent:   string;
  order:    number;
  active:   boolean;
}

const LiveSlideSchema = new Schema<ILiveSlide>(
  {
    label:    { type: String, default: 'New Collection' },
    title:    { type: String, required: true },
    subtitle: { type: String, default: '' },
    desc:     { type: String, default: '' },
    img:      { type: String, required: true },
    cta:      { type: String, default: 'Explore Now' },
    href:     { type: String, default: '#categories' },
    accent:   { type: String, default: '#c9a96e' },
    order:    { type: Number, default: 0 },
    active:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const LiveSlide: Model<ILiveSlide> =
  mongoose.models.LiveSlide ??
  mongoose.model<ILiveSlide>('LiveSlide', LiveSlideSchema);
