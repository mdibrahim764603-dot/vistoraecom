'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Award, Users, Globe, Wrench, MapPin, Phone, Mail, Send, Check } from 'lucide-react';

interface AboutData {
  heroImage: string;
  heroTitle: string;
  heroDescription: string;
  image: string;
  statNumber: string;
  statLabel: string;
  heading1: string;
  heading2: string;
  description1: string;
  description2: string;
  points: string[];
  mapEmbedUrl: string;
}

interface FooterData {
  address: string;
  phone: string;
  email: string;
}

const DEFAULTS: AboutData = {
  heroImage: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=1600&q=80',
  heroTitle: 'About VISTORA',
  heroDescription: "Bangladesh's premier destination for luxury sanitaryware since 2009.",
  image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80',
  statNumber: '12+',
  statLabel: 'Years of Trust',
  heading1: "Bangladesh's Most",
  heading2: 'Trusted Premium Sanitaryware Brand',
  description1: 'VISTORA Sanitaryware was founded with a single vision: to make world-class bathroom and kitchen products accessible to discerning customers in Bangladesh. We believe that everyday spaces deserve exceptional design.',
  description2: 'From a modest showroom in Dhaka, we have grown into a trusted name across the country, supplying premium bathware, kitchenware, tiles, and sanitaryware to homes, hotels, and commercial projects.',
  points: [],
  mapEmbedUrl: '',
};

const VALUES = [
  { icon: Award,  title: 'Swiss-Quality Standard',    desc: 'Every product meets rigorous international quality benchmarks. We source only from certified European and Asian manufacturers with proven track records.' },
  { icon: Users,  title: 'Customer-First Approach',   desc: 'From consultation to after-sales support, we treat every client as a long-term partner. Our team is available to guide you through every decision.' },
  { icon: Globe,  title: 'Curated Global Brands',     desc: "We partner with the world's leading sanitaryware brands to bring you exclusive collections unavailable elsewhere in Bangladesh." },
  { icon: Wrench, title: 'Expert Installation Network', desc: 'Our certified installer network ensures your products are fitted to perfection, backed by a full workmanship warranty.' },
];

