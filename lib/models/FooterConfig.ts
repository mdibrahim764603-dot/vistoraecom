import mongoose, { Schema, Document } from 'mongoose';

export interface IFooterLink {
  text: string;
  href: string;
}

export interface IFooterConfig extends Document {
  productLinks: IFooterLink[];
  companyLinks: IFooterLink[];
  serviceLinks: IFooterLink[];
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  callNumber: string;
  messengerUrl: string;
  showCallButton: boolean;
  showMessengerButton: boolean;
  showWhatsAppButton: boolean;
}

const LinkSchema = new Schema<IFooterLink>({ text: String, href: String }, { _id: false });

const FooterConfigSchema = new Schema<IFooterConfig>({
  productLinks: [LinkSchema],
  companyLinks: [LinkSchema],
  serviceLinks: [LinkSchema],
  instagramUrl: { type: String, default: '#' },
  facebookUrl:  { type: String, default: '#' },
  youtubeUrl:   { type: String, default: '#' },
  address:      { type: String, default: 'Plot 12, Road 5, Banani, Dhaka 1213' },
  phone:        { type: String, default: '+880 1711-000000' },
  email:        { type: String, default: 'info@vistora.com.bd' },
  whatsappNumber: { type: String, default: '' },
  callNumber:     { type: String, default: '' },
  messengerUrl:   { type: String, default: 'https://m.me/' },
  showCallButton: { type: Boolean, default: true },
  showMessengerButton: { type: Boolean, default: true },
  showWhatsAppButton: { type: Boolean, default: true },
});

export const FooterConfig =
  mongoose.models.FooterConfig ??
  mongoose.model<IFooterConfig>('FooterConfig', FooterConfigSchema);
