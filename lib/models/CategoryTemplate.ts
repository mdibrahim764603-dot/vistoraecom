import mongoose, { Schema, Document } from 'mongoose';

export type SpecFieldType = 'text' | 'number' | 'dropdown' | 'multiselect' | 'boolean';

export interface ITemplateField {
  id: string;
  name: string;
  type: SpecFieldType;
  unit?: string;
  options?: string[];
  order: number;
  required: boolean;
}

export interface ITemplateGalleryGuideline {
  slot: 1 | 2 | 3 | 4;
  title: string;
  hint: string;
  ratio: string;
  resolution: string;
}

export interface ICategoryTemplate extends Document {
  categoryKey: string;
  categoryLabel: string;
  matchKeywords: string[];
  galleryGuidelines: ITemplateGalleryGuideline[];
  fields: ITemplateField[];
  active: boolean;
}

const TemplateFieldSchema = new Schema<ITemplateField>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['text', 'number', 'dropdown', 'multiselect', 'boolean'],
      default: 'text',
    },
    unit: { type: String, default: '' },
    options: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    required: { type: Boolean, default: false },
  },
  { _id: false }
);

const GalleryGuidelineSchema = new Schema<ITemplateGalleryGuideline>(
  {
    slot: { type: Number, required: true, min: 1, max: 4 },
    title: { type: String, required: true },
    hint: { type: String, default: '' },
    ratio: { type: String, default: '1:1' },
    resolution: { type: String, default: '1600 × 1600 px' },
  },
  { _id: false }
);

const CategoryTemplateSchema = new Schema<ICategoryTemplate>(
  {
    categoryKey: { type: String, required: true, unique: true },
    categoryLabel: { type: String, required: true },
    matchKeywords: { type: [String], default: [] },
    galleryGuidelines: { type: [GalleryGuidelineSchema], default: [] },
    fields: { type: [TemplateFieldSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CategoryTemplate =
  mongoose.models.CategoryTemplate ??
  mongoose.model<ICategoryTemplate>('CategoryTemplate', CategoryTemplateSchema);
