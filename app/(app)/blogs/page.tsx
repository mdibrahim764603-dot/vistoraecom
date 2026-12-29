import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

const BLOG_POSTS = [
  {
    tag: 'Bathware Guide',
    title: 'Wall-Hung vs. One-Piece Commode: Which Fits Your Bathroom Best?',
    date: 'December 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=80',
    excerpt: 'Compare space efficiency, concealed cistern maintenance, load capacity, and luxury aesthetics before choosing fixtures for your renovation.',
    href: '/products',
  },
  {
    tag: 'Kitchen Design',
    title: 'How to Pair a Chimney Hood and Built-in Burner for Smoke-Free Cooking',
    date: 'December 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80',
    excerpt: 'Learn how suction capacity, mounting height, and baffle filters keep Bangladeshi kitchens spotless and odor-free.',
    href: '/category/kitchenware',
  },
  {
    tag: 'Interior Inspiration',
    title: 'Creating a 5-Star Hotel Shower Experience at Home',
    date: 'November 2026',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=900&q=80',
    excerpt: 'From thermostatic rain shower panels to warm ambient lighting and anti-slip tiles — key details that elevate everyday comfort.',
    href: '/category/bathware',
  },
  {
    tag: 'Tiles & Surfaces',
    title: 'Matte vs. Glossy Porcelain Tiles: Practical Tips for Wet Zones',
    date: 'November 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
    excerpt: 'Balance safety, stain resistance, and visual depth across floors, shower niches, and kitchen backsplashes.',
    href: '/category/tiles',
  },
];

export default function BlogsPage() {
  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1618221469555-7f3ad97540d6?w=1600&q=80"
          alt="VISTORA Blogs"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/25" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c9a96e]/60" />
            <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">Journal & Guides</span>
            <div className="h-px w-10 bg-[#c9a96e]/60" />
          </div>
          <h1 className="text-white text-4xl md:text-6xl font-light">
            VISTORA <span className="text-[#c9a96e] font-bold">Blogs</span>
          </h1>
          <p className="text-white/60 mt-4 max-w-xl text-sm md:text-base">
            Curated design insights, product buying guides, and modern home inspiration from our specialists.
          </p>
        </div>
      </div>

      {/* Articles Grid */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-8">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.title}
              className="bg-t-elevated border border-t-border rounded-2xl overflow-hidden hover:border-[#c9a96e]/30 transition-all duration-300 group flex flex-col"
            >
              <div className="relative h-60 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-4 left-4 text-[11px] font-semibold tracking-wider uppercase bg-black/75 backdrop-blur-md text-[#c9a96e] border border-[#c9a96e]/30 px-3 py-1 rounded-full">
                  {post.tag}
                </span>
              </div>
              <div className="p-7 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-xs text-t-muted mb-3">
                  <span className="flex items-center gap-1.5"><Calendar size={12} className="text-[#c9a96e]" /> {post.date}</span>
                  <span className="flex items-center gap-1.5"><Clock size={12} className="text-[#c9a96e]" /> {post.readTime}</span>
                </div>
                <h2 className="text-t-primary text-xl font-semibold mb-3 group-hover:text-[#c9a96e] transition-colors">
                  {post.title}
                </h2>
                <p className="text-t-secondary text-sm leading-relaxed flex-1 mb-6">
                  {post.excerpt}
                </p>
                <Link
                  href={post.href}
                  className="inline-flex items-center gap-2 text-[#c9a96e] text-xs font-semibold tracking-widest uppercase hover:gap-3 transition-all"
                >
                  Explore Related Collection <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
