import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/Category';
import { buildMegaMenuData, type CategoryDoc } from '@/lib/category-hierarchy';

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
      const menu = buildMegaMenuData(activeCategories);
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
