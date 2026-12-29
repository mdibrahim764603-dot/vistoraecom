import { NextRequest, NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export async function POST(req: NextRequest) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ success: false, message: 'No file provided' }, { status: 400 });
    }
    if (file.type && !ALLOWED_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { success: false, message: 'Unsupported file type. Please upload JPG, JPEG, PNG, WebP, or AVIF.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type || 'image/jpeg'};base64,${buffer.toString('base64')}`;

    const result = await cloudinary.uploader.upload(base64, {
      folder: 'vistora-sanitaryware',
      resource_type: 'image',
      quality: 'auto:good',
    });

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      bytes: result.bytes ?? buffer.byteLength,
      format: result.format,
    });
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
