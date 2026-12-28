'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { CheckCircle2, Package, Truck, Mail, ArrowRight, Home } from 'lucide-react';

function SuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('order') || 'SW-XXXX';

  const steps = [
    { icon: CheckCircle2, label: 'Order Confirmed', desc: 'We\'ve received your order', done: true },
    { icon: Package, label: 'Processing', desc: 'Your items are being prepared', done: false },
    { icon: Truck, label: 'Shipped', desc: 'On the way to you', done: false },
    { icon: Home, label: 'Delivered', desc: 'Enjoy your VISTORA products!', done: false },
  ];

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="relative inline-block mb-8">
          <div className="w-28 h-28 rounded-full bg-[#c9a96e]/10 flex items-center justify-center mx-auto pulse-glow">
            <CheckCircle2 size={52} className="text-[#c9a96e]" />
          </div>
          <div className="absolute inset-0 rounded-full border border-[#c9a96e]/20 animate-ping" style={{ animationDuration: '2s' }} />
        </div>

        <h1 className="text-t-primary text-4xl font-light mb-3">
          Thank You <span className="gold-text font-bold">for Your Order!</span>
        </h1>
        <p className="text-t-secondary text-lg mb-3">Your order has been successfully placed.</p>

        <div className="inline-flex items-center gap-3 bg-t-card border border-[#c9a96e]/20 rounded-2xl px-6 py-4 mb-10">
          <span className="text-t-muted text-sm">Order Number:</span>
          <span className="text-[#c9a96e] font-bold font-mono text-lg tracking-wider">{orderNumber}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12 text-left">
          <div className="bg-t-card rounded-2xl p-5 border border-t-border">
            <Mail size={18} className="text-[#c9a96e] mb-3" />
            <h3 className="text-t-primary font-medium mb-1">Confirmation Email</h3>
            <p className="text-t-muted text-sm">A confirmation will be sent to your email address shortly.</p>
          </div>
          <div className="bg-t-card rounded-2xl p-5 border border-t-border">
            <Truck size={18} className="text-[#c9a96e] mb-3" />
            <h3 className="text-t-primary font-medium mb-1">Delivery Timeline</h3>
            <p className="text-t-muted text-sm">Dhaka: 1–2 days • Outside Dhaka: 3–5 business days.</p>
          </div>
        </div>

        <div className="bg-t-card rounded-2xl p-6 border border-t-border mb-10">
          <h3 className="text-t-primary font-semibold mb-6 text-left">Order Status</h3>
          <div className="flex items-start gap-0 relative">
            <div className="absolute top-5 left-[18px] right-[18px] h-px bg-t-border" />
            <div className="absolute top-5 left-[18px] h-px bg-[#c9a96e]" style={{ width: '10%' }} />

            {steps.map(({ icon: Icon, label, desc, done }, i) => (
              <div key={i} className="flex-1 flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center mb-3 ${done ? 'bg-[#c9a96e] border-[#c9a96e]' : 'bg-t-card border-t-border'}`}>
                  <Icon size={16} className={done ? 'text-black' : 'text-t-faint'} />
                </div>
                <p className={`text-xs font-medium text-center ${done ? 'text-[#c9a96e]' : 'text-t-faint'}`}>{label}</p>
                <p className="text-t-faint text-[10px] text-center mt-0.5 hidden sm:block">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/products" className="btn-gold flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm">
            Continue Shopping <ArrowRight size={14} />
          </Link>
          <Link href="/" className="btn-outline flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm">
            Back to Home
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-t-bg flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#c9a96e] border-t-transparent rounded-full animate-spin" /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
