import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

type IncomingRow = {
  full_name?: string;
  phone?: string;
  email?: string;
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await params;
    const { rows } = (await request.json()) as { rows?: IncomingRow[] };

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'Upload a CSV with at least one registrant.' },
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

    // 2. Clean, validate, and deduplicate rows by email
    const dedupedByEmail = new Map<
      string,
      { full_name: string; phone: string; email: string }
    >();
    let skipped = 0;

    for (const row of rows) {
      const full_name = typeof row.full_name === 'string' ? row.full_name.trim() : '';
      const phone = typeof row.phone === 'string' ? row.phone.trim() : '';
      const email = typeof row.email === 'string' ? row.email.trim().toLowerCase() : '';

      if (!full_name || !phone || !email || !email.includes('@')) {
        skipped++;
        continue;
      }

      dedupedByEmail.set(email, { full_name, phone, email });
    }

    const validRows = Array.from(dedupedByEmail.values());
    if (validRows.length === 0) {
      return NextResponse.json(
        { error: 'No valid rows found. Each row needs a Name, Phone Number, and valid Email.' },
        { status: 400 }
      );
    }

    const emails = validRows.map((r) => r.email);

    // 3. Find existing people by email
    const { data: existingPeople, error: lookupErr } = await supabaseAdmin
      .from('people')
      .select('id, email')
      .in('email', emails);

    if (lookupErr) {
      return NextResponse.json({ error: 'Database lookup failed.' }, { status: 500 });
    }

    const emailToId = new Map<string, string>();
    for (const p of existingPeople ?? []) {
      emailToId.set(p.email.toLowerCase(), p.id);
    }

    // 4. Insert new people and update existing people's name/phone
    const newPeopleRows = validRows.filter((r) => !emailToId.has(r.email));
    const existingToUpdate = validRows.filter((r) => emailToId.has(r.email));

    if (newPeopleRows.length > 0) {
      const { data: insertedPeople, error: insertPeopleErr } = await supabaseAdmin
        .from('people')
        .insert(newPeopleRows)
        .select('id, email');

      if (insertPeopleErr || !insertedPeople) {
        return NextResponse.json(
          { error: 'Failed to save new registrants.' },
          { status: 500 }
        );
      }

      for (const p of insertedPeople) {
        emailToId.set(p.email.toLowerCase(), p.id);
      }
    }

    if (existingToUpdate.length > 0) {
      await Promise.all(
        existingToUpdate.map((r) =>
          supabaseAdmin
            .from('people')
            .update({ full_name: r.full_name, phone: r.phone })
            .eq('id', emailToId.get(r.email)!)
        )
      );
    }

    // 5. Register everyone not yet registered for this event
    const personIds = Array.from(new Set(validRows.map((r) => emailToId.get(r.email)!)));

    const { data: existingRegs } = await supabaseAdmin
      .from('registrations')
      .select('person_id')
      .eq('event_id', eventId)
      .in('person_id', personIds);

    const alreadyRegisteredIds = new Set((existingRegs ?? []).map((r) => r.person_id));
    const newRegistrationRows = personIds
      .filter((id) => !alreadyRegisteredIds.has(id))
      .map((person_id) => ({ event_id: eventId, person_id }));

    if (newRegistrationRows.length > 0) {
      const { error: regErr } = await supabaseAdmin
        .from('registrations')
        .insert(newRegistrationRows);

      if (regErr) {
        return NextResponse.json(
          { error: 'Saved contacts, but failed to register them for this event.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      registered: newRegistrationRows.length,
      alreadyRegistered: alreadyRegisteredIds.size,
      skipped,
    });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}