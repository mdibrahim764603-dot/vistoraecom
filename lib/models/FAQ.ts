import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFAQ extends Document {
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

const FAQSchema = new Schema<IFAQ>(
  {
    question: { type: String, required: true },
    answer:   { type: String, required: true },
    order:    { type: Number, default: 0 },
    active:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FAQ: Model<IFAQ> =
  mongoose.models.FAQ ?? mongoose.model<IFAQ>('FAQ', FAQSchema);
