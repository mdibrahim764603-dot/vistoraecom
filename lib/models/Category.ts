import mongoose, { Schema, Document } from 'mongoose';

export type MenuSection = '' | 'bathware' | 'kitchenware' | 'tiles';

export interface ICategory extends Document {
  name: string;
  slug: string;
  parentCategory?: string;
  menuSection?: MenuSection;
  showInMenu?: boolean;
  featuredInMenu?: boolean;
  menuImage?: string;
  heroImage?: string;
  showOnHomepage?: boolean;
  matchAliases?: string[];
  image: string;
  description: string;
  order: number;
  active: boolean;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    parentCategory: { type: String, default: '' },
    menuSection: { type: String, default: '' },
    showInMenu: { type: Boolean, default: true },
    featuredInMenu: { type: Boolean, default: false },
    menuImage: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    showOnHomepage: { type: Boolean, default: true },
    matchAliases: { type: [String], default: [] },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Category =
  mongoose.models.Category ?? mongoose.model<ICategory>('Category', CategorySchema);
