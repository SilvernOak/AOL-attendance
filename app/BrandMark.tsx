export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3">
      {/* If you later save a REAL transparent PNG (no grey checkerboard) to public/aol-logo.png,
          replace the <div> below with:
          <img src="/aol-logo.png" alt="The Art of Living" className="h-11 w-auto object-contain rounded-xl bg-white/95 px-2.5 py-1 shadow-sm" />
      */}
      <div
        className={`h-11 px-2.5 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${
          light
            ? 'bg-white/95 border border-white/60'
            : 'bg-white border border-violet-200/80'
        }`}
      >
        <svg viewBox="0 0 64 38" fill="none" className="h-7 w-11" aria-hidden="true">
          {/* Sun rays */}
          <g stroke="#9a3412" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
            <line x1="32" y1="6" x2="32" y2="11.5" />
            <line x1="24.5" y1="7.8" x2="26.8" y2="12.8" />
            <line x1="39.5" y1="7.8" x2="37.2" y2="12.8" />
            <line x1="18.2" y1="12.5" x2="22.1" y2="16" />
            <line x1="45.8" y1="12.5" x2="41.9" y2="16" />
            <line x1="14.5" y1="19" x2="19.3" y2="20.7" />
            <line x1="49.5" y1="19" x2="44.7" y2="20.7" />
          </g>
          {/* Rising golden sun */}
          <path d="M20.5 30 A11.5 11.5 0 0 1 43.5 30 Z" fill="#f59e0b" stroke="#9a3412" strokeWidth="1.5" />
          {/* Left swan silhouette */}
          <path
            d="M7 29 C8.5 23.5, 13.5 22, 16 25.5 C16.8 22.5, 15.8 18.5, 13.3 18 C11.8 17.7, 11 19, 12.2 19.6"
            stroke="#6d28d9"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M6.5 24.5 C9.5 24.5, 11.5 26, 13 28.5" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" />
          {/* Right swan silhouette */}
          <path
            d="M57 29 C55.5 23.5, 50.5 22, 48 25.5 C47.2 22.5, 48.2 18.5, 50.7 18 C52.2 17.7, 53 19, 51.8 19.6"
            stroke="#6d28d9"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M57.5 24.5 C54.5 24.5, 52.5 26, 51 28.5" stroke="#6d28d9" strokeWidth="1.5" strokeLinecap="round" />
          {/* Horizon line */}
          <line x1="4" y1="30.5" x2="60" y2="30.5" stroke="#6d28d9" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      <div className="leading-tight">
        <p
          className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
            light ? 'text-violet-100' : 'text-violet-700'
          }`}
        >
          The Art of Living
        </p>
        <p className={`text-sm font-bold ${light ? 'text-white' : 'text-slate-900'}`}>
          Attendance &amp; Check-In
        </p>
      </div>
    </div>
  );
}