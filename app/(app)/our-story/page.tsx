'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CheckCircle2, ArrowRight } from 'lucide-react';

interface AboutData {
  heroImage:       string;
  heroTitle:       string;
  heroDescription: string;
  image:           string;
  statNumber:      string;
  statLabel:       string;
  heading1:        string;
  heading2:        string;
  description1:    string;
  description2:    string;
  points:          string[];
}

const DEFAULT: AboutData = {
  heroImage:       'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1600&q=80',
  heroTitle:       'Our Story',
  heroDescription: "Bangladesh's premier destination for luxury sanitaryware since 2009.",
  image:           'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=900&q=85',
  statNumber:      '12+',
  statLabel:       'Years of Trust',
  heading1:        "Bangladesh's Most",
  heading2:        'Trusted Premium Sanitaryware Brand',
  description1:    'Since 2012, VISTORA has been synonymous with luxury sanitaryware in Bangladesh. We source the world\'s finest bathware, kitchenware, and tiles — bringing premium craftsmanship to every home.',
  description2:    'With 12+ showrooms across 64 districts and a dedicated team of designers and technicians, we don\'t just sell products — we transform spaces into experiences.',
  points: [
    'Premium sanitaryware craftsmanship since 2012',
    'Exclusive distributor of 10+ global brands',
    'ISO 9001:2015 certified products',
    'Pan-Bangladesh showroom network',
  ],
};

export default function OurStoryPage() {
  const [data, setData] = useState<AboutData>(DEFAULT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/about')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setData({ ...DEFAULT, ...d.data }); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-t-bg">

        {/* ── Hero Banner ── */}
        <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
          <img
            src={data.heroImage || DEFAULT.heroImage}
            alt="Our Story"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-px bg-[#c9a96e]" />
              <span className="text-[#c9a96e] text-xs tracking-[0.4em] uppercase font-medium">VISTORA</span>
              <div className="w-10 h-px bg-[#c9a96e]" />
            </div>
            <h1 className="text-5xl md:text-7xl font-light text-white mb-4 leading-tight">
              {data.heroTitle || 'Our Story'}
            </h1>
            {data.heroDescription && (
              <p className="text-white/70 text-lg max-w-xl">{data.heroDescription}</p>
            )}
          </div>
        </div>

        {/* ── Stat bar ── */}
        <div className="bg-[#c9a96e]/10 border-y border-[#c9a96e]/20 py-8">
          <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-center gap-12 text-center">
            <div>
              <p className="text-[#c9a96e] text-4xl font-black">{data.statNumber}</p>
              <p className="text-t-secondary text-sm mt-1">{data.statLabel}</p>
            </div>
            <div className="w-px h-12 bg-[#c9a96e]/20 hidden md:block" />
            <div>
              <p className="text-[#c9a96e] text-4xl font-black">10+</p>
              <p className="text-t-secondary text-sm mt-1">Global Brands</p>
            </div>
            <div className="w-px h-12 bg-[#c9a96e]/20 hidden md:block" />
            <div>
              <p className="text-[#c9a96e] text-4xl font-black">64</p>
              <p className="text-t-secondary text-sm mt-1">Districts Served</p>
            </div>
          </div>
        </div>

        {/* ── Main story ── */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">

              {/* Image */}
              <div className="relative">
                <div className="rounded-2xl overflow-hidden shadow-2xl">
                  <img
                    src={data.image || DEFAULT.image}
                    alt="VISTORA Showroom"
                    className="w-full h-[520px] object-cover"
                    onError={e => { (e.currentTarget as HTMLImageElement).src = DEFAULT.image; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/30 to-transparent rounded-2xl" />
                </div>
                {/* Decorative frames */}
                <div className="absolute -top-4 -left-4 w-full h-full rounded-2xl border border-[#c9a96e]/15 pointer-events-none" />
                <div className="absolute -top-8 -left-8 w-24 h-24 rounded-full bg-[#c9a96e]/5 blur-2xl pointer-events-none" />
              </div>

              {/* Content */}
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-px bg-[#c9a96e]" />
                  <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">Who We Are</span>
                </div>

                <h2 className="text-4xl md:text-5xl font-light text-t-primary mb-8 leading-tight">
                  {data.heading1}<br />
                  <span className="font-bold" style={{ color: '#c9a96e' }}>{data.heading2}</span>
                </h2>

                {data.description1 && (
                  <p className="text-t-secondary leading-relaxed mb-5 text-[15px]">{data.description1}</p>
                )}
                {data.description2 && (
                  <p className="text-t-muted leading-relaxed mb-8 text-[15px]">{data.description2}</p>
                )}

                {data.points?.length > 0 && (
                  <div className="space-y-3 mb-10">
                    {data.points.map((point, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <CheckCircle2 size={17} className="text-[#c9a96e] flex-shrink-0 mt-0.5" />
                        <span className="text-t-secondary text-sm leading-relaxed">{point}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-4">
                  <Link href="/products" className="inline-flex items-center gap-2 px-7 py-3 bg-[#c9a96e] text-black text-sm font-bold tracking-wide uppercase hover:bg-[#b8934d] transition-colors rounded-sm">
                    Shop Products <ArrowRight size={14} />
                  </Link>
                  <Link href="/about" className="inline-flex items-center gap-2 px-7 py-3 border border-[#c9a96e]/40 text-[#c9a96e] text-sm font-medium tracking-wide hover:bg-[#c9a96e]/10 transition-colors rounded-sm">
                    About Us
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}
