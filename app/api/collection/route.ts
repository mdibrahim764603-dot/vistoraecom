import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { CollectionItem } from '@/lib/models/CollectionItem';

export async function GET() {
  try {
    await connectDB();
    const items = await CollectionItem.find({ active: true }).sort({ column: 1, order: 1 });
    return NextResponse.json({ success: true, data: items });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
