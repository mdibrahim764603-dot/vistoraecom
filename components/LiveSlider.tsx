'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Slide {
  _id?: string;
  id?: number;
  label:    string;
  title:    string;
  subtitle: string;
  desc:     string;
  img:      string;
  cta:      string;
  href:     string;
  accent:   string;
}

const FALLBACK: Slide[] = [
  { id: 1, label: 'New Collection', title: 'Swiss Precision', subtitle: 'Rain Shower Systems', desc: 'Experience rainfall like never before — German engineering meets Bangladeshi homes.', img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1400&q=90', cta: 'Explore Showers', href: '#categories', accent: '#c9a96e' },
  { id: 2, label: 'Exclusive', title: 'Kitchen Redefined', subtitle: 'Premium Sinks & Faucets', desc: 'Where culinary art meets architectural beauty. Crafted for the modern kitchen.', img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1400&q=90', cta: 'Shop Kitchenware', href: '#categories', accent: '#7eb3c9' },
  { id: 3, label: 'Bestseller', title: 'Tile Stories', subtitle: 'Marble & Porcelain', desc: 'Floor-to-ceiling beauty. 2000+ tile designs for every style and space.', img: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=1400&q=90', cta: 'Browse Tiles', href: '#categories', accent: '#c9a96e' },
  { id: 4, label: 'Luxury', title: 'Freestanding Tubs', subtitle: 'Bathware Centerpieces', desc: 'Make your bathroom a sanctuary. Sculptural tubs that redefine relaxation.', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1400&q=90', cta: 'View Bathware', href: '#categories', accent: '#c9a96e' },
];

export default function LiveSlider() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch('/api/live-slider')
      .then(r => r.json())
      .then(d => { if (d.success && d.data?.length) setSlides(d.data); else setSlides(FALLBACK); })
      .catch(() => setSlides(FALLBACK));
  }, []);

  const SLIDES = slides.length ? slides : FALLBACK;

  const go = (i: number, direction: number) => {
    setDir(direction);
    setCurrent((i + SLIDES.length) % SLIDES.length);
    resetTimer();
  };
  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => { setDir(1); setCurrent(c => (c + 1) % SLIDES.length); }, 5500);
  };
  useEffect(() => { resetTimer(); return () => { if (timerRef.current) clearInterval(timerRef.current); }; }, [SLIDES.length]);

  const slide = SLIDES[current] ?? SLIDES[0];
  if (!slide) return null;

  const slideKey = slide._id ?? slide.id ?? current;

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? '-20%' : '20%', opacity: 0, scale: 0.97 }),
  };

  return (
    <section className="relative h-[70vh] min-h-[500px] overflow-hidden bg-[#050505]">
      <AnimatePresence custom={dir} mode="popLayout">
        <motion.div
          key={String(slideKey)}
          custom={dir}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.85, ease: [0.32, 0, 0.12, 1] }}
          className="absolute inset-0"
        >
          <img src={slide.img} alt={slide.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <AnimatePresence mode="wait">
            <motion.div key={String(slideKey) + '-text'}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.16,1,0.3,1] }}
              className="max-w-xl"
            >
              <motion.span
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase mb-5"
                style={{ color: slide.accent }}
              >
                <span className="w-6 h-px" style={{ background: slide.accent }} />
                {slide.label}
              </motion.span>

              <motion.h2
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="text-4xl md:text-6xl font-light text-white leading-tight mb-1"
              >
                {slide.title}
              </motion.h2>
              <motion.h2
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="text-4xl md:text-6xl font-bold leading-tight mb-5 gold-text"
              >
                {slide.subtitle}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
                className="text-white/60 text-base mb-8 leading-relaxed"
              >
                {slide.desc}
              </motion.p>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <Link href={slide.href} className="btn-gold inline-flex items-center gap-2 text-xs">
                  {slide.cta} <ArrowRight size={14} />
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-white/5 z-20">
        <motion.div
          key={current}
          className="h-full bg-[#c9a96e]"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 5.5, ease: 'linear' }}
        />
      </div>

      <button onClick={() => go(current - 1, -1)}
        className="absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 glass rounded-full flex items-center justify-center text-white/50 hover:text-[#c9a96e] hover:border-[#c9a96e]/30 transition-all">
        <ArrowLeft size={16} />
      </button>
      <button onClick={() => go(current + 1, 1)}
        className="absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 glass rounded-full flex items-center justify-center text-white/50 hover:text-[#c9a96e] hover:border-[#c9a96e]/30 transition-all">
        <ArrowRight size={16} />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => go(i, i > current ? 1 : -1)}
            className={`rounded-full transition-all duration-400 ${i === current ? 'w-6 h-1.5 bg-[#c9a96e]' : 'w-1.5 h-1.5 bg-white/20 hover:bg-white/50'}`} />
        ))}
      </div>
    </section>
  );
}
