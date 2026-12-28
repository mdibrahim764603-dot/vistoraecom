import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'News & PR',
  description: 'Latest press releases, showroom announcements, brand partnerships, and media updates from VISTORA SANITARYWARE.',
  alternates: { canonical: '/news-and-pr' },
};

export default function NewsAndPrLayout({ children }: { children: React.ReactNode }) {
  return children;
}
