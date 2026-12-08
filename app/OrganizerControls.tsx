'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function CopyLinkButton({
  eventId,
  variant = 'light',
}: {
  eventId: string;
  variant?: 'light' | 'hero';
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/register/${eventId}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const styles =
    variant === 'hero'
      ? 'bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-sm'
      : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${styles}`}
    >
      {copied ? '✓ Copied Link!' : 'Copy Registration Link'}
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
    <form
      onSubmit={handleSubmit}
      className="bg-white/90 backdrop-blur-sm border border-amber-200/80 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Create New Program or Event</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Set up a workshop series and add all of its session dates below.
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
          {error}
        </p>
      )}

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Event / Series Name
        </label>
        <input
          type="text"
          required
          placeholder="e.g., Happiness Program — December Batch"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl p-3 text-stone-900 transition"
        />
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-stone-700">Sessions</label>
          <button
            type="button"
            onClick={addSessionRow}
            className="text-sm font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
          >
            + Add Session
          </button>
        </div>

        {sessions.map((session, idx) => (
          <div key={idx} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="date"
              required
              value={session.session_date}
              onChange={(e) => updateSession(idx, 'session_date', e.target.value)}
              className="bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl p-2.5 text-sm text-stone-900 transition"
            />
            <input
              type="text"
              required
              placeholder={`Session ${idx + 1} topic (e.g., Day 1: Intro & Breathwork)`}
              value={session.topic}
              onChange={(e) => updateSession(idx, 'topic', e.target.value)}
              className="flex-1 bg-white border border-stone-200 focus:border-orange-400 focus:ring-2 focus:ring-amber-200 outline-none rounded-xl p-2.5 text-sm text-stone-900 transition"
            />
            {sessions.length > 1 && (
              <button
                type="button"
                onClick={() => removeSessionRow(idx)}
                className="text-xs font-medium text-red-600 px-3 py-2 hover:bg-red-50 rounded-xl transition cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        disabled={loading}
        className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
      >
        {loading ? 'Creating...' : 'Create Event'}
      </button>
    </form>
  );
}