'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { MegaMenuSectionData } from '@/lib/category-hierarchy';

interface DesktopMegaMenuProps {
  data: MegaMenuSectionData | null;
  open: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onNavigate: () => void;
}

export function DesktopMegaMenu({
  data,
  open,
  onMouseEnter,
  onMouseLeave,
  onNavigate,
}: DesktopMegaMenuProps) {
  if (!data) return null;

  const hasColumns = data.columns.length > 0;
  const featuredItems = data.featured.slice(0, 2);
  const hasFeatured = featuredItems.length > 0;
  const isSingleFeatured = featuredItems.length === 1;
  const gridColsClass =
    data.columns.length >= 4
      ? hasFeatured
        ? 'grid-cols-2'
        : 'grid-cols-2 lg:grid-cols-4'
      : data.columns.length === 3
        ? 'grid-cols-3'
        : 'grid-cols-2';

  return (
    <div
      role="region"
      aria-label={`${data.label} menu`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`hidden lg:block absolute left-0 right-0 top-full z-50 transition-all duration-200 ease-out origin-top ${
        open
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-2 pointer-events-none'
      }`}
    >
      <div
        style={{ backgroundColor: '#0b0b0a' }}
        className="w-full bg-[#0b0b0a] border-t border-[#c9a96e]/20 border-b border-[#c9a96e]/35 shadow-[0_32px_80px_rgba(0,0,0,0.95)] max-h-[calc(100vh-5rem)] overflow-y-auto"
      >
        <div className="max-w-[1400px] mx-auto px-8 py-10 xl:py-11">
          {/* Header strip */}
          <div className="flex items-center justify-between pb-5 mb-8 border-b border-[#c9a96e]/20">
            <div className="flex items-center gap-3">
              <span className="w-7 h-px bg-[#c9a96e]/80" />
              <span className="text-[#c9a96e] text-[13px] font-semibold tracking-[0.28em] uppercase">
                {data.label}
              </span>
            </div>
            <Link
              href={data.viewAllHref}
              onClick={onNavigate}
              className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.18em] uppercase text-[#c9a96e] hover:text-[#e8d5b0] transition-colors group"
            >
              <span>View All {data.label}</span>
              <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          {hasColumns ? (
            <div className={`grid gap-10 items-start ${hasFeatured ? 'grid-cols-12' : 'grid-cols-1'}`}>
              {/* Left Featured Showcase (larger 4:5 VISTORA images) */}
              {hasFeatured && (
                <div
                  className={
                    isSingleFeatured
                      ? 'col-span-3 grid grid-cols-1 items-start'
                      : 'col-span-5 grid grid-cols-2 gap-5 items-start'
                  }
                >
                  {featuredItems.map((item) => {
                    const itemHref = item.href || `/category/${encodeURIComponent(item.slug)}`;
                    return (
                      <Link
                        key={item._id}
                        href={itemHref}
                        onClick={onNavigate}
                        className="group relative block rounded-xl overflow-hidden border border-[#c9a96e]/25 bg-[#141413] aspect-[4/5] w-full"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                        <div className="absolute bottom-0 inset-x-0 p-4">
                          <p className="text-[11px] tracking-[0.24em] uppercase text-[#c9a96e] mb-1">
                            {item.eyebrow || 'Featured'}
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#f5f5f0] text-base font-semibold tracking-wide leading-tight group-hover:text-[#c9a96e] transition-colors line-clamp-2">
                              {item.name}
                            </span>
                            <ArrowRight size={15} className="text-[#c9a96e] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Right Multi-Column Category & Subcategory Grid */}
              <div className={hasFeatured ? (isSingleFeatured ? 'col-span-9' : 'col-span-7') : 'col-span-12'}>
                <div className={`grid ${gridColsClass} gap-x-10 gap-y-8`}>
                  {data.columns.map((col) => {
                    const colHref = col.href || `/category/${encodeURIComponent(col.slug)}`;
                    return (
                      <div key={col._id} className="min-w-0">
                        <Link
                          href={colHref}
                          onClick={onNavigate}
                          className="group inline-flex items-center justify-between gap-2 w-full pb-3 mb-3.5 border-b border-[#c9a96e]/25 text-[#c9a96e] font-semibold text-sm tracking-[0.18em] uppercase hover:text-[#e8d5b0] transition-colors"
                        >
                          <span className="leading-snug">{col.name}</span>
                          <ArrowRight size={14} className="opacity-65 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                        </Link>

                        {col.subcategories.length > 0 ? (
                          <ul className="space-y-2.5">
                            {col.subcategories.map((sub) => {
                              const subHref = sub.href || `/category/${encodeURIComponent(sub.slug)}`;
                              return (
                                <li key={sub._id}>
                                  <Link
                                    href={subHref}
                                    onClick={onNavigate}
                                    className="block text-[15.5px] leading-snug text-[#eceae4] hover:text-[#c9a96e] hover:underline underline-offset-4 decoration-[#c9a96e]/60 transition-colors py-1"
                                  >
                                    {sub.name}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <div className="space-y-3">
                            {col.description && (
                              <p className="text-sm text-[#a8a8a3] leading-relaxed line-clamp-2">
                                {col.description}
                              </p>
                            )}
                            <Link
                              href={colHref}
                              onClick={onNavigate}
                              className="inline-flex items-center gap-2 text-[15px] text-[#eceae4] hover:text-[#c9a96e] hover:underline underline-offset-4 decoration-[#c9a96e]/60 transition-colors"
                            >
                              <span>Explore {col.name}</span>
                              <ArrowRight size={14} />
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="text-[#f5f5f0] text-base font-medium mb-1">
                  Explore VISTORA {data.label}
                </p>
                <p className="text-xs text-[#a8a8a3]">
                  Curated collections are being updated. Browse all available items below.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={data.viewAllHref}
                  onClick={onNavigate}
                  className="px-5 py-2.5 rounded-lg bg-[#c9a96e] text-black text-xs font-bold tracking-wider uppercase hover:bg-[#e0c080] transition-colors"
                >
                  View All {data.label}
                </Link>
                <Link
                  href="/products"
                  onClick={onNavigate}
                  className="px-5 py-2.5 rounded-lg border border-[#c9a96e]/30 text-[#f5f5f0] text-xs font-medium tracking-wider uppercase hover:border-[#c9a96e] hover:text-[#c9a96e] transition-colors"
                >
                  All Products
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface MobileMegaAccordionProps {
  data: MegaMenuSectionData;
  isExpanded: boolean;
  expandedColumnId: string | null;
  onToggleSection: () => void;
  onToggleColumn: (colId: string) => void;
  onNavigate: () => void;
}

export function MobileMegaAccordion({
  data,
  isExpanded,
  expandedColumnId,
  onToggleSection,
  onToggleColumn,
  onNavigate,
}: MobileMegaAccordionProps) {
  return (
    <div className="border-b border-t-border/60 last:border-b-0">
      <button
        type="button"
        onClick={onToggleSection}
        aria-expanded={isExpanded}
        className={`w-full min-h-[46px] flex items-center justify-between text-base font-medium py-2.5 px-3 rounded-lg transition-colors ${
          isExpanded
            ? 'text-[#c9a96e] bg-[#c9a96e]/10'
            : 'text-t-primary hover:text-[#c9a96e] hover:bg-t-card'
        }`}
      >
        <span>{data.label}</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#c9a96e]' : 'text-t-muted'}`}
        />
      </button>

      <div
        className={`grid transition-all duration-200 ease-out ${
          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="pl-3 pr-2 py-2 space-y-1">
            <Link
              href={data.viewAllHref}
              onClick={onNavigate}
              className="flex items-center justify-between min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold tracking-[0.16em] uppercase text-[#c9a96e] bg-[#c9a96e]/8 hover:bg-[#c9a96e]/15 transition-colors"
            >
              <span>View All {data.label}</span>
              <ArrowRight size={13} />
            </Link>

            {data.columns.map((col) => {
              const colHref = col.href || `/category/${encodeURIComponent(col.slug)}`;
              const hasSubs = col.subcategories.length > 0;
              const colOpen = expandedColumnId === col._id;

              if (!hasSubs) {
                return (
                  <Link
                    key={col._id}
                    href={colHref}
                    onClick={onNavigate}
                    className="flex items-center justify-between min-h-[42px] px-3 py-2 rounded-lg text-sm font-medium text-[#e7e5e0] hover:text-[#c9a96e] hover:bg-t-card transition-colors"
                  >
                    <span>{col.name}</span>
                    <ArrowRight size={13} className="text-t-muted" />
                  </Link>
                );
              }

              return (
                <div key={col._id} className="rounded-lg">
                  <button
                    type="button"
                    onClick={() => onToggleColumn(col._id)}
                    aria-expanded={colOpen}
                    className={`w-full min-h-[42px] flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      colOpen
                        ? 'text-[#c9a96e] bg-t-card'
                        : 'text-[#e7e5e0] hover:text-[#c9a96e] hover:bg-t-card'
                    }`}
                  >
                    <span>{col.name}</span>
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${colOpen ? 'rotate-180 text-[#c9a96e]' : 'text-t-muted'}`}
                    />
                  </button>

                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      colOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pl-4 py-1 space-y-0.5 border-l border-[#c9a96e]/25 ml-3 my-1">
                        <Link
                          href={colHref}
                          onClick={onNavigate}
                          className="min-h-[38px] flex items-center px-3 py-1.5 rounded-md text-xs font-semibold tracking-wider uppercase text-[#c9a96e] hover:bg-t-card transition-colors"
                        >
                          View All {col.name}
                        </Link>
                        {col.subcategories.map((sub) => {
                          const subHref = sub.href || `/category/${encodeURIComponent(sub.slug)}`;
                          return (
                            <Link
                              key={sub._id}
                              href={subHref}
                              onClick={onNavigate}
                              className="min-h-[38px] flex items-center px-3 py-1.5 rounded-md text-sm text-[#d8d6d0] hover:text-[#c9a96e] hover:bg-t-card transition-colors"
                            >
                              {sub.name}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
