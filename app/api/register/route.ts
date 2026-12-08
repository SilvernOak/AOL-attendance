import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { supabaseAdmin } from '@/lib/supabase';
import { sendQrPassEmail } from '@/lib/email';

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

    const { data: event } = await supabaseAdmin
      .from('events')
      .select('id, title')
      .eq('id', eventId)
      .maybeSingle();

    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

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

    const origin = new URL(request.url).origin;
    const passUrl = `${origin}/pass/${event.id}/${person.id}`;

    const [qrDataUrl, emailSent] = await Promise.all([
      QRCode.toDataURL(person.id, { width: 300, margin: 2 }),
      sendQrPassEmail({
        to: person.email,
        fullName: person.full_name,
        eventTitle: event.title,
        personId: person.id,
        passUrl,
      }),
    ]);

    return NextResponse.json({
      personId: person.id,
      fullName: person.full_name,
      phone: person.phone,
      email: person.email,
      qrDataUrl,
      emailSent,
    });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}