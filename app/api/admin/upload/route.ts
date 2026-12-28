import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

export async function POST(req: NextRequest) {
  // Configure inside the handler so env vars are always fresh
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) return NextResponse.json({ success: false, message: 'No file provided' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(base64, {
      folder: 'vistora-sanitaryware',
      resource_type: 'image',
    });

    return NextResponse.json({ success: true, url: result.secure_url, publicId: result.public_id });
  } catch (err: unknown) {
    let message = 'Upload failed';
    if (err instanceof Error) {
      message = err.message;
    } else if (typeof err === 'object' && err !== null) {
      const e = err as Record<string, unknown>;
      message = String(e.message ?? e.error ?? e.http_code ?? JSON.stringify(err));
    } else {
      message = String(err);
    }
    console.error('[upload] Cloudinary error:', err);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
