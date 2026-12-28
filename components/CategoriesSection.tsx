'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Card3D from './Card3D';
import { ArrowRight } from 'lucide-react';

const DEFAULT_CATEGORIES = [
  { _id: '1', name: 'Bathware',     slug: 'bathware',     image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80', description: 'Luxury bath solutions' },
  { _id: '2', name: 'Kitchenware',  slug: 'kitchenware',  image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80', description: 'Premium kitchen essentials' },
  { _id: '3', name: 'Tiles',        slug: 'tiles',        image: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=800&q=80', description: 'Designer floor & wall tiles' },
  { _id: '4', name: 'Sanitaryware', slug: 'sanitaryware', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80', description: 'Modern sanitary solutions' },
  { _id: '5', name: 'Showers',      slug: 'showers',      image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&q=80', description: 'Rain & steam shower systems' },
  { _id: '6', name: 'Faucets',      slug: 'faucets',      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80', description: 'Precision-engineered taps' },
];

interface Category { _id: string; name: string; slug: string; image: string; description: string; }

export default function CategoriesSection() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(d => {
      if (d.success && d.data?.length) setCategories(d.data);
    }).catch(() => {});
  }, []);

  return (
    <section id="categories" className="py-24 bg-t-surface relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-24 bg-gradient-to-b from-transparent to-[#c9a96e]/30" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="reveal flex items-center justify-center gap-4 mb-4">
            <div className="line-expand h-px bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Collections</span>
            <div className="line-expand h-px bg-[#c9a96e]/50" />
          </div>
          <h2 className="reveal from-up text-4xl md:text-5xl font-light text-t-primary mb-4">
            Explore by <span className="gold-text font-bold">Category</span>
          </h2>
          <p className="reveal delay-200 text-t-muted max-w-xl mx-auto">
            Discover our curated range of premium home solutions, each category handpicked for quality and design excellence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat, i) => (
            <div key={cat._id} className={`reveal delay-${(i % 4) * 100} ${i === 0 ? 'md:row-span-2' : ''}`}>
              <Link href={`/category/${cat.slug}`} className="block h-full">
                <Card3D className="group relative overflow-hidden rounded-2xl bg-t-card cursor-pointer h-full" intensity={8}>
                  <div className={`img-zoom ${i === 0 ? 'h-96 md:h-full min-h-[400px]' : 'h-56'}`}>
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=800&q=80`; }}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-0 bg-[#c9a96e]/0 group-hover:bg-[#c9a96e]/5 transition-all duration-500" />

                  <div className="absolute bottom-0 left-0 right-0 p-6 card-3d-inner">
                    <p className="text-[#c9a96e] text-xs tracking-widest uppercase mb-1">{cat.description}</p>
                    <div className="flex items-end justify-between">
                      <h3 className="text-t-primary font-bold text-2xl">{cat.name}</h3>
                      <div className="w-9 h-9 rounded-full border border-[#c9a96e]/40 flex items-center justify-center text-[#c9a96e] group-hover:bg-[#c9a96e] group-hover:text-black transition-all duration-300">
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  </div>
                </Card3D>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
