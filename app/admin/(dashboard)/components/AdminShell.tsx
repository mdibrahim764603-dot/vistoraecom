'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Activity, ShoppingBag, Grid3X3, Image as ImageIcon,
  ShoppingCart, Eye, LogOut, Menu, HelpCircle, LayoutGrid,
  SlidersHorizontal, BookOpen, Youtube, BarChart3, Wrench, Layout, PanelTop, Palette, Settings, Layers,
} from 'lucide-react';
import { Toast } from './ui';

const NAV = [
  { href: '/admin/dashboard',          label: 'Dashboard',      Icon: LayoutDashboard   },
  { href: '/admin/analytics',          label: 'Live Analytics', Icon: Activity          },
  { href: '/admin/products',           label: 'Products',       Icon: ShoppingBag       },
  { href: '/admin/categories',         label: 'Categories',     Icon: Grid3X3           },
  { href: '/admin/category-templates', label: 'Spec Templates', Icon: Layers            },
  { href: '/admin/hero',               label: 'Hero Banners',   Icon: ImageIcon         },
  { href: '/admin/orders',             label: 'Orders',         Icon: ShoppingCart      },
  { href: '/admin/live-slider',        label: 'Live Slider',    Icon: SlidersHorizontal },
  { href: '/admin/collection',         label: 'Collection',     Icon: LayoutGrid        },
  { href: '/admin/about',              label: 'About & Story',  Icon: BookOpen          },
  { href: '/admin/faq',                label: 'FAQ',            Icon: HelpCircle        },
  { href: '/admin/video-section',      label: 'YouTube Videos', Icon: Youtube           },
  { href: '/admin/stats',              label: 'Stats Section',  Icon: BarChart3         },
  { href: '/admin/services',           label: 'Services',       Icon: Wrench            },
  { href: '/admin/footer',             label: 'Footer',         Icon: Layout            },
  { href: '/admin/page-banners',       label: 'Page Banners',   Icon: PanelTop          },
  { href: '/admin/branding',           label: 'Logo & Favicon', Icon: Palette           },
  { href: '/admin/settings',           label: 'Settings',       Icon: Settings          },
];

export type ToastState = { msg: string; type: 'success' | 'error' } | null;

export default function AdminShell({
  children,
  title,
  toast,
  setToast,
}: {
  children: React.ReactNode;
  title: string;
  toast: ToastState;
  setToast: (t: ToastState) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sideOpen, setSideOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logo, setLogo] = useState('');

  useEffect(() => {
    fetch('/api/branding').then((r) => r.json()).then((d) => {
      if (d.success && d.data?.logo) setLogo(d.data.logo);
    }).catch(() => {});
  }, []);

  const logout = async () => {
    setLoggingOut(true);
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.push('/admin/login');
  };

  return (
    <div className="min-h-screen bg-t-bg flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 w-60 bg-t-surface border-r border-t-border flex flex-col transition-transform duration-300 ${sideOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="px-6 py-5 border-b border-t-border flex items-center gap-3">
          <img src={logo || '/VISTORA.jpg'} alt="VISTORA" className="h-8 w-auto max-w-[110px] object-contain rounded-md flex-shrink-0 dark:bg-white dark:px-1.5 dark:py-0.5" />
          <div>
            <p className="text-t-primary font-bold tracking-wider text-sm">VISTORA</p>
            <p className="text-t-faint text-[10px] tracking-wider">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV.map(({ href, label: lbl, Icon }) => {
            const active = pathname === href || (href !== '/admin/dashboard' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSideOpen(false)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-all ${
                  active
                    ? 'bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/20'
                    : 'text-t-muted hover:text-t-primary hover:bg-t-card'
                }`}
              >
                <Icon size={16} /> {lbl}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-t-border space-y-1">
          <a href="/" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-t-muted hover:text-t-primary hover:bg-t-card transition-all">
            <Eye size={16} /> View Site
          </a>
          <button
            onClick={logout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-t-muted hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut size={16} /> {loggingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {sideOpen && <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={() => setSideOpen(false)} />}

      {/* Main */}
      <div className="flex-1 lg:ml-60 flex flex-col min-h-screen min-w-0">
        <header className="h-14 border-b border-t-border flex items-center justify-between px-6 bg-t-bg sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setSideOpen(true)} className="lg:hidden text-t-muted hover:text-t-primary p-1">
              <Menu size={20} />
            </button>
            <h1 className="text-t-secondary text-sm">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={logout}
              disabled={loggingOut}
              className="flex items-center gap-1.5 text-t-muted hover:text-red-400 text-xs transition-colors"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}
