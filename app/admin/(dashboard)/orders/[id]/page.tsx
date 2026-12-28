'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Save, Trash2 } from 'lucide-react';
import AdminShell, { ToastState } from '../../components/AdminShell';
import { inp, label } from '../../components/ui';

type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

interface Order {
  _id: string;
  orderNumber: string;
  customer: { name: string; email?: string; phone: string };
  address: { line1: string; city?: string; district?: string; zip?: string };
  items: { productId: string; name: string; price: number; quantity: number; image: string }[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

interface EditForm {
  customer: { name: string; email: string; phone: string };
  address: { line1: string; city: string; district: string; zip: string };
  status: OrderStatus;
  paymentMethod: string;
  notes: string;
}

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

function toForm(order: Order): EditForm {
  return {
    customer: {
      name: order.customer?.name || '',
      email: order.customer?.email || '',
      phone: order.customer?.phone || '',
    },
    address: {
      line1: order.address?.line1 || '',
      city: order.address?.city || '',
      district: order.address?.district || '',
      zip: order.address?.zip || '',
    },
    status: order.status,
    paymentMethod: order.paymentMethod || '',
    notes: order.notes || '',
  };
}

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    fetch(`/api/orders/${encodeURIComponent(id)}`)
      .then(async response => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Could not load order.');
        setOrder(result.data);
        setForm(toForm(result.data));
      })
      .catch(error => setToast({ msg: error instanceof Error ? error.message : 'Could not load order.', type: 'error' }))
      .finally(() => setLoading(false));
  }, [id]);

  const updateForm = <K extends keyof EditForm>(key: K, value: EditForm[K]) => {
    setForm(current => current ? { ...current, [key]: value } : current);
  };

  const updateCustomer = (key: keyof EditForm['customer'], value: string) => {
    setForm(current => current ? { ...current, customer: { ...current.customer, [key]: value } } : current);
  };

  const updateAddress = (key: keyof EditForm['address'], value: string) => {
    setForm(current => current ? { ...current, address: { ...current.address, [key]: value } } : current);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not update order.');
      setOrder(result.data);
      setForm(toForm(result.data));
      setToast({ msg: 'Order updated.', type: 'success' });
    } catch (error) {
      setToast({ msg: error instanceof Error ? error.message : 'Could not update order.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!order || !window.confirm(`Permanently delete order ${order.orderNumber}? This cannot be undone.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not delete order.');
      router.push('/admin/orders');
    } catch (error) {
      setToast({ msg: error instanceof Error ? error.message : 'Could not delete order.', type: 'error' });
      setDeleting(false);
    }
  };

  const money = (value: number) => `৳${Number(value || 0).toLocaleString()}`;

  return (
    <AdminShell title="Order Details" toast={toast} setToast={setToast}>
      <div className="max-w-5xl mx-auto">
        <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm text-t-muted hover:text-[#c9a96e] mb-5 transition-colors">
          <ArrowLeft size={15} /> Back to Orders
        </Link>

        {loading ? (
          <div className="h-64 shimmer rounded-2xl" />
        ) : !order || !form ? (
          <div className="bg-t-card border border-t-border rounded-2xl p-8 text-center">
            <p className="text-t-secondary">Order could not be loaded.</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl md:text-2xl font-semibold text-t-primary">{order.orderNumber}</h2>
                <p className="text-xs text-t-muted mt-1">
                  Placed {new Date(order.createdAt).toLocaleString('en-BD')}
                </p>
              </div>
              <button
                type="button"
                onClick={remove}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
              >
                <Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete Order'}
              </button>
            </div>

            <form onSubmit={save} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-t-card border border-t-border rounded-2xl p-5 md:p-6 space-y-4">
                  <h3 className="text-t-primary font-semibold">Customer Details</h3>
                  <div>
                    <label className={label} htmlFor="customer-name">Name *</label>
                    <input id="customer-name" required value={form.customer.name} onChange={event => updateCustomer('name', event.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className={label} htmlFor="customer-email">Email</label>
                    <input id="customer-email" type="email" value={form.customer.email} onChange={event => updateCustomer('email', event.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className={label} htmlFor="customer-phone">Phone *</label>
                    <input id="customer-phone" required value={form.customer.phone} onChange={event => updateCustomer('phone', event.target.value)} className={inp} />
                  </div>
                </section>

                <section className="bg-t-card border border-t-border rounded-2xl p-5 md:p-6 space-y-4">
                  <h3 className="text-t-primary font-semibold">Delivery Address</h3>
                  <div>
                    <label className={label} htmlFor="address-line">Address *</label>
                    <textarea id="address-line" required rows={2} value={form.address.line1} onChange={event => updateAddress('line1', event.target.value)} className={inp} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={label} htmlFor="address-city">City</label>
                      <input id="address-city" value={form.address.city} onChange={event => updateAddress('city', event.target.value)} className={inp} />
                    </div>
                    <div>
                      <label className={label} htmlFor="address-district">District</label>
                      <input id="address-district" value={form.address.district} onChange={event => updateAddress('district', event.target.value)} className={inp} />
                    </div>
                  </div>
                  <div>
                    <label className={label} htmlFor="address-zip">Postal code</label>
                    <input id="address-zip" value={form.address.zip} onChange={event => updateAddress('zip', event.target.value)} className={inp} />
                  </div>
                </section>
              </div>

              <section className="bg-t-card border border-t-border rounded-2xl p-5 md:p-6 space-y-4">
                <h3 className="text-t-primary font-semibold">Order Items</h3>
                <div className="divide-y divide-t-border">
                  {order.items.map((item, index) => (
                    <div key={`${item.productId}-${index}`} className="flex items-center gap-3 py-3">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-t-bg" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-t-bg" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-t-primary truncate">{item.name}</p>
                        <p className="text-xs text-t-muted">Qty {item.quantity} × {money(item.price)}</p>
                      </div>
                      <p className="text-sm text-[#c9a96e] font-medium">{money(item.quantity * item.price)}</p>
                    </div>
                  ))}
                </div>
                <div className="max-w-sm ml-auto space-y-2 border-t border-t-border pt-4 text-sm">
                  <div className="flex justify-between text-t-muted"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
                  <div className="flex justify-between text-t-muted"><span>Shipping</span><span>{order.shipping ? money(order.shipping) : 'Free'}</span></div>
                  <div className="flex justify-between text-t-primary font-semibold text-base"><span>Total</span><span className="text-[#c9a96e]">{money(order.total)}</span></div>
                </div>
              </section>

              <section className="bg-t-card border border-t-border rounded-2xl p-5 md:p-6">
                <h3 className="text-t-primary font-semibold mb-4">Order Management</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={label} htmlFor="order-status">Status</label>
                    <select id="order-status" value={form.status} onChange={event => updateForm('status', event.target.value as OrderStatus)} className={inp}>
                      {STATUSES.map(status => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={label} htmlFor="payment-method">Payment Method</label>
                    <input id="payment-method" value={form.paymentMethod} onChange={event => updateForm('paymentMethod', event.target.value)} className={inp} />
                  </div>
                </div>
                <div className="mt-4">
                  <label className={label} htmlFor="order-notes">Notes</label>
                  <textarea id="order-notes" rows={3} value={form.notes} onChange={event => updateForm('notes', event.target.value)} className={inp} maxLength={2000} />
                </div>
                <div className="flex justify-end mt-5">
                  <button type="submit" disabled={saving} className="btn-gold inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm disabled:opacity-50">
                    <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </section>
            </form>
          </>
        )}
      </div>
    </AdminShell>
  );
}
