'use client';
import { useEffect, useState } from 'react';

interface MarqueeItem { name: string; link: string; }

const DEFAULT_ITEMS: MarqueeItem[] = [
  { name: 'BATHWARE', link: '/category/bathware' },
  { name: 'KITCHENWARE', link: '/category/kitchenware' },
  { name: 'SANITARYWARE', link: '/category/commode' },
  { name: 'SHOWER', link: '/category/showers' },
  { name: 'FAUCETS', link: '/category/faucets' },
  { name: 'TILES', link: '/category/tiles' },
];

export default function MarqueeSection() {
  const [items, setItems] = useState<MarqueeItem[]>(DEFAULT_ITEMS);
  const [speed, setSpeed] = useState(30);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    fetch('/api/marquee-config')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          setEnabled(d.data.enabled);
          if (d.data.items?.length) setItems(d.data.items);
          if (d.data.speed) setSpeed(d.data.speed);
        }
      })
      .catch(() => {});
  }, []);

  if (!enabled) return null;

  const baseItems = items.length < 8 ? [...items, ...items] : items;
  const doubled = [...baseItems, ...baseItems];

  const itemEl = (item: MarqueeItem, i: number) => {
    const inner = (
      <>
        <span className="text-t-primary group-hover:text-[#c9a96e] transition-colors duration-300">
          {item.name}
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#c9a96e] shadow-[0_0_8px_rgba(201,169,110,0.65)] inline-block shrink-0" />
      </>
    );
    const base = 'group text-sm md:text-base font-semibold tracking-[0.28em] uppercase transition-colors duration-300 flex items-center gap-14';
    return item.link ? (
      <a key={i} href={item.link} className={`${base} cursor-pointer`}>{inner}</a>
    ) : (
      <span key={i} className={`${base} cursor-default`}>{inner}</span>
    );
  };

  return (
    <section className="relative py-7 bg-t-elevated border-y border-[#c9a96e]/25 overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-28 bg-gradient-to-r from-t-elevated to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-28 bg-gradient-to-l from-t-elevated to-transparent z-10" />
      <div className="flex">
        <div
          className="marquee-track flex gap-14 whitespace-nowrap items-center hover:[animation-play-state:paused]"
          style={{ animationDuration: `${speed}s` }}
        >
          {doubled.map((item, i) => itemEl(item, i))}
        </div>
      </div>
    </section>
  );
}