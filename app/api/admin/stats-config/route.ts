import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { StatsConfig } from '@/lib/models/StatsConfig';

const DEFAULTS = {
  enabled: true,
  backgroundImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80',
  stats: [
    { value: 50000, suffix: '+', label: 'Happy Customers' },
    { value: 12,    suffix: '+', label: 'Years of Excellence' },
    { value: 500,  suffix: '+', label: 'Products Available' },
    { value: 64,    suffix: '',  label: 'Districts Delivery & Service' },
  ],
};

export async function GET() {
  try {
    await connectDB();
    let doc = await StatsConfig.findOne();
    if (!doc) doc = await StatsConfig.create(DEFAULTS);
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const doc = await StatsConfig.findOneAndUpdate({}, { $set: body }, { new: true, upsert: true });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
