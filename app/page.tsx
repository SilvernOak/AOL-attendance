import { Suspense } from 'react';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import { CreateEventForm, CopyLinkButton } from './OrganizerControls';
import { DeleteEventButton } from './DeleteButtons';

async function EventsList() {
  const { data: events } = await supabaseAdmin
    .from('events')
    .select('id, title, created_at, sessions(id), registrations(person_id)')
    .order('created_at', { ascending: false });

  if (!events || events.length === 0) {
    return <p className="text-sm text-gray-500">No events yet. Create your first one above.</p>;
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div
          key={event.id}
          className="bg-white border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm"
        >
          <div>
            <h3 className="text-lg font-bold text-gray-900">{event.title}</h3>
            <p className="text-sm text-gray-500">
              {event.sessions?.length ?? 0} sessions · {event.registrations?.length ?? 0} registered
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton eventId={event.id} />
            <Link
              href={`/events/${event.id}`}
              className="bg-black text-white px-4 py-1.5 rounded-lg text-sm font-medium"
            >
              Manage &amp; Scan →
            </Link>
            <DeleteEventButton eventId={event.id} eventTitle={event.title} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">The Art of Living — Attendance</h1>
          <p className="text-sm text-gray-600 mt-1">
            Create events, share registration links, and launch session QR scanners.
          </p>
        </div>

        <CreateEventForm />

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Your Events</h2>
          <Suspense fallback={<p className="text-sm text-gray-500">Loading events...</p>}>
            <EventsList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}