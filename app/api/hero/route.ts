import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { HeroSlide } from '@/lib/models/HeroSlide';

export async function GET() {
  try {
    await connectDB();
    const slides = await HeroSlide.find({ active: true }).sort({ order: 1 }).lean();
    return NextResponse.json({ success: true, data: slides });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch slides' }, { status: 500 });
  }
}
