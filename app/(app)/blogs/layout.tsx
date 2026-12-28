import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blogs & Design Guides',
  description: 'Expert interior design inspiration, sanitaryware buying guides, and kitchen & bathroom tips from VISTORA.',
  alternates: { canonical: '/blogs' },
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
