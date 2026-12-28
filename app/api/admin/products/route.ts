import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';

const DEFAULTS = [
  { name: 'Rain Shower System Pro',    description: 'Multi-function rainfall experience',       price: 45000, originalPrice: 58000, images: ['https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80'], category: 'Showers',      badge: 'Bestseller', featured: true,  newArrival: false, inStock: true },
  { name: 'Freestanding Bathtub',      description: 'Acrylic oval soaking tub',                 price: 120000,                       images: ['https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&q=80'], category: 'Bathware',     badge: 'Luxury',     featured: true,  newArrival: true,  inStock: true },
  { name: 'Wall-Mount Faucet Set',     description: 'Brushed gold finish, brass body',          price: 28000,  originalPrice: 35000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Faucets',                           featured: false, newArrival: true,  inStock: true },
  { name: 'Marble Effect Floor Tile',  description: 'Porcelain 60x60cm premium tile',           price: 3500,                         images: ['https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=600&q=80'], category: 'Tiles',        badge: 'New',        featured: true,  newArrival: true,  inStock: true },
  { name: 'Smart Toilet Seat',         description: 'Bidet, heated, auto-clean',                price: 55000,                        images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80'], category: 'Sanitaryware', badge: 'Smart',      featured: true,  newArrival: false, inStock: true },
  { name: 'Kitchen Sink Double Bowl',  description: 'Undermount stainless steel',               price: 18000,  originalPrice: 22000, images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80'], category: 'Kitchenware',                          featured: false, newArrival: true,  inStock: true },
  { name: 'Glass Shower Enclosure',    description: '10mm tempered glass, frameless',           price: 75000,                        images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80'], category: 'Showers',      badge: 'Premium',    featured: true,  newArrival: false, inStock: true },
  { name: 'Towel Warming Rail',        description: 'Electric, chrome finish',                  price: 12000,  originalPrice: 15000, images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'], category: 'Bathware',                            featured: false, newArrival: true,  inStock: true },
];

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
     const featured = searchParams.get('featured');
    const newArrival = searchParams.get('newArrival');

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (newArrival === 'true') filter.newArrival = true;

    // Only auto-seed when fetching all products (no filters), i.e. admin list view
    if (!category && !featured && !newArrival) {
      const count = await Product.countDocuments();
      if (count === 0) {
        await Product.insertMany(DEFAULTS);
      }
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: products });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
     const product = await Product.create(body);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
