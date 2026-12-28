'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Grid3X3, Image as ImageIcon, ShoppingCart, ArrowUpRight, Layers, Package } from 'lucide-react';
import AdminShell, { ToastState } from '../components/AdminShell';

interface Order {
  _id: string; status: string; total: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [toast, setToast] = useState<ToastState>(null);
  const [stats, setStats] = useState({ products: 0, categories: 0, hero: 0, orders: 0, revenue: 0, pending: 0 });

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/products').then(r => r.json()),
      fetch('/api/admin/categories').then(r => r.json()),
      fetch('/api/admin/hero').then(r => r.json()),
      fetch('/api/orders').then(r => r.json()),
    ]).then(([p, c, h, o]) => {
      const orders: Order[] = o.data || [];
      const revenue = orders.filter(x => x.status !== 'cancelled').reduce((s, x) => s + x.total, 0);
      const pending = orders.filter(x => x.status === 'pending').length;
      setStats({ products: p.data?.length || 0, categories: c.data?.length || 0, hero: h.data?.length || 0, orders: orders.length, revenue, pending });
    });
  }, []);

  const cards = [
    { Icon: ShoppingBag,  label: 'Total Products', value: stats.products,    href: '/admin/products',   color: 'from-[#c9a96e]/20 to-[#c9a96e]/5' },
    { Icon: ShoppingCart, label: 'Total Orders',   value: stats.orders,      href: '/admin/orders',     color: 'from-blue-500/20 to-blue-500/5'   },
    { Icon: Grid3X3,      label: 'Categories',     value: stats.categories,  href: '/admin/categories', color: 'from-purple-500/20 to-purple-500/5' },
    { Icon: ImageIcon,    label: 'Hero Slides',    value: stats.hero,        href: '/admin/hero',       color: 'from-pink-500/20 to-pink-500/5'   },
  ];

  const quickActions = [
    { label: 'View Orders',    href: '/admin/orders',     Icon: ShoppingCart },
    { label: 'Add Product',    href: '/admin/products',   Icon: Package      },
    { label: 'Add Category',   href: '/admin/categories', Icon: Layers       },
    { label: 'Add Hero Slide', href: '/admin/hero',       Icon: ImageIcon    },
  ];

  return (
    <AdminShell title="Overview" toast={toast} setToast={setToast}>
      <h2 className="text-xl font-semibold text-t-primary mb-6">Dashboard Overview</h2>

      {(stats.revenue > 0 || stats.pending > 0) && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#c9a96e]/10 to-transparent border border-[#c9a96e]/20">
            <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-[#c9a96e]">৳{stats.revenue.toLocaleString()}</p>
          </div>
          <div className="p-5 rounded-2xl bg-gradient-to-br from-yellow-500/10 to-transparent border border-yellow-500/20">
            <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Pending Orders</p>
            <p className="text-2xl font-bold text-yellow-400">{stats.pending}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map(({ Icon, label, value, href, color }) => (
          <button key={href} onClick={() => router.push(href)}
            className={`text-left p-5 rounded-2xl bg-gradient-to-br ${color} border border-t-border hover:border-[#c9a96e]/20 transition-all group`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-t-muted text-xs uppercase tracking-wider mb-1">{label}</p>
                <p className="text-3xl font-bold text-t-primary">{value}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-t-card flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icon size={16} className="text-[#c9a96e]" />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 text-[#c9a96e] text-xs opacity-0 group-hover:opacity-100 transition-opacity">
              <span>Manage</span> <ArrowUpRight size={11} />
            </div>
          </button>
        ))}
      </div>

      <div className="bg-t-card border border-t-border rounded-2xl p-6">
        <h3 className="text-t-primary font-medium mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map(({ label, href, Icon }) => (
            <button key={href} onClick={() => router.push(href)}
              className="flex items-center gap-3 p-4 rounded-xl bg-t-card border border-t-border hover:border-[#c9a96e]/20 hover:bg-[#c9a96e]/5 transition-all text-t-secondary hover:text-t-primary text-sm">
              <Icon size={16} className="text-[#c9a96e]" /> {label}
            </button>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
