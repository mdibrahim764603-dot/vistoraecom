'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { initializeMetaPixel, trackMetaEvent } from '@/lib/meta-tracking';

interface TrackingConfig {
  enabled: boolean;
  pixelId: string;
}

export default function FacebookPixel() {
  const pathname = usePathname();
  const [config, setConfig] = useState<TrackingConfig | null>(null);

  useEffect(() => {
    fetch('/api/tracking-config')
      .then(response => response.json())
      .then(result => {
        if (result.success && result.data) setConfig(result.data);
        else setConfig({ enabled: false, pixelId: '' });
      })
      .catch(() => setConfig({ enabled: false, pixelId: '' }));
  }, []);

  useEffect(() => {
    if (pathname.startsWith('/admin') || !config?.enabled || !config.pixelId) return;
    initializeMetaPixel(config.pixelId);
    trackMetaEvent('PageView');
  }, [config, pathname]);

  return null;
}
