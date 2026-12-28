import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { LiveSlide } from '@/lib/models/LiveSlide';

const DEFAULTS = [
  { label: 'New Collection', title: 'Swiss Precision',   subtitle: 'Rain Shower Systems',    desc: 'Experience rainfall like never before — German engineering meets Bangladeshi homes.',        img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1400&q=90', cta: 'Explore Showers',   href: '#categories', accent: '#c9a96e', order: 0, active: true },
  { label: 'Exclusive',      title: 'Kitchen Redefined', subtitle: 'Premium Sinks & Faucets', desc: 'Where culinary art meets architectural beauty. Crafted for the modern kitchen.',            img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1400&q=90', cta: 'Shop Kitchenware', href: '#categories', accent: '#7eb3c9', order: 1, active: true },
  { label: 'Bestseller',     title: 'Tile Stories',      subtitle: 'Marble & Porcelain',      desc: 'Floor-to-ceiling beauty. 2000+ tile designs for every style and space.',                  img: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=1400&q=90', cta: 'Browse Tiles',     href: '#categories', accent: '#c9a96e', order: 2, active: true },
  { label: 'Luxury',         title: 'Freestanding Tubs', subtitle: 'Bathware Centerpieces',   desc: 'Make your bathroom a sanctuary. Sculptural tubs that redefine relaxation.',                img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1400&q=90', cta: 'View Bathware',    href: '#categories', accent: '#c9a96e', order: 3, active: true },
];

export async function GET() {
  try {
    await connectDB();
    let slides = await LiveSlide.find({}).sort({ order: 1, createdAt: 1 });
    if (slides.length === 0) {
      slides = await LiveSlide.insertMany(DEFAULTS);
    }
    return NextResponse.json({ success: true, data: slides });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const slide = await LiveSlide.create(body);
    return NextResponse.json({ success: true, data: slide }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
