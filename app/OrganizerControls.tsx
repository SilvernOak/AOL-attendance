'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CopyLinkButton({ eventId }: { eventId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/register/${eventId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="border border-gray-300 hover:bg-gray-100 text-gray-800 px-3 py-1.5 rounded-lg text-sm font-medium transition"
    >
      {copied ? 'Copied Link!' : 'Copy Registration Link'}
    </button>
  );
}

export function CreateEventForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [sessions, setSessions] = useState([{ session_date: '', topic: '' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function addSessionRow() {
    setSessions([...sessions, { session_date: '', topic: '' }]);
  }

  function removeSessionRow(index: number) {
    setSessions(sessions.filter((_, i) => i !== index));
  }

  function updateSession(index: number, field: 'session_date' | 'topic', value: string) {
    const updated = [...sessions];
    updated[index] = { ...updated[index], [field]: value };
    setSessions(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, sessions }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Could not create event.');
      return;
    }

    setTitle('');
    setSessions([{ session_date: '', topic: '' }]);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border rounded-2xl p-6 shadow-sm space-y-4">
      <h2 className="text-lg font-bold text-gray-900">Create New Event</h2>
      {error && <p className="text-sm text-red-600 bg-red-50 p-2.5 rounded-lg">{error}</p>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Event / Series Name</label>
        <input
          type="text"
          required
          placeholder="e.g., Happiness Program — December Batch"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded-lg p-2.5 text-gray-900"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">Sessions</label>
          <button
            type="button"
            onClick={addSessionRow}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            + Add Session
          </button>
        </div>

        {sessions.map((session, idx) => (
          <div key={idx} className="flex flex-col sm:flex-row gap-2">
            <input
              type="date"
              required
              value={session.session_date}
              onChange={(e) => updateSession(idx, 'session_date', e.target.value)}
              className="border rounded-lg p-2 text-sm text-gray-900"
            />
            <input
              type="text"
              required
              placeholder={`Session ${idx + 1} topic (e.g., Day 1: Intro & Breathwork)`}
              value={session.topic}
              onChange={(e) => updateSession(idx, 'topic', e.target.value)}
              className="flex-1 border rounded-lg p-2 text-sm text-gray-900"
            />
            {sessions.length > 1 && (
              <button
                type="button"
                onClick={() => removeSessionRow(idx)}
                className="text-xs text-red-600 px-2 py-1 hover:bg-red-50 rounded"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        disabled={loading}
        className="bg-black text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
      >
        {loading ? 'Creating...' : 'Create Event'}
      </button>
    </form>
  );
}