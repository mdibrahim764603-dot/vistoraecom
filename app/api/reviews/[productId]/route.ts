import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Review } from '@/lib/models/Review';

type Ctx = { params: Promise<{ productId: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const { productId } = await params;
    await connectDB();
    const reviews = await Review.find({ productId }).sort({ createdAt: -1 }).lean();
    const count = reviews.length;
    const avg = count
      ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
      : 0;

    // rating breakdown
    const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => { breakdown[r.rating] = (breakdown[r.rating] || 0) + 1; });

    return NextResponse.json({ success: true, data: { reviews, avg, count, breakdown } });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const { productId } = await params;
    const { userName, rating, comment } = await req.json();

    if (!userName?.trim()) {
      return NextResponse.json({ success: false, message: 'Name is required' }, { status: 400 });
    }
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ success: false, message: 'Rating must be 1–5' }, { status: 400 });
    }

    await connectDB();
    const review = await Review.create({
      productId,
      userName: userName.trim(),
      rating: Number(rating),
      comment: comment?.trim() || '',
    });
    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
