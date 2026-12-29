/** Rows of tilted certificate seals that run off every edge, in one subject's colours. */
export function BadgeArt({ from, to, seal, mark }: { from: string; to: string; seal: string; mark: string }) {
  const id = `badge-${from.slice(1)}`;
  return (
    <svg aria-hidden viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="240" height="135" fill={`url(#${id})`} />
      <g transform="rotate(-14 120 67)">
        {[-1, 0, 1, 2].flatMap((row) =>
          [-1, 0, 1, 2, 3, 4].map((column) => (
            <g key={`${row}-${column}`} transform={`translate(${column * 62 + (row % 2) * 31} ${row * 56 + 12})`}>
              <path d="M-9 14-14 36l14-7 14 7-5-22Z" fill={mark} opacity=".75" />
              {(row + column) % 2 ? <circle r="22" fill={seal} /> : <path d="M0-24 21-12v24L0 24-21 12v-24Z" fill={seal} />}
              <circle r="15" fill="none" stroke={mark} strokeWidth="1.5" strokeDasharray="2.5 2.5" />
              <path d="m-6 0 4.5 4.5L7-5" fill="none" stroke={mark} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )),
        )}
      </g>
    </svg>
  );
}
