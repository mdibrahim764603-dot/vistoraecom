'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const VISITOR_STORAGE_KEY = 'vistora_visitor_id';
const SESSION_STORAGE_KEY = 'vistora_session_active';

function getOrCreateVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_STORAGE_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VISITOR_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return `anon-${Date.now().toString(36)}`;
  }
}

export default function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    const visitorId = getOrCreateVisitorId();

    const sendPing = (type: 'pageview' | 'heartbeat', isNewSession = false) => {
      const payload = JSON.stringify({
        visitorId,
        path: pathname,
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        type,
        isNewSession,
      });

      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    };

    if (lastTrackedPath.current !== pathname) {
      lastTrackedPath.current = pathname;
      let isNewSession = false;
      try {
        if (!sessionStorage.getItem(SESSION_STORAGE_KEY)) {
          sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
          isNewSession = true;
        }
      } catch {
        // Ignore storage restrictions
      }
      sendPing('pageview', isNewSession);
    }

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        sendPing('heartbeat', false);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [pathname]);

  return null;
}
