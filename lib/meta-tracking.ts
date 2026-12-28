'use client';

export type MetaEventName = 'PageView' | 'ViewContent' | 'AddToCart' | 'InitiateCheckout';
export type MetaCustomData = Record<string, string | number | string[]>;

type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    __vistoraPixelId?: string;
  }
}

function createEventId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function initializeMetaPixel(pixelId: string) {
  if (typeof window === 'undefined' || !pixelId) return;

  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      const queueable = fbq as Fbq & { callMethod?: (...args: unknown[]) => void; queue: unknown[][] };
      if (queueable.callMethod) queueable.callMethod(...args);
      else queueable.queue.push(args);
    } as Fbq & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; loaded?: boolean; version?: string };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  if (window.__vistoraPixelId !== pixelId) {
    window.fbq('init', pixelId);
    window.__vistoraPixelId = pixelId;
  }
}

export function trackMetaEvent(
  eventName: MetaEventName,
  customData: MetaCustomData = {},
  eventSourceUrl?: string
) {
  if (typeof window === 'undefined' || !window.__vistoraPixelId || !window.fbq) return;

  const eventId = createEventId();
  const sourceUrl = eventSourceUrl || window.location.href;
  window.fbq('track', eventName, customData, { eventID: eventId });

  void fetch('/api/meta/capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({ eventName, eventId, eventSourceUrl: sourceUrl, customData }),
  }).catch(() => {});
}
