import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { fullName, phone, email, eventId } = await request.json();

    const cleanName = typeof fullName === 'string' ? fullName.trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanName || !cleanPhone || !cleanEmail || !eventId) {
      return NextResponse.json(
        { error: 'Full name, phone number, email, and event are required.' },
        { status: 400 }
      );
    }

    // 1. Verify the event exists
    const { data: event } = await supabaseAdmin
      .from('events')
      .select('id')
      .eq('id', eventId)
      .maybeSingle();

    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    // 2. Find or create the person by email, updating name & phone if they already exist
    const { data: existingPerson } = await supabaseAdmin
      .from('people')
      .select('id, full_name, phone, email')
      .eq('email', cleanEmail)
      .maybeSingle();

    let person = existingPerson;

    if (person) {
      const { data: updated, error: updateErr } = await supabaseAdmin
        .from('people')
        .update({ full_name: cleanName, phone: cleanPhone })
        .eq('id', person.id)
        .select('id, full_name, phone, email')
        .single();

      if (updateErr || !updated) {
        return NextResponse.json({ error: 'Failed to update registrant details.' }, { status: 500 });
      }
      person = updated;
    } else {
      const { data: created, error: createErr } = await supabaseAdmin
        .from('people')
        .insert({ full_name: cleanName, phone: cleanPhone, email: cleanEmail })
        .select('id, full_name, phone, email')
        .single();

      if (createErr || !created) {
        return NextResponse.json({ error: 'Failed to save registrant.' }, { status: 500 });
      }
      person = created;
    }

    // 3. Link person to event if not already registered
    const { data: existingReg } = await supabaseAdmin
      .from('registrations')
      .select('person_id')
      .eq('event_id', eventId)
      .eq('person_id', person.id)
      .maybeSingle();

    if (!existingReg) {
      const { error: regErr } = await supabaseAdmin
        .from('registrations')
        .insert({ event_id: eventId, person_id: person.id });

      if (regErr) {
        return NextResponse.json({ error: 'Failed to register for event.' }, { status: 500 });
      }
    }

    // 4. Generate QR pass encoding their personId
    const qrDataUrl = await QRCode.toDataURL(person.id, {
      width: 300,
      margin: 2,
    });

    return NextResponse.json({
      personId: person.id,
      fullName: person.full_name,
      phone: person.phone,
      email: person.email,
      qrDataUrl,
    });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}