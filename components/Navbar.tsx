'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '@/lib/store/cart';

const navLinks = [
  { label: 'New Arrivals', href: '/products' },
  { label: 'Bathware',     href: '/category/bathware' },
  { label: 'Kitchenware',  href: '/category/kitchenware' },
  { label: 'Tiles',        href: '/category/tiles' },
  { label: 'Upcoming',     href: '/upcoming' },
  { label: 'Services',     href: '/services' },
  { label: 'Blogs',        href: '/blogs' },
  { label: 'News and PR',  href: '/news-and-pr' },
  { label: 'About',        href: '/about' },
];

export default function Navbar() {
  const [scrolled,    setScrolled]    = useState(false);
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const count    = useCart((s) => s.count());
  const pathname = usePathname();
  const [logo, setLogo] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    fetch('/api/branding').then(r => r.json()).then(d => {
      if (d.success && d.data?.logo) setLogo(d.data.logo);
    }).catch(() => {});
  }, []);

  return (
    <>
      <nav
        className={`sticky top-0 inset-x-0 z-50 w-full transition-all duration-500 ${
          scrolled ? 'glass shadow-2xl' : 'bg-t-bg/90 backdrop-blur-sm'
        }`}
      >
        <div className="w-full px-6 flex items-center justify-between h-20 bg-[color:var(--t-border)]">
          <Link href="/" className="flex items-center group shrink-0">
            {logo ? <img src={logo} alt="VISTORA Sanitary Ware" className="h-16 w-auto object-contain max-w-[180px]" /> : <>
              <img src="/logo-dark-trimmed.png" alt="VISTORA Sanitary Ware" style={{ mixBlendMode: 'screen' }} className="h-16 w-auto object-contain max-w-[180px] hidden dark:block" />
              <img src="/logo-light-trimmed.png" alt="VISTORA Sanitary Ware" className="h-16 w-auto object-contain max-w-[180px] block dark:hidden" />
            </>}
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6">
            {navLinks.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + '/');
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  className={`text-sm xl:text-[15px] font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 relative group ${
                    active ? 'text-[#c9a96e]' : 'text-t-primary hover:text-[#c9a96e]'
                  }`}
                >
                  {l.label}
                  <span className={`absolute -bottom-1 left-0 h-px bg-[#c9a96e] transition-all duration-300 ${active ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => setSearchOpen(!searchOpen)} className="text-t-primary hover:text-[#c9a96e] transition-colors p-2">
              <Search size={18} />
            </button>
            <Link href="/cart" className="text-t-primary hover:text-[#c9a96e] transition-colors p-2 relative">
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#c9a96e] rounded-full text-[10px] font-bold text-black flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>
            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden text-t-primary hover:text-[#c9a96e] p-2">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className={`overflow-hidden transition-all duration-500 ${searchOpen ? 'max-h-16 border-t border-t-border' : 'max-h-0'}`}>
          <div className="max-w-7xl mx-auto px-6 py-3">
            <input
              type="text"
              placeholder="Search products…"
              className="w-full bg-transparent text-t-primary placeholder-t-muted outline-none text-sm border-b border-t-border pb-2 focus:border-[#c9a96e] transition-colors"
            />
          </div>
        </div>

        {/* Mobile menu */}
        <div className={`lg:hidden glass border-t border-t-border transition-all duration-500 overflow-hidden ${menuOpen ? 'max-h-[36rem] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-6 py-4 flex flex-col gap-1">
            {navLinks.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + '/');
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`text-base font-medium py-2.5 px-3 rounded-lg transition-colors ${
                    active
                      ? 'text-[#c9a96e] bg-[#c9a96e]/10'
                      : 'text-t-primary hover:text-[#c9a96e] hover:bg-t-card'
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="text-t-primary hover:text-[#c9a96e] text-base py-2.5 px-3 rounded-lg transition-colors flex items-center gap-2 hover:bg-t-card"
            >
              <ShoppingBag size={14} /> Cart {count > 0 && `(${count})`}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
