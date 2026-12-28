import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { MarqueeConfig } from '@/lib/models/MarqueeConfig';

const DEFAULTS = {
  enabled: true,
  speed: 30,
  items: [
    'GROHE', 'KOHLER', 'TOTO', 'HANSGROHE', 'LAUFEN',
    'VILLEROY & BOCH', 'ROCA', 'DURAVIT', 'PORCELANOSA', 'GEBERIT',
  ].map(name => ({ name, link: '' })),
};

export async function GET() {
  try {
    await connectDB();
    let doc = await MarqueeConfig.findOne();
    if (!doc) doc = await MarqueeConfig.create(DEFAULTS);
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const doc = await MarqueeConfig.findOneAndUpdate({}, { $set: body }, { new: true, upsert: true });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
