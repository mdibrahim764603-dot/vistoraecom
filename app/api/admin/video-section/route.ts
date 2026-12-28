import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { VideoSection } from '@/lib/models/VideoSection';

const DEFAULTS = {
  enabled: true,
  heading: 'See It In Action',
  subheading: 'Watch our products transform real spaces.',
  videos: [
    { title: 'Luxury Bathroom Transformation', youtubeId: 'dQw4w9WgXcQ', active: true },
    { title: 'Modern Kitchen Renovation',      youtubeId: 'dQw4w9WgXcQ', active: true },
  ],
};

export async function GET() {
  try {
    await connectDB();
    let doc = await VideoSection.findOne();
    if (!doc) {
      doc = await VideoSection.create(DEFAULTS);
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
    const doc = await VideoSection.findOneAndUpdate(
      {},
      { $set: body },
      { new: true, upsert: true }
    );
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
