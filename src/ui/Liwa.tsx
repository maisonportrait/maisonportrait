// The Liwa event booth, dressed in the owner's poster for Maison Portrait in Liwa
// (Mezair'ah Fort, with Project*2). Guests arrive from its own link: /liwa
//
// The landing page is her poster itself. Her painted stars glint, the big gold star breathes,
// a lamp glows inside the open booth, and ENTER (or a tap on the booth) walks into the doorway.
// The other screens get the same green night with gold stars and her pink and blue dunes.
import { useState, type CSSProperties } from 'react';
import { BRAND } from '../engine/compose';
import { IconArrow, IconInstagram } from './icons';

const POSTER = '/papers/liwa-poster.jpg';

// Places on her 900 x 1600 poster, measured from the picture.
const at = (x: number, y: number): CSSProperties => ({ left: `${(x / 900) * 100}%`, top: `${(y / 1600) * 100}%` });
/** Her small painted stars: x, y, and a size. */
const GLINTS: [number, number, number][] = [
  [203, 262, 0.9], [737, 272, 1.05], [88, 318, 1.15], [46, 449, 1.1], [864, 503, 1.15],
  [819, 694, 1], [791, 884, 1], [99, 906, 0.95], [257, 998, 0.9],
];
const BIG_STAR: [number, number] = [821, 341];
const LAMP: [number, number] = [452, 1056]; // the little star lamp hanging in the doorway

export function LiwaLanding({ onEnter }: { onEnter: () => void }) {
  const [opening, setOpening] = useState(false);

  function enter() {
    if (opening) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onEnter();
    setOpening(true);
    window.setTimeout(onEnter, 900);
  }

  return (
    <main className={'page is-liwa liwa-landing' + (opening ? ' is-open' : '')}>
      <div className="liwa-backdrop" aria-hidden />
      <h1 className="sr-only">Maison Portrait in Liwa</h1>
      <div className="liwa-stage">
        <img
          src={POSTER}
          width={900}
          height={1600}
          fetchPriority="high"
          alt="Maison Portrait in Liwa, at Project 2. 21 December to 2 January, Mezair’ah Fort, Liwa, 4 PM to midnight. A painted desert night with palm trees, the fort, a white horse and the Maison Portrait booth. A little desert memory."
        />
        <span className="liwa-halo" style={at(...BIG_STAR)} aria-hidden />
        {GLINTS.map(([x, y, k], i) => (
          <span key={i} className="liwa-glint" style={{ ...at(x, y), '--k': k, animationDelay: `${-((i * 1.37) % 5.2)}s` }} aria-hidden />
        ))}
        <span className="liwa-lamp" style={at(...LAMP)} aria-hidden />
        {/* Tapping the booth itself also goes in. ENTER below is the button for everyone else. */}
        <span className="liwa-door" onClick={enter} aria-hidden />
        <span className="liwa-dark" aria-hidden />
      </div>
      <div className="liwa-actions">
        <button type="button" className="btn btn-primary landing-enter" onClick={enter}>ENTER <IconArrow /></button>
        <a className="liwa-insta" href={BRAND.instagram} target="_blank" rel="noopener" aria-label="Maison Portrait on Instagram"><IconInstagram /></a>
      </div>
    </main>
  );
}

// ---------- dunes and palms, for the permission and "creating" screens ----------

type Pt = [number, number];

/** A palm in silhouette: a leaning trunk and eight fronds that arch and droop. */
function palm(x: number, base: number, h: number, lean: number) {
  const tx = x + lean;
  const ty = base - h;
  const w = h * 0.035;
  const trunk = `M${x - w} ${base}Q${x + lean * 0.35} ${base - h * 0.5} ${tx - w * 0.45} ${ty}L${tx + w * 0.45} ${ty}Q${x + lean * 0.35 + w * 1.4} ${base - h * 0.5} ${x + w} ${base}Z`;
  const tips: Pt[] = [[-0.58, 0.2], [-0.5, -0.1], [-0.26, -0.3], [0.04, -0.36], [0.3, -0.24], [0.54, -0.02], [0.52, 0.24], [-0.34, 0.32]];
  const fronds = tips.map(([dx, dy]) => {
    const ex = tx + dx * h;
    const ey = ty + dy * h;
    const mx = tx + dx * h * 0.5;
    const my = ty + dy * h * 0.5;
    return `M${tx} ${ty}Q${mx} ${my - h * 0.17} ${ex} ${ey}Q${mx} ${my - h * 0.07} ${tx} ${ty}Z`;
  }).join('');
  return trunk + fronds;
}

const PALMS = [palm(150, 132, 132, 14), palm(255, 128, 96, -10), palm(1360, 118, 124, -16), palm(1468, 124, 88, 8)].join('');

function Dunes() {
  return (
    <svg className="liwa-dunes" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <path d="M0 122C200 74 380 64 560 102C700 132 820 72 1000 62C1180 52 1360 112 1600 92V200H0Z" fill="#7F8BB5" />
      <path d={PALMS} fill="#26331F" />
      <path d="M0 150C260 112 460 122 700 150C900 174 1100 122 1320 120C1450 118 1540 140 1600 136V200H0Z" fill="#C4948E" />
      <path d="M0 186C300 160 600 166 900 182C1150 196 1400 170 1600 176V200H0Z" fill="#DFA58A" />
    </svg>
  );
}

/** Behind the booth on the "creating" screen: dunes and palms on the horizon, pink sand underfoot. */
export function DesertLand() {
  return (
    <div className="liwa-land" aria-hidden>
      <Dunes />
      <div className="liwa-ground" />
    </div>
  );
}

/** Along the bottom of the permission screen: the dunes, then her diamond border. */
export function DesertFloor() {
  return (
    <div className="liwa-floor" aria-hidden>
      <Dunes />
      <div className="liwa-band" />
    </div>
  );
}
