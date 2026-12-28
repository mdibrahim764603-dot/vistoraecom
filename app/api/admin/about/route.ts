import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { AboutContent } from '@/lib/models/AboutContent';

// GET — returns the single about document
export async function GET() {
  try {
    await connectDB();
    let doc = await AboutContent.findOne({});
    if (!doc) {
      doc = await AboutContent.create({
        image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=900&q=85',
        statNumber: '12+',
        statLabel: 'Years of Trust',
        heading1: "Bangladesh's Most",
        heading2: 'Trusted Premium Sanitaryware Brand',
        description1: "Since 2012, VISTORA has been synonymous with luxury sanitaryware in Bangladesh. We source the world's finest bathware, kitchenware, and tiles — bringing premium craftsmanship to every home.",
        description2: "With 12+ showrooms across 64 districts and a dedicated team of designers and technicians, we don't just sell products — we transform spaces into experiences.",
        points: [
          'Premium sanitaryware craftsmanship since 2012',
          'Exclusive distributor of 10+ global brands',
          'ISO 9001:2015 certified products',
          'Pan-Bangladesh showroom network',
        ],
      });
    }
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

// PUT — upsert the single about document
export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const doc = await AboutContent.findOneAndUpdate({}, body, { new: true, upsert: true });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
