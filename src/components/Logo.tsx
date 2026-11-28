export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-bowl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fbf5a" />
          <stop offset="1" stopColor="#4f7a2f" />
        </linearGradient>
        <linearGradient id="logo-foam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d4eab0" />
          <stop offset="1" stopColor="#a9d06e" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="#0b0f0c" />
      <g fill="#c7e2a3">
        <ellipse cx="236" cy="194" rx="34" ry="25" transform="rotate(-22 236 194)" />
        <rect x="254" y="58" width="20" height="138" rx="6" />
        <path d="M266 58c36 10 64 32 64 68 0 13-4 25-10 33 2-31-21-49-54-55z" />
      </g>
      <path d="M100 268h312c0 92-70 148-156 148S100 360 100 268z" fill="url(#logo-bowl)" />
      <rect x="204" y="404" width="104" height="22" rx="9" fill="#3d5f24" />
      <ellipse cx="256" cy="268" rx="156" ry="30" fill="url(#logo-foam)" />
      <g fill="#4f7a2f">
        <rect x="166" y="262" width="14" height="12" rx="7" />
        <rect x="196" y="256" width="14" height="24" rx="7" />
        <rect x="226" y="250" width="14" height="36" rx="7" />
        <rect x="272" y="252" width="14" height="32" rx="7" />
        <rect x="302" y="257" width="14" height="22" rx="7" />
        <rect x="332" y="262" width="14" height="12" rx="7" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <a href="#/" className="logo" aria-label="matchao, accueil">
      <LogoMark />
      <span className="logo-word">matchao</span>
    </a>
  );
}
