import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { FooterConfig } from '@/lib/models/FooterConfig';

const DEFAULT = {
  productLinks: [
    { text: 'Bathware', href: '/category/bathware' },
    { text: 'Kitchenware', href: '/category/kitchenware' },
    { text: 'Tiles', href: '/category/tiles' },
    { text: 'Sanitaryware', href: '/category/sanitaryware' },
    { text: 'Showers', href: '/category/showers' },
    { text: 'Faucets', href: '/category/faucets' },
  ],
  companyLinks: [
    { text: 'About Us', href: '/about' },
    { text: 'Careers', href: '#' },
    { text: 'News & PR', href: '#' },
    { text: 'Sustainability', href: '#' },
    { text: 'Investors', href: '#' },
  ],
  serviceLinks: [
    { text: 'Free Estimation', href: '#' },
    { text: 'Installation', href: '#' },
    { text: 'After-Sales', href: '#' },
    { text: 'Find a Store', href: '#' },
    { text: 'Blogs', href: '#' },
  ],
  instagramUrl: '#',
  facebookUrl: '#',
  youtubeUrl: '#',
  address: 'Plot 12, Road 5, Banani, Dhaka 1213',
  phone: '+880 1711-000000',
  email: 'info@vistora.com.bd',
  whatsappNumber: '',
  callNumber: '',
  messengerUrl: 'https://m.me/',
  showCallButton: true,
  showMessengerButton: true,
  showWhatsAppButton: true,
};

export async function GET() {
  try {
    await connectDB();
    let config = await FooterConfig.findOne();
    if (!config) {
      config = await FooterConfig.create(DEFAULT);
    }
    return NextResponse.json({ success: true, data: config });
  } catch (e) {
    return NextResponse.json({ success: false, message: String(e) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    let config = await FooterConfig.findOne();
    if (!config) {
      config = await FooterConfig.create(body);
    } else {
      Object.assign(config, body);
      await config.save();
    }
    return NextResponse.json({ success: true, data: config });
  } catch (e) {
    return NextResponse.json({ success: false, message: String(e) }, { status: 500 });
  }
}
