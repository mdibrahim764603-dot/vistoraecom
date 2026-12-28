import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { VideoSection } from '@/lib/models/VideoSection';

export async function GET() {
  try {
    await connectDB();
    const doc = await VideoSection.findOne();
    if (!doc) return NextResponse.json({ success: true, data: null });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
