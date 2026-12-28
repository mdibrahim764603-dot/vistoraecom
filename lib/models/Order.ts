import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  orderNumber: string;
  customer: { name: string; email?: string; phone: string };
  address: { line1: string; city?: string; district?: string; zip?: string };
  items: { productId: string; name: string; price: number; quantity: number; image: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  notes?: string;
  createdAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true },
    },
    address: {
      line1: { type: String, required: true },
      city: { type: String, default: '' },
      district: { type: String, default: '' },
      zip: { type: String, default: '' },
    },
    items: [
      {
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'], default: 'pending' },
    paymentMethod: { type: String, default: 'Cash on Delivery' },
    notes: { type: String },
  },
  { timestamps: true }
);

export const Order =
  mongoose.models.Order ?? mongoose.model<IOrder>('Order', OrderSchema);
