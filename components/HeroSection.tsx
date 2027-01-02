'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Volume2, VolumeX } from 'lucide-react';

const HERO_VIDEO_SRC = '/videos/vistora-brand-film.mp4';

const DEFAULT_SLIDES = [
  {
    _id: '1',
    title: 'Redefine Your',
    subtitle: 'Bathroom Experience',
    description: 'Premium Swiss-quality bathware crafted for the modern home.',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1920&q=90',
    ctaText: 'Shop Bathware',
    ctaLink: '#categories',
    btn2Text: 'New Arrival',
    btn2Link: '/products?new=true',
  },
  {
    _id: '2',
    title: 'Elevate Your',
    subtitle: 'Kitchen Space',
    description: 'Discover kitchenware that blends form and function seamlessly.',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1920&q=90',
    ctaText: 'Shop Kitchenware',
    ctaLink: '#categories',
    btn2Text: 'New Arrival',
    btn2Link: '/products?new=true',
  },
  {
    _id: '3',
    title: 'Luxury Tiles',
    subtitle: 'For Every Surface',
    description: 'Transform spaces with our curated collection of premium tiles.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=90',
    ctaText: 'Explore Tiles',
    ctaLink: '#categories',
    btn2Text: 'New Arrival',
    btn2Link: '/products?new=true',
  },
];

interface Slide {
  _id: string; title: string; subtitle: string;
  description: string; image: string;
  ctaText: string; ctaLink: string;
  btn2Text: string; btn2Link: string;
}

export default function HeroSection() {
  const [slides, setSlides] = useState<Slide[]>(DEFAULT_SLIDES);
  const [current, setCurrent] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetch('/api/hero').then(r => r.json()).then(d => {
      if (d.success && d.data?.length) setSlides(d.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {});
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % slides.length), 6000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [slides.length]);

  const goTo = (i: number) => {
    setCurrent((i + slides.length) % slides.length);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % slides.length), 6000);
  };

  const toggleMute = () => {
    const el = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (el) {
      el.muted = nextMuted;
      if (el.paused) {
        el.play().catch(() => {});
      }
    }
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  };

  const slide = slides[current];

  return (
    <section
      ref={heroRef}
      onMouseMove={onMouseMove}
      className="relative h-screen min-h-[600px] overflow-hidden bg-[#0a0a0a]"
    >
      {/* Full-bleed looping brand film cover video */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          autoPlay
          muted={isMuted}
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/20" />
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="float absolute top-1/4 right-1/4 w-64 h-64 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)',
            filter: 'blur(40px)',
            transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)`,
          }}
        />
        <div className="float absolute bottom-1/3 right-1/3 w-96 h-96 rounded-full"
          style={{
            animationDelay: '-3s',
            background: 'radial-gradient(circle, rgba(201,169,110,0.05) 0%, transparent 70%)',
            filter: 'blur(60px)',
            transform: `translate(${mousePos.x * 15}px, ${mousePos.y * 15}px)`,
          }}
        />
      </div>

      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide._id + '-text'}
              initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -40, filter: 'blur(10px)' }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="flex items-center gap-3 mb-6"
              >
                <div className="w-10 h-px bg-[#c9a96e]" />
                <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase font-medium">Premium Collection</span>
              </motion.div>

              <h1 className="text-5xl md:text-7xl font-light text-white leading-none mb-3">
                {slide.title}
              </h1>
              <h1 className="text-5xl md:text-7xl font-bold leading-none mb-6 gold-text">
                {slide.subtitle}
              </h1>

              <p className="text-white/60 text-lg mb-10 leading-relaxed max-w-lg">
                {slide.description}
              </p>

              <div className="flex gap-4 flex-wrap">
                <a href={slide.ctaLink} className="btn-gold flex items-center gap-2">
                  {slide.ctaText} <ArrowRight size={14} />
                </a>
                {(slide.btn2Text || 'New Arrival') && (
                  <a href={slide.btn2Link || '/products?new=true'} className="btn-outline">
                    {slide.btn2Text || 'New Arrival'}
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`transition-all duration-500 rounded-full ${
              i === current
                ? 'w-8 h-2 bg-[#c9a96e]'
                : 'w-2 h-2 bg-white/30 hover:bg-white/60'
            }`}
          />
        ))}
      </div>

      <button onClick={() => goTo(current - 1)}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 glass rounded-full flex items-center justify-center text-white/60 hover:text-[#c9a96e] hover:border-[#c9a96e]/30 transition-all">
        <ChevronLeft size={18} />
      </button>
      <button onClick={() => goTo(current + 1)}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 glass rounded-full flex items-center justify-center text-white/60 hover:text-[#c9a96e] hover:border-[#c9a96e]/30 transition-all">
        <ChevronRight size={18} />
      </button>

      <div className="absolute bottom-4 right-16 md:right-20 z-20 flex items-center gap-3">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute cover video' : 'Mute cover video'}
          aria-pressed={!isMuted}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-[#c9a96e]/40 text-white/85 text-xs font-medium tracking-wide hover:bg-black/85 hover:border-[#c9a96e] transition-all"
        >
          {isMuted ? (
            <>
              <VolumeX size={14} className="text-[#c9a96e]" />
              <span className="hidden sm:inline">Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 size={14} className="text-[#c9a96e]" />
              <span className="hidden sm:inline">Sound On</span>
            </>
          )}
        </button>
        <span className="text-white/40 text-sm font-mono">
          {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </span>
      </div>

      <div className="absolute bottom-10 left-6 z-20 flex flex-col items-center gap-2">
        <div className="w-px h-12 bg-gradient-to-b from-[#c9a96e] to-transparent animate-pulse" />
        <span className="text-[#c9a96e]/60 text-[10px] tracking-[0.3em] uppercase rotate-90 origin-center mt-4">Scroll</span>
      </div>
    </section>
  );
}
