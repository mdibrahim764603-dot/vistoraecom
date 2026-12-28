import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { TrackingSettings } from '@/lib/models/TrackingSettings';
import { encryptMetaCapiToken } from '@/lib/meta-capi';

const EMPTY = { pixelId: '', enabled: false, testEventCode: '' };

export async function GET() {
  try {
    await connectDB();
    const settings = await TrackingSettings.findOne().lean() as {
      pixelId: string;
      enabled: boolean;
      testEventCode: string;
      capiTokenEncrypted: string;
    } | null;
    return NextResponse.json({
      success: true,
      data: settings
        ? { pixelId: settings.pixelId, enabled: settings.enabled, testEventCode: settings.testEventCode }
        : EMPTY,
      capiTokenConfigured: Boolean(settings?.capiTokenEncrypted),
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not load settings' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const pixelId = String(body.pixelId ?? '').trim();
    const testEventCode = String(body.testEventCode ?? '').trim();
    const capiToken = typeof body.capiToken === 'string' ? body.capiToken.trim() : '';
    const removeCapiToken = body.removeCapiToken === true;
    if (pixelId && !/^\d{5,30}$/.test(pixelId)) {
      return NextResponse.json({ success: false, message: 'Pixel ID must contain 5–30 digits.' }, { status: 400 });
    }
    if (testEventCode.length > 100) {
      return NextResponse.json({ success: false, message: 'Test Event Code is too long.' }, { status: 400 });
    }
    if (capiToken.length > 4096) {
      return NextResponse.json({ success: false, message: 'CAPI token is too long.' }, { status: 400 });
    }

    await connectDB();
    const update: Record<string, string | boolean> = {
      pixelId,
      enabled: Boolean(body.enabled && pixelId),
      testEventCode,
    };
    if (capiToken) update.capiTokenEncrypted = encryptMetaCapiToken(capiToken);
    else if (removeCapiToken) update.capiTokenEncrypted = '';

    const saved = await TrackingSettings.findOneAndUpdate(
      {},
      update,
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    if (!saved) throw new Error('Settings could not be saved');
    const settings = saved as unknown as {
      pixelId: string;
      enabled: boolean;
      testEventCode: string;
      capiTokenEncrypted: string;
    };

    return NextResponse.json({
      success: true,
      data: { pixelId: settings.pixelId, enabled: settings.enabled, testEventCode: settings.testEventCode },
      capiTokenConfigured: Boolean(settings.capiTokenEncrypted),
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Could not save settings' }, { status: 500 });
  }
}
