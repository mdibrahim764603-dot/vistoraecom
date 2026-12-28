import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bathroom & Kitchen Design Services',
  description: 'Get VISTORA design consultation, nationwide delivery, professional installation, warranty and after-sales support.',
  alternates: { canonical: '/services' },
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}