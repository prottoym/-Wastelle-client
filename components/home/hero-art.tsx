/** Self-contained hero illustration (no external image needed). */
export function HeroArt() {
  return (
    <svg viewBox="0 0 560 480" className="h-auto w-full" role="img" aria-label="Collection truck, recycling bins and a loop of recycling arrows">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dff5c8" />
          <stop offset="1" stopColor="#f3fbe7" />
        </linearGradient>
      </defs>
      <circle cx="290" cy="215" r="200" fill="url(#sky)" />
      <circle cx="290" cy="215" r="150" fill="none" stroke="#2f7d58" strokeWidth="2" strokeDasharray="4 10" opacity="0.5" />

      {/* sun */}
      <circle cx="455" cy="95" r="34" fill="#b6e66b" />

      {/* hills */}
      <path d="M0 380 Q140 300 280 360 T560 330 V480 H0Z" fill="#2f7d58" opacity="0.18" />
      <path d="M0 410 Q160 350 300 400 T560 380 V480 H0Z" fill="#1f5c42" opacity="0.25" />
      <rect x="0" y="420" width="560" height="60" fill="#1f4d3a" />
      <rect x="0" y="446" width="560" height="4" fill="#b6e66b" opacity="0.6" strokeDasharray="30 22" />

      {/* trees */}
      <g>
        <rect x="58" y="332" width="9" height="60" fill="#5b4636" />
        <circle cx="62" cy="322" r="34" fill="#2f7d58" />
        <circle cx="44" cy="338" r="22" fill="#3e9a6e" />
        <rect x="500" y="344" width="8" height="50" fill="#5b4636" />
        <circle cx="504" cy="334" r="28" fill="#2f7d58" />
      </g>

      {/* recycling arrows */}
      <g transform="translate(290 190)" fill="#1f5c42">
        <g>
          <path d="M-18 -78 L18 -78 L0 -108 Z" transform="rotate(0)" />
          <path d="M-18 -78 L18 -78 L0 -108 Z" transform="rotate(120)" />
          <path d="M-18 -78 L18 -78 L0 -108 Z" transform="rotate(240)" />
        </g>
        <g fill="none" stroke="#1f5c42" strokeWidth="14" strokeLinecap="round">
          <path d="M-62 -48 A78 78 0 0 1 20 -75" />
          <path d="M66 -42 A78 78 0 0 1 48 62" transform="rotate(0)" />
          <path d="M-30 74 A78 78 0 0 1 -75 -10" />
        </g>
      </g>

      {/* bins */}
      <g transform="translate(76 330)">
        <rect x="0" y="12" width="52" height="68" rx="6" fill="#3b82c4" />
        <rect x="-4" y="4" width="60" height="12" rx="4" fill="#2f6ba3" />
        <text x="26" y="56" textAnchor="middle" fontSize="22" fill="#fff" fontWeight="700">♻</text>
      </g>
      <g transform="translate(140 334)">
        <rect x="0" y="12" width="52" height="64" rx="6" fill="#f2b43d" />
        <rect x="-4" y="4" width="60" height="12" rx="4" fill="#d89a22" />
        <text x="26" y="54" textAnchor="middle" fontSize="22" fill="#fff" fontWeight="700">♻</text>
      </g>
      <g transform="translate(204 338)">
        <rect x="0" y="12" width="52" height="60" rx="6" fill="#2f7d58" />
        <rect x="-4" y="4" width="60" height="12" rx="4" fill="#1f5c42" />
        <text x="26" y="52" textAnchor="middle" fontSize="22" fill="#fff" fontWeight="700">♻</text>
      </g>

      {/* truck */}
      <g transform="translate(300 318)">
        <rect x="0" y="0" width="150" height="82" rx="10" fill="#b6e66b" />
        <rect x="150" y="26" width="64" height="56" rx="8" fill="#2f7d58" />
        <path d="M160 34 H198 L208 54 H160Z" fill="#dff5c8" />
        <rect x="14" y="14" width="30" height="30" rx="6" fill="#1f5c42" opacity="0.15" />
        <text x="75" y="52" textAnchor="middle" fontSize="30" fill="#1f5c42" fontWeight="700">♻</text>
        <circle cx="44" cy="86" r="17" fill="#222" />
        <circle cx="44" cy="86" r="7" fill="#ccc" />
        <circle cx="176" cy="86" r="17" fill="#222" />
        <circle cx="176" cy="86" r="7" fill="#ccc" />
      </g>

      {/* floating leaves */}
      <g fill="#3e9a6e">
        <path d="M120 120 q22 -26 46 0 q-22 26 -46 0z" opacity="0.8" />
        <path d="M430 190 q18 -22 38 0 q-18 22 -38 0z" opacity="0.7" />
        <path d="M95 215 q14 -16 28 0 q-14 16 -28 0z" opacity="0.6" />
      </g>
    </svg>
  );
}
