import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upcoming Collection',
  description: 'Preview upcoming luxury sanitaryware, bathware, kitchenware, and architectural tiles launching soon at VISTORA.',
  alternates: { canonical: '/upcoming' },
};

export default function UpcomingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
