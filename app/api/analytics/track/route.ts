import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { AnalyticsVisitor } from '@/lib/models/AnalyticsVisitor';
import { AnalyticsPageView } from '@/lib/models/AnalyticsPageView';

const BOT_REGEX = /bot|crawl|spider|slurp|facebookexternalhit|lighthouse|headless|prerender|pingdom|uptime/i;

function parseDevice(ua: string): 'mobile' | 'tablet' | 'desktop' {
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile';
  return 'desktop';
}

function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\/|opera/i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua)) return 'Safari';
  return 'Other';
}

function normalizeReferrer(rawRef: unknown, host: string): string {
  if (typeof rawRef !== 'string' || !rawRef.trim()) return 'Direct';
  try {
    const url = new URL(rawRef);
    const refHost = url.hostname.replace(/^www\./, '').toLowerCase();
    const currentHost = host.replace(/^www\./, '').toLowerCase();
    if (!refHost || refHost === currentHost) return 'Direct';
    return refHost;
  } catch {
    return 'Direct';
  }
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (BOT_REGEX.test(ua)) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const body = await req.json().catch(() => ({}));
    const visitorId = typeof body.visitorId === 'string' ? body.visitorId.trim().slice(0, 80) : '';
    const rawPath = typeof body.path === 'string' ? body.path.trim() : '/';
    const path = rawPath.startsWith('/') ? rawPath.slice(0, 200) : '/';
    const type = body.type === 'heartbeat' ? 'heartbeat' : 'pageview';
    const isNewSession = Boolean(body.isNewSession);

    if (!visitorId || path.startsWith('/admin')) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const host = req.headers.get('host') || '';
    const referrer = normalizeReferrer(body.referrer, host);
    const device = parseDevice(ua);
    const browser = parseBrowser(ua);
    const country = (req.headers.get('x-vercel-ip-country') || 'Unknown').slice(0, 10);
    let city = '';
    const rawCity = req.headers.get('x-vercel-ip-city') || '';
    if (rawCity) {
      try {
        city = decodeURIComponent(rawCity).slice(0, 60);
      } catch {
        city = rawCity.slice(0, 60);
      }
    }

    await connectDB();
    const now = new Date();

    const incFields: Record<string, number> = {};
    if (type === 'pageview') incFields.pageViews = 1;
    if (isNewSession) incFields.visitCount = 1;

    const updateDoc: Record<string, unknown> = {
      $set: {
        lastSeenAt: now,
        lastPath: path,
        device,
        browser,
        country,
        ...(city ? { city } : {}),
        ...(referrer !== 'Direct' ? { referrer } : {}),
      },
      $setOnInsert: {
        visitorId,
        firstSeenAt: now,
        ...(referrer === 'Direct' ? { referrer: 'Direct' } : {}),
      },
    };

    if (Object.keys(incFields).length > 0) {
      updateDoc.$inc = incFields;
    }

    await AnalyticsVisitor.updateOne({ visitorId }, updateDoc, { upsert: true });

    if (type === 'pageview') {
      await AnalyticsPageView.create({
        visitorId,
        path,
        referrer,
        device,
        country,
        createdAt: now,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics track error:', error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
