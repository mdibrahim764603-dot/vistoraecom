import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';
import { getSiteUrl } from '@/lib/seo';
import { getNormalizedGallerySlots, type ProductRecord } from '@/lib/product-system';

async function loadProductByIdOrSlug(id: string): Promise<ProductRecord | null> {
  await connectDB();
  if (/^[a-f\d]{24}$/i.test(id)) {
    return (await Product.findById(id).lean()) as unknown as ProductRecord | null;
  }
  return (await Product.findOne({
    $or: [{ slug: id }, { 'seo.slug': id }],
  }).lean()) as unknown as ProductRecord | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await loadProductByIdOrSlug(id);
    if (!product || product.publishStatus === 'draft' || product.visibility === 'hidden') {
      return { title: 'Product Not Found', robots: { index: false, follow: true } };
    }

    const title = product.seo?.title?.trim() || product.name || 'Premium Product';
    const description =
      product.seo?.metaDescription?.trim() ||
      product.description ||
      `Shop ${product.name} from VISTORA's premium ${product.category || 'home solutions'} collection in Bangladesh.`;
    const primaryImage =
      product.seo?.ogImage?.trim() ||
      getNormalizedGallerySlots(product).find((s) => s.url)?.url ||
      product.images?.[0] ||
      '/og.png';
    const canonical = product.seo?.canonicalUrl?.trim() || `/products/${id}`;

    return {
      title,
      description,
      keywords: product.seo?.focusKeyword?.trim()
        ? [product.seo.focusKeyword.trim(), product.category, 'VISTORA']
        : undefined,
      alternates: { canonical },
      openGraph: {
        type: 'website',
        title: product.seo?.ogTitle?.trim() || title,
        description: product.seo?.ogDescription?.trim() || description,
        url: canonical,
        images: [{ url: primaryImage, alt: product.name || 'VISTORA product' }],
      },
      twitter: {
        card: 'summary_large_image',
        title: product.seo?.ogTitle?.trim() || title,
        description: product.seo?.ogDescription?.trim() || description,
        images: [primaryImage],
      },
    };
  } catch {
    return { title: 'VISTORA Product', alternates: { canonical: `/products/${id}` } };
  }
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let jsonLd: Record<string, unknown> | null = null;

  try {
    const product = await loadProductByIdOrSlug(id);
    if (product && product.publishStatus !== 'draft' && product.visibility !== 'hidden') {
      const siteUrl = getSiteUrl();
      const gallery = getNormalizedGallerySlots(product)
        .filter((s) => Boolean(s.url?.trim()))
        .map((s) => s.url);

      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.seo?.metaDescription?.trim() || product.description || undefined,
        sku: product.sku?.trim() || product.modelCode?.trim() || undefined,
        mpn: product.modelCode?.trim() || undefined,
        brand: {
          '@type': 'Brand',
          name: product.brand?.trim() || 'VISTORA SANITARYWARE',
        },
        category: product.category || undefined,
        image: gallery.length > 0 ? gallery : product.images?.filter(Boolean),
        url: `${siteUrl}/products/${id}`,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'BDT',
          price: Number(product.price) || 0,
          availability:
            product.inStock !== false
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          url: `${siteUrl}/products/${id}`,
        },
      };
    }
  } catch {
    jsonLd = null;
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
