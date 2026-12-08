import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, getExpectedToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { passcode } = await request.json();
    const expectedPasscode = process.env.ADMIN_PASSCODE;

    if (!expectedPasscode) {
      return NextResponse.json(
        { error: 'ADMIN_PASSCODE is not configured on the server.' },
        { status: 500 }
      );
    }

    if (!passcode || passcode !== expectedPasscode) {
      return NextResponse.json({ error: 'Incorrect passcode.' }, { status: 401 });
    }

    const token = await getExpectedToken();
    const response = NextResponse.json({ ok: true });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}