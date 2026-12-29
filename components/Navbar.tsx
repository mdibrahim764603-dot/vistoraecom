'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { useCart } from '@/lib/store/cart';
import { DesktopMegaMenu, MobileMegaAccordion } from '@/components/MegaMenu';
import type { MegaMenuSectionData } from '@/lib/category-hierarchy';

type MegaSectionKey = 'bathware' | 'kitchenware' | 'tiles';

interface NavItem {
  label: string;
  href: string;
  megaSection?: MegaSectionKey;
}

const navLinks: NavItem[] = [
  { label: 'New Arrivals', href: '/products' },
  { label: 'Bathware',     href: '/category/bathware',    megaSection: 'bathware' },
  { label: 'Kitchenware',  href: '/category/kitchenware', megaSection: 'kitchenware' },
  { label: 'Tiles',        href: '/category/tiles',       megaSection: 'tiles' },
  { label: 'Upcoming',     href: '/upcoming' },
  { label: 'Services',     href: '/services' },
  { label: 'Blogs',        href: '/blogs' },
  { label: 'News and PR',  href: '/news-and-pr' },
  { label: 'About',        href: '/about' },
];

const FALLBACK_MENU: Record<MegaSectionKey, MegaMenuSectionData> = {
  bathware:       { section: 'bathware',     label: 'Bathware',     viewAllHref: '/category/bathware',        featured: [], columns: [] },
  kitchenware:    { section: 'kitchenware',  label: 'Kitchenware',  viewAllHref: '/category/kitchenware',     featured: [], columns: [] },
  tiles:          { section: 'tiles',        label: 'Tiles',        viewAllHref: '/category/tiles',           featured: [], columns: [] },
};

// Module-level cache prevents redundant API requests across route changes and hover events
let cachedMegaMenu: Record<string, MegaMenuSectionData> | null = null;
let megaMenuPromise: Promise<Record<string, MegaMenuSectionData> | null> | null = null;

function fetchMegaMenuOnce(): Promise<Record<string, MegaMenuSectionData> | null> {
  if (cachedMegaMenu) return Promise.resolve(cachedMegaMenu);
  if (!megaMenuPromise) {
    megaMenuPromise = fetch('/api/categories?mode=mega-menu')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          cachedMegaMenu = d.data;
          return cachedMegaMenu;
        }
        return null;
      })
      .catch(() => null);
  }
  return megaMenuPromise;
}

