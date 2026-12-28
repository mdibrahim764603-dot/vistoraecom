import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICollectionItem extends Document {
  img:    string;
  label:  string;
  cat:    string;
  link:   string;
  column: 1 | 2 | 3;
  order:  number;
  active: boolean;
}

const CollectionItemSchema = new Schema<ICollectionItem>(
  {
    img:    { type: String, required: true },
    label:  { type: String, required: true },
    cat:    { type: String, required: true },
    link:   { type: String, default: '' },
    column: { type: Number, enum: [1, 2, 3], default: 1 },
    order:  { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const CollectionItem: Model<ICollectionItem> =
  mongoose.models.CollectionItem ??
  mongoose.model<ICollectionItem>('CollectionItem', CollectionItemSchema);
