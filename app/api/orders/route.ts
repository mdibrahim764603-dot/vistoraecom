import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Order } from '@/lib/models/Order';
import { randomUUID } from 'node:crypto';
import { sendMetaCapiEvent } from '@/lib/meta-capi';

function genOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SW-${ts}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { customer, address, items, subtotal, shipping, total, paymentMethod, notes } = body;

    if (!customer?.name || !customer?.phone) {
      return NextResponse.json({ success: false, message: 'Customer details required' }, { status: 400 });
    }
    if (!items?.length) {
      return NextResponse.json({ success: false, message: 'No items in order' }, { status: 400 });
    }

    const order = await Order.create({
      orderNumber: genOrderNumber(),
      customer, address, items,
      subtotal, shipping: shipping ?? 0,
      total: total ?? subtotal,
      paymentMethod: paymentMethod ?? 'Cash on Delivery',
      notes,
    });
    const orderItems = order.items as Array<{ productId: string; quantity: number }>;

    await sendMetaCapiEvent({
      eventName: 'Purchase',
      eventId: randomUUID(),
      eventSourceUrl: req.headers.get('referer') || new URL('/checkout', req.url).toString(),
      customData: {
        value: order.total,
        currency: 'BDT',
        order_id: order.orderNumber,
        content_ids: orderItems.map(item => item.productId),
        content_type: 'product',
        num_items: orderItems.reduce((count, item) => count + item.quantity, 0),
      },
      clientIp: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || '',
      clientUserAgent: req.headers.get('user-agent') || '',
      fbp: req.cookies.get('_fbp')?.value,
      fbc: req.cookies.get('_fbc')?.value,
      phone: order.customer.phone,
    });

    return NextResponse.json({ success: true, data: { orderNumber: order.orderNumber, _id: order._id } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectDB();
    const orders = await Order.find({}).sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({ success: true, data: orders });
  } catch (err) {
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}
