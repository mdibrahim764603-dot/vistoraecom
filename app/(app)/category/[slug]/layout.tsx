import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/Category';
import { getSiteUrl } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const fallbackName = slug.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
  try {
    await connectDB();
    const category = await Category.findOne({ slug, active: true }).lean() as { name?: string; description?: string; image?: string } | null;
    const name = category?.name || fallbackName;
    const description = category?.description || `Shop premium ${name.toLowerCase()} products from VISTORA Sanitaryware in Bangladesh.`;
    return {
      title: `${name} Collection`,
      description,
      alternates: { canonical: `/category/${slug}` },
      openGraph: { title: `${name} Collection | VISTORA`, description, url: `/category/${slug}`, images: category?.image ? [category.image] : ['/og.png'] },
    };
  } catch {
    return { title: `${fallbackName} Collection`, description: `Shop premium ${fallbackName.toLowerCase()} products from VISTORA in Bangladesh.`, alternates: { canonical: `/category/${slug}` } };
  }
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return children;
}