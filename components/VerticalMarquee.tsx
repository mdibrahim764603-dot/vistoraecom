'use client';
import { useEffect, useState } from 'react';

interface Item { _id?: string; img: string; label: string; cat: string; link?: string; column?: number; }

const FALLBACK_COL1: Item[] = [
  { img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=80', label: 'Freestanding Tub', cat: 'Bathware' },
  { img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', label: 'Mosaic Tiles', cat: 'Tiles' },
  { img: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=400&q=80', label: 'Modern Basin', cat: 'Sanitaryware' },
  { img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80', label: 'Kitchen Sink', cat: 'Kitchenware' },
  { img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80', label: 'Glass Shower', cat: 'Showers' },
];
const FALLBACK_COL2: Item[] = [
  { img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80', label: 'Gold Faucet', cat: 'Faucets' },
  { img: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=400&q=80', label: 'Marble Floor', cat: 'Tiles' },
  { img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&q=80', label: 'Smart Toilet', cat: 'Sanitaryware' },
  { img: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=400&q=80', label: 'Rain Shower', cat: 'Showers' },
  { img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80', label: 'Towel Rail', cat: 'Bathware' },
];
const FALLBACK_COL3: Item[] = [
  { img: 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=400&q=80', label: 'Stone Basin', cat: 'Sanitaryware' },
  { img: 'https://images.unsplash.com/photo-1601084881623-cdf9a8ea242c?w=400&q=80', label: 'Hexagon Tiles', cat: 'Tiles' },
  { img: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=80', label: 'Spa Bath', cat: 'Bathware' },
  { img: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80', label: 'Mixer Tap', cat: 'Faucets' },
  { img: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&q=80', label: 'Frameless Shower', cat: 'Showers' },
];

function Column({ items, dir, speed = 25 }: { items: Item[]; dir: 'up' | 'down'; speed?: number }) {
  const doubled = [...items, ...items, ...items];
  const animClass = dir === 'up' ? 'marquee-col-up' : 'marquee-col-down';
  const style = { '--col-speed': `${speed}s` } as React.CSSProperties;

  return (
    <div className="overflow-hidden flex-1 h-[640px] relative">
      <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-t-bg to-transparent z-10 pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-t-bg to-transparent z-10 pointer-events-none" />
      <div className={`${animClass} flex flex-col gap-4`} style={style}>
        {doubled.map((item, i) => (
          <div
            key={i}
            onClick={item.link ? () => { window.location.href = item.link!; } : undefined}
            className={`group relative rounded-xl overflow-hidden flex-shrink-0 ${item.link ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <img
              src={item.img}
              alt={item.label}
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-700"
              onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400&q=80'; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <p className="text-[#c9a96e] text-[10px] tracking-widest uppercase">{item.cat}</p>
              <p className="text-t-primary text-sm font-medium">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function VerticalMarquee() {
  const [col1, setCol1] = useState<Item[]>([]);
  const [col2, setCol2] = useState<Item[]>([]);
  const [col3, setCol3] = useState<Item[]>([]);

  useEffect(() => {
    fetch('/api/collection')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.length) {
          const all: Item[] = d.data;
          const c1 = all.filter(i => i.column === 1);
          const c2 = all.filter(i => i.column === 2);
          const c3 = all.filter(i => i.column === 3);
          setCol1(c1.length ? c1 : FALLBACK_COL1);
          setCol2(c2.length ? c2 : FALLBACK_COL2);
          setCol3(c3.length ? c3 : FALLBACK_COL3);
        } else {
          setCol1(FALLBACK_COL1);
          setCol2(FALLBACK_COL2);
          setCol3(FALLBACK_COL3);
        }
      })
      .catch(() => {
        setCol1(FALLBACK_COL1);
        setCol2(FALLBACK_COL2);
        setCol3(FALLBACK_COL3);
      });
  }, []);

  const C1 = col1.length ? col1 : FALLBACK_COL1;
  const C2 = col2.length ? col2 : FALLBACK_COL2;
  const C3 = col3.length ? col3 : FALLBACK_COL3;

  return (
    <section className="py-20 bg-t-bg overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="reveal flex items-center gap-3 mb-3">
              <div className="w-8 h-px bg-[#c9a96e]" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">The Collection</span>
            </div>
            <h2 className="reveal from-left text-4xl md:text-5xl font-light text-t-primary">
              Crafted for <span className="gold-text font-bold">Every Space</span>
            </h2>
          </div>
          <p className="reveal from-right text-t-muted max-w-sm text-sm leading-relaxed">
            2000+ premium products across 6 categories — from minimalist to maximal, find your signature style.
          </p>
        </div>

        <div className="flex gap-4">
          <Column items={C1} dir="up" speed={28} />
          <Column items={C2} dir="down" speed={22} />
          <Column items={C3} dir="up" speed={32} />
        </div>
      </div>
    </section>
  );
}
