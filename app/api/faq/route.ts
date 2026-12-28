import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { FAQ } from '@/lib/models/FAQ';

export async function GET() {
  try {
    await connectDB();
    const faqs = await FAQ.find({ active: true }).sort({ order: 1, createdAt: 1 });
    return NextResponse.json({ success: true, data: faqs });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
