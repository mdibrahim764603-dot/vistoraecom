import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import { Truck, Wrench, HeadphonesIcon, ShieldCheck, PenTool, RotateCcw } from 'lucide-react';

const SERVICES = [
  {
    icon: PenTool,
    title: 'Design Consultation',
    desc: 'Our expert designers will help you plan the perfect bathroom or kitchen space — from product selection to layout. Free consultation for all orders above ৳50,000.',
    badge: 'Free',
  },
  {
    icon: Truck,
    title: 'Nationwide Delivery',
    desc: 'We deliver across Bangladesh. Dhaka orders arrive within 48 hours; other cities within 5–7 working days. All items are carefully packed to prevent transit damage.',
    badge: null,
  },
  {
    icon: Wrench,
    title: 'Professional Installation',
    desc: 'Our certified installation team handles everything — plumbing, tiling, fixture fitting, and finishing touches. We work with trained professionals across 12 cities.',
    badge: null,
  },
  {
    icon: ShieldCheck,
    title: 'Warranty & After-Sales',
    desc: 'All products come with manufacturer warranty (1–5 years depending on brand). Our after-sales team is available 6 days a week to handle any claims or queries.',
    badge: 'Guaranteed',
  },
  {
    icon: HeadphonesIcon,
    title: 'Dedicated Support',
    desc: 'Call, WhatsApp, or email us — a product specialist is always available to help with technical questions, spare parts, or troubleshooting.',
    badge: null,
  },
  {
    icon: RotateCcw,
    title: 'Returns & Exchange',
    desc: 'Not satisfied? We offer a 7-day hassle-free return on unused products in original packaging. Exchanges can be arranged within 14 days of delivery.',
    badge: null,
  },
];

const PROCESS = [
  { step: '01', title: 'Browse & Select', desc: 'Explore our collection online or visit our Dhaka showroom to find your perfect products.' },
  { step: '02', title: 'Free Consultation', desc: 'Speak to our design team for tailored recommendations based on your space and budget.' },
  { step: '03', title: 'Order & Confirm', desc: 'Place your order online or in-store. Our team confirms stock and delivery timeline within 24 hours.' },
  { step: '04', title: 'Delivery & Install', desc: 'We deliver on time and our certified team installs everything to the highest standard.' },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600&q=80"
          alt="Services"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c9a96e]/60" />
            <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">What We Offer</span>
            <div className="h-px w-10 bg-[#c9a96e]/60" />
          </div>
          <h1 className="text-white text-4xl md:text-6xl font-light">
            Our <span className="text-[#c9a96e] font-bold">Services</span>
          </h1>
          <p className="text-white/50 mt-4 max-w-xl text-sm md:text-base">
            End-to-end support — from product selection to installation and beyond.
          </p>
        </div>
      </div>

      {/* Services grid */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8 bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Everything Included</span>
            <div className="h-px w-8 bg-[#c9a96e]/50" />
          </div>
          <h2 className="text-t-primary text-3xl font-light">We handle it all, so you don't have to</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((s) => (
            <div key={s.title} className="bg-t-elevated border border-t-border rounded-2xl p-7 hover:border-[#c9a96e]/20 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#c9a96e]/3 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-[#c9a96e]/8 transition-colors" />
              {s.badge && (
                <span className="absolute top-5 right-5 text-[10px] bg-[#c9a96e]/20 text-[#c9a96e] px-2.5 py-0.5 rounded-full font-medium">
                  {s.badge}
                </span>
              )}
              <div className="w-12 h-12 bg-[#c9a96e]/10 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#c9a96e]/20 transition-colors">
                <s.icon size={22} className="text-[#c9a96e]" />
              </div>
              <h3 className="text-t-primary font-semibold mb-3">{s.title}</h3>
              <p className="text-t-muted text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-t-surface border-y border-t-border py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-[#c9a96e]/50" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">How It Works</span>
              <div className="h-px w-8 bg-[#c9a96e]/50" />
            </div>
            <h2 className="text-t-primary text-3xl font-light">Simple, seamless, stress-free</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS.map((p, i) => (
              <div key={p.step} className="relative">
                {i < PROCESS.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-[#c9a96e]/15 z-0" style={{ width: 'calc(100% - 3rem)', left: 'calc(50% + 1.5rem)' }} />
                )}
                <div className="bg-t-card border border-t-border rounded-2xl p-6 text-center relative z-10">
                  <div className="w-12 h-12 bg-[#c9a96e]/10 border border-[#c9a96e]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-[#c9a96e] font-bold text-sm">{p.step}</span>
                  </div>
                  <h3 className="text-t-primary font-medium text-sm mb-2">{p.title}</h3>
                  <p className="text-t-faint text-xs leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <div className="flex items-center justify-center gap-3 mb-5">
          <div className="h-px w-8 bg-[#c9a96e]/50" />
          <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Get Started</span>
          <div className="h-px w-8 bg-[#c9a96e]/50" />
        </div>
        <h2 className="text-t-primary text-3xl md:text-4xl font-light mb-4">
          Ready to transform your space?
        </h2>
        <p className="text-t-muted text-sm mb-10 max-w-xl mx-auto">
          Browse our collection or reach out to our team for a free consultation. We're here to help you every step of the way.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/products"
            className="px-8 py-3.5 bg-[#c9a96e] text-black text-sm font-bold tracking-widest uppercase hover:bg-[#e0c080] transition-colors rounded-sm"
          >
            Shop Now
          </Link>
          <Link
            href="/about"
            className="px-8 py-3.5 border border-white/15 text-t-secondary text-sm font-medium tracking-wider uppercase hover:border-[#c9a96e]/50 hover:text-[#c9a96e] transition-colors rounded-sm"
          >
            Learn About Us
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
