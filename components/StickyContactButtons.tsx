'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, Phone, Zap } from 'lucide-react';

interface StickyContactConfig {
  phone?: string;
  callNumber?: string;
  whatsappNumber?: string;
  messengerUrl?: string;
  facebookUrl?: string;
  showCallButton?: boolean;
  showMessengerButton?: boolean;
  showWhatsAppButton?: boolean;
}

const DEFAULT_CONFIG: StickyContactConfig = {
  phone: '+880 1711-000000',
  callNumber: '',
  whatsappNumber: '',
  messengerUrl: 'https://m.me/',
  facebookUrl: '',
  showCallButton: true,
  showMessengerButton: true,
  showWhatsAppButton: true,
};

function safeMessengerHref(config: StickyContactConfig) {
  const candidate = config.messengerUrl?.trim() || config.facebookUrl?.trim() || 'https://m.me/';
  try {
    const url = new URL(candidate);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : 'https://m.me/';
  } catch {
    return 'https://m.me/';
  }
}

export default function StickyContactButtons() {
  const pathname = usePathname();
  const [config, setConfig] = useState<StickyContactConfig>(DEFAULT_CONFIG);

  useEffect(() => {
    const refreshConfig = () => {
      fetch('/api/footer')
        .then(response => response.json())
        .then(result => {
          if (result.success && result.data) {
            setConfig(current => ({ ...current, ...result.data }));
          }
        })
        .catch(() => {});
    };

    refreshConfig();
    window.addEventListener('footer-config-updated', refreshConfig);
    return () => window.removeEventListener('footer-config-updated', refreshConfig);
  }, []);

  if (pathname.startsWith('/admin')) return null;

  const rawPhone = (config.callNumber || config.phone || '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');
  const phoneHref = phoneDigits ? `tel:${rawPhone.replace(/[^\d+]/g, '')}` : '';
  const whatsappDigits = (config.whatsappNumber || config.callNumber || config.phone || '').replace(/\D/g, '');
  const messengerHref = safeMessengerHref(config);

  if (!((config.showCallButton && phoneHref) || config.showMessengerButton || (config.showWhatsAppButton && whatsappDigits))) {
    return null;
  }

  return (
    <nav className="sticky-contact-buttons" aria-label="Contact shortcuts">
      {config.showCallButton && phoneHref && (
        <a
          href={phoneHref}
          title="Call us"
          aria-label={`Call us at ${rawPhone}`}
          className="sticky-contact-button sticky-contact-phone"
        >
          <Phone size={21} strokeWidth={2} aria-hidden="true" />
        </a>
      )}

      {config.showMessengerButton && (
        <a
          href={messengerHref}
          target="_blank"
          rel="noopener noreferrer"
          title="Message us on Messenger"
          aria-label="Message us on Messenger"
          className="sticky-contact-button sticky-contact-messenger"
        >
          <span className="relative flex items-center justify-center">
            <MessageCircle size={25} fill="white" stroke="white" aria-hidden="true" />
            <Zap size={12} fill="#0866ff" stroke="#0866ff" className="absolute" aria-hidden="true" />
          </span>
        </a>
      )}

      {config.showWhatsAppButton && whatsappDigits && (
        <a
          href={`https://wa.me/${whatsappDigits}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat with us on WhatsApp"
          aria-label="Chat with us on WhatsApp"
          className="sticky-contact-button sticky-contact-whatsapp"
        >
          <MessageCircle size={25} strokeWidth={2} aria-hidden="true" />
          <Phone size={11} strokeWidth={2.4} className="sticky-whatsapp-phone" aria-hidden="true" />
        </a>
      )}
    </nav>
  );
}