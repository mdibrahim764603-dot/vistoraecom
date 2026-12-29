import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  description: string;
  descriptionDetail: string;
  descriptionImage: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  badge?: string;
  featured: boolean;
  newArrival: boolean;
  featuredInNewArrivals?: boolean;
  inStock: boolean;
  offers: { icon: string; label: string }[];
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    descriptionDetail: { type: String, default: '' },
    descriptionImage: { type: String, default: '' },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    images: [{ type: String }],
    category: { type: String, required: true },
    subcategory: { type: String, default: '' },
    badge: { type: String },
    featured: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    featuredInNewArrivals: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    offers: [{ icon: { type: String }, label: { type: String } }],
  },
  { timestamps: true }
);

export const Product =
  mongoose.models.Product ?? mongoose.model<IProduct>('Product', ProductSchema);
