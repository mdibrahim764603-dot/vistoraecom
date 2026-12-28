'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/lib/store/cart';
import { trackMetaEvent } from '@/lib/meta-tracking';
import { Shield, ChevronRight, ArrowLeft } from 'lucide-react';

const inp = 'w-full bg-t-card border border-t-border text-t-primary text-sm px-4 py-3 rounded-xl outline-none focus:border-[#c9a96e]/60 transition-colors placeholder-t-muted';
const lbl = 'text-t-secondary text-xs uppercase tracking-wider mb-1.5 block';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });

  const subtotal = total();
  const shipping = subtotal >= 50000 ? 0 : 1500;
  const grand = subtotal + shipping;

  useEffect(() => {
    if (!items.length) return;
    trackMetaEvent('InitiateCheckout', {
      content_ids: items.map(item => item._id),
      content_type: 'product',
      value: subtotal,
      currency: 'BDT',
      num_items: items.reduce((count, item) => count + item.quantity, 0),
    });
  }, [items.length]);

  const set = (key: keyof typeof form, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: { line1: form.address },
          items: items.map(i => ({ productId: i._id, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
          subtotal, shipping, total: grand,
          paymentMethod: 'Cash on Delivery',
        }),
      });
      const d = await res.json();
      if (d.success) {
        clearCart();
        router.push(`/order-success?order=${d.data.orderNumber}`);
      } else {
        alert(d.message || 'Order failed. Please try again.');
      }
    } catch {
      alert('Network error. Please try again.');
    }
    setSubmitting(false);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-t-bg">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <p className="text-t-secondary mb-4">Your cart is empty.</p>
          <Link href="/products" className="btn-gold inline-flex items-center gap-2">Shop Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-t-bg">
      <Navbar />

      <div className="border-b border-t-border py-3">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-2 text-xs text-t-faint">
          <Link href="/" className="hover:text-[#c9a96e] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-[#c9a96e] transition-colors">Cart</Link>
          <span>/</span>
          <span className="text-t-secondary">Checkout</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-t-primary text-3xl font-light mb-8">
          Secure <span className="gold-text font-bold">Checkout</span>
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-t-card rounded-2xl p-6 border border-t-border space-y-5">
                <h2 className="text-t-primary font-semibold flex items-center gap-2">
                  <span className="w-6 h-6 bg-[#c9a96e]/20 rounded-full text-[#c9a96e] text-xs flex items-center justify-center font-bold">1</span>
                  Your Information
                </h2>

                <div>
                  <label className={lbl}>Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    className={inp}
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className={lbl}>Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    className={inp}
                    placeholder="you@example.com"
                  />
                </div>

                <div>
                  <label className={lbl}>Phone Number *</label>
                  <input
                    required
                    value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    className={inp}
                    placeholder="+880 17..."
                  />
                </div>

                <div>
                  <label className={lbl}>Delivery Address *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.address}
                    onChange={e => set('address', e.target.value)}
                    className={inp}
                    placeholder="House no., Road, Area, City, District…"
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-t-card rounded-2xl p-6 border border-t-border sticky top-24">
                <h2 className="text-t-primary font-semibold mb-4">Order Summary</h2>

                <div className="space-y-3 mb-5 max-h-52 overflow-y-auto">
                  {items.map(item => (
                    <div key={item._id} className="flex gap-3 items-center">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-t-surface flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=100&q=60'; }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-t-secondary text-xs line-clamp-1">{item.name}</p>
                        <p className="text-t-faint text-[10px]">×{item.quantity}</p>
                      </div>
                      <p className="text-[#c9a96e] text-xs font-medium flex-shrink-0">৳{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 text-sm border-t border-t-border pt-4 mb-5">
                  <div className="flex justify-between text-t-secondary">
                    <span>Subtotal</span>
                    <span>৳{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-t-secondary">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-400' : ''}>{shipping === 0 ? 'Free' : `৳${shipping.toLocaleString()}`}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base border-t border-t-border pt-2 mt-2">
                    <span className="text-t-primary">Total</span>
                    <span className="gold-text">৳{grand.toLocaleString()}</span>
                  </div>
                </div>

                <button type="submit" disabled={submitting}
                  className="btn-gold w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm">
                  {submitting ? (
                    <><span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" /> Placing Order…</>
                  ) : (
                    <>Place Order <ChevronRight size={14} /></>
                  )}
                </button>

                <div className="flex items-center gap-2 justify-center mt-4 text-t-faint text-xs">
                  <Shield size={12} /> Secure & encrypted checkout
                </div>

                <Link href="/cart" className="flex items-center justify-center gap-1 text-t-faint hover:text-[#c9a96e] text-xs mt-3 transition-colors">
                  <ArrowLeft size={12} /> Back to cart
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
}
