import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { FAQ } from '@/lib/models/FAQ';

const DEFAULTS = [
  { question: 'What brands does VISTORA carry?',          answer: 'VISTORA is the exclusive distributor of 10+ global sanitaryware and bathware brands in Bangladesh, including premium European and Asian manufacturers.', order: 0, active: true },
  { question: 'Do you offer installation services?',      answer: 'Yes. Our certified technicians provide professional installation across all product categories — from tiles to freestanding tubs and kitchen sinks.', order: 1, active: true },
  { question: 'What is your warranty policy?',            answer: 'All VISTORA products come with a comprehensive 5-year warranty covering manufacturing defects. Extended warranty plans are also available.', order: 2, active: true },
  { question: 'Can I visit a showroom before purchasing?', answer: 'Absolutely. We have 12+ showrooms across Bangladesh. Visit any location to see our full collection in person with guidance from our design consultants.', order: 3, active: true },
  { question: 'Do you deliver across Bangladesh?',        answer: 'Yes, we offer free delivery nationwide for orders above ৳50,000 with white-glove handling to ensure your products arrive in perfect condition.', order: 4, active: true },
  { question: 'Can I customise tile or product orders?',  answer: 'Yes. Our design team can assist with custom orders, bulk procurement, and project-specific sourcing for developers and architects.', order: 5, active: true },
];

export async function GET() {
  try {
    await connectDB();
    let faqs = await FAQ.find({}).sort({ order: 1, createdAt: 1 });
    if (faqs.length === 0) {
      faqs = await FAQ.insertMany(DEFAULTS);
    }
    return NextResponse.json({ success: true, data: faqs });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const faq = await FAQ.create(body);
    return NextResponse.json({ success: true, data: faq }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
