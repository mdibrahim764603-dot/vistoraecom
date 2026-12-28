import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { LiveSlide } from '@/lib/models/LiveSlide';

export async function GET() {
  try {
    await connectDB();
    const slides = await LiveSlide.find({ active: true }).sort({ order: 1, createdAt: 1 });
    return NextResponse.json({ success: true, data: slides });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
