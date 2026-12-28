import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAboutContent extends Document {
  // Hero banner
  heroImage:       string;
  heroTitle:       string;
  heroDescription: string;
  // Who We Are
  image:           string;
  statNumber:      string;
  statLabel:       string;
  heading1:        string;
  heading2:        string;
  description1:    string;
  description2:    string;
  points:          string[];
  // Contact / Map
  mapEmbedUrl:     string;
}

const AboutContentSchema = new Schema<IAboutContent>(
  {
    heroImage:       { type: String, default: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1600&q=80' },
    heroTitle:       { type: String, default: 'About VISTORA' },
    heroDescription: { type: String, default: "Bangladesh's premier destination for luxury sanitaryware since 2009." },
    image:           { type: String, default: '' },
    statNumber:      { type: String, default: '12+' },
    statLabel:       { type: String, default: 'Years of Trust' },
    heading1:        { type: String, default: "Bangladesh's Most" },
    heading2:        { type: String, default: 'Trusted Premium Sanitaryware Brand' },
    description1:    { type: String, default: '' },
    description2:    { type: String, default: '' },
    points:          { type: [String], default: [] },
    mapEmbedUrl:     { type: String, default: '' },
  },
  { timestamps: true }
);

export const AboutContent: Model<IAboutContent> =
  mongoose.models.AboutContent ??
  mongoose.model<IAboutContent>('AboutContent', AboutContentSchema);
