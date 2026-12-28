import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { BrandingConfig } from '@/lib/models/BrandingConfig';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const config = await BrandingConfig.findOne().lean() as { favicon?: string } | null;
    const fallback = new URL('/fab-icon-01.png', req.url);
    if (!config?.favicon) return NextResponse.redirect(fallback);
    const image = await fetch(config.favicon);
    if (!image.ok || !image.body) return NextResponse.redirect(fallback);
    return new Response(image.body, {
      headers: { 'Content-Type': image.headers.get('content-type') || 'image/x-icon', 'Cache-Control': 'no-store' },
    });
  } catch {
    return NextResponse.redirect(new URL('/fab-icon-01.png', req.url));
  }
}