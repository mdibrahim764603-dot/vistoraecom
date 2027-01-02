'use client';
import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const HERO_VIDEO_SRC = '/videos/vistora-brand-film.mp4';

export default function HeroSection() {
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {});
  }, []);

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

  return (
    <section className="relative w-full aspect-video bg-[#0a0a0a] overflow-hidden">
      <video
        ref={videoRef}
        src={HERO_VIDEO_SRC}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="auto"
        className="w-full h-full object-cover block"
      />

      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute cover video' : 'Mute cover video'}
        aria-pressed={!isMuted}
        className="absolute bottom-2 right-2 md:bottom-6 md:right-20 z-20 w-7 h-7 md:w-10 md:h-10 rounded-full bg-black/35 md:bg-black/60 backdrop-blur-sm md:backdrop-blur-md border border-[#c9a96e]/25 md:border-[#c9a96e]/45 flex items-center justify-center text-[#c9a96e]/75 md:text-[#c9a96e] hover:bg-black/85 hover:border-[#c9a96e] transition-all"
      >
        {isMuted ? <VolumeX className="w-3.5 h-3.5 md:w-[18px] md:h-[18px]" /> : <Volume2 className="w-3.5 h-3.5 md:w-[18px] md:h-[18px]" />}
      </button>
    </section>
  );
}
