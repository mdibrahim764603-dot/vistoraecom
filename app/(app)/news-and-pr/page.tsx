import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Newspaper, Award, Building2, Mail } from 'lucide-react';

const PRESS_ITEMS = [
  {
    icon: Building2,
    type: 'Showroom Update',
    date: 'December 2026',
    title: 'VISTORA Expands Curated Luxury Bathware & Kitchenware Experience in Dhaka',
    summary: 'Featuring live product demonstrations, dedicated architectural consultations, and expanded collections of modern basins, showers, and kitchen appliances.',
  },
  {
    icon: Award,
    type: 'Brand Milestone',
    date: 'November 2026',
    title: 'Nationwide Delivery & Certified Installation Network Reaches 12 Major Cities',
    summary: 'Homeowners, developers, and interior architects across Bangladesh now have access to VISTORA delivery, installation, and dedicated after-sales service.',
  },
  {
    icon: Newspaper,
    type: 'Press Release',
    date: 'October 2026',
    title: 'Introducing Next-Generation Water-Saving Sanitaryware Lineup',
    summary: 'Combining contemporary European-inspired aesthetics with eco-efficient flushing and durable ceramic glazing tailored for modern residential and commercial spaces.',
  },
];

export default function NewsAndPrPage() {
  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80"
          alt="News and PR"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/25" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c9a96e]/60" />
            <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">Media Center</span>
            <div className="h-px w-10 bg-[#c9a96e]/60" />
          </div>
          <h1 className="text-white text-4xl md:text-6xl font-light">
            News &amp; <span className="text-[#c9a96e] font-bold">PR</span>
          </h1>
          <p className="text-white/60 mt-4 max-w-xl text-sm md:text-base">
            Official announcements, press releases, milestones, and media coverage from VISTORA SANITARYWARE.
          </p>
        </div>
      </div>

      {/* Press list */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="space-y-6">
          {PRESS_ITEMS.map((item) => (
            <div
              key={item.title}
              className="bg-t-elevated border border-t-border rounded-2xl p-7 md:p-8 hover:border-[#c9a96e]/30 transition-all duration-300 flex flex-col md:flex-row gap-6 items-start"
            >
              <div className="w-12 h-12 rounded-xl bg-[#c9a96e]/10 flex items-center justify-center shrink-0">
                <item.icon size={22} className="text-[#c9a96e]" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="text-[11px] font-semibold tracking-wider uppercase bg-[#c9a96e]/15 text-[#c9a96e] px-3 py-0.5 rounded-full">
                    {item.type}
                  </span>
                  <span className="text-xs text-t-muted">{item.date}</span>
                </div>
                <h2 className="text-t-primary text-xl font-semibold mb-2">{item.title}</h2>
                <p className="text-t-secondary text-sm leading-relaxed">{item.summary}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Media Inquiry CTA */}
        <div className="mt-16 bg-t-surface border border-[#c9a96e]/20 rounded-2xl p-8 md:p-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#c9a96e]/10 flex items-center justify-center mx-auto mb-5">
            <Mail size={22} className="text-[#c9a96e]" />
          </div>
          <h3 className="text-t-primary text-2xl md:text-3xl font-light mb-3">
            Media &amp; Partnership Inquiries
          </h3>
          <p className="text-t-secondary text-sm max-w-lg mx-auto mb-8">
            For press kits, brand collaborations, architectural partnerships, or event coverage, connect with our corporate communications team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/about"
              className="px-8 py-3.5 bg-[#c9a96e] text-black text-sm font-bold tracking-widest uppercase hover:bg-[#e0c080] transition-colors rounded-sm"
            >
              Contact VISTORA
            </Link>
            <Link
              href="/services"
              className="px-8 py-3.5 border border-white/15 text-t-primary text-sm font-medium tracking-wider uppercase hover:border-[#c9a96e]/50 hover:text-[#c9a96e] transition-colors rounded-sm"
            >
              Our Services
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
