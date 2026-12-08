export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`rounded-xl px-3 py-1.5 shadow-sm shrink-0 ${
          light
            ? 'bg-white/95 border border-white/60'
            : 'bg-white border border-violet-200/80'
        }`}
      >
        <img
          src="/aol-logo.png"
          alt="The Art of Living"
          className="h-9 sm:h-10 w-auto object-contain block"
        />
      </div>

      <div
        className={`border-l pl-3 leading-tight ${
          light ? 'border-white/30' : 'border-violet-200'
        }`}
      >
        <p
          className={`text-xs font-bold uppercase tracking-[0.14em] ${
            light ? 'text-white' : 'text-violet-900'
          }`}
        >
          Attendance
        </p>
        <p className={`text-xs font-medium ${light ? 'text-violet-100' : 'text-slate-500'}`}>
          &amp; Check-In
        </p>
      </div>
    </div>
  );
}