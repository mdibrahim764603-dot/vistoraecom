import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ServicesConfig } from '@/lib/models/ServicesConfig';

const DEFAULTS = {
  enabled: true,
  tagline: 'Why VISTORA',
  heading: 'Our Services',
  subheading: 'Beyond products — we deliver complete home transformation experiences with unmatched support.',
  services: [
    { iconName: 'Ruler',         title: 'Free Estimation',     desc: 'Get a detailed cost estimate for your renovation project from our expert consultants at no charge.',           color: 'gold',   active: true },
    { iconName: 'Truck',         title: 'Free Delivery',        desc: 'Complimentary delivery across Bangladesh for orders above ৳50,000 with white-glove handling.',               color: 'blue',   active: true },
    { iconName: 'Wrench',        title: 'Installation Service', desc: 'Our certified technicians ensure perfect installation of every product with precision and care.',             color: 'purple', active: true },
    { iconName: 'Shield',        title: '5-Year Warranty',      desc: 'All VISTORA products come backed by a comprehensive 5-year warranty for complete peace of mind.',            color: 'green',  active: true },
    { iconName: 'HeartHandshake',title: 'After-Sales Support',  desc: 'Dedicated support team available to assist you long after your purchase is complete.',                       color: 'red',    active: true },
    { iconName: 'Clock',         title: '24/7 Consultation',    desc: 'Our design consultants are available round-the-clock to help you make the right choices.',                   color: 'orange', active: true },
  ],
};

export async function GET() {
  try {
    await connectDB();
    let doc = await ServicesConfig.findOne();
    if (!doc) doc = await ServicesConfig.create(DEFAULTS);
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const doc = await ServicesConfig.findOneAndUpdate({}, { $set: body }, { new: true, upsert: true });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
