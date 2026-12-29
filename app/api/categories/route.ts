import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';
import { buildMegaMenuData, type CategoryDoc, type ProductLite } from '@/lib/category-hierarchy';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get('mode');
    const all  = searchParams.get('all');

    const activeCategories = (await Category.find({ active: true })
      .sort({ order: 1, name: 1 })
      .lean()) as unknown as CategoryDoc[];

    if (mode === 'mega-menu') {
      const newArrivalProducts = (await Product.find({ newArrival: true })
        .select('_id name category subcategory images price newArrival featuredInNewArrivals inStock createdAt')
        .sort({ createdAt: -1 })
        .lean()) as unknown as ProductLite[];

      const menu = buildMegaMenuData(activeCategories, newArrivalProducts);
      return NextResponse.json(
        { success: true, data: menu },
        { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
      );
    }

    if (all === 'true') {
      return NextResponse.json({ success: true, data: activeCategories });
    }

    // Default: preserve existing homepage Explore by Category grid cleanly
    const homepageCategories = activeCategories.filter((c) => c.showOnHomepage !== false);
    return NextResponse.json({ success: true, data: homepageCategories });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to fetch categories' }, { status: 500 });
  }
}
