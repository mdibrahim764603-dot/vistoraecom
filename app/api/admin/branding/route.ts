import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { BrandingConfig } from '@/lib/models/BrandingConfig';

const defaults = { logo: '', favicon: '' };

export async function GET() {
  try {
    await connectDB();
    const config = await BrandingConfig.findOne().lean();
    return NextResponse.json({ success: true, data: config ?? defaults });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const config = await BrandingConfig.findOneAndUpdate(
      {},
      { logo: body.logo || '', favicon: body.favicon || '' },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    return NextResponse.json({ success: true, data: config });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}