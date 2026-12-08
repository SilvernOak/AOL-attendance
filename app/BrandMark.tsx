export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3">
      {/* To use your official club logo:
          1. Put your image file at: public/aol-logo.png
          2. Replace the <div ...><svg ... /></div> block below with:
             <img src="/aol-logo.png" alt="The Art of Living" className="h-10 w-auto object-contain rounded-lg bg-white/95 p-1 shadow-sm" />
      */}
      <div
        className={`h-10 w-10 rounded-xl flex items-center justify-center shadow-sm shrink-0 ${
          light
            ? 'bg-white/20 backdrop-blur-sm border border-white/30 text-white'
            : 'bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 text-white'
        }`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6" aria-hidden="true">
          {/* Rising sun */}
          <circle cx="18" cy="14" r="4.5" fill="currentColor" opacity="0.95" />
          {/* Lotus petals */}
          <path
            d="M18 17C14.5 17 11.5 20.5 11.5 25.5C14.5 25.5 16.8 24.5 18 22.8C19.2 24.5 21.5 25.5 24.5 25.5C24.5 20.5 21.5 17 18 17Z"
            fill="currentColor"
          />
          <path
            d="M6.5 23.5C9.5 22 12.5 23.2 14.5 26C11 26.8 8.2 25.8 6.5 23.5Z"
            fill="currentColor"
            opacity="0.8"
          />
          <path
            d="M29.5 23.5C26.5 22 23.5 23.2 21.5 26C25 26.8 27.8 25.8 29.5 23.5Z"
            fill="currentColor"
            opacity="0.8"
          />
          <path
            d="M11 28.5H25"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.18em] ${
            light ? 'text-amber-100' : 'text-orange-600'
          }`}
        >
          The Art of Living
        </p>
        <p className={`text-sm font-bold ${light ? 'text-white' : 'text-stone-900'}`}>
          Attendance &amp; Check-In
        </p>
      </div>
    </div>
  );
}