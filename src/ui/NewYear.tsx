// The booth dressed for New Year: black and gold, a string of gold lights across the top, and real
// fireworks going off on the right and the left of the booth (fireworks.ts).
// Her Liwa sign stays on the booth. Drawn in code, so there is nothing to download.
import { useEffect, useRef } from 'react';
import { NightSky } from './Festive';
import { startFireworks } from './fireworks';

const n = (v: number) => (Math.round(v * 10) / 10).toString();

/** Fireworks on the right and the left, behind the booth. */
function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? startFireworks(ref.current) : undefined), []);
  return <canvas ref={ref} className="ny-fireworks" aria-hidden />;
}

/** Gold lights strung across the top of the screen, twinkling in turn. */
function PartyLights() {
  const bulbs = Array.from({ length: 17 }, (_, i) => {
    const x = (i / 16) * 390;
    const y = 14 + 16 * Math.sin((i / 16) * Math.PI);
    return { x: n(x), y: n(y), odd: i % 2 === 1 };
  });
  return (
    <svg className="ny-lights" viewBox="0 0 390 44" preserveAspectRatio="xMidYMin slice" aria-hidden>
      <path d="M0 14Q195 46 390 14" fill="none" stroke="#5B4A2A" strokeWidth="1" />
      {bulbs.map((b, i) => (
        <g key={i} className={b.odd ? 'ny-bulb is-b' : 'ny-bulb'}>
          <circle cx={b.x} cy={b.y} r="7" fill="#FFE7A8" opacity=".25" />
          <circle cx={b.x} cy={b.y} r="2.6" fill="#FFE7A8" />
        </g>
      ))}
    </svg>
  );
}

/** The New Year night: gold stars, gold lights across the top and fireworks on each side. */
export function PartyNight() {
  return (
    <>
      <NightSky gold />
      <Fireworks />
      <PartyLights />
    </>
  );
}
