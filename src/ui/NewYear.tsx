// The booth dressed for New Year: black and gold, a string of gold lights across the top, gold
// fireworks beside her logo, and bunches of shiny balloons at the foot of the booth.
// Her Liwa sign stays on the booth. Drawn in code, so there is nothing to download.
import { NightSky } from './Festive';

type Shine = [light: string, mid: string, dark: string];
const GOLD: Shine = ['#FFF3C4', '#F2C65A', '#B07A1E'];
const WHITE: Shine = ['#FFFFFF', '#F1EEE9', '#B9B1A6'];
const BLACK: Shine = ['#7A7A7A', '#262626', '#050505'];

const n = (v: number) => (Math.round(v * 10) / 10).toString();

/** One shiny balloon on a curly string, as SVG markup. */
function balloon(id: string, cx: number, cy: number, r: number, [light, mid, dark]: Shine, turn: number, len: number) {
  const top = cy - r * 1.12;
  const body = `M${cx} ${n(top)}C${n(cx + r * 1.08)} ${n(top)} ${n(cx + r * 1.02)} ${n(cy + r * 0.5)} ${cx} ${n(cy + r * 1.1)}C${n(cx - r * 1.02)} ${n(cy + r * 0.5)} ${n(cx - r * 1.08)} ${n(top)} ${cx} ${n(top)}Z`;
  const y0 = cy + r * 1.22;
  const string = `M${cx} ${n(y0)}c${n(-r * 0.25)} ${n(r * 0.5 * len)} ${n(r * 0.25)} ${n(r * 0.8 * len)} 0 ${n(r * 1.3 * len)}s${n(-r * 0.2)} ${n(r * 0.6 * len)} ${n(r * 0.05)} ${n(r * 1.2 * len)}`;
  return `<g transform="rotate(${turn} ${cx} ${cy})">
    <defs><radialGradient id="${id}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="${light}"/><stop offset=".5" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>
    <path d="${string}" fill="none" stroke="${dark}" stroke-width="${n(r * 0.045)}" opacity=".85"/>
    <path d="${body}" fill="url(#${id})"/>
    <path d="M${n(cx - r * 0.1)} ${n(y0)}L${n(cx + r * 0.1)} ${n(y0)}L${cx} ${n(cy + r * 1.06)}Z" fill="${dark}"/>
    <ellipse cx="${n(cx - r * 0.36)}" cy="${n(cy - r * 0.48)}" rx="${n(r * 0.16)}" ry="${n(r * 0.32)}" fill="#fff" opacity=".75" transform="rotate(28 ${n(cx - r * 0.36)} ${n(cy - r * 0.48)})"/>
  </g>`;
}

const LEFT = [
  balloon('nyl0', 42, 52, 34, GOLD, -10, 1.3),
  balloon('nyl1', 86, 104, 27, WHITE, 6, 1.1),
  balloon('nyl2', 30, 136, 29, BLACK, -4, 0.9),
].join('');
const RIGHT = [
  balloon('nyr0', 78, 44, 34, GOLD, 10, 1.4),
  balloon('nyr1', 36, 106, 27, GOLD, -6, 1.1),
  balloon('nyr2', 90, 136, 29, WHITE, 6, 0.9),
].join('');

/** A bunch of three balloons standing at one foot of the booth. */
export function PartyBalloons({ side }: { side: 'left' | 'right' }) {
  return (
    <svg className={`ny-balloons ny-balloons-${side}`} viewBox="0 0 120 240" aria-hidden
      dangerouslySetInnerHTML={{ __html: side === 'left' ? LEFT : RIGHT }} />
  );
}

/** A gold firework: thin rays, long and short, with a dot at the end of every other one. */
function burstMarkup(rays: number) {
  let s = '';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const r1 = 9 + (i % 3) * 2.5;
    const r2 = i % 2 ? 30 + (i % 5) * 2 : 44 + (i % 4);
    s += `<path d="M${n(50 + r1 * Math.cos(a))} ${n(50 + r1 * Math.sin(a))}L${n(50 + r2 * Math.cos(a))} ${n(50 + r2 * Math.sin(a))}"/>`;
    if (i % 2 === 0) s += `<circle cx="${n(50 + (r2 + 3.4) * Math.cos(a))}" cy="${n(50 + (r2 + 3.4) * Math.sin(a))}" r="1.3" stroke="none"/>`;
  }
  return s;
}
const BURST = burstMarkup(28);

function Firework({ className }: { className: string }) {
  return <svg className={`ny-burst ${className}`} viewBox="0 0 100 100" fill="#E3B04B" stroke="#E3B04B" strokeWidth="1.5" strokeLinecap="round" aria-hidden dangerouslySetInnerHTML={{ __html: BURST }} />;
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

/** The New Year night: gold stars, gold lights across the top and a firework on each side. */
export function PartyNight() {
  return (
    <>
      <NightSky gold />
      <PartyLights />
      <Firework className="ny-burst-l" />
      <Firework className="ny-burst-r" />
    </>
  );
}
