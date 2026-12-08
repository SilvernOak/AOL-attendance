'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import { BrandMark } from '@/app/BrandMark';

function RegisterForm() {
  const { eventId } = useParams<{ eventId: string }>();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState<{ fullName: string; qrDataUrl: string } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, eventId }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Something went wrong.');
      return;
    }

    setPass({ fullName: data.fullName, qrDataUrl: data.qrDataUrl });
  }

  if (pass) {
    return (
      <main className="min-h-screen aol-bg flex items-center justify-center p-6">
        <div className="bg-white/95 backdrop-blur-sm border border-amber-200 rounded-3xl shadow-xl shadow-orange-500/10 max-w-sm w-full overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-6 py-5 text-white text-center">
            <div className="flex justify-center mb-2">
              <BrandMark light />
            </div>
            <h1 className="text-xl font-bold">You&apos;re Registered!</h1>
          </div>

          <div className="p-6 text-center space-y-4">
            <p className="text-sm text-stone-600">
              Save or screenshot this pass, <strong className="text-stone-900">{pass.fullName}</strong>. Show it at every session entrance.
            </p>

            <div className="bg-amber-50/70 border-2 border-dashed border-amber-300 rounded-2xl p-4 inline-block">
              <img
                src={pass.qrDataUrl}
                alt="Your attendance QR pass"
                className="mx-auto rounded-lg bg-white p-2 shadow-sm"
              />
            </div>

            <a
              href={pass.qrDataUrl}
              download={`${pass.fullName.replace(/\s+/g, '_')}_AOL_pass.png`}
              className="inline-block w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white py-3 rounded-xl font-semibold shadow-sm transition"
            >
              Download QR Pass
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen aol-bg flex items-center justify-center p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 backdrop-blur-sm border border-amber-200 rounded-3xl shadow-xl shadow-orange-500/10 max-w-sm w-full overflow-hidden"
      >
        <div className="h-2 bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500" />
        <div className="p-7 space-y-5">
          <div className="space-y-3">
            <BrandMark />
            <div>
              <h1 className="text-2xl font-bold text-stone-900">Event Registration</h1>
              <p className="text-sm text-stone-500 mt-0.5">
                Enter your details to receive your personal QR attendance pass.
              </p>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
              {error}
            </p>
          )}

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Full Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none p-3 rounded-xl text-stone-900 transition"
            />
            <input
              type="email"
              placeholder="Email Address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none p-3 rounded-xl text-stone-900 transition"
            />
          </div>

          <button
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white py-3 rounded-xl font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Generating Pass...' : 'Get My QR Pass'}
          </button>
        </div>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen aol-bg flex items-center justify-center p-6 text-stone-500">
          Loading...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}