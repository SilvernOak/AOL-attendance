function SwanArt({ idPrefix }: { idPrefix: string }) {
  return (
    <svg
      viewBox="0 0 300 270"
      fill="none"
      className="w-full h-auto drop-shadow-[0_14px_24px_rgba(109,40,217,0.12)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${idPrefix}-body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#a78bfa" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-wing`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ddd6fe" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Main graceful swan silhouette facing right */}
      <path
        d="M 216 228
           C 234 205, 228 178, 212 152
           C 202 134, 206 108, 222 96
           C 232 90, 244 92, 256 96
           C 250 84, 242 74, 228 70
           C 204 64, 186 82, 186 110
           C 186 134, 198 156, 188 174
           C 162 146, 120 124, 72 128
           C 96 140, 118 152, 134 166
           C 102 154, 72 154, 48 164
           C 74 174, 98 182, 116 190
           C 88 188, 62 194, 42 206
           C 72 222, 128 230, 216 228 Z"
        fill={`url(#${idPrefix}-body)`}
      />

      {/* Sculpted inner wing highlight for 3D depth */}
      <path
        d="M 182 184 C 154 162, 122 146, 86 142 C 110 156, 132 170, 148 184 C 122 178, 94 178, 70 184 C 98 194, 138 202, 186 202 Z"
        fill={`url(#${idPrefix}-wing)`}
      />

      {/* Soft water ripples underneath */}
      <path
        d="M 32 239 Q 130 245, 244 238"
        stroke="#7c3aed"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M 64 251 Q 145 256, 222 250"
        stroke="#f97316"
        strokeOpacity="0.28"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SwanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden"
    >
      {/* Subtle ambient sunrise glow behind the upper center */}
      <div className="absolute left-1/2 -top-28 -translate-x-1/2 h-[420px] w-[680px] rounded-full bg-gradient-to-b from-amber-300/20 via-violet-300/15 to-transparent blur-3xl" />

      {/* Left Swan (facing right toward center) */}
      <div className="absolute -left-14 sm:-left-8 bottom-4 sm:bottom-10 w-[230px] sm:w-[340px] lg:w-[420px] opacity-[0.18]">
        <SwanArt idPrefix="left-swan" />
      </div>

      {/* Right Swan (mirrored, facing left toward center) */}
      <div className="absolute -right-14 sm:-right-8 bottom-4 sm:bottom-10 w-[230px] sm:w-[340px] lg:w-[420px] opacity-[0.18] -scale-x-100">
        <SwanArt idPrefix="right-swan" />
      </div>
    </div>
  );
}