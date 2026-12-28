import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { AboutContent } from '@/lib/models/AboutContent';

export async function GET() {
  try {
    await connectDB();
    const doc = await AboutContent.findOne({});
    return NextResponse.json({ success: true, data: doc || null });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
