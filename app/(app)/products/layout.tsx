import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Premium Sanitaryware & Home Products',
  description: 'Explore VISTORA premium sanitaryware, bathware, kitchenware, tiles, showers and faucets in Bangladesh.',
  alternates: { canonical: '/products' },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}