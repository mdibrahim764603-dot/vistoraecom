import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    // Validate ObjectId format before querying to avoid cast errors
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }
    await connectDB();
    const product = await Product.findById(id).lean();
    if (!product) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch product' }, { status: 500 });
  }
}
