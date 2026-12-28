import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Story — VISTORA Sanitaryware',
  description: 'Discover the story, values and premium craftsmanship behind VISTORA Sanitaryware in Bangladesh.',
  alternates: { canonical: '/our-story' },
};

export default function OurStoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}