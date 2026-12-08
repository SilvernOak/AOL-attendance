import { Suspense } from 'react';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import { CopyLinkButton } from '@/app/OrganizerControls';
import { DeleteEventButton, DeleteSessionButton } from '@/app/DeleteButtons';
import AddSessionForm from './AddSessionForm';

type Person = {
  id: string;
  full_name: string;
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
      .select('person_id, people(id, full_name, email)')
      .eq('event_id', eventId),
  ]);

  if (!event) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center space-y-3 shadow-sm">
        <p className="text-gray-700 font-medium">Event not found.</p>
        <Link href="/" className="inline-block text-sm text-blue-600 hover:underline">
          ← Back to all events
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
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 transition"
        >
          ← All Events
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {sessionList.length} {sessionList.length === 1 ? 'session' : 'sessions'} ·{' '}
              {attendees.length} registered
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton eventId={event.id} />
            <Link
              href={`/register/${event.id}`}
              className="bg-black text-white hover:bg-gray-800 px-4 py-1.5 rounded-lg text-sm font-medium transition"
            >
              Open Registration Form →
            </Link>
            <DeleteEventButton eventId={event.id} eventTitle={event.title} redirectHome />
          </div>
        </div>
      </div>

      {/* Sessions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">Class Sessions</h2>

        {sessionList.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-6 text-sm text-gray-500 shadow-sm">
            No sessions yet. Add your first session below.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {sessionList.map((session) => (
              <div
                key={session.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center justify-between gap-3 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{session.topic}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{session.session_date}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/scan/${session.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition"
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

      {/* Attendee Roster */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">
          Attendee Roster ({attendees.length})
        </h2>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          {attendees.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No one has registered yet. Share the registration link above to start collecting sign-ups.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="py-3 px-5">Name</th>
                    <th className="py-3 px-5">Email</th>
                    <th className="py-3 px-5 text-right">Classes Attended</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {attendees.map((person) => (
                    <tr key={person.id} className="hover:bg-gray-50/60 transition">
                      <td className="py-3.5 px-5 font-medium text-gray-900">
                        {person.full_name}
                      </td>
                      <td className="py-3.5 px-5 text-gray-600">{person.email}</td>
                      <td className="py-3.5 px-5 text-right">
                        <span className="inline-block bg-gray-100 text-gray-800 font-medium px-2.5 py-0.5 rounded-full text-xs">
                          {person.attended} / {sessionList.length}
                        </span>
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
    <main className="min-h-screen bg-gray-50 text-gray-900 py-10 px-6">
      <div className="max-w-4xl mx-auto">
        <Suspense fallback={<p className="text-sm text-gray-500">Loading event...</p>}>
          <EventDashboardContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}