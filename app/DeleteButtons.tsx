'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';

function DeleteConfirmModal({
  title,
  description,
  onConfirm,
  onClose,
}: {
  title: string;
  description: string;
  onConfirm: (passcode: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDeleting(true);
    setError('');

    const errorMessage = await onConfirm(passcode);
    if (errorMessage) {
      setError(errorMessage);
      setDeleting(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm"
      onClick={() => {
        if (!deleting) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-violet-200 rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden"
      >
        <div className="h-1.5 bg-gradient-to-r from-rose-500 to-orange-500" />
        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{description}</p>
          </div>

          {error && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
              {error}
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Confirm Admin Passcode
            </label>
            <input
              type="password"
              required
              autoFocus
              placeholder="Enter club passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full bg-white border border-violet-200 focus:border-rose-400 focus:ring-2 focus:ring-rose-200 outline-none p-2.5 rounded-xl text-sm text-slate-900 transition"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleting}
              className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50 cursor-pointer"
            >
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}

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
  const [open, setOpen] = useState(false);

  async function handleConfirm(passcode: string): Promise<string | null> {
    const res = await fetch(`/api/events/${eventId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return data.error || 'Failed to delete event.';
    }

    setOpen(false);
    if (redirectHome) {
      router.push('/');
    }
    router.refresh();
    return null;
  }

  const styles =
    variant === 'hero'
      ? 'bg-rose-950/30 hover:bg-rose-950/50 text-white border border-white/25 backdrop-blur-sm'
      : 'border border-rose-200 text-rose-600 hover:bg-rose-50';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${styles}`}
      >
        Delete
      </button>

      {open && (
        <DeleteConfirmModal
          title={`Delete "${eventTitle}"?`}
          description="This permanently removes all sessions, registrations, and attendance records for this event."
          onConfirm={handleConfirm}
          onClose={() => setOpen(false)}
        />
      )}
    </>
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
  const [open, setOpen] = useState(false);

  async function handleConfirm(passcode: string): Promise<string | null> {
    const res = await fetch(`/api/events/${eventId}/sessions/${sessionId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return data.error || 'Failed to delete session.';
    }

    setOpen(false);
    router.refresh();
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border border-rose-200 text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-xl text-sm font-medium transition cursor-pointer"
      >
        Delete
      </button>

      {open && (
        <DeleteConfirmModal
          title={`Delete "${topic}"?`}
          description="Any check-ins recorded for this session will be permanently removed."
          onConfirm={handleConfirm}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}