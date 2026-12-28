import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import mongoose, { Schema } from 'mongoose';

const ContactSchema = new Schema(
  { name: String, phone: String, message: String },
  { timestamps: true }
);

const Contact =
  mongoose.models.Contact ?? mongoose.model('Contact', ContactSchema);

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    await Contact.create({ name: body.name, phone: body.phone, message: body.message });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ success: false, message: String(e) }, { status: 500 });
  }
}
