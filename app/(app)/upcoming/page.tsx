import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Sparkles, Clock, Bell } from 'lucide-react';

const UPCOMING_RELEASES = [
  {
    category: 'Smart Bathware',
    title: 'Intelligent Sensor Commodes — 2026 Series',
    eta: 'Arriving Soon',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=900&q=80',
    desc: 'Touchless auto-lid, heated ceramic seating, dual-flush eco technology, and minimalist matte finishes engineered for modern luxury homes.',
  },
  {
    category: 'Kitchen Innovation',
    title: 'Whisper-Quiet Chimney Hoods & Built-in Hobs',
    eta: 'Next Release',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80',
    desc: 'High-suction brushless motor hoods paired with tempered-glass multi-burner hobs designed for contemporary Bangladeshi kitchens.',
  },
  {
    category: 'Architectural Tiles',
    title: 'Large-Format Italian-Inspired Porcelain Slabs',
    eta: 'Pre-Order Opening',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80',
    desc: 'Book-matched marble veining in matte and satin finishes for seamless bathroom walls, living rooms, and commercial lobbies.',
  },
];

export default function UpcomingPage() {
  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=1600&q=80"
          alt="Upcoming Collection"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/25" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c9a96e]/60" />
            <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">Preview</span>
            <div className="h-px w-10 bg-[#c9a96e]/60" />
          </div>
          <h1 className="text-white text-4xl md:text-6xl font-light">
            Upcoming <span className="text-[#c9a96e] font-bold">Collection</span>
          </h1>
          <p className="text-white/60 mt-4 max-w-xl text-sm md:text-base">
            A first look at the next generation of luxury bathware, kitchenware, and architectural surfaces coming soon to VISTORA.
          </p>
        </div>
      </div>

      {/* Upcoming Grid */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-7">
          {UPCOMING_RELEASES.map((item) => (
            <div
              key={item.title}
              className="bg-t-elevated border border-t-border rounded-2xl overflow-hidden hover:border-[#c9a96e]/30 transition-all duration-300 group flex flex-col"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase bg-black/70 backdrop-blur-md text-[#c9a96e] border border-[#c9a96e]/30 px-3 py-1 rounded-full">
                  <Clock size={12} /> {item.eta}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <span className="text-[#c9a96e] text-xs tracking-[0.2em] uppercase mb-2 flex items-center gap-1.5">
                  <Sparkles size={12} /> {item.category}
                </span>
                <h2 className="text-t-primary text-lg font-semibold mb-3">{item.title}</h2>
                <p className="text-t-secondary text-sm leading-relaxed flex-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 bg-t-surface border border-[#c9a96e]/20 rounded-2xl p-8 md:p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#c9a96e]/10 flex items-center justify-center mx-auto mb-5">
            <Bell size={22} className="text-[#c9a96e]" />
          </div>
          <h3 className="text-t-primary text-2xl md:text-3xl font-light mb-3">
            Want early access or showroom pre-booking?
          </h3>
          <p className="text-t-secondary text-sm max-w-lg mx-auto mb-8">
            Explore our in-stock products today or talk to our team to reserve upcoming luxury editions for your project.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="px-8 py-3.5 bg-[#c9a96e] text-black text-sm font-bold tracking-widest uppercase hover:bg-[#e0c080] transition-colors rounded-sm"
            >
              Explore Current Collection
            </Link>
            <Link
              href="/about"
              className="px-8 py-3.5 border border-white/15 text-t-primary text-sm font-medium tracking-wider uppercase hover:border-[#c9a96e]/50 hover:text-[#c9a96e] transition-colors rounded-sm"
            >
              Contact Showroom
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
