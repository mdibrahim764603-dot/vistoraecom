import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/Category';
import { slugifyCategory } from '@/lib/category-hierarchy';

const DEFAULTS = [
  { name: 'Bathware',     slug: 'bathware',     image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80', description: 'Luxury bath solutions',         order: 0, active: true },
  { name: 'Kitchenware',  slug: 'kitchenware',  image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80', description: 'Premium kitchen essentials',    order: 1, active: true },
  { name: 'Tiles',        slug: 'tiles',        image: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=800&q=80', description: 'Designer floor & wall tiles', order: 2, active: true },
  { name: 'Sanitaryware', slug: 'sanitaryware', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80', description: 'Modern sanitary solutions',   order: 3, active: true },
  { name: 'Showers',      slug: 'showers',      image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&q=80', description: 'Rain & steam shower systems', order: 4, active: true },
  { name: 'Faucets',      slug: 'faucets',      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80', description: 'Precision-engineered taps',   order: 5, active: true },
];

export async function GET() {
  try {
    await connectDB();
    let categories = await Category.find({}).sort({ order: 1, name: 1 });
    if (categories.length === 0) {
      await Category.insertMany(DEFAULTS);
      categories = await Category.find({}).sort({ order: 1, name: 1 });
    }
    return NextResponse.json({ success: true, data: categories });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    if (!body.slug && body.name) body.slug = slugifyCategory(body.name);
    if (typeof body.matchAliases === 'string') {
      body.matchAliases = body.matchAliases.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
    const category = await Category.create(body);
    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
