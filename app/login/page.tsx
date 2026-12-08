'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BrandMark } from '@/app/BrandMark';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Incorrect passcode.');
      return;
    }

    const next = searchParams.get('next');
    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
    router.push(safeNext);
    router.refresh();
  }

  return (
    <main className="min-h-screen aol-bg flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 backdrop-blur-sm border border-amber-200 rounded-3xl shadow-xl shadow-orange-500/10 max-w-sm w-full overflow-hidden"
      >
        <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500" />
        <div className="p-7 space-y-5">
          <BrandMark />

          <div>
            <h1 className="text-2xl font-bold text-stone-900">Organizer Access</h1>
            <p className="text-sm text-stone-500 mt-1">
              Enter the club passcode to manage programs and scan attendance.
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
              {error}
            </p>
          )}

          <input
            type="password"
            placeholder="Club Passcode"
            required
            autoFocus
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            className="w-full bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none p-3 rounded-xl text-stone-900 transition"
          />

          <button
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white py-3 rounded-xl font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Checking...' : 'Unlock'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen aol-bg flex items-center justify-center p-6 text-stone-500">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}