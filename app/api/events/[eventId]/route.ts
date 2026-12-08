import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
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

    const { eventId } = await params;

    const { data: sessions } = await supabaseAdmin
      .from('sessions')
      .select('id')
      .eq('event_id', eventId);

    const sessionIds = (sessions ?? []).map((s) => s.id);

    if (sessionIds.length > 0) {
      await supabaseAdmin.from('attendance').delete().in('session_id', sessionIds);
    }

    await supabaseAdmin.from('sessions').delete().eq('event_id', eventId);
    await supabaseAdmin.from('registrations').delete().eq('event_id', eventId);

    const { error } = await supabaseAdmin.from('events').delete().eq('id', eventId);

    if (error) {
      return NextResponse.json({ error: 'Failed to delete event.' }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}