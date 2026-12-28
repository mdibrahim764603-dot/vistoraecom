import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { CategoryVideoSection } from '@/lib/models/CategoryVideoSection';

export async function GET() {
  try {
    await connectDB();
    let doc = await CategoryVideoSection.findOne();
    if (!doc) {
      doc = await CategoryVideoSection.create({
        enabled: true,
        heading: 'Explore Our World',
        subheading: 'Discover the beauty of VISTORA collections.',
        videos: [],
      });
    }
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    let doc = await CategoryVideoSection.findOne();
    if (!doc) {
      doc = await CategoryVideoSection.create(body);
    } else {
      Object.assign(doc, body);
      await doc.save();
    }
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
