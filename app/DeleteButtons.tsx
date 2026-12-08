'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function DeleteEventButton({
  eventId,
  eventTitle,
  redirectHome = false,
  variant = 'light',
}: {
  eventId: string;
  eventTitle: string;
  redirectHome?: boolean;
  variant?: 'light' | 'hero';
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${eventTitle}"?\n\nThis permanently removes all its sessions, registrations, and attendance records.`
    );
    if (!confirmed) return;

    setDeleting(true);
    const res = await fetch(`/api/events/${eventId}`, { method: 'DELETE' });

    if (!res.ok) {
      setDeleting(false);
      alert('Failed to delete event.');
      return;
    }

    if (redirectHome) {
      router.push('/');
    }
    router.refresh();
  }

  const styles =
    variant === 'hero'
      ? 'bg-rose-950/30 hover:bg-rose-950/50 text-white border border-white/25 backdrop-blur-sm'
      : 'border border-rose-200 text-rose-600 hover:bg-rose-50';

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className={`px-3.5 py-2 rounded-xl text-sm font-medium transition disabled:opacity-50 cursor-pointer ${styles}`}
    >
      {deleting ? 'Deleting...' : 'Delete'}
    </button>
  );
}

export function DeleteSessionButton({
  eventId,
  sessionId,
  topic,
}: {
  eventId: string;
  sessionId: string;
  topic: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete session "${topic}"?\n\nAny check-ins recorded for this session will also be removed.`
    );
    if (!confirmed) return;

    setDeleting(true);
    const res = await fetch(`/api/events/${eventId}/sessions/${sessionId}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      setDeleting(false);
      alert('Failed to delete session.');
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="border border-rose-200 text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-xl text-sm font-medium transition disabled:opacity-50 cursor-pointer"
    >
      {deleting ? '...' : 'Delete'}
    </button>
  );
}