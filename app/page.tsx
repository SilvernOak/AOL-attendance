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
      <div className="bg-white/85 border border-violet-200/70 rounded-2xl p-8 text-center text-sm text-slate-500">
        No events yet. Create your first program above to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <div
          key={event.id}
          className="bg-white/85 backdrop-blur-md border border-violet-200/70 hover:border-violet-300 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm shadow-violet-900/5 hover:shadow-md transition"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-900">{event.title}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="inline-flex items-center bg-violet-100/90 text-violet-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {event.sessions?.length ?? 0}{' '}
                {(event.sessions?.length ?? 0) === 1 ? 'session' : 'sessions'}
              </span>
              <span className="inline-flex items-center bg-orange-100/80 text-orange-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                {event.registrations?.length ?? 0} registered
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyLinkButton eventId={event.id} />
            <Link
              href={`/events/${event.id}`}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm shadow-orange-500/20 transition"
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
        <header className="relative overflow-hidden rounded-3xl aol-hero p-7 sm:p-9 text-white shadow-xl shadow-violet-900/15">
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-amber-300/25 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-violet-300/20 blur-2xl" />

          <div className="relative space-y-4">
            <BrandMark light />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Organizer Hub
              </h1>
              <p className="text-violet-100/95 text-sm sm:text-base mt-1 max-w-xl">
                Create programs, share one-click QR registration links, and check participants in effortlessly at every session.
              </p>
            </div>
          </div>
        </header>

        <CreateEventForm />

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 px-1">Your Programs &amp; Events</h2>
          <Suspense
            fallback={<p className="text-sm text-slate-500 px-1">Loading events...</p>}
          >
            <EventsList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}