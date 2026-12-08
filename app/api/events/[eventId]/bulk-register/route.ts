import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { createMailTransporter, sendQrPassEmail } from '@/lib/email';

export const maxDuration = 60;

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
    const { rows, sendEmails = true } = (await request.json()) as {
      rows?: IncomingRow[];
      sendEmails?: boolean;
    };

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: 'Upload a CSV with at least one registrant.' },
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

    const newPeopleRows = validRows.filter((r) => !emailToId.has(r.email));
    const existingToUpdate = validRows.filter((r) => emailToId.has(r.email));

    if (newPeopleRows.length > 0) {
      const { data: insertedPeople, error: insertPeopleErr } = await supabaseAdmin
        .from('people')
        .insert(newPeopleRows)
        .select('id, email');

      if (insertPeopleErr || !insertedPeople) {
        return NextResponse.json({ error: 'Failed to save new registrants.' }, { status: 500 });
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

    const personIds = Array.from(new Set(validRows.map((r) => emailToId.get(r.email)!)));

    const { data: existingRegs } = await supabaseAdmin
      .from('registrations')
      .select('person_id')
      .eq('event_id', eventId)
      .in('person_id', personIds);

    const alreadyRegisteredIds = new Set((existingRegs ?? []).map((r) => r.person_id));
    const newlyRegisteredPeople = validRows
      .map((r) => ({ ...r, id: emailToId.get(r.email)! }))
      .filter((p) => !alreadyRegisteredIds.has(p.id));

    if (newlyRegisteredPeople.length > 0) {
      const { error: regErr } = await supabaseAdmin
        .from('registrations')
        .insert(newlyRegisteredPeople.map((p) => ({ event_id: eventId, person_id: p.id })));

      if (regErr) {
        return NextResponse.json(
          { error: 'Saved contacts, but failed to register them for this event.' },
          { status: 500 }
        );
      }
    }

    // Send QR pass emails to newly registered attendees
    let emailsSent = 0;
    let emailsFailed = 0;

    if (sendEmails && newlyRegisteredPeople.length > 0) {
      const transporter = createMailTransporter(true);
      if (transporter) {
        const origin = new URL(request.url).origin;
        try {
          const BATCH_SIZE = 5;
          for (let i = 0; i < newlyRegisteredPeople.length; i += BATCH_SIZE) {
            const batch = newlyRegisteredPeople.slice(i, i + BATCH_SIZE);
            const outcomes = await Promise.all(
              batch.map((person) =>
                sendQrPassEmail({
                  to: person.email,
                  fullName: person.full_name,
                  eventTitle: event.title,
                  personId: person.id,
                  passUrl: `${origin}/pass/${event.id}/${person.id}`,
                  transporter,
                })
              )
            );
            for (const ok of outcomes) {
              if (ok) emailsSent++;
              else emailsFailed++;
            }
          }
        } finally {
          transporter.close();
        }
      } else {
        emailsFailed = newlyRegisteredPeople.length;
      }
    }

    return NextResponse.json({
      registered: newlyRegisteredPeople.length,
      alreadyRegistered: alreadyRegisteredIds.size,
      skipped,
      emailsSent,
      emailsFailed,
    });
  } catch {
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}