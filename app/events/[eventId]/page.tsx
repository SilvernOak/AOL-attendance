import { Suspense } from 'react';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import { BrandMark } from '@/app/BrandMark';
import { CopyLinkButton } from '@/app/OrganizerControls';
import { DeleteEventButton, DeleteSessionButton } from '@/app/DeleteButtons';
import AddSessionForm from './AddSessionForm';
import BulkRegisterForm from './BulkRegisterForm';
import RosterActions from './RosterActions';

type Person = {
  id: string;
  full_name: string;
  phone: string | null;
  email: string;
};

async function EventDashboardContent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const [{ data: event }, { data: sessions }, { data: registrations }] = await Promise.all([
    supabaseAdmin.from('events').select('id, title').eq('id', eventId).single(),
    supabaseAdmin
      .from('sessions')
      .select('id, session_date, topic')
      .eq('event_id', eventId)
      .order('session_date', { ascending: true }),
    supabaseAdmin
      .from('registrations')
      .select('person_id, people(id, full_name, phone, email)')
      .eq('event_id', eventId),
  ]);

  if (!event) {
    return (
      <div className="bg-white/90 border border-violet-200 rounded-3xl p-8 text-center space-y-3 shadow-sm">
        <p className="text-slate-700 font-medium">Event not found.</p>
        <Link href="/" className="inline-block text-sm font-semibold text-violet-700 hover:underline">
          ← Back to Organizer Hub
        </Link>
      </div>
    );
  }

  const sessionList = sessions ?? [];
  const sessionIds = sessionList.map((s) => s.id);

  const { data: attendanceRows } =
    sessionIds.length > 0
      ? await supabaseAdmin
          .from('attendance')
          .select('person_id, session_id')
          .in('session_id', sessionIds)
      : { data: [] };

  const attendanceCounts = new Map<string, number>();
  for (const row of attendanceRows ?? []) {
    attendanceCounts.set(row.person_id, (attendanceCounts.get(row.person_id) ?? 0) + 1);
  }

  const attendees = (registrations ?? [])
    .map((reg) => {
      const person = Array.isArray(reg.people)
        ? (reg.people[0] as Person | undefined)
        : (reg.people as Person | null);
      if (!person) return null;
      return {
        ...person,
        attended: attendanceCounts.get(person.id) ?? 0,
      };
    })
    .filter((p): p is Person & { attended: number } => p !== null);

  return (
    <div className="space-y-8">
      {/* Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-orange-600 transition"
        >
          ← All Events
        </Link>
        <BrandMark />
      </div>

      {/* Dawn Gradient Event Header */}
      <header className="relative overflow-hidden rounded-3xl aol-hero p-6 sm:p-8 text-white shadow-xl shadow-violet-900/15">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-amber-300/25 blur-2xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-100">
              Program Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">{event.title}</h1>
            <div className="flex items-center gap-2 mt-3">
              <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full">
                {sessionList.length} {sessionList.length === 1 ? 'session' : 'sessions'}
              </span>
              <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-medium px-3 py-1 rounded-full">
                {attendees.length} registered
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton eventId={event.id} variant="hero" />
            <Link
              href={`/register/${event.id}`}
              className="bg-white text-violet-800 hover:bg-violet-50 px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition"
            >
              Open Registration Form →
            </Link>
            <DeleteEventButton
              eventId={event.id}
              eventTitle={event.title}
              redirectHome
              variant="hero"
            />
          </div>
        </div>
      </header>

      {/* Sessions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 px-1">Class Sessions</h2>

        {sessionList.length === 0 ? (
          <div className="bg-white/85 border border-violet-200/70 rounded-2xl p-6 text-sm text-slate-500 shadow-sm">
            No sessions yet. Add your first session below.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {sessionList.map((session, idx) => (
              <div
                key={session.id}
                className="bg-white/85 backdrop-blur-md border border-violet-200/70 hover:border-violet-300 rounded-2xl p-5 flex items-center justify-between gap-3 shadow-sm shadow-violet-900/5 hover:shadow-md transition"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                    Session {idx + 1}
                  </span>
                  <p className="font-bold text-slate-900 truncate mt-0.5">{session.topic}</p>
                  <p className="text-xs text-slate-500 mt-1">{session.session_date}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/scan/${session.id}`}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-1.5 rounded-xl text-sm font-semibold shadow-sm shadow-orange-500/20 transition"
                  >
                    Scan
                  </Link>
                  <DeleteSessionButton
                    eventId={event.id}
                    sessionId={session.id}
                    topic={session.topic}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <AddSessionForm eventId={event.id} />
      </section>

      {/* Attendee Roster & Bulk CSV Upload */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 px-1">
          Attendee Roster ({attendees.length})
        </h2>

        <BulkRegisterForm eventId={event.id} />

        <div className="bg-white/85 backdrop-blur-md border border-violet-200/70 rounded-3xl shadow-sm shadow-violet-900/5 overflow-hidden">
          {attendees.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No one has registered yet. Share the registration link or upload a CSV above.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-violet-50/90 border-b border-violet-200/70 text-xs font-semibold uppercase tracking-wider text-violet-900/80">
                    <th className="py-3.5 px-5">Name</th>
                    <th className="py-3.5 px-5">Phone</th>
                    <th className="py-3.5 px-5">Email</th>
                    <th className="py-3.5 px-5 text-right">Classes Attended</th>
                  </tr>
                </thead>
                <th className="py-3.5 px-5 text-right">Send Pass</th>
                <tbody className="divide-y divide-violet-100/80 text-sm">
                  {attendees.map((person) => (
                    <tr key={person.id} className="hover:bg-violet-50/40 transition">
                      <td className="py-3.5 px-5 font-semibold text-slate-900">
                        {person.full_name}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                        {person.phone || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">{person.email}</td>
                      <td className="py-3.5 px-5 text-right">
                        <span className="inline-block bg-gradient-to-r from-violet-100 to-orange-100 text-violet-900 font-semibold px-3 py-1 rounded-full text-xs">
                          {person.attended} / {sessionList.length}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <RosterActions
                          eventId={event.id}
                          eventTitle={event.title}
                          personId={person.id}
                          fullName={person.full_name}
                          phone={person.phone}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>  
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function EventDashboardPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <main className="min-h-screen aol-bg text-slate-900 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading event...</p>}>
          <EventDashboardContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}