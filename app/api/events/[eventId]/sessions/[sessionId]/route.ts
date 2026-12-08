import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ eventId: string; sessionId: string }> }
) {
  try {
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