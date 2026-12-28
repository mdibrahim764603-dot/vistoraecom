import mongoose, { Schema, Document } from 'mongoose';

export interface IHeroSlide extends Document {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  btn2Text: string;
  btn2Link: string;
  order: number;
  active: boolean;
}

const HeroSlideSchema = new Schema<IHeroSlide>(
  {
    title:       { type: String, required: true },
    subtitle:    { type: String, default: '' },
    description: { type: String, default: '' },
    image:       { type: String, required: true },
    ctaText:     { type: String, default: 'Explore Now' },
    ctaLink:     { type: String, default: '#' },
    btn2Text:    { type: String, default: 'New Arrival' },
    btn2Link:    { type: String, default: '/products?new=true' },
    order:       { type: Number, default: 0 },
    active:      { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const HeroSlide =
  mongoose.models.HeroSlide ?? mongoose.model<IHeroSlide>('HeroSlide', HeroSlideSchema);
