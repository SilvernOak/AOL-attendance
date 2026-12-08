import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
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