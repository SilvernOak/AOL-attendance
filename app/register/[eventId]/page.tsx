'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';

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
      <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
        <div className="bg-white p-8 rounded-2xl shadow-md max-w-sm w-full text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">You&apos;re Registered!</h1>
          <p className="text-sm text-gray-600">
            Save or screenshot this pass, <strong>{pass.fullName}</strong>. Show it at every session.
          </p>
          <img src={pass.qrDataUrl} alt="Your attendance QR pass" className="mx-auto border rounded-lg" />
          <a
            href={pass.qrDataUrl}
            download={`${pass.fullName.replace(/\s+/g, '_')}_pass.png`}
            className="inline-block w-full bg-black text-white py-2.5 rounded-lg font-medium"
          >
            Download QR Pass
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-md max-w-sm w-full space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Event Registration</h1>
        {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
        <input
          type="text"
          placeholder="Full Name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full border p-2.5 rounded-lg text-gray-900"
        />
        <input
          type="email"
          placeholder="Email Address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-2.5 rounded-lg text-gray-900"
        />
        <button
          disabled={loading}
          className="w-full bg-black text-white py-2.5 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? 'Generating Pass...' : 'Get My QR Pass'}
        </button>
      </form>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 text-gray-500">Loading...</div>}>
      <RegisterForm />
    </Suspense>
  );
}