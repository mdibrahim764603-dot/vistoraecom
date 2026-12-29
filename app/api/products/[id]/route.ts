import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();

    let product = null;
    if (/^[a-f\d]{24}$/i.test(id)) {
      product = await Product.findById(id).lean();
    } else {
      product = await Product.findOne({
        $or: [{ slug: id }, { 'seo.slug': id }],
      }).lean();
    }

    if (!product) {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }

    const p = product as { publishStatus?: string; visibility?: string };
    if (p.publishStatus === 'draft' || p.visibility === 'hidden') {
      return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: product });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch product' }, { status: 500 });
  }
}
