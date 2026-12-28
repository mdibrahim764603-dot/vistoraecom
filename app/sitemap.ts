import type { MetadataRoute } from 'next';
import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';
import { getSiteUrl } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const staticPages = ['', '/products', '/about', '/our-story', '/services'];
  const entries: MetadataRoute.Sitemap = staticPages.map(path => ({
    url: `${base}${path}`,
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }));

  try {
    await connectDB();
    const [categories, products] = await Promise.all([
      Category.find({ active: true }).select('slug updatedAt').lean(),
      Product.find({}).select('_id updatedAt').lean(),
    ]);
    entries.push(
      ...categories.map(category => ({
        url: `${base}/category/${category.slug}`,
        lastModified: category.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...products.map(product => ({
        url: `${base}/products/${product._id}`,
        lastModified: product.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    );
  } catch {
    // Keep the core sitemap available even before the database is configured.
  }
  return entries;
}