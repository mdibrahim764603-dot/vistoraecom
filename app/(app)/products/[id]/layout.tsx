import type { Metadata } from 'next';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    await connectDB();
    const product = await Product.findById(id).lean() as {
      name?: string; description?: string; images?: string[]; category?: string; price?: number; originalPrice?: number;
    } | null;
    if (!product) return { title: 'Product Not Found', robots: { index: false, follow: true } };
    const description = product.description || `Shop ${product.name} from VISTORA's premium ${product.category || 'home solutions'} collection in Bangladesh.`;
    const image = product.images?.[0] || '/og.png';
    return {
      title: product.name || 'Premium Product',
      description,
      alternates: { canonical: `/products/${id}` },
      openGraph: {
        type: 'website',
        title: product.name,
        description,
        url: `/products/${id}`,
        images: [{ url: image, alt: product.name || 'VISTORA product' }],
      },
      twitter: { card: 'summary_large_image', title: product.name, description, images: [image] },
    };
  } catch {
    return { title: 'VISTORA Product', alternates: { canonical: `/products/${id}` } };
  }
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}