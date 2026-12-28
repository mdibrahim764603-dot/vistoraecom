'use client';
import { useEffect, useState } from 'react';
import { Ruler, Truck, Wrench, HeartHandshake, Shield, Clock, Star, Zap, Globe, Phone, Award, Package } from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Ruler, Truck, Wrench, HeartHandshake, Shield, Clock,
  Star, Zap, Globe, Phone, Award, Package,
};

const COLOR_MAP: Record<string, string> = {
  gold:   'from-[#c9a96e]/20 to-[#c9a96e]/5',
  blue:   'from-blue-500/20 to-blue-500/5',
  purple: 'from-purple-500/20 to-purple-500/5',
  green:  'from-green-500/20 to-green-500/5',
  red:    'from-red-500/20 to-red-500/5',
  orange: 'from-orange-500/20 to-orange-500/5',
  pink:   'from-pink-500/20 to-pink-500/5',
  teal:   'from-teal-500/20 to-teal-500/5',
};

interface ServiceItem { iconName: string; title: string; desc: string; color: string; active: boolean; }
interface Config { enabled: boolean; tagline: string; heading: string; subheading: string; services: ServiceItem[]; }

const DEFAULT_SERVICES: ServiceItem[] = [
  { iconName: 'Ruler',          title: 'Free Estimation',     desc: 'Get a detailed cost estimate for your renovation project from our expert consultants at no charge.',   color: 'gold',   active: true },
  { iconName: 'Truck',          title: 'Free Delivery',        desc: 'Complimentary delivery across Bangladesh for orders above ৳50,000 with white-glove handling.',         color: 'blue',   active: true },
  { iconName: 'Wrench',         title: 'Installation Service', desc: 'Our certified technicians ensure perfect installation of every product with precision and care.',       color: 'purple', active: true },
  { iconName: 'Shield',         title: '5-Year Warranty',      desc: 'All VISTORA products come backed by a comprehensive 5-year warranty for complete peace of mind.',      color: 'green',  active: true },
  { iconName: 'HeartHandshake', title: 'After-Sales Support',  desc: 'Dedicated support team available to assist you long after your purchase is complete.',                 color: 'red',    active: true },
  { iconName: 'Clock',          title: '24/7 Consultation',    desc: 'Our design consultants are available round-the-clock to help you make the right choices.',             color: 'orange', active: true },
];

export default function ServicesSection() {
  const [config, setConfig] = useState<Config>({
    enabled: true,
    tagline: 'Why VISTORA',
    heading: 'Our Services',
    subheading: 'Beyond products — we deliver complete home transformation experiences with unmatched support.',
    services: DEFAULT_SERVICES,
  });

  useEffect(() => {
    fetch('/api/services-config')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setConfig(prev => ({
            ...d.data,
            services: d.data.services?.length ? d.data.services : prev.services,
          }));
        }
      })
      .catch(() => {});
  }, []);

  if (!config.enabled) return null;

  const visible = config.services.filter(s => s.active);

  return (
    <section id="services" className="py-24 bg-t-elevated relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgba(201,169,110,1) 1px, transparent 1px), linear-gradient(90deg, rgba(201,169,110,1) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      />
      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="text-center mb-16">
          <div className="reveal flex items-center justify-center gap-4 mb-4">
            <div className="line-expand h-px bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">{config.tagline}</span>
            <div className="line-expand h-px bg-[#c9a96e]/50" />
          </div>
          <h2 className="reveal from-up text-4xl md:text-5xl font-light text-t-primary mb-4">
            {config.heading.split(' ').map((word, wi) =>
              wi === config.heading.split(' ').length - 1
                ? <span key={wi} className="gold-text font-bold"> {word}</span>
                : <span key={wi}>{wi > 0 ? ' ' : ''}{word}</span>
            )}
          </h2>
          <p className="reveal delay-200 text-t-muted max-w-xl mx-auto">{config.subheading}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((svc, i) => {
            const Icon = ICON_MAP[svc.iconName] ?? Shield;
            const gradientClass = COLOR_MAP[svc.color] ?? svc.color;
            const dir = i % 2 === 0 ? 'from-left' : 'from-right';
            return (
              <div key={i} className={`reveal ${dir} delay-${(i % 3) * 100}`}>
                <div className={`group relative p-7 rounded-2xl bg-gradient-to-br ${gradientClass} border border-t-border hover:border-[#c9a96e]/20 transition-all duration-500 h-full overflow-hidden`}>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ background: 'radial-gradient(circle at 50% 0%, rgba(201,169,110,0.05) 0%, transparent 60%)' }}
                  />
                  <div className="w-12 h-12 rounded-xl bg-[#c9a96e]/10 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-[#c9a96e]/20 transition-all duration-300">
                    <Icon size={22} className="text-[#c9a96e]" />
                  </div>
                  <h3 className="text-t-primary font-semibold text-lg mb-3 group-hover:text-[#c9a96e] transition-colors">{svc.title}</h3>
                  <p className="text-t-muted text-sm leading-relaxed">{svc.desc}</p>
                  <div className="mt-5 flex items-center gap-2 text-[#c9a96e] text-xs opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-[-10px] group-hover:translate-x-0">
                    <span className="uppercase tracking-widest">Learn more</span>
                    <div className="w-4 h-px bg-[#c9a96e]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
