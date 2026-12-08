'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type ParsedRegistrant = {
  full_name: string;
  phone: string;
  email: string;
};

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  result.push(current.trim());
  return result;
}

function normalizeHeader(h: string): string {
  return h.replace(/^\uFEFF/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseCsvText(text: string): {
  rows: ParsedRegistrant[];
  skipped: number;
  error?: string;
} {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return {
      rows: [],
      skipped: 0,
      error: 'CSV must include a header row and at least one data row.',
    };
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeader);

  const nameIdx = headers.findIndex((h) =>
    ['name', 'fullname', 'participantname', 'membername'].includes(h)
  );
  const phoneIdx = headers.findIndex((h) =>
    ['phone', 'phonenumber', 'mobile', 'mobilenumber', 'contact', 'whatsapp'].includes(h)
  );
  const emailIdx = headers.findIndex((h) =>
    ['email', 'emailaddress', 'mail'].includes(h)
  );

  if (nameIdx === -1 || phoneIdx === -1 || emailIdx === -1) {
    return {
      rows: [],
      skipped: 0,
      error: 'CSV headers must include Name, Phone Number, and Email columns.',
    };
  }

  const rows: ParsedRegistrant[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const full_name = cols[nameIdx]?.trim() ?? '';
    const phone = cols[phoneIdx]?.trim() ?? '';
    const email = cols[emailIdx]?.trim().toLowerCase() ?? '';

    if (!full_name || !phone || !email || !email.includes('@')) {
      skipped++;
      continue;
    }

    rows.push({ full_name, phone, email });
  }

  return { rows, skipped };
}

export default function BulkRegisterForm({ eventId }: { eventId: string }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState('');
  const [parsedRows, setParsedRows] = useState<ParsedRegistrant[]>([]);
  const [parseSkipped, setParseSkipped] = useState(0);
  const [sendEmails, setSendEmails] = useState(true);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    registered: number;
    alreadyRegistered: number;
    skipped: number;
    emailsSent: number;
    emailsFailed: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError('');
    setResult(null);

    const file = e.target.files?.[0];
    if (!file) {
      setFileName('');
      setParsedRows([]);
      setParseSkipped(0);
      return;
    }

    setFileName(file.name);
    const text = await file.text();
    const parsed = parseCsvText(text);

    if (parsed.error) {
      setError(parsed.error);
      setParsedRows([]);
      setParseSkipped(0);
      return;
    }

    setParsedRows(parsed.rows);
    setParseSkipped(parsed.skipped);
  }

  function handleDownloadTemplate() {
    const sample =
      'Name,Phone Number,Email\nAarav Sharma,+91 9876543210,aarav@example.com\nMeera Nair,+91 9123456780,meera@example.com\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aol_bulk_register_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleUpload() {
    if (parsedRows.length === 0) return;

    setLoading(true);
    setError('');
    setResult(null);

    const res = await fetch(`/api/events/${eventId}/bulk-register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows: parsedRows, sendEmails }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Bulk registration failed.');
      return;
    }

    setResult({
      registered: data.registered,
      alreadyRegistered: data.alreadyRegistered,
      skipped: (data.skipped ?? 0) + parseSkipped,
      emailsSent: data.emailsSent ?? 0,
      emailsFailed: data.emailsFailed ?? 0,
    });
    setParsedRows([]);
    setParseSkipped(0);
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    router.refresh();
  }

  return (
    <div className="bg-white/85 backdrop-blur-md border border-violet-200/70 rounded-2xl p-5 shadow-sm shadow-violet-900/5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Bulk Register via CSV</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload a <code className="font-semibold text-violet-700">.csv</code> with columns:{' '}
            <strong>Name</strong>, <strong>Phone Number</strong>, and <strong>Email</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="text-xs font-semibold text-violet-700 hover:text-orange-600 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
        >
          Download Sample CSV
        </button>
      </div>

      {error && (
        <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
          {error}
        </p>
      )}

      {result && (
        <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-xl space-y-1">
          <p>
            <strong>Import complete:</strong> {result.registered} newly registered
            {result.alreadyRegistered > 0
              ? ` · ${result.alreadyRegistered} already registered (updated)`
              : ''}
            {result.skipped > 0 ? ` · ${result.skipped} incomplete row(s) skipped` : ''}.
          </p>
          {(result.emailsSent > 0 || result.emailsFailed > 0) && (
            <p>
              <strong>QR Emails:</strong> {result.emailsSent} sent
              {result.emailsFailed > 0 ? ` · ${result.emailsFailed} failed (you can resend from the table below)` : ''}.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border file:border-violet-200 file:text-xs file:font-semibold file:bg-violet-50 file:text-violet-800 hover:file:bg-violet-100 file:cursor-pointer cursor-pointer"
        />

        <button
          type="button"
          onClick={handleUpload}
          disabled={loading || parsedRows.length === 0}
          className="shrink-0 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm shadow-orange-500/20 transition disabled:opacity-45 cursor-pointer"
        >
          {loading
            ? sendEmails
              ? 'Importing & Emailing...'
              : 'Importing...'
            : parsedRows.length > 0
              ? `Import ${parsedRows.length} ${parsedRows.length === 1 ? 'Person' : 'People'}`
              : 'Import CSV'}
        </button>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={sendEmails}
          onChange={(e) => setSendEmails(e.target.checked)}
          className="rounded border-violet-300 text-violet-600 focus:ring-violet-400"
        />
        Automatically email QR passes to newly registered attendees
      </label>

      {parsedRows.length > 0 && (
        <div className="bg-violet-50/60 border border-violet-200/70 rounded-xl p-3 space-y-2">
          <p className="text-xs font-semibold text-violet-900">
            Ready to import {parsedRows.length} registrant{parsedRows.length === 1 ? '' : 's'} from{' '}
            <span className="underline">{fileName}</span>
            {parseSkipped > 0 ? ` (${parseSkipped} invalid/empty row(s) will be skipped)` : ''}:
          </p>
          <ul className="text-xs text-slate-600 space-y-1">
            {parsedRows.slice(0, 3).map((r, i) => (
              <li key={i} className="truncate">
                • <strong>{r.full_name}</strong> — {r.phone} — {r.email}
              </li>
            ))}
            {parsedRows.length > 3 && (
              <li className="text-slate-400">…and {parsedRows.length - 3} more</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}