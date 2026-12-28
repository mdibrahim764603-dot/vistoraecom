import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const category  = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');
    const featured  = searchParams.get('featured');
    const newArrival = searchParams.get('newArrival');

    const query: Record<string, unknown> = {};
    if (category)             query.category  = { $regex: new RegExp(`^${category}$`, 'i') };
    if (subcategory)          query.subcategory = { $regex: new RegExp(`^${subcategory}$`, 'i') };
    if (featured === 'true')  query.featured  = true;
    if (newArrival === 'true') query.newArrival = true;

    const products = await Product.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: products });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch products' }, { status: 500 });
  }
}
