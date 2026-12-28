import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { CollectionItem } from '@/lib/models/CollectionItem';

const DEFAULTS = [
  // Column 1 (scrolls up)
  { img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=80', label: 'Freestanding Tub', cat: 'Bathware',     column: 1, order: 0, active: true },
  { img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', label: 'Mosaic Tiles',     cat: 'Tiles',        column: 1, order: 1, active: true },
  { img: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=400&q=80', label: 'Modern Basin',  cat: 'Sanitaryware', column: 1, order: 2, active: true },
  { img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80', label: 'Kitchen Sink',     cat: 'Kitchenware',  column: 1, order: 3, active: true },
  { img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80', label: 'Glass Shower',  cat: 'Showers',      column: 1, order: 4, active: true },
  // Column 2 (scrolls down)
  { img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80', label: 'Gold Faucet',   cat: 'Faucets',      column: 2, order: 0, active: true },
  { img: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=400&q=80', label: 'Marble Floor',  cat: 'Tiles',        column: 2, order: 1, active: true },
  { img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80', label: 'Smart Toilet',  cat: 'Sanitaryware', column: 2, order: 2, active: true },
  { img: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=400&q=80', label: 'Rain Shower',   cat: 'Showers',      column: 2, order: 3, active: true },
  { img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80', label: 'Towel Rail',    cat: 'Bathware',     column: 2, order: 4, active: true },
  // Column 3 (scrolls up)
  { img: 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=400&q=80', label: 'Stone Basin',      cat: 'Sanitaryware', column: 3, order: 0, active: true },
  { img: 'https://images.unsplash.com/photo-1601084881623-cdf9a8ea242c?w=400&q=80', label: 'Hexagon Tiles',     cat: 'Tiles',        column: 3, order: 1, active: true },
  { img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=80', label: 'Spa Bath',            cat: 'Bathware',     column: 3, order: 2, active: true },
  { img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80', label: 'Mixer Tap',           cat: 'Faucets',      column: 3, order: 3, active: true },
  { img: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&q=80', label: 'Frameless Shower', cat: 'Showers',      column: 3, order: 4, active: true },
];

export async function GET() {
  try {
    await connectDB();
    let items = await CollectionItem.find({}).sort({ column: 1, order: 1 });
    if (items.length === 0) {
      await CollectionItem.insertMany(DEFAULTS);
      items = await CollectionItem.find({}).sort({ column: 1, order: 1 });
    }
    return NextResponse.json({ success: true, data: items });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const item = await CollectionItem.create(body);
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
