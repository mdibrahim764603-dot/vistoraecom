import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Product } from '@/lib/models/Product';
import { syncLegacyImagesFromGallery } from '@/lib/product-system';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const product = await Product.findById(id).lean();
    if (!product) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

async function applySafeUpdate(id: string, body: Record<string, unknown>) {
  const existing = await Product.findById(id);
  if (!existing) return null;

  // Strip immutable fields so partial updates never corrupt _id or timestamps
  const patch: Record<string, unknown> = {};
  const blocked = new Set(['_id', '__v', 'createdAt', 'updatedAt']);

  for (const [key, value] of Object.entries(body)) {
    if (blocked.has(key) || value === undefined) continue;
    patch[key] = value;
  }

  // Keep legacy images[] array synced whenever galleryImages is updated
  if (Array.isArray(patch.galleryImages)) {
    patch.images = syncLegacyImagesFromGallery(
      patch.galleryImages as { slot: 1 | 2 | 3 | 4; url: string }[]
    );
  }

  // Merge nested showcase/seo/relatedConfig non-destructively when partially supplied
  if (patch.showcase && typeof patch.showcase === 'object') {
    const prevShowcase = existing.showcase
      ? JSON.parse(JSON.stringify(existing.showcase))
      : {};
    patch.showcase = { ...prevShowcase, ...(patch.showcase as Record<string, unknown>) };
  }

  if (patch.seo && typeof patch.seo === 'object') {
    const prevSeo = existing.seo ? JSON.parse(JSON.stringify(existing.seo)) : {};
    patch.seo = { ...prevSeo, ...(patch.seo as Record<string, unknown>) };
  }

  if (patch.relatedConfig && typeof patch.relatedConfig === 'object') {
    const prevRel = existing.relatedConfig
      ? JSON.parse(JSON.stringify(existing.relatedConfig))
      : {};
    patch.relatedConfig = { ...prevRel, ...(patch.relatedConfig as Record<string, unknown>) };
  }

  if (patch.detailNotes && typeof patch.detailNotes === 'object') {
    const prevNotes = existing.detailNotes
      ? JSON.parse(JSON.stringify(existing.detailNotes))
      : {};
    patch.detailNotes = { ...prevNotes, ...(patch.detailNotes as Record<string, unknown>) };
  }

  return Product.findByIdAndUpdate(
    id,
    { $set: patch },
    { new: true, runValidators: true }
  ).lean();
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const product = await applySafeUpdate(id, body);
    if (!product) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const product = await applySafeUpdate(id, body);
    if (!product) return NextResponse.json({ success: false, message: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    await Product.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Deleted' });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
