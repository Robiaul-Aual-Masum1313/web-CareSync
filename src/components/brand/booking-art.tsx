export function BookingArt() {
  return (
    <svg viewBox="0 0 540 460" aria-hidden className="w-full">
      <circle cx="275" cy="232" r="203" className="fill-accent" />
      <g fill="none" stroke="#44a58c" strokeWidth="2" strokeDasharray="6 9">
        <ellipse cx="270" cy="239" rx="260" ry="137" transform="rotate(-32 270 239)" />
      </g>
      <g stroke="#123c3c" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <g transform="rotate(-9 274 230)">
          <rect x="126" y="104" width="302" height="269" rx="31" fill="#123c3c" />
          <rect x="116" y="94" width="302" height="269" rx="31" fill="#fffdf6" />
          <path d="M116 168v-43q0-31 31-31h240q31 0 31 31v43Z" fill="#22ae91" />
          {[179, 355].map(x => (
            <g key={x}>
              <circle cx={x} cy="127" r="14" fill="#123c3c" />
              <rect x={x-9} y="70" width="18" height="61" rx="9" fill="#ffe1a0" />
            </g>
          ))}
          <g fill="#d3e9e1" stroke="none">
            {Array.from({length: 15}, (_, i) => (
              <rect key={i} x={147 + 52*(i%5)} y={195 + 51*Math.floor(i/5)} width="32" height="32" rx="9" />
            ))}
          </g>
          <circle cx="267" cy="262" r="40" fill="#97e8bd" />
          <path d="m248 261 13 13 27-28" fill="none" strokeWidth="8" />
        </g>
        <g transform="rotate(10 402 330)">
          <path fill="#ff967e" d="M402 408C369 384 316 349 316 305c0-49 58-63 86-23 28-40 86-26 86 23 0 44-53 79-86 103Z" />
          <path d="M338 328h34l12-23 17 46 14-32 7 9h44" stroke="#fffdf6" strokeWidth="7" fill="none" />
        </g>
        <g fill="#ffda84" strokeWidth="3">
          <path d="M73 191q5 33 32 37-27 4-32 37-5-33-32-37 27-4 32-37Z" />
          <path d="M451 67q4 23 23 27-19 4-23 27-4-23-23-27 19-4 23-27Z" />
        </g>
        <path d="M88 337v38m-19-19h38m365-163v28m-14-14h28" stroke="#29ac8f" strokeWidth="10" />
      </g>
    </svg>
  );
}
