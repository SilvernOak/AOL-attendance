import { Suspense } from 'react';
import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase';
import { BrandMark } from './BrandMark';
import { CreateEventForm, CopyLinkButton } from './OrganizerControls';
import { DeleteEventButton } from './DeleteButtons';

async function EventsList() {
  const { data: events } = await supabaseAdmin
    .from('events')
    .select('id, title, created_at, sessions(id), registrations(person_id)')
    .order('created_at', { ascending: false });

  if (!events || events.length === 0) {
    return (
      <div className="bg-white/85 border border-amber-200/70 rounded-2xl p-8 text-center text-sm text-stone-500">
        No events yet. Create your first program above to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div
          key={event.id}
          className="bg-white/90 backdrop-blur-sm border border-amber-200/70 hover:border-amber-300 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm hover:shadow-md transition"
        >
          <div>
            <h3 className="text-lg font-bold text-stone-900">{event.title}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="inline-flex items-center bg-amber-100/80 text-amber-900 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {event.sessions?.length ?? 0}{' '}
                {(event.sessions?.length ?? 0) === 1 ? 'session' : 'sessions'}
              </span>
              <span className="inline-flex items-center bg-orange-100/70 text-orange-900 text-xs font-medium px-2.5 py-0.5 rounded-full">
                {event.registrations?.length ?? 0} registered
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton eventId={event.id} />
            <Link
              href={`/events/${event.id}`}
              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition"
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
    <main className="min-h-screen aol-bg py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Branded Hero Banner */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 p-7 sm:p-9 text-white shadow-lg shadow-orange-500/15">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-yellow-300/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-orange-900/15 blur-2xl" />

          <div className="relative space-y-4">
            <BrandMark light />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Organizer Hub
              </h1>
              <p className="text-amber-50/90 text-sm sm:text-base mt-1 max-w-xl">
                Create programs, share one-click QR registration links, and check participants in effortlessly at every session.
              </p>
            </div>
          </div>
        </header>

        <CreateEventForm />

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-stone-900 px-1">Your Programs &amp; Events</h2>
          <Suspense
            fallback={
              <p className="text-sm text-stone-500 px-1">Loading events...</p>
            }
          >
            <EventsList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}