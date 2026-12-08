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
      className="bg-white border rounded-2xl p-4 shadow-sm space-y-3"
    >
      <h3 className="text-sm font-bold text-gray-900">Add Another Session</h3>
      {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="date"
          required
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          className="border rounded-lg p-2 text-sm text-gray-900"
        />
        <input
          type="text"
          required
          placeholder="Session topic (e.g., Day 3: Follow-up)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="flex-1 border rounded-lg p-2 text-sm text-gray-900"
        />
        <button
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          {loading ? 'Adding...' : '+ Add Session'}
        </button>
      </div>
    </form>
  );
}