export default function AboutPage() {
  const [data, setData] = useState<AboutData>(DEFAULTS);
  const [contact, setContact] = useState<FooterData>({ address: '', phone: '', email: '' });
  const [form, setForm] = useState({ name: '', phone: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetch('/api/about')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setData({ ...DEFAULTS, ...d.data }); })
      .catch(() => {});

    fetch('/api/footer')
      .then(r => r.json())
      .then(d => { if (d.success && d.data) setContact({ address: d.data.address, phone: d.data.phone, email: d.data.email }); })
      .catch(() => {});
  }, []);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', phone: '', message: '' });
      setTimeout(() => setSent(false), 5000);
    } catch { /* silent */ }
    setSending(false);
  };

  const inp = 'w-full bg-t-bg border border-t-border text-t-primary text-sm px-4 py-3 rounded-xl outline-none focus:border-[#c9a96e]/60 transition-colors placeholder-t-muted';

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      {/* Hero */}
      <div className="relative w-full aspect-[4/1] min-h-[200px] overflow-hidden">
        <img
          src={data.heroImage}
          alt="About VISTORA"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/20" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px w-10 bg-[#c9a96e]/60" />
            <span className="text-[#c9a96e] text-xs tracking-[0.35em] uppercase">Our Story</span>
            <div className="h-px w-10 bg-[#c9a96e]/60" />
          </div>
          <h1 className="text-white text-4xl md:text-6xl font-light">
            About <span className="text-[#c9a96e] font-bold">VISTORA</span>
          </h1>
          <p className="text-white/50 mt-4 max-w-xl text-sm md:text-base">
            {data.heroDescription}
          </p>
        </div>
      </div>

      {/* Stat Strip */}
      <div className="border-y border-t-border bg-t-surface">
        <div className="max-w-5xl mx-auto px-6 py-10 flex items-center justify-center">
          <div className="text-center">
            <p className="text-[#c9a96e] text-4xl md:text-5xl font-bold mb-1">{data.statNumber}</p>
            <p className="text-t-muted text-sm tracking-wide">{data.statLabel}</p>
          </div>
        </div>
      </div>

      {/* Who We Are */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="h-px w-8 bg-[#c9a96e]/50" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Who We Are</span>
            </div>
            <h2 className="text-t-primary text-3xl font-light mb-6 leading-snug">
              {data.heading1}<br />
              <span className="text-[#c9a96e] font-semibold">{data.heading2}</span>
            </h2>
            {data.description1 && (
              <p className="text-t-secondary text-sm leading-relaxed mb-4">{data.description1}</p>
            )}
            {data.description2 && (
              <p className="text-t-secondary text-sm leading-relaxed mb-4">{data.description2}</p>
            )}
            {data.points.length > 0 && (
              <ul className="space-y-2 mt-4">
                {data.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-t-secondary text-sm">
                    <span className="text-[#c9a96e] mt-0.5">✓</span> {pt}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {data.image && (
            <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden">
              <img
                src={data.image}
                alt="VISTORA Showroom"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          )}
        </div>
      </div>

      {/* Values */}
      <div className="bg-t-surface border-y border-t-border py-20">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-[#c9a96e]/50" />
              <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Our Values</span>
              <div className="h-px w-8 bg-[#c9a96e]/50" />
            </div>
            <h2 className="text-t-primary text-3xl font-light">What drives everything we do</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            {VALUES.map((v) => (
              <div key={v.title} className="bg-t-elevated border border-t-border rounded-2xl p-7 hover:border-[#c9a96e]/20 transition-colors">
                <div className="w-10 h-10 bg-[#c9a96e]/10 rounded-xl flex items-center justify-center mb-5">
                  <v.icon size={20} className="text-[#c9a96e]" />
                </div>
                <h3 className="text-t-primary font-semibold mb-2">{v.title}</h3>
                <p className="text-t-muted text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Us */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8 bg-[#c9a96e]/50" />
            <span className="text-[#c9a96e] text-xs tracking-[0.3em] uppercase">Get In Touch</span>
            <div className="h-px w-8 bg-[#c9a96e]/50" />
          </div>
          <h2 className="text-t-primary text-3xl font-light">Contact <span className="text-[#c9a96e] font-bold">Us</span></h2>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-6">
            <h3 className="text-t-primary font-semibold text-lg mb-6">Our Information</h3>
            {contact.address && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#c9a96e]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin size={18} className="text-[#c9a96e]" />
                </div>
                <div>
                  <p className="text-t-secondary text-xs uppercase tracking-wider mb-1">Address</p>
                  <p className="text-t-primary text-sm">{contact.address}</p>
                </div>
              </div>
            )}
            {contact.phone && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#c9a96e]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Phone size={18} className="text-[#c9a96e]" />
                </div>
                <div>
                  <p className="text-t-secondary text-xs uppercase tracking-wider mb-1">Phone</p>
                  <a href={`tel:${contact.phone}`} className="text-t-primary text-sm hover:text-[#c9a96e] transition-colors">{contact.phone}</a>
                </div>
              </div>
            )}
            {contact.email && (
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#c9a96e]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Mail size={18} className="text-[#c9a96e]" />
                </div>
                <div>
                  <p className="text-t-secondary text-xs uppercase tracking-wider mb-1">Email</p>
                  <a href={`mailto:${contact.email}`} className="text-t-primary text-sm hover:text-[#c9a96e] transition-colors">{contact.email}</a>
                </div>
              </div>
            )}

            {/* Google Map */}
            {data.mapEmbedUrl && (
              <div className="mt-6 rounded-2xl overflow-hidden border border-t-border h-56">
                <iframe
                  src={data.mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div>
            <h3 className="text-t-primary font-semibold text-lg mb-6">Send a Message</h3>
            {sent ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                  <Check size={24} className="text-green-400" />
                </div>
                <p className="text-t-primary font-medium mb-1">Message Sent!</p>
                <p className="text-t-muted text-sm">We'll get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleContact} className="space-y-4">
                <div>
                  <label className="text-t-secondary text-xs uppercase tracking-wider mb-1.5 block">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className={inp}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="text-t-secondary text-xs uppercase tracking-wider mb-1.5 block">Phone Number *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    className={inp}
                    placeholder="+880 17..."
                  />
                </div>
                <div>
                  <label className="text-t-secondary text-xs uppercase tracking-wider mb-1.5 block">Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className={inp}
                    placeholder="How can we help you?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-gold w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm"
                >
                  {sending ? (
                    <><span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" /> Sending…</>
                  ) : (
                    <><Send size={14} /> Send Message</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
