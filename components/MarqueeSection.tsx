'use client';
import { useEffect, useState } from 'react';

interface MarqueeItem { name: string; link: string; }

const DEFAULT_ITEMS: MarqueeItem[] = [
  'GROHE', 'KOHLER', 'TOTO', 'HANSGROHE', 'LAUFEN',
  'VILLEROY & BOCH', 'ROCA', 'DURAVIT', 'PORCELANOSA', 'GEBERIT',
].map(name => ({ name, link: '' }));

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

  const doubled = [...items, ...items];

  const itemEl = (item: MarqueeItem, i: number) => {
    const inner = (
      <>
        {item.name}
        <span className="w-1 h-1 rounded-full bg-[#c9a96e]/30 inline-block" />
      </>
    );
    const base = 'text-t-faint text-sm font-bold tracking-[0.3em] uppercase hover:text-[#c9a96e] transition-colors flex items-center gap-16';
    return item.link ? (
      <a key={i} href={item.link} className={`${base} cursor-pointer`}>{inner}</a>
    ) : (
      <span key={i} className={`${base} cursor-default`}>{inner}</span>
    );
  };

  return (
    <section className="py-8 bg-t-elevated border-y border-t-border overflow-hidden">
      <div className="flex">
        <div className="marquee-track flex gap-16 whitespace-nowrap items-center" style={{ animationDuration: `${speed}s` }}>
          {doubled.map((item, i) => itemEl(item, i))}
        </div>
      </div>
    </section>
  );
}
