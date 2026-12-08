import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ eventId: string; sessionId: string }> }
) {
  try {
    const expectedPasscode = process.env.ADMIN_PASSCODE;
    if (!expectedPasscode) {
      return NextResponse.json(
        { error: 'ADMIN_PASSCODE is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const passcode = typeof body?.passcode === 'string' ? body.passcode : '';

    if (!passcode || passcode !== expectedPasscode) {
      return NextResponse.json({ error: 'Incorrect admin passcode.' }, { status: 401 });
    }

    const { eventId, sessionId } = await params;

    await supabaseAdmin.from('attendance').delete().eq('session_id', sessionId);

    const { error } = await supabaseAdmin
      .from('sessions')
      .delete()
      .eq('id', sessionId)
      .eq('event_id', eventId);

    if (error) {
      return NextResponse.json({ error: 'Failed to delete session.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}