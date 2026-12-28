import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceItem {
  iconName: string;
  title: string;
  desc: string;
  color: string;
  active: boolean;
}

export interface IServicesConfig extends Document {
  enabled: boolean;
  tagline: string;
  heading: string;
  subheading: string;
  services: IServiceItem[];
}

const ServiceItemSchema = new Schema<IServiceItem>({
  iconName: { type: String, default: 'Shield' },
  title:    { type: String, required: true },
  desc:     { type: String, default: '' },
  color:    { type: String, default: 'from-[#c9a96e]/20 to-[#c9a96e]/5' },
  active:   { type: Boolean, default: true },
});

const ServicesConfigSchema = new Schema<IServicesConfig>(
  {
    enabled:    { type: Boolean, default: true },
    tagline:    { type: String, default: 'Why VISTORA' },
    heading:    { type: String, default: 'Our Services' },
    subheading: { type: String, default: 'Beyond products — we deliver complete home transformation experiences with unmatched support.' },
    services:   { type: [ServiceItemSchema], default: [] },
  },
  { timestamps: true }
);

export const ServicesConfig =
  mongoose.models.ServicesConfig ??
  mongoose.model<IServicesConfig>('ServicesConfig', ServicesConfigSchema);
