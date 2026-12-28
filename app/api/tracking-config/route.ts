import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { TrackingSettings } from '@/lib/models/TrackingSettings';

export async function GET() {
  try {
    await connectDB();
    const settings = await TrackingSettings.findOne().lean() as {
      pixelId: string;
      enabled: boolean;
    } | null;
    return NextResponse.json({
      success: true,
      data: {
        enabled: Boolean(settings?.enabled && settings.pixelId),
        pixelId: settings?.pixelId || '',
      },
    });
  } catch {
    return NextResponse.json({ success: false, data: { enabled: false, pixelId: '' } }, { status: 200 });
  }
}
