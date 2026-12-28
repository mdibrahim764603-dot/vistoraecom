'use client';
import { useEffect, useState } from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { siInstagram, siFacebook, siYoutube } from 'simple-icons';

interface FooterLink { text: string; href: string; }
interface FooterConfig {
  productLinks: FooterLink[];
  companyLinks: FooterLink[];
  serviceLinks: FooterLink[];
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  callNumber: string;
  messengerUrl: string;
  showCallButton: boolean;
  showMessengerButton: boolean;
  showWhatsAppButton: boolean;
}

const DEFAULT: FooterConfig = {
  productLinks: [
    { text: 'Bathware', href: '/category/bathware' },
    { text: 'Kitchenware', href: '/category/kitchenware' },
    { text: 'Tiles', href: '/category/tiles' },
    { text: 'Sanitaryware', href: '/category/sanitaryware' },
    { text: 'Showers', href: '/category/showers' },
    { text: 'Faucets', href: '/category/faucets' },
  ],
  companyLinks: [
    { text: 'About Us', href: '/about' },
    { text: 'Careers', href: '#' },
    { text: 'News & PR', href: '#' },
    { text: 'Sustainability', href: '#' },
    { text: 'Investors', href: '#' },
  ],
  serviceLinks: [
    { text: 'Free Estimation', href: '#' },
    { text: 'Installation', href: '#' },
    { text: 'After-Sales', href: '#' },
    { text: 'Find a Store', href: '#' },
    { text: 'Blogs', href: '#' },
  ],
  instagramUrl: '#',
  facebookUrl: '#',
  youtubeUrl: '#',
  address: 'Plot 12, Road 5, Banani, Dhaka 1213',
  phone: '+880 1711-000000',
  email: 'info@vistora.com.bd',
  whatsappNumber: '',
  callNumber: '',
  messengerUrl: 'https://m.me/',
  showCallButton: true,
  showMessengerButton: true,
  showWhatsAppButton: true,
};

export default function Footer() {
  const [cfg, setCfg] = useState<FooterConfig>(DEFAULT);
  const [logo, setLogo] = useState('');

  useEffect(() => {
    fetch('/api/footer')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setCfg(d.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/branding').then(r => r.json()).then(d => {
      if (d.success && d.data?.logo) setLogo(d.data.logo);
    }).catch(() => {});
  }, []);

  const sections = [
    { title: 'Products', links: cfg.productLinks },
    { title: 'Company',  links: cfg.companyLinks },
    { title: 'Services', links: cfg.serviceLinks },
  ];

  const socials = [
    { label: 'Instagram', icon: siInstagram, href: cfg.instagramUrl, brand: 'instagram' },
    { label: 'Facebook',  icon: siFacebook,  href: cfg.facebookUrl,  brand: 'facebook' },
    { label: 'YouTube',   icon: siYoutube,   href: cfg.youtubeUrl,   brand: 'youtube' },
  ];

  return (
    <footer className="bg-t-bg border-t border-t-border relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-px bg-gradient-to-r from-transparent via-[#c9a96e]/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
        <div className="lg:col-span-2">
          <div className="mb-6">
            {logo ? <img src={logo} alt="VISTORA Sanitary Ware" className="h-14 w-auto object-contain max-w-[180px]" /> : <>
              <img src="/logo-dark-trimmed.png" alt="VISTORA Sanitary Ware" style={{ mixBlendMode: 'screen' }} className="h-14 w-auto object-contain max-w-[180px] hidden dark:block" />
              <img src="/logo-light-trimmed.png" alt="VISTORA Sanitary Ware" className="h-14 w-auto object-contain max-w-[180px] block dark:hidden" />
            </>}
          </div>
          <p className="text-t-muted text-sm leading-relaxed mb-6 max-w-xs">
            Bangladesh's most trusted premium sanitaryware brand. Premium-quality craftsmanship for every home.
          </p>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 text-t-muted">
              <MapPin size={14} className="text-[#c9a96e] flex-shrink-0" />
              <span>{cfg.address}</span>
            </div>
            <a
              href={`tel:${cfg.phone.replace(/[^\d+]/g, '')}`}
              aria-label={`Call ${cfg.phone}`}
              className="flex items-center gap-3 text-t-muted"
            >
              <Phone size={14} className="text-[#c9a96e] flex-shrink-0" />
              <span>{cfg.phone}</span>
            </a>
            <div className="flex items-center gap-3 text-t-muted">
              <Mail size={14} className="text-[#c9a96e] flex-shrink-0" />
              <span>{cfg.email}</span>
            </div>
          </div>
          <div className="flex gap-3 mt-8">
            {socials.map(({ label: socialLabel, icon, href, brand }) => (
              <a
                key={socialLabel}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`VISTORA on ${socialLabel}`}
                className={`social-brand-link social-brand-${brand} w-9 h-9 glass rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={icon.path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        {sections.map(({ title, links }) => (
          <div key={title}>
            <h4 className="text-t-primary text-xs tracking-[0.2em] uppercase font-semibold mb-6">{title}</h4>
            <ul className="space-y-3">
              {links.map((lnk, i) => (
                <li key={i}>
                  <a href={lnk.href} className="text-t-muted text-sm hover:text-[#c9a96e] transition-colors flex items-center gap-2 group">
                    <span className="w-0 h-px bg-[#c9a96e] group-hover:w-3 transition-all duration-300" />
                    {lnk.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-t-border py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-t-muted">
          <span>© {new Date().getFullYear()} VISTORA SANITARYWARE. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#c9a96e] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#c9a96e] transition-colors">Terms of Use</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
