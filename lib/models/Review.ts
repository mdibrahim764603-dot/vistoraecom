import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    productId: { type: String, required: true, index: true },
    userName:  { type: String, required: true, trim: true },
    rating:    { type: Number, required: true, min: 1, max: 5 },
    comment:   { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const Review =
  mongoose.models.Review ?? mongoose.model<IReview>('Review', ReviewSchema);
