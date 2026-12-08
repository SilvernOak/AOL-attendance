import { Suspense } from 'react';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import AddSessionForm from './AddSessionForm';

async function DashboardContent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const [{ data: event }, { data: sessions }, { data: registrations }] = await Promise.all([
    supabaseAdmin.from('events').select('*').eq('id', eventId).single(),
    supabaseAdmin.from('sessions').select('*').eq('event_id', eventId).order('session_date'),
    supabaseAdmin
      .from('registrations')
      .select('person_id, people ( id, full_name, email )')
      .eq('event_id', eventId),
  ]);

  if (!event) {
    return <p className="p-8 text-red-600">Event not found.</p>;
  }

  const sessionIds = (sessions ?? []).map((s) => s.id);
  const { data: attendanceRows } = sessionIds.length
    ? await supabaseAdmin.from('attendance').select('person_id, session_id').in('session_id', sessionIds)
    : { data: [] };

  const attendedCount = new Map<string, number>();
  (attendanceRows ?? []).forEach((row) => {
    attendedCount.set(row.person_id, (attendedCount.get(row.person_id) ?? 0) + 1);
  });

  const totalSessions = sessions?.length ?? 0;

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">{event.title}</h1>
        <Link
          href={`/register/${event.id}`}
          className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Open Registration Form →
        </Link>
      </div>

      {/* Class Sessions */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Class Sessions</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {(sessions ?? []).map((session) => (
            <div key={session.id} className="border rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{session.topic}</p>
                <p className="text-xs text-gray-500">{session.session_date}</p>
              </div>
              <Link
                href={`/scan/${session.id}`}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
              >
                Scan
              </Link>
            </div>
          ))}
        </div>
        
        <AddSessionForm eventId={event.id} />
      </section>

      {/* Attendance Table */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Attendee Roster ({registrations?.length ?? 0})</h2>
        <div className="border rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3 text-right">Classes Attended</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(registrations ?? []).map((reg) => {
                const person = Array.isArray(reg.people) ? reg.people[0] : reg.people;
                const count = attendedCount.get(reg.person_id) ?? 0;
                return (
                  <tr key={reg.person_id}>
                    <td className="p-3 font-medium">{person?.full_name}</td>
                    <td className="p-3 text-gray-600">{person?.email}</td>
                    <td className="p-3 text-right font-semibold">
                      {count} / {totalSessions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default function EventDashboard({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-gray-500">Loading dashboard...</p>}>
      <DashboardContent params={params} />
    </Suspense>
  );
}