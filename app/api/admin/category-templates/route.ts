import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { CategoryTemplate } from '@/lib/models/CategoryTemplate';
import { BUILTIN_CATEGORY_TEMPLATES, DEFAULT_GALLERY_GUIDELINES } from '@/lib/product-system';

export async function GET() {
  try {
    await connectDB();
    let templates = await CategoryTemplate.find({}).sort({ categoryLabel: 1 }).lean();
    if (templates.length === 0) {
      await CategoryTemplate.insertMany(BUILTIN_CATEGORY_TEMPLATES);
      templates = await CategoryTemplate.find({}).sort({ categoryLabel: 1 }).lean();
    }
    return NextResponse.json({ success: true, data: templates });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const key = (body.categoryKey || body.categoryLabel || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    if (!key || !body.categoryLabel?.trim()) {
      return NextResponse.json(
        { success: false, message: 'Template name and key are required' },
        { status: 400 }
      );
    }

    const doc = await CategoryTemplate.create({
      categoryKey: key,
      categoryLabel: body.categoryLabel.trim(),
      matchKeywords: Array.isArray(body.matchKeywords)
        ? body.matchKeywords
        : String(body.matchKeywords || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      galleryGuidelines:
        Array.isArray(body.galleryGuidelines) && body.galleryGuidelines.length === 4
          ? body.galleryGuidelines
          : DEFAULT_GALLERY_GUIDELINES,
      fields: Array.isArray(body.fields) ? body.fields : [],
      active: body.active !== false,
    });

    return NextResponse.json({ success: true, data: doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
