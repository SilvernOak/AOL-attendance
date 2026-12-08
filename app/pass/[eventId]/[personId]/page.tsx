import { Suspense } from 'react';
import QRCode from 'qrcode';
import { supabaseAdmin } from '@/lib/supabase';
import { BrandMark } from '@/app/BrandMark';

async function PassContent({
  params,
}: {
  params: Promise<{ eventId: string; personId: string }>;
}) {
  const { eventId, personId } = await params;

  const [{ data: registration }, { data: event }, { data: person }] = await Promise.all([
    supabaseAdmin
      .from('registrations')
      .select('person_id')
      .eq('event_id', eventId)
      .eq('person_id', personId)
      .maybeSingle(),
    supabaseAdmin.from('events').select('id, title').eq('id', eventId).maybeSingle(),
    supabaseAdmin
      .from('people')
      .select('id, full_name, email')
      .eq('id', personId)
      .maybeSingle(),
  ]);

  if (!registration || !event || !person) {
    return (
      <div className="bg-white/95 border border-violet-200 rounded-3xl p-8 max-w-sm w-full text-center shadow-xl">
        <p className="text-slate-800 font-semibold">Pass not found.</p>
        <p className="text-xs text-slate-500 mt-1">
          Please check your link or contact the event organizer.
        </p>
      </div>
    );
  }

  const qrDataUrl = await QRCode.toDataURL(person.id, {
    width: 320,
    margin: 2,
  });

  return (
    <div className="bg-white/95 backdrop-blur-md border border-violet-200 rounded-3xl shadow-xl shadow-violet-900/10 max-w-sm w-full overflow-hidden">
      <div className="aol-hero px-6 py-5 text-white text-center">
        <div className="flex justify-center mb-2">
          <BrandMark light />
        </div>
        <p className="text-xs uppercase tracking-[0.16em] text-violet-100 font-semibold">
          Attendance Pass
        </p>
        <h1 className="text-lg font-bold mt-0.5">{event.title}</h1>
      </div>

      <div className="p-6 text-center space-y-4">
        <div>
          <p className="text-lg font-bold text-slate-900">{person.full_name}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Show this QR pass at the entrance for every session.
          </p>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-amber-50 border-2 border-dashed border-violet-300 rounded-2xl p-4 inline-block">
          <img
            src={qrDataUrl}
            alt="Your attendance QR pass"
            className="mx-auto rounded-lg bg-white p-2 shadow-sm"
          />
        </div>

        <a
          href={qrDataUrl}
          download={`${person.full_name.replace(/\s+/g, '_')}_AOL_pass.png`}
          className="inline-block w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white py-3 rounded-xl font-semibold shadow-sm shadow-orange-500/20 transition"
        >
          Download QR Pass
        </a>
      </div>
    </div>
  );
}

export default function DigitalPassPage({
  params,
}: {
  params: Promise<{ eventId: string; personId: string }>;
}) {
  return (
    <main className="min-h-screen aol-bg flex items-center justify-center p-6">
      <Suspense
        fallback={
          <div className="text-sm text-slate-500">Loading your QR pass...</div>
        }
      >
        <PassContent params={params} />
      </Suspense>
    </main>
  );
}