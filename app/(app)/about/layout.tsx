import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About VISTORA Sanitaryware Bangladesh',
  description: 'Learn about VISTORA, a trusted Bangladesh brand bringing premium sanitaryware and home solutions to modern spaces.',
  alternates: { canonical: '/about' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}