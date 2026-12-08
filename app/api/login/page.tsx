'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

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
    <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-md max-w-sm w-full space-y-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organizer Access</h1>
          <p className="text-sm text-gray-600 mt-1">
            Enter the club passcode to manage events and scan attendance.
          </p>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}

        <input
          type="password"
          placeholder="Club Passcode"
          required
          autoFocus
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          className="w-full border p-2.5 rounded-lg text-gray-900"
        />

        <button
          disabled={loading}
          className="w-full bg-black text-white py-2.5 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? 'Checking...' : 'Unlock'}
        </button>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 text-gray-500">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}