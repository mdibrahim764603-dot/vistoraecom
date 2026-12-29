'use client';
import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface AboutData {
  image:        string;
  statNumber:   string;
  statLabel:    string;
  heading1:     string;
  heading2:     string;
  description1: string;
  description2: string;
  points:       string[];
}

const DEFAULT: AboutData = {
  image: 'https://res.cloudinary.com/qihdxiwj/image/upload/v1798520290/vistora-sanitaryware/uqt5yohwzlgifm141q9i.jpg',
  statNumber: '12+',
  statLabel: 'Years of Trust',
  heading1: "Bangladesh's Most",
  heading2: 'Trusted Premium Sanitaryware Brand',
  description1: 'Since 2012, VISTORA has been synonymous with luxury sanitaryware in Bangladesh. We source the world\'s finest bathware, kitchenware, and tiles — bringing premium craftsmanship to every home.',
  description2: 'With 12+ showrooms across 64 districts and a dedicated team of designers and technicians, we don\'t just sell products — we transform spaces into experiences.',
  points: [
    'Premium sanitaryware craftsmanship since 2012',
    'Exclusive distributor of 10+ global brands',
    'ISO 9001:2015 certified products',
    'Pan-Bangladesh showroom network',
  ],
};

export default function AboutSection() {
  const [data, setData] = useState<AboutData>(DEFAULT);

  useEffect(() => {
    fetch('/api/about')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setData({ ...DEFAULT, ...d.data }); })
      .catch(() => {});
  }, []);

  return (
    <section id="about" className="py-24 bg-t-surface overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="reveal from-left relative">
            <div className="relative group">
              <div className="rounded-2xl overflow-hidden img-zoom relative z-10">
                <img
                  src={data.image || DEFAULT.image}
                  alt="VISTORA Showroom"
                  className="w-full h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/40 to-transparent" />
              </div>

              <div
                style={{ backgroundColor: 'rgba(12, 12, 11, 0.96)' }}
                className="absolute -bottom-6 -right-6 z-20 rounded-xl px-6 py-5 border border-[#c9a96e]/45 shadow-[0_20px_45px_rgba(0,0,0,0.85)] backdrop-blur-md pulse-glow"
              >
                <p className="text-[#e0c080] text-3xl md:text-4xl font-extrabold tracking-tight leading-none">
                  {data.statNumber}
                </p>
                <div className="w-8 h-px bg-[#c9a96e]/50 my-2" />
                <p className="text-[#f5f5f0] text-xs font-medium tracking-wider uppercase">
                  {data.statLabel}
                </p>
              </div>

              <div className="absolute -top-4 -left-4 w-full h-full rounded-2xl border border-[#c9a96e]/10" />
              <div className="absolute -top-8 -left-8 w-24 h-24 rounded-full bg-[#c9a96e]/5 blur-2xl" />
            </div>
          </div>

          <div>
            <div className="reveal flex items-center gap-3 mb-4">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Our Story</span>
            </div>
            <h2 className="reveal from-right text-4xl md:text-5xl font-light text-t-primary mb-6 leading-tight">
              {data.heading1}<br />
              <span className="gold-text font-bold">{data.heading2}</span>
            </h2>
            {data.description1 && (
              <p className="reveal delay-200 text-t-secondary leading-relaxed mb-6">
                {data.description1}
              </p>
            )}
            {data.description2 && (
              <p className="reveal delay-300 text-t-muted leading-relaxed mb-8">
                {data.description2}
              </p>
            )}

            {data.points?.length > 0 && (
              <div className="reveal delay-400 space-y-3 mb-10">
                {data.points.map((point) => (
                  <div key={point} className="flex items-center gap-3">
                    <CheckCircle2 size={16} className="text-[#c9a96e] flex-shrink-0" />
                    <span className="text-t-secondary text-sm">{point}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="reveal delay-500 flex gap-4">
              <a href="/our-story" className="btn-gold">Our Story</a>
              <a href="/about" className="btn-outline">Find a Store</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
