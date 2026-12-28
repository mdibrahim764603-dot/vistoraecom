'use client';
import { useEffect, useRef, useState } from 'react';

interface StatItem { value: number; suffix: string; label: string; }

const DEFAULT_STATS: StatItem[] = [
  { value: 20000, suffix: '+', label: 'Happy Customers' },
  { value: 12,    suffix: '+', label: 'Years of Excellence' },
  { value: 500,   suffix: '+', label: 'Products Available' },
  { value: 64,    suffix: '',  label: 'Districts Delivery & Service' },
];
const DEFAULT_BG = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80';

function Counter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = 0;
        const duration = 2000;
        const step = target / (duration / 16);
        const timer = setInterval(() => {
          start += step;
          if (start >= target) { setCount(target); clearInterval(timer); }
          else setCount(Math.floor(start));
        }, 16);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {count >= 1000 ? (count >= 10000 ? Math.floor(count / 1000) + 'K' : count.toLocaleString()) : count}
      {suffix}
    </span>
  );
}

export default function StatsSection() {
  const [stats, setStats]   = useState<StatItem[]>(DEFAULT_STATS);
  const [bg, setBg]         = useState(DEFAULT_BG);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    fetch('/api/stats-config')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setEnabled(d.data.enabled);
          if (d.data.stats?.length)       setStats(d.data.stats);
          if (d.data.backgroundImage)     setBg(d.data.backgroundImage);
        }
      })
      .catch(() => {});
  }, []);

  if (!enabled) return null;

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0">
        <img src={bg} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/40" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 divide-x-0 lg:divide-x divide-t-border">
          {stats.map((stat, i) => (
            <div key={stat.label} className={`reveal scale-in delay-${i * 100} text-center px-8 py-4 relative`}>
              <div className="absolute inset-0 bg-gradient-to-b from-[#c9a96e]/5 to-transparent opacity-0 group-hover:opacity-100" />
              <div className="text-5xl md:text-6xl font-bold gold-text mb-3">
                <Counter target={stat.value} suffix={stat.suffix} />
              </div>
              <div className="w-8 h-px bg-[#c9a96e]/50 mx-auto mb-3" />
              <p className="text-t-secondary text-sm tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
