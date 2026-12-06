import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const { personId, sessionId } = await request.json();

  if (!UUID_REGEX.test(personId || '') || !UUID_REGEX.test(sessionId || '')) {
    return NextResponse.json(
      { status: 'error', message: 'Invalid QR code pass.' },
      { status: 400 }
    );
  }

  // 1. Find which event this session belongs to
  const { data: session } = await supabaseAdmin
    .from('sessions')
    .select('event_id')
    .eq('id', sessionId)
    .single();

  if (!session) {
    return NextResponse.json({ status: 'error', message: 'Session not found.' }, { status: 404 });
  }

  // 2. Verify the person is registered for this event
  const { data: registration } = await supabaseAdmin
    .from('registrations')
    .select('person_id, people ( full_name )')
    .eq('person_id', personId)
    .eq('event_id', session.event_id)
    .single();

  if (!registration) {
    return NextResponse.json(
      { status: 'error', message: 'Not registered for this event.' },
      { status: 403 }
    );
  }

  const personRecord = Array.isArray(registration.people)
    ? registration.people[0]
    : registration.people;
  const attendeeName = personRecord?.full_name ?? 'Attendee';

  // 3. Log attendance (PostgreSQL code 23505 = unique constraint violation / duplicate scan)
  const { error: insertErr } = await supabaseAdmin
    .from('attendance')
    .insert({ person_id: personId, session_id: sessionId });

  if (insertErr) {
    if (insertErr.code === '23505') {
      return NextResponse.json(
        { status: 'warning', name: attendeeName, message: 'Already checked in!' },
        { status: 409 }
      );
    }
    return NextResponse.json({ status: 'error', message: 'Check-in failed.' }, { status: 500 });
  }

  return NextResponse.json(
    { status: 'success', name: attendeeName, message: 'Checked in!' },
    { status: 201 }
  );
}