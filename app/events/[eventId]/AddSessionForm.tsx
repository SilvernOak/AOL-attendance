'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddSessionForm({ eventId }: { eventId: string }) {
  const router = useRouter();
  const [sessionDate, setSessionDate] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch(`/api/events/${eventId}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_date: sessionDate, topic }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Could not add session.');
      return;
    }

    setSessionDate('');
    setTopic('');
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/90 backdrop-blur-sm border border-amber-200/80 rounded-2xl p-5 shadow-sm space-y-3"
    >
      <h3 className="text-sm font-bold text-stone-900">Add Another Session</h3>
      {error && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-xl">
          {error}
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="date"
          required
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          className="bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl p-2.5 text-sm text-stone-900 transition"
        />
        <input
          type="text"
          required
          placeholder="Session topic (e.g., Day 3: Sudarshan Kriya Follow-up)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="flex-1 bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl p-2.5 text-sm text-stone-900 transition"
        />
        <button
          disabled={loading}
          className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Adding...' : '+ Add Session'}
        </button>
      </div>
    </form>
  );
}