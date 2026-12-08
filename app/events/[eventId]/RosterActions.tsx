'use client';

import { useState } from 'react';

function formatWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export default function RosterActions({
  eventId,
  eventTitle,
  personId,
  fullName,
  phone,
}: {
  eventId: string;
  eventTitle: string;
  personId: string;
  fullName: string;
  phone: string | null;
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  function handleWhatsApp() {
    if (!phone) return;
    const cleanPhone = formatWhatsAppPhone(phone);
    const passUrl = `${window.location.origin}/pass/${eventId}/${personId}`;
    const message = `Hi ${fullName}! Here is your QR attendance pass for ${eventTitle} (The Art of Living). Please keep it handy for check-in at every session:\n\n${passUrl}`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  async function handleEmail() {
    setStatus('sending');
    const res = await fetch(`/api/events/${eventId}/send-pass`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personId }),
    });

    if (res.ok) {
      setStatus('sent');
      setTimeout(() => setStatus('idle'), 3000);
    } else {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  }

  return (
    <div className="inline-flex items-center justify-end gap-1.5">
      <button
        type="button"
        onClick={handleEmail}
        disabled={status === 'sending'}
        className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-800 transition disabled:opacity-50 cursor-pointer"
      >
        {status === 'sending'
          ? 'Sending...'
          : status === 'sent'
            ? 'Sent ✓'
            : status === 'error'
              ? 'Failed'
              : 'Email QR'}
      </button>

      {phone && (
        <button
          type="button"
          onClick={handleWhatsApp}
          className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition cursor-pointer"
        >
          WhatsApp
        </button>
      )}
    </div>
  );
}