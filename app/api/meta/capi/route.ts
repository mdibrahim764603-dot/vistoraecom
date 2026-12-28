import { NextRequest, NextResponse } from 'next/server';
import { sendMetaCapiEvent, type CapiEventName } from '@/lib/meta-capi';

const ALLOWED_EVENTS = new Set<CapiEventName>(['PageView', 'ViewContent', 'AddToCart', 'InitiateCheckout']);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventName = body.eventName as CapiEventName;
    const eventId = typeof body.eventId === 'string' ? body.eventId : '';
    const sourceUrl = typeof body.eventSourceUrl === 'string' ? body.eventSourceUrl : '';
    if (!ALLOWED_EVENTS.has(eventName) || !/^[\w-]{8,100}$/.test(eventId)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    let parsedSource: URL;
    try {
      parsedSource = new URL(sourceUrl);
      if (!['http:', 'https:'].includes(parsedSource.protocol)) throw new Error('invalid protocol');
    } catch {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    const result = await sendMetaCapiEvent({
      eventName,
      eventId,
      eventSourceUrl: parsedSource.toString(),
      customData: body.customData && typeof body.customData === 'object' ? body.customData : {},
      clientIp: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || '',
      clientUserAgent: req.headers.get('user-agent') || '',
      fbp: req.cookies.get('_fbp')?.value,
      fbc: req.cookies.get('_fbc')?.value,
    });

    return NextResponse.json({ success: true, sent: result.sent }, { status: 200 });
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }
}
