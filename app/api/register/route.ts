import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { fullName, email, eventId } = await request.json();

    if (!fullName || !email || !eventId) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    // 1. Create or reuse person by email so returning users keep one permanent QR code
    const { data: person, error: personErr } = await supabaseAdmin
      .from('people')
      .upsert(
        { full_name: fullName.trim(), email: email.toLowerCase().trim() },
        { onConflict: 'email' }
      )
      .select()
      .single();

    if (personErr || !person) {
      return NextResponse.json({ error: 'Failed to save attendee.' }, { status: 500 });
    }

    // 2. Register person for this event (ignore if already registered)
    const { error: regErr } = await supabaseAdmin
      .from('registrations')
      .upsert(
        { person_id: person.id, event_id: eventId },
        { onConflict: 'person_id,event_id' }
      );

    if (regErr) {
      return NextResponse.json({ error: 'Invalid event ID.' }, { status: 400 });
    }

    // 3. Encode only the random UUID into the QR code
    const qrDataUrl = await QRCode.toDataURL(person.id, { width: 300, margin: 2 });

    return NextResponse.json({
      personId: person.id,
      fullName: person.full_name,
      qrDataUrl,
    });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}