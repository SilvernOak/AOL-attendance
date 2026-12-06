'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { Scanner } from '@yudiel/react-qr-scanner';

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
    success: 'bg-green-600 text-white',
    warning: 'bg-amber-500 text-white',
    error: 'bg-red-600 text-white',
  };

  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center p-6 gap-6">
      <h1 className="text-xl font-bold">Session Check-In Scanner</h1>

      <div className="w-full max-w-sm overflow-hidden rounded-2xl border-2 border-gray-700">
        <Scanner
          onScan={handleScan}
          paused={paused}
          formats={['qr_code']}
          constraints={{ facingMode: 'environment' }}
        />
      </div>

      {feedback && (
        <div className={`w-full max-w-sm p-4 rounded-xl text-center ${bannerStyles[feedback.status]}`}>
          {feedback.name && <p className="text-lg font-bold">{feedback.name}</p>}
          <p className="text-sm">{feedback.message}</p>
        </div>
      )}

      <p className="text-xs text-gray-400">
        {paused ? 'Processing scan...' : 'Point camera at attendee QR pass'}
      </p>
    </main>
  );
}

export default function ScanPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-950 text-gray-400 flex items-center justify-center p-6">Loading scanner...</div>}>
      <ScannerView />
    </Suspense>
  );
}