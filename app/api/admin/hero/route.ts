import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { HeroSlide } from '@/lib/models/HeroSlide';

const DEFAULTS = [
  {
    title: 'Redefine Your',
    subtitle: 'Bathroom Experience',
    description: 'Premium Swiss-quality bathware crafted for the modern home.',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1920&q=90',
    ctaText: 'Shop Bathware',
    ctaLink: '#categories',
    order: 0,
    active: true,
  },
  {
    title: 'Elevate Your',
    subtitle: 'Kitchen Space',
    description: 'Discover kitchenware that blends form and function seamlessly.',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1920&q=90',
    ctaText: 'Shop Kitchenware',
    ctaLink: '#categories',
    order: 1,
    active: true,
  },
  {
    title: 'Luxury Tiles',
    subtitle: 'For Every Surface',
    description: 'Transform spaces with our curated collection of premium tiles.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=90',
    ctaText: 'Explore Tiles',
    ctaLink: '#categories',
    order: 2,
    active: true,
  },
];

export async function GET() {
  try {
    await connectDB();
    let slides = await HeroSlide.find({}).sort({ order: 1 });
    if (slides.length === 0) {
      await HeroSlide.insertMany(DEFAULTS);
      slides = await HeroSlide.find({}).sort({ order: 1 });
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
    const slide = await HeroSlide.create(body);
    return NextResponse.json({ success: true, data: slide }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
