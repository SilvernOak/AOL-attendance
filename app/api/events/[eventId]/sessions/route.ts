import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { session_date, topic } = await request.json();

    if (!session_date || !topic?.trim()) {
      return NextResponse.json(
        { error: 'Both a session date and topic are required.' },
        { status: 400 }
      );
    }

    const { data: session, error } = await supabaseAdmin
      .from('sessions')
      .insert({
        event_id: eventId,
        session_date,
        topic: topic.trim(),
      })
      .select()
      .single();

    if (error || !session) {
      return NextResponse.json({ error: 'Failed to add session.' }, { status: 500 });
    }

    return NextResponse.json({ session }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}