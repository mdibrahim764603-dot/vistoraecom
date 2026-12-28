import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { BrandingConfig } from '@/lib/models/BrandingConfig';

export async function GET() {
  try {
    await connectDB();
    const config = await BrandingConfig.findOne().lean();
    return NextResponse.json({ success: true, data: config ?? { logo: '', favicon: '' } });
  } catch {
    return NextResponse.json({ success: false, data: { logo: '', favicon: '' } }, { status: 500 });
  }
}