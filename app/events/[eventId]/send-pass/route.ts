import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { sendQrPassEmail } from '@/lib/email';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { personId } = await request.json();

    if (!personId) {
      return NextResponse.json({ error: 'personId is required.' }, { status: 400 });
    }

    const [{ data: event }, { data: person }] = await Promise.all([
      supabaseAdmin.from('events').select('id, title').eq('id', eventId).maybeSingle(),
      supabaseAdmin
        .from('people')
        .select('id, full_name, email')
        .eq('id', personId)
        .maybeSingle(),
    ]);

    if (!event || !person) {
      return NextResponse.json({ error: 'Event or attendee not found.' }, { status: 404 });
    }

    const origin = new URL(request.url).origin;
    const passUrl = `${origin}/pass/${event.id}/${person.id}`;

    const sent = await sendQrPassEmail({
      to: person.email,
      fullName: person.full_name,
      eventTitle: event.title,
      personId: person.id,
      passUrl,
    });

    if (!sent) {
      return NextResponse.json(
        { error: 'Email failed. Check SMTP_EMAIL and SMTP_APP_PASSWORD.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}