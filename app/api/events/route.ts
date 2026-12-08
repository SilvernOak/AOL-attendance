import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { title, sessions } = await request.json();

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Event title is required.' }, { status: 400 });
    }

    const validSessions = (sessions ?? []).filter(
      (s: { session_date?: string; topic?: string }) => s.session_date && s.topic?.trim()
    );

    if (validSessions.length === 0) {
      return NextResponse.json(
        { error: 'Add at least one session with a date and topic.' },
        { status: 400 }
      );
    }

    // 1. Create the event
    const { data: event, error: eventErr } = await supabaseAdmin
      .from('events')
      .insert({ title: title.trim() })
      .select()
      .single();

    if (eventErr || !event) {
      return NextResponse.json({ error: 'Failed to create event.' }, { status: 500 });
    }

    // 2. Create all sessions linked to that event
    const rows = validSessions.map((s: { session_date: string; topic: string }) => ({
      event_id: event.id,
      session_date: s.session_date,
      topic: s.topic.trim(),
    }));

    const { error: sessionErr } = await supabaseAdmin.from('sessions').insert(rows);

    if (sessionErr) {
      return NextResponse.json({ error: 'Event created, but failed to save sessions.' }, { status: 500 });
    }

    return NextResponse.json({ event }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}