export default function Navbar() {
  const [scrolled, setScrolled]           = useState(false);
  const [menuOpen, setMenuOpen]           = useState(false);
  const [searchOpen, setSearchOpen]       = useState(false);
  const [openMega, setOpenMega]           = useState<MegaSectionKey | null>(null);
  const [megaData, setMegaData]           = useState<Record<string, MegaMenuSectionData>>(
    cachedMegaMenu ?? FALLBACK_MENU
  );
  const [mobileSection, setMobileSection] = useState<MegaSectionKey | null>(null);
  const [mobileColumn, setMobileColumn]   = useState<string | null>(null);
  const [logo, setLogo]                   = useState('');

  const navRef        = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const count         = useCart((s) => s.count());
  const pathname      = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/branding')
      .then((r) => r.json())
      .then((d) => { if (d.success && d.data?.logo) setLogo(d.data.logo); })
      .catch(() => {});

    fetchMegaMenuOnce().then((data) => {
      if (data) setMegaData(data);
    });
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenMega(null);
    setMobileSection(null);
    setMobileColumn(null);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMega(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMega(null);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const cancelCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenMega(null);
    }, 180);
  };

  const handleOpenMega = (section: MegaSectionKey) => {
    cancelCloseTimer();
    setOpenMega(section);
  };

  const handleToggleMegaClick = (section: MegaSectionKey) => {
    cancelCloseTimer();
    setOpenMega((prev) => (prev === section ? null : section));
  };

  const activeMegaData = openMega ? (megaData[openMega] ?? FALLBACK_MENU[openMega]) : null;

  return (
    <>
      {/* Dimmed & blurred page backdrop while desktop mega menu is open */}
      <div
        aria-hidden="true"
        onClick={() => setOpenMega(null)}
        className={`hidden lg:block fixed inset-x-0 top-20 bottom-0 z-40 bg-black/70 backdrop-blur-[6px] transition-opacity duration-300 ${
          openMega !== null ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <nav
        ref={navRef}
        className={`sticky top-0 inset-x-0 z-50 w-full transition-all duration-500 ${
          scrolled ? 'glass shadow-2xl' : 'bg-t-bg/90 backdrop-blur-sm'
        }`}
      >
        <div className="w-full px-6 flex items-center justify-between h-20 bg-[color:var(--t-border)]">
          <Link href="/" className="flex items-center group shrink-0">
            {logo ? (
              <img src={logo} alt="VISTORA Sanitary Ware" className="h-16 w-auto object-contain max-w-[180px]" />
            ) : (
              <>
                <img src="/logo-dark-trimmed.png" alt="VISTORA Sanitary Ware" style={{ mixBlendMode: 'screen' }} className="h-16 w-auto object-contain max-w-[180px] hidden dark:block" />
                <img src="/logo-light-trimmed.png" alt="VISTORA Sanitary Ware" className="h-16 w-auto object-contain max-w-[180px] block dark:hidden" />
              </>
            )}
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-6 h-full">
            {navLinks.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + '/');

              if (l.megaSection) {
                const section = l.megaSection;
                const isOpen = openMega === section;
                return (
                  <div
                    key={l.label}
                    className="h-full flex items-center"
                    onMouseEnter={() => handleOpenMega(section)}
                    onMouseLeave={scheduleClose}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleMegaClick(section)}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      className={`inline-flex items-center gap-1.5 text-sm xl:text-[15px] font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 relative group py-2 ${
                        active || isOpen ? 'text-[#c9a96e]' : 'text-t-primary hover:text-[#c9a96e]'
                      }`}
                    >
                      <span>{l.label}</span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#c9a96e]' : 'opacity-70 group-hover:text-[#c9a96e]'
                        }`}
                      />
                      <span
                        className={`absolute bottom-0.5 left-0 h-px bg-[#c9a96e] transition-all duration-300 ${
                          active || isOpen ? 'w-full' : 'w-0 group-hover:w-full'
                        }`}
                      />
                    </button>
                  </div>
                );
              }

              return (
                <Link
                  key={l.label}
                  href={l.href}
                  onMouseEnter={scheduleClose}
                  className={`text-sm xl:text-[15px] font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 relative group ${
                    active ? 'text-[#c9a96e]' : 'text-t-primary hover:text-[#c9a96e]'
                  }`}
                >
                  {l.label}
                  <span
                    className={`absolute -bottom-1 left-0 h-px bg-[#c9a96e] transition-all duration-300 ${
                      active ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => setSearchOpen(!searchOpen)} aria-label="Search products" className="text-t-primary hover:text-[#c9a96e] transition-colors p-2">
              <Search size={18} />
            </button>
            <Link href="/cart" aria-label="Shopping cart" className="text-t-primary hover:text-[#c9a96e] transition-colors p-2 relative">
              <ShoppingBag size={18} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#c9a96e] rounded-full text-[10px] font-bold text-black flex items-center justify-center">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation menu" aria-expanded={menuOpen} className="lg:hidden text-t-primary hover:text-[#c9a96e] p-2">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Full-width Desktop Mega Menu Overlay */}
        <DesktopMegaMenu
          data={activeMegaData}
          open={openMega !== null}
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleClose}
          onNavigate={() => setOpenMega(null)}
        />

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

        {/* Mobile & Tablet Accordion Navigation */}
        <div
          style={{ backgroundColor: '#0b0b0a' }}
          className={`lg:hidden bg-[#0b0b0a] border-t border-t-border transition-all duration-300 overflow-y-auto overflow-x-hidden ${
            menuOpen ? 'max-h-[calc(100vh-5rem)] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="px-5 py-4 flex flex-col gap-1">
            {navLinks.map((l) => {
              if (l.megaSection) {
                const sec = l.megaSection;
                const secData = megaData[sec] ?? FALLBACK_MENU[sec];
                return (
                  <MobileMegaAccordion
                    key={l.label}
                    data={secData}
                    isExpanded={mobileSection === sec}
                    expandedColumnId={mobileColumn}
                    onToggleSection={() => {
                      setMobileSection((prev) => (prev === sec ? null : sec));
                      setMobileColumn(null);
                    }}
                    onToggleColumn={(colId) =>
                      setMobileColumn((prev) => (prev === colId ? null : colId))
                    }
                    onNavigate={() => setMenuOpen(false)}
                  />
                );
              }

              const active = pathname === l.href || pathname.startsWith(l.href + '/');
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className={`min-h-[44px] flex items-center text-base font-medium py-2.5 px-3 rounded-lg transition-colors ${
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
              className="min-h-[44px] text-t-primary hover:text-[#c9a96e] text-base py-2.5 px-3 rounded-lg transition-colors flex items-center gap-2 hover:bg-t-card"
            >
              <ShoppingBag size={14} /> Cart {count > 0 && `(${count})`}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}
