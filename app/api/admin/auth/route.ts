import { NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';

const ADMIN_USER = process.env.ADMIN_USERNAME || 'admin@gmail.com';
const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'admin@gmail.com';
const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'vistora-admin-secret-key-2024'
);
const COOKIE = 'admin_token';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    if (username !== ADMIN_USER || password !== ADMIN_PASS) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password' },
        { status: 401 }
      );
    }
    const token = await new SignJWT({ role: 'admin', user: username })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .setIssuedAt()
      .sign(SECRET);

    const res = NextResponse.json({ success: true });
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
      sameSite: 'lax',
    });
    return res;
  } catch {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.set('admin_token', '', { maxAge: 0, path: '/' });
  return res;
}

