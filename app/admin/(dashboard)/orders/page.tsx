'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart, ChevronDown, RefreshCw, Check, Truck, CheckCircle, XCircle, Clock, ArrowRight } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';

interface Order {
  _id: string; orderNumber: string;
  customer: { name: string; email: string; phone: string };
  address: { line1: string; city: string; district: string; zip: string };
  items: { productId: string; name: string; price: number; quantity: number; image: string }[];
  subtotal: number; shipping: number; total: number;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string; notes?: string; createdAt: string;
}

const STATUS_CONFIG: Record<Order['status'], { label: string; color: string; bg: string; Icon: React.ElementType }> = {
  pending:    { label: 'Pending',    color: 'text-yellow-400', bg: 'bg-yellow-400/10', Icon: Clock       },
  confirmed:  { label: 'Confirmed',  color: 'text-blue-400',   bg: 'bg-blue-400/10',   Icon: Check       },
  processing: { label: 'Processing', color: 'text-purple-400', bg: 'bg-purple-400/10', Icon: RefreshCw   },
  shipped:    { label: 'Shipped',    color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   Icon: Truck       },
  delivered:  { label: 'Delivered',  color: 'text-green-400',  bg: 'bg-green-400/10',  Icon: CheckCircle },
  cancelled:  { label: 'Cancelled',  color: 'text-red-400',    bg: 'bg-red-400/10',    Icon: XCircle     },
};
const STATUS_ORDER: Order['status'][] = ['pending','confirmed','processing','shipped','delivered','cancelled'];

export default function OrdersPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [orders, setOrders]     = useState<Order[]>([]);
  const [loading, setLoading]   = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = () => {
    setLoading(true);
    fetch('/api/orders').then(r => r.json()).then(d => { setOrders(d.data || []); setLoading(false); }).catch(() => setLoading(false));
  };
  useEffect(load, []);

  const updateStatus = async (id: string, status: Order['status']) => {
    setUpdating(id);
    try {
      const res = await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) });
      const d = await res.json();
      if (res.ok && d.success) { showToast('Status updated!'); setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o)); }
      else showToast(d.message || 'Error', 'error');
    } catch { showToast('Network error', 'error'); }
    setUpdating(null);
  };

  const fmt = (d: string) => new Date(d).toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <AdminShell title="Orders" toast={toast} setToast={setToast}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-t-primary">Orders <span className="text-t-faint text-base">({orders.length})</span></h2>
        <button onClick={load} className="flex items-center gap-2 text-t-muted hover:text-t-primary text-xs border border-t-border px-4 py-2 rounded-lg hover:bg-t-card transition-all">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 shimmer rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-24 text-t-faint">
          <ShoppingCart size={48} className="mx-auto mb-4 opacity-20" />
          <p className="text-lg mb-1">No orders yet</p>
          <p className="text-sm">Orders placed by customers will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(o => {
            const sc = STATUS_CONFIG[o.status];
            const Icon = sc.Icon;
            const isExpanded = expanded === o._id;

            return (
              <div key={o._id} className="bg-t-card border border-t-border rounded-xl overflow-hidden hover:border-t-border transition-all">
                <div className="flex items-center gap-4 p-4 cursor-pointer" onClick={() => setExpanded(isExpanded ? null : o._id)}>
                  <div className="min-w-[130px]">
                    <p className="text-[#c9a96e] font-mono text-xs font-medium">{o.orderNumber}</p>
                    <p className="text-t-faint text-[11px] mt-0.5">{fmt(o.createdAt)}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-t-primary text-sm font-medium truncate">{o.customer.name}</p>
                    <p className="text-t-muted text-xs truncate">{o.customer.phone}</p>
                  </div>
                  <div className="hidden sm:block text-center">
                    <p className="text-t-primary text-sm">{o.items.reduce((s, i) => s + i.quantity, 0)} items</p>
                    <p className="text-[#c9a96e] font-medium text-sm">৳{o.total.toLocaleString()}</p>
                  </div>
                  <div className="hidden md:block">
                    <span className="text-t-muted text-xs bg-t-card px-3 py-1 rounded-full">{o.paymentMethod}</span>
                  </div>
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${sc.bg} ${sc.color}`}>
                      <Icon size={11} /> {sc.label}
                    </span>
                    <div className="relative">
                      <select value={o.status} disabled={updating === o._id}
                        onChange={e => updateStatus(o._id, e.target.value as Order['status'])}
                        className="appearance-none bg-t-card border border-t-border text-t-muted text-xs rounded-lg pl-3 pr-7 py-1.5 outline-none cursor-pointer hover:border-t-border transition-colors disabled:opacity-50">
                        {STATUS_ORDER.map(s => (
                          <option key={s} value={s} className="bg-t-card text-t-primary">{STATUS_CONFIG[s].label}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-t-faint pointer-events-none" />
                    </div>
                  </div>
                  <ChevronDown size={16} className={`text-t-faint transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>

                {isExpanded && (
                  <div className="border-t border-t-border p-4 bg-t-elevated">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-t-muted text-xs uppercase tracking-wider mb-3">Items Ordered</p>
                        <div className="space-y-2">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-t-card flex-shrink-0">
                                {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = 'none')} />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-t-primary text-sm truncate">{item.name}</p>
                                <p className="text-t-muted text-xs">Qty: {item.quantity} × ৳{item.price.toLocaleString()}</p>
                              </div>
                              <p className="text-[#c9a96e] text-sm font-medium flex-shrink-0">৳{(item.quantity * item.price).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-t-border space-y-1 text-sm">
                          <div className="flex justify-between text-t-muted"><span>Subtotal</span><span>৳{o.subtotal.toLocaleString()}</span></div>
                          <div className="flex justify-between text-t-muted"><span>Shipping</span><span>{o.shipping === 0 ? 'Free' : `৳${o.shipping.toLocaleString()}`}</span></div>
                          <div className="flex justify-between text-t-primary font-semibold text-base pt-1"><span>Total</span><span className="text-[#c9a96e]">৳{o.total.toLocaleString()}</span></div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-t-muted text-xs uppercase tracking-wider mb-2">Customer</p>
                          <div className="bg-t-card rounded-xl p-4 space-y-1.5 text-sm">
                            <p className="text-t-primary font-medium">{o.customer.name}</p>
                            <p className="text-t-secondary">{o.customer.email}</p>
                            <p className="text-t-secondary">{o.customer.phone}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-t-muted text-xs uppercase tracking-wider mb-2">Delivery Address</p>
                          <div className="bg-t-card rounded-xl p-4 text-sm text-t-secondary space-y-0.5">
                            <p>{o.address.line1}</p>
                            <p>{o.address.city}, {o.address.district} {o.address.zip}</p>
                          </div>
                        </div>
                        {o.notes && (
                          <div>
                            <p className="text-t-muted text-xs uppercase tracking-wider mb-2">Notes</p>
                            <p className="text-t-secondary text-sm bg-t-card rounded-xl p-4">{o.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-end mt-5">
                      <Link
                        href={`/admin/orders/${o._id}`}
                        className="inline-flex items-center gap-2 text-sm text-[#c9a96e] hover:underline"
                      >
                        Open full details <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}
