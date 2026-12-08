export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3">
      {/* To use your official club logo:
          1. Put your image file at: public/aol-logo.png
          2. Replace the <div ...><svg ... /></div> block below with:
             <img src="/aol-logo.png" alt="The Art of Living" className="h-10 w-auto object-contain rounded-lg bg-white/95 p-1 shadow-sm" />
      */}
      <img src="/aol-logo.png" alt="The Art of Living" className="h-10 w-auto object-contain rounded-lg bg-white/95 p-1 shadow-sm" />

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