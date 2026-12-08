'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Scanner } from '@yudiel/react-qr-scanner';
import { BrandMark } from '@/app/BrandMark';

type Feedback = {
  status: 'success' | 'warning' | 'error';
  name?: string;
  message: string;
};

function ScannerView() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [paused, setPaused] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleScan(detectedCodes: { rawValue: string }[]) {
    const personId = detectedCodes[0]?.rawValue;
    if (!personId || paused) return;

    setPaused(true);

    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personId, sessionId }),
      });
      const data: Feedback = await res.json();
      setFeedback(data);

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(data.status === 'success' ? 100 : [100, 50, 100]);
      }
    } catch {
      setFeedback({ status: 'error', message: 'Network error. Try again.' });
    }

    setTimeout(() => setPaused(false), 2000);
  }

  const bannerStyles = {
    success: 'bg-emerald-600 text-white border border-emerald-400/40',
    warning: 'bg-amber-500 text-white border border-amber-300/40',
    error: 'bg-red-600 text-white border border-red-400/40',
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 text-white flex flex-col items-center p-6 gap-6">
      <div className="w-full max-w-sm flex items-center justify-between">
        <BrandMark light />
        <Link
          href="/"
          className="text-xs font-medium text-amber-200 hover:text-white bg-white/10 px-3 py-1.5 rounded-lg transition"
        >
          Hub
        </Link>
      </div>

      <div className="w-full max-w-sm overflow-hidden rounded-3xl border-2 border-amber-500/60 shadow-2xl shadow-orange-500/15 bg-black">
        <Scanner
          onScan={handleScan}
          paused={paused}
          formats={['qr_code']}
          constraints={{ facingMode: 'environment' }}
        />
      </div>

      {feedback && (
        <div
          className={`w-full max-w-sm p-4 rounded-2xl text-center shadow-lg ${bannerStyles[feedback.status]}`}
        >
          {feedback.name && <p className="text-lg font-bold">{feedback.name}</p>}
          <p className="text-sm">{feedback.message}</p>
        </div>
      )}

      <p className="text-xs text-amber-100/70">
        {paused ? 'Processing scan...' : 'Point camera at attendee QR pass'}
      </p>
    </main>
  );
}

export default function ScanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-950 text-amber-200/70 flex items-center justify-center p-6">
          Loading scanner...
        </div>
      }
    >
      <ScannerView />
    </Suspense>
  );
}