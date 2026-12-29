'use client';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/lib/store/cart';
import { getProductDisplayTitle } from '@/lib/product-system';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';

const SHIPPING_THRESHOLD = 50000;

export default function CartPage() {
  const { items, removeItem, updateQty, total, count, clearCart } = useCart();
  const subtotal = total();
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : 1500;
  const grand = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-t-bg">
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <div className="w-24 h-24 glass rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={36} className="text-t-faint" />
          </div>
          <h2 className="text-t-primary text-2xl font-light mb-3">Your cart is empty</h2>
          <p className="text-t-muted mb-8">Looks like you haven't added anything yet.</p>
          <Link href="/products" className="btn-gold inline-flex items-center gap-2">
            Start Shopping <ArrowRight size={14} />
          </Link>
        </div>
        <Footer />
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
          <span className="text-t-secondary">Cart</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-t-primary text-3xl font-light mb-8">
          Shopping <span className="gold-text font-bold">Cart</span>
          <span className="text-t-faint text-lg ml-3">({count()} items)</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map(item => (
              <div key={item._id} className="group flex gap-4 bg-t-card rounded-2xl p-4 border border-t-border hover:border-[#c9a96e]/10 transition-all">
                <Link href={`/products/${item._id}`} className="flex-shrink-0">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-t-surface">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=200&q=60'; }} />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[#c9a96e] text-[10px] tracking-widest uppercase mb-0.5">{item.category}</p>
                  <Link href={`/products/${item._id}`}>
                    <h3 className="text-t-primary font-medium text-sm hover:text-[#c9a96e] transition-colors line-clamp-1">{getProductDisplayTitle({ name: item.name })}</h3>
                  </Link>
                  <p className="text-[#c9a96e] font-bold mt-1">৳{item.price.toLocaleString()}</p>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center border border-t-border rounded-lg overflow-hidden">
                    <button onClick={() => updateQty(item._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors">
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center text-t-primary text-xs">{item.quantity}</span>
                    <button onClick={() => updateQty(item._id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-t-muted hover:text-t-primary hover:bg-t-card transition-colors">
                      <Plus size={12} />
                    </button>
                  </div>
                  <p className="text-t-secondary text-sm font-medium">৳{(item.price * item.quantity).toLocaleString()}</p>
                  <button onClick={() => removeItem(item._id)} className="text-t-faint hover:text-red-400 transition-colors p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-2">
              <button onClick={clearCart} className="text-t-faint hover:text-red-400 text-xs transition-colors flex items-center gap-1">
                <Trash2 size={12} /> Clear cart
              </button>
            </div>
          </div>

          <div>
            <div className="bg-t-card rounded-2xl p-6 border border-t-border sticky top-24">
              <h2 className="text-t-primary font-semibold mb-5">Order Summary</h2>

              {subtotal < SHIPPING_THRESHOLD && (
                <div className="bg-[#c9a96e]/10 border border-[#c9a96e]/20 rounded-xl p-3 mb-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Truck size={13} className="text-[#c9a96e]" />
                    <span className="text-[#c9a96e] text-xs font-medium">Add ৳{(SHIPPING_THRESHOLD - subtotal).toLocaleString()} for free shipping</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5 mt-2">
                    <div className="h-full bg-[#c9a96e] rounded-full transition-all" style={{ width: `${Math.min((subtotal / SHIPPING_THRESHOLD) * 100, 100)}%` }} />
                  </div>
                </div>
              )}

              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between text-t-secondary">
                  <span>Subtotal ({count()} items)</span>
                  <span>৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-t-secondary">
                  <span className="flex items-center gap-1"><Truck size={12} /> Shipping</span>
                  <span className={shipping === 0 ? 'text-green-400' : ''}>{shipping === 0 ? 'Free' : `৳${shipping.toLocaleString()}`}</span>
                </div>
                <div className="border-t border-t-border pt-3 flex justify-between font-semibold text-base">
                  <span className="text-t-primary">Total</span>
                  <span className="gold-text">৳{grand.toLocaleString()}</span>
                </div>
              </div>

              <Link href="/checkout" className="btn-gold w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm">
                Proceed to Checkout <ArrowRight size={14} />
              </Link>

              <Link href="/products" className="block text-center text-t-muted text-xs mt-4 hover:text-[#c9a96e] transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
