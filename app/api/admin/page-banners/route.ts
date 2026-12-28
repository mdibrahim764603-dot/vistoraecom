import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { PageBanner } from '@/lib/models/PageBanner';

const DEFAULTS: Record<string, string> = {
  products: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=1600&q=80',
};

// GET /api/admin/page-banners?page=products
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const page = req.nextUrl.searchParams.get('page');

    // Auto-seed defaults for any missing pages
    const pagesToSeed = page ? [page] : Object.keys(DEFAULTS);
    for (const p of pagesToSeed) {
      const exists = await PageBanner.exists({ page: p });
      if (!exists && DEFAULTS[p]) {
        await PageBanner.create({ page: p, image: DEFAULTS[p] });
      }
    }

    const filter = page ? { page } : {};
    const data = await PageBanner.find(filter);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

// PUT /api/admin/page-banners  body: { page, image }
export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const { page, image } = await req.json();
    if (!page || !image) {
      return NextResponse.json({ success: false, message: 'page and image are required' }, { status: 400 });
    }
    const doc = await PageBanner.findOneAndUpdate(
      { page },
      { image },
      { upsert: true, new: true }
    );
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
