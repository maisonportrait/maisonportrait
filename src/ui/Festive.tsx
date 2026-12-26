// The dressed booth: decorations laid over her booth drawing while an occasion with a
// `scene` is running (see config/occasions.ts). All drawn in code, so nothing to download
// and nothing to update next year. The Liwa event scene is in ui/Liwa.tsx.
import { useEffect, useRef } from 'react';
import { seeded } from '../engine/ornaments';

export type Scene = 'christmas' | 'newyear' | 'liwa';

const PINE = ['#1C3628', '#2B5238', '#4A7650'];
const RED = '#B3202E';
const RED_DARK = '#8E1B26';
const GOLD = '#C9A24B';
const CREAM = '#F6F1E8';

type Pt = [number, number];

/** Short pine needles scattered around each point, split into three shades for depth. */
function needles(points: Pt[], per: number, len: [number, number], seed: number) {
  const rnd = seeded(seed);
  const d = ['', '', ''];
  for (const [x, y] of points) {
    for (let i = 0; i < per; i++) {
      const a = rnd() * Math.PI * 2;
      const l = len[0] + rnd() * (len[1] - len[0]);
      const x0 = x + (rnd() - 0.5) * 4;
      const y0 = y + (rnd() - 0.5) * 4;
      d[Math.min(2, Math.floor(rnd() * 3))] += `M${x0.toFixed(1)} ${y0.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
    }
  }
  return d;
}

function Pine({ body, d, width }: { body: string; d: string[]; width: number }) {
  return (
    <>
      <path d={body} fill="none" stroke={PINE[0]} strokeWidth={width} strokeLinecap="round" />
      {d.map((p, i) => <path key={i} d={p} fill="none" stroke={PINE[i]} strokeWidth={[2.2, 1.8, 1.4][i]} strokeLinecap="round" />)}
    </>
  );
}

function Bow({ x, y, s = 1, color = RED, shade = RED_DARK }: { x: number; y: number; s?: number; color?: string; shade?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2 2C-6 10-9 17-12 24L-6 22L-4 27C-1 19 0 10 0 4Z" fill={shade} />
      <path d="M2 2C6 10 9 17 12 24L6 22L4 27C1 19 0 10 0 4Z" fill={shade} />
      <path d="M0 0C-6-9-18-10-18-2C-18 5-7 4 0 0Z" fill={color} />
      <path d="M0 0C6-9 18-10 18-2C18 5 7 4 0 0Z" fill={color} />
      <path d="M0 0C-4-5-12-6-13-2M0 0C4-5 12-6 13-2" fill="none" stroke={shade} strokeWidth="1" />
      <ellipse cx="0" cy="0" rx="3.4" ry="3" fill={shade} />
    </g>
  );
}

// ---------- garland with fairy lights, hung under the cornice ----------

const ANCHORS = [6, 118, 230, 342, 454];
const TOP = 10;
const SAG = 26;

function swag(i: number, t: number): Pt {
  const x0 = ANCHORS[i];
  const x1 = ANCHORS[i + 1];
  const cx = (x0 + x1) / 2;
  const cy = TOP + SAG * 2;
  const u = 1 - t;
  return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * TOP + 2 * u * t * cy + t * t * TOP];
}

const GARLAND = (() => {
  const pts: Pt[] = [];
  let body = '';
  for (let i = 0; i < 4; i++) {
    body += `M${ANCHORS[i]} ${TOP}Q${(ANCHORS[i] + ANCHORS[i + 1]) / 2} ${TOP + SAG * 2} ${ANCHORS[i + 1]} ${TOP}`;
    for (let k = 0; k <= 26; k++) pts.push(swag(i, k / 26));
  }
  const lights: { x: number; y: number; warm: boolean; delay: number }[] = [];
  let n = 0;
  for (let i = 0; i < 4; i++) {
    for (const t of [0.14, 0.38, 0.62, 0.86]) {
      const [x, y] = swag(i, t);
      lights.push({ x, y: y + 5, warm: n % 3 !== 1, delay: (n * 0.53) % 2.6 });
      n++;
    }
  }
  const baubles = [0, 1, 2, 3].map((i) => {
    const [x, y] = swag(i, 0.5);
    return { x, y: y + 14, red: i % 2 === 0 };
  });
  return { body, needles: needles(pts, 4, [5, 10], 11), lights, baubles };
})();

export function Garland() {
  const g = GARLAND;
  return (
    <svg className="garland" viewBox="0 0 460 66" aria-hidden>
      <defs>
        <radialGradient id="mp-bulb">
          <stop offset="0" stopColor="#FFF4CF" stopOpacity=".95" />
          <stop offset=".35" stopColor="#FFD98A" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFC96A" stopOpacity="0" />
        </radialGradient>
      </defs>
      {g.baubles.map((b, i) => (
        <g key={i}>
          <path d={`M${b.x} ${b.y - 12}V${b.y - 6}`} stroke="#A8823F" strokeWidth="1" />
          <circle cx={b.x} cy={b.y} r="5.6" fill={b.red ? RED : GOLD} />
          <rect x={b.x - 2} y={b.y - 7.4} width="4" height="2.6" rx=".6" fill="#A8823F" />
          <ellipse cx={b.x - 1.8} cy={b.y - 1.8} rx="1.6" ry="1.1" fill="#fff" opacity=".55" />
        </g>
      ))}
      <Pine body={g.body} d={g.needles} width={11} />
      {g.lights.map((l, i) => (
        <g key={i} className="bulb" style={{ animationDelay: `-${l.delay}s` }}>
          <circle cx={l.x} cy={l.y} r="9" fill="url(#mp-bulb)" />
          <circle cx={l.x} cy={l.y} r="2.6" fill={l.warm ? '#FFF1C4' : '#F4C55E'} />
        </g>
      ))}
      <Bow x={230} y={9} s={0.9} />
    </svg>
  );
}

// ---------- snow resting on the cornice and on the step ----------

export function SnowCap() {
  return (
    <svg className="snowcap" viewBox="0 0 460 20" preserveAspectRatio="none" aria-hidden>
      <path
        fill="#FFFFFF"
        d="M0 15C4 8 14 6 30 6C60 2 90 6 120 4C160 1 200 5 240 3C280 1 320 5 360 3C400 1 430 5 446 6C455 7 459 10 460 15L452 14C450 18 444 19 442 14L400 13C398 17 392 17 391 13L330 14C328 19 321 19 320 14L260 13C258 16 253 16 252 13L190 14C188 19 181 19 180 14L120 13C118 17 112 17 111 13L60 14C58 18 52 18 51 14L10 14Z"
      />
    </svg>
  );
}

export function SnowDrift() {
  return (
    <svg className="snowdrift" viewBox="0 0 480 16" preserveAspectRatio="none" aria-hidden>
      <path fill="#FFFFFF" d="M0 16V9C30 4 60 7 90 5C130 2 160 8 200 7C240 6 280 3 320 6C360 9 400 3 440 5C460 6 474 8 480 9V16Z" />
    </svg>
  );
}

// ---------- the wreath that holds her gold star ----------

const WREATH = (() => {
  const pts: Pt[] = [];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    for (const r of [26, 33]) pts.push([50 + Math.cos(a) * r, 48 + Math.sin(a) * r]);
  }
  const berries = [-150, -100, -40, 10, 150].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return [50 + Math.cos(a) * 31, 48 + Math.sin(a) * 31] as Pt;
  });
  return { needles: needles(pts, 3, [5, 9], 23), berries };
})();

export function Wreath() {
  const w = WREATH;
  return (
    <svg className="wreath" viewBox="0 0 100 100" aria-hidden>
      <Pine body="M79.5 48A29.5 29.5 0 1 1 20.5 48A29.5 29.5 0 1 1 79.5 48Z" d={w.needles} width={13} />
      {w.berries.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x - 2.4} cy={y + 1} r="2.6" fill={RED} />
          <circle cx={x + 2.2} cy={y + 1.6} r="2.6" fill={RED} />
          <circle cx={x} cy={y - 2.2} r="2.6" fill={RED} />
          <circle cx={x - 0.8} cy={y - 3} r=".8" fill="#fff" opacity=".6" />
        </g>
      ))}
      <image href="/brand/star-gold.png" x="40.5" y="31" width="19" height="34" />
      <Bow x={50} y={80} s={0.85} />
    </svg>
  );
}

// ---------- wrapped gifts on the step ----------

function Box({ x, y, w, h, fill, ribbon, edge }: { x: number; y: number; w: number; h: number; fill: string; ribbon: string; edge?: string }) {
  const lid = 7;
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y + lid - 1} width={w} height={h - lid + 1} fill={fill} stroke={edge} strokeWidth={edge ? 1 : 0} />
      <rect x={x + w * 0.62} y={y + lid - 1} width={w * 0.38} height={h - lid + 1} fill="#000" opacity=".1" />
      <rect x={x - 3} y={y} width={w + 6} height={lid} fill={fill} stroke={edge} strokeWidth={edge ? 1 : 0} />
      <rect x={x - 3} y={y + lid - 2} width={w + 6} height="2" fill="#000" opacity=".12" />
      <rect x={cx - 3} y={y} width="6" height={h} fill={ribbon} />
      <ellipse cx={cx - 6} cy={y - 3} rx="6.5" ry="3.6" transform={`rotate(-24 ${cx - 6} ${y - 3})`} fill="none" stroke={ribbon} strokeWidth="2.6" />
      <ellipse cx={cx + 6} cy={y - 3} rx="6.5" ry="3.6" transform={`rotate(24 ${cx + 6} ${y - 3})`} fill="none" stroke={ribbon} strokeWidth="2.6" />
      <circle cx={cx} cy={y - 0.5} r="2.6" fill={ribbon} />
    </g>
  );
}

export function Gifts({ side }: { side: 'left' | 'right' }) {
  return (
    <svg className={`gifts gifts-${side}`} viewBox="0 0 84 62" aria-hidden>
      {side === 'left' ? (
        <>
          <Box x={8} y={20} w={40} h={42} fill="#7A1626" ribbon={GOLD} />
          <Box x={53} y={37} w={26} h={25} fill="#E2CC97" ribbon={RED} />
        </>
      ) : (
        <>
          <Box x={6} y={37} w={26} h={25} fill={RED} ribbon={CREAM} />
          <Box x={38} y={22} w={38} h={40} fill="#1F3B2D" ribbon={GOLD} />
        </>
      )}
    </svg>
  );
}

// ---------- a Santa hat for her face drawing ----------

/** `ink` for the black drawing on cream, `light` for the cream drawing in the dark doorway. */
export function SantaHat({ tone }: { tone: 'ink' | 'light' }) {
  const line = tone === 'ink' ? '#1B1917' : 'rgba(246, 241, 232, .9)';
  return (
    <svg className="santa-hat" viewBox="0 0 240 200" aria-hidden>
      <g transform="rotate(-7 120 150)" stroke={line} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M28 150C40 95 95 40 160 28C192 22 214 34 222 56L208 60C200 48 186 46 178 56C190 85 204 120 214 150Z" fill="#B3202E" />
        <path d="M172 72l12 26M180 100l10 22M186 124l8 18" strokeWidth="3" opacity=".45" fill="none" />
        <path d="M14 146C80 128 160 130 228 144L232 172C160 160 80 160 12 176Z" fill={CREAM} />
        <path d="M44 158c4-4 8 2 12-1M92 152c4-4 8 2 12-1M146 153c4-4 8 2 12-1M196 158c4-4 8 2 12-1" strokeWidth="3" fill="none" opacity=".6" />
        <circle cx="222" cy="66" r="16" fill={CREAM} />
      </g>
    </svg>
  );
}

// ---------- the night: stars, hanging baubles, a pine forest and snowy ground ----------

const STARS = (() => {
  const rnd = seeded(41);
  const groups: string[] = ['', '', ''];
  for (let i = 0; i < 84; i++) {
    const x = rnd() * 1000;
    const y = Math.pow(rnd(), 1.4) * 640;
    const r = 0.6 + rnd() * 1.3;
    groups[i % 3] += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
  }
  const big = [[132, 96], [868, 70], [930, 300], [64, 360], [520, 30]].map(([x, y]) => ({ x, y }));
  return { groups, big };
})();

const SPARK = 'M0-1C.12-.32.32-.12 1 0C.32.12.12.32 0 1C-.12.32-.32.12-1 0C-.32-.12-.12-.32 0-1Z';

/** Stars over the booth. Three groups twinkle out of step, and a few bright ones glint. Gold for Liwa. */
export function NightSky({ gold = false }: { gold?: boolean }) {
  return (
    <svg className="night-sky" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMin slice" aria-hidden>
      {STARS.groups.map((d, i) => <path key={i} className="star-group" d={d} fill={gold ? '#E9C98E' : '#F6F1E8'} style={{ animationDelay: `${-i * 1.3}s` }} />)}
      {STARS.big.map((s, i) => (
        <path key={i} className="star-glint" d={SPARK} transform={`translate(${s.x} ${s.y}) scale(${7 + (i % 3) * 2})`} fill={gold ? '#DBA362' : '#F7E3B0'} style={{ animationDelay: `${-i * 1.1}s` }} />
      ))}
    </svg>
  );
}

const HANGING = [
  { x: '5%', len: 70, size: 24, red: false, delay: 0 },
  { x: '14.5%', len: 112, size: 17, red: true, delay: -1.7 },
  { x: '85.5%', len: 96, size: 19, red: true, delay: -0.9 },
  { x: '95%', len: 58, size: 25, red: false, delay: -2.5 },
];

/** Baubles on gold threads from the top of the screen, swaying slowly. */
export function Hanging() {
  return (
    <div className="hanging" aria-hidden>
      {HANGING.map((h, i) => (
        <span key={i} className={'hang' + (i === 1 || i === 2 ? ' is-inner' : '')} style={{ left: h.x, '--len': `${h.len}px`, '--size': `${h.size}px`, animationDelay: `${h.delay}s` }}>
          <svg viewBox="-12 -14 24 26">
            <defs>
              <radialGradient id={`mp-hang-${i}`} cx=".35" cy=".3" r=".75">
                <stop offset="0" stopColor={h.red ? '#E4505C' : '#F6E0A4'} />
                <stop offset=".55" stopColor={h.red ? RED : GOLD} />
                <stop offset="1" stopColor={h.red ? '#5E0E18' : '#7A5A1E'} />
              </radialGradient>
            </defs>
            <rect x="-3" y="-14" width="6" height="4" rx="1" fill="#B8923A" />
            <circle r="11" fill={`url(#mp-hang-${i})`} />
            <path d="M-10.6 2.5C-4 5.5 4 5.5 10.6 2.5" fill="none" stroke={h.red ? '#E6CF98' : '#FFF6DA'} strokeWidth="1.2" opacity=".75" />
            <ellipse cx="-4" cy="-4.5" rx="3" ry="2" fill="#fff" opacity=".5" />
          </svg>
        </span>
      ))}
    </div>
  );
}

const FOREST = (() => {
  const rnd = seeded(9);
  let back = '';
  let front = '';
  const tree = (x: number, h: number, w: number) => {
    let d = `M${x.toFixed(1)} ${(200 - h).toFixed(1)}`;
    const tiers = 4;
    for (let t = 1; t <= tiers; t++) {
      const y = 200 - h + (h * t) / tiers;
      const half = (w / 2) * (0.45 + (0.55 * t) / tiers);
      d += `L${(x + half).toFixed(1)} ${y.toFixed(1)}L${(x + half * 0.55).toFixed(1)} ${(y - h * 0.06).toFixed(1)}`;
    }
    for (let t = tiers; t >= 1; t--) {
      const y = 200 - h + (h * t) / tiers;
      const half = (w / 2) * (0.45 + (0.55 * t) / tiers);
      d += `L${(x - half * 0.55).toFixed(1)} ${(y - h * 0.06).toFixed(1)}L${(x - half).toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + 'Z';
  };
  for (let x = -20; x < 1620; x += 26 + rnd() * 30) back += tree(x, 70 + rnd() * 60, 40 + rnd() * 22);
  for (let x = -10; x < 1620; x += 44 + rnd() * 50) front += tree(x, 100 + rnd() * 80, 56 + rnd() * 26);
  // The near edge of the snow: soft drifts of uneven width and height.
  let drift = 'M0 40V26';
  for (let x = 0; x < 1600;) {
    const w = 70 + rnd() * 150;
    const top = 6 + rnd() * 14;
    const end = Math.min(1600, x + w);
    drift += `C${(x + w * 0.3).toFixed(1)} ${top.toFixed(1)} ${(x + w * 0.7).toFixed(1)} ${top.toFixed(1)} ${end.toFixed(1)} ${(22 + rnd() * 8).toFixed(1)}`;
    x = end;
  }
  return { back, front, drift: drift + 'V40Z' };
})();

/** A pine forest on the horizon and the snowy ground the booth stands on. Sits behind the facade. */
export function Land() {
  return (
    <div className="xmas-land" aria-hidden>
      <svg className="xmas-forest" viewBox="0 0 1600 200" preserveAspectRatio="xMidYMax slice">
        <path d={FOREST.back} fill="#1B3326" />
        <path d={FOREST.front} fill="#10241A" />
      </svg>
      <svg className="xmas-drift" viewBox="0 0 1600 40" preserveAspectRatio="none">
        <path d={FOREST.drift} fill="#F4F5F1" />
      </svg>
      <div className="xmas-ground" />
    </div>
  );
}

// ---------- decorated trees either side of the door ----------

const TIERS = [
  { apex: 64, base: 124, half: 47, scallops: 6 },
  { apex: 46, base: 96, half: 38, scallops: 5 },
  { apex: 28, base: 70, half: 28, scallops: 4 },
  { apex: 14, base: 46, half: 18, scallops: 3 },
];

const TREE = (() => {
  const tiers = TIERS.map(({ apex, base, half, scallops }) => {
    const l = 50 - half;
    const step = (half * 2) / scallops;
    let edge = '';
    for (let i = 0; i < scallops; i++) edge += `Q${(l + step * (i + 0.5)).toFixed(1)} ${base + 6} ${(l + step * (i + 1)).toFixed(1)} ${base}`;
    const body = `M50 ${apex}C${50 - half * 0.25} ${apex + (base - apex) * 0.45} ${l + half * 0.2} ${base - 6} ${l} ${base}${edge}C${100 - l - half * 0.2} ${base - 6} ${50 + half * 0.25} ${apex + (base - apex) * 0.45} 50 ${apex}Z`;
    return { body, frost: `M${l} ${base}${edge}` };
  });
  const lights: { x: number; y: number; delay: number }[] = [];
  const swags: [number, number, number, number][] = [[36, 40, 62, 50], [28, 64, 72, 78], [16, 90, 84, 106], [10, 114, 90, 122]];
  let n = 0;
  for (const [x0, y0, x1, y1] of swags) {
    const count = Math.round((x1 - x0) / 10);
    for (let k = 0; k <= count; k++) {
      const t = k / count;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 5;
      lights.push({ x, y, delay: (n * 0.41) % 2.4 });
      n++;
    }
  }
  const baubles = [[40, 47, 1], [60, 44, 0], [30, 72, 0], [66, 70, 1], [50, 86, 1], [22, 98, 1], [76, 96, 0], [40, 116, 0], [62, 120, 1], [14, 122, 0], [86, 122, 1]];
  return { tiers, lights, baubles };
})();

export function Tree({ side }: { side: 'left' | 'right' }) {
  const t = TREE;
  return (
    <svg className={`xmas-tree xmas-tree-${side}`} viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet" aria-hidden>
      <defs>
        <linearGradient id={`mp-pine-${side}`} x1="0" x2="1">
          <stop offset="0" stopColor="#2F6343" />
          <stop offset=".55" stopColor="#1C3D2A" />
          <stop offset="1" stopColor="#11291C" />
        </linearGradient>
        <radialGradient id={`mp-tbulb-${side}`}>
          <stop offset="0" stopColor="#FFF4CF" stopOpacity=".95" />
          <stop offset=".4" stopColor="#FFD98A" stopOpacity=".5" />
          <stop offset="1" stopColor="#FFC96A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="46" y="122" width="8" height="14" fill="#4A2E1E" />
      {t.tiers.map((tier, i) => (
        <g key={i}>
          <path d={tier.body} fill={`url(#mp-pine-${side})`} />
          <path d={tier.frost} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity=".85" />
        </g>
      ))}
      {t.baubles.map(([x, y, red], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.3" fill={red ? RED : GOLD} />
          <circle cx={x - 1} cy={y - 1.1} r=".9" fill="#fff" opacity=".55" />
        </g>
      ))}
      {t.lights.map((l, i) => (
        <g key={i} className="bulb" style={{ animationDelay: `-${l.delay}s` }}>
          <circle cx={l.x} cy={l.y} r="5.5" fill={`url(#mp-tbulb-${side})`} />
          <circle cx={l.x} cy={l.y} r="1.5" fill="#FFF1C4" />
        </g>
      ))}
      <g className="tree-star">
        <circle cx="50" cy="12" r="10" fill={`url(#mp-tbulb-${side})`} />
        <path d="M50 3.5l2.4 5.6 6 .5-4.6 4 1.4 5.9L50 16.4l-5.2 3.1 1.4-5.9-4.6-4 6-.5z" fill="#F2CF6E" stroke="#B8923A" strokeWidth=".6" />
      </g>
    </svg>
  );
}

/** Fairy lights hung down both sides of the facade. Two offset rows twinkle in turn. */
export function Strands() {
  return (
    <>
      <i className="strand strand-l" aria-hidden />
      <i className="strand strand-l is-b" aria-hidden />
      <i className="strand strand-r" aria-hidden />
      <i className="strand strand-r is-b" aria-hidden />
    </>
  );
}

/** Everything that sits behind and above a Christmas page: sky, hanging baubles, falling snow. */
export function ChristmasNight() {
  return (
    <>
      <NightSky />
      <Hanging />
      <Snowfall night />
    </>
  );
}

// ---------- falling snow over the page, and a puff of sparkles where the guest taps ----------

interface Flake { x: number; y: number; vy: number; sway: number; phase: number; sprite: number; alpha: number }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; age: number; sprite: number; spin: number }

type Sprite = { canvas: HTMLCanvasElement; half: number };

/** Small white flakes. On cream they get a faint warm edge so they still show; at night a soft glow. */
function makeSprites(dpr: number, night: boolean) {
  const make = (r: number, draw: (ctx: CanvasRenderingContext2D) => void, glow: string): Sprite => {
    const pad = 6;
    const c = document.createElement('canvas');
    const px = Math.ceil((r + pad) * 2 * dpr);
    c.width = px;
    c.height = px;
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.translate(r + pad, r + pad);
    ctx.shadowColor = glow;
    ctx.shadowBlur = night ? 4 : 2.5;
    draw(ctx);
    return { canvas: c, half: r + pad };
  };
  const dot = (r: number) => (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const crystal = (r: number) => (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.28, -r * 0.8);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.28, -r * 0.8);
      ctx.stroke();
      ctx.restore();
    }
  };
  const spark = (r: number) => (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#F7DC97';
    ctx.scale(r, r);
    ctx.fill(new Path2D(SPARK));
  };
  const flake = night ? 'rgba(255, 255, 255, .55)' : 'rgba(90, 64, 40, .38)';
  const gold = 'rgba(255, 205, 120, .9)';
  return {
    flakes: [make(1.5, dot(1.5), flake), make(2.2, dot(2.2), flake), make(3, dot(3), flake), make(5.5, crystal(5.5), flake), make(7.5, crystal(7.5), flake)],
    sparks: [make(4, spark(4), gold), make(6.5, spark(6.5), gold), make(2, dot(2), flake)],
  };
}

export function Snowfall({ night = false }: { night?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let dpr = 1;
    let w = 0;
    let h = 0;
    let sprites = makeSprites(1, night);
    let flakes: Flake[] = [];
    let sparks: Spark[] = [];
    const rnd = Math.random;

    const spawn = (top: boolean): Flake => {
      const sprite = rnd() < 0.82 ? Math.floor(rnd() * 3) : 3 + Math.floor(rnd() * 2);
      const near = sprite === 2 || sprite === 4;
      return {
        x: rnd() * w,
        y: top ? -12 - rnd() * 40 : rnd() * h,
        vy: (near ? 34 : 18) + rnd() * 22,
        sway: 8 + rnd() * 18,
        phase: rnd() * Math.PI * 2,
        sprite,
        alpha: 0.55 + rnd() * 0.4,
      };
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      sprites = makeSprites(dpr, night);
      const count = Math.round(Math.min(night ? 120 : 90, Math.max(night ? 50 : 34, (w * h) / (night ? 7000 : 9500))));
      flakes = Array.from({ length: count }, () => spawn(false));
    };

    const draw = (t: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      for (const f of flakes) {
        const s = sprites.flakes[f.sprite];
        const x = f.x + Math.sin(t * 0.0009 + f.phase) * f.sway;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(s.canvas, (x - s.half) * dpr, (f.y - s.half) * dpr);
      }
      for (const p of sparks) {
        const s = sprites.sparks[p.sprite];
        const k = 1 - p.age / p.life;
        ctx.globalAlpha = Math.min(1, k * 1.6);
        ctx.setTransform(k * dpr, 0, 0, k * dpr, p.x * dpr, p.y * dpr);
        ctx.rotate(p.spin * p.age);
        ctx.drawImage(s.canvas, -s.half, -s.half, s.half * 2, s.half * 2);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.globalAlpha = 1;
    };

    resize();
    if (still) {
      draw(0);
      return;
    }

    // A tap anywhere shakes loose a puff of gold sparkles and snow, like shaking a snow globe.
    const burst = (e: PointerEvent) => {
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * Math.PI * 1.6;
        const v = 70 + rnd() * 150;
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7 + rnd() * 0.6, age: 0, sprite: i % 4 === 3 ? 2 : i % 2, spin: (rnd() - 0.5) * 6 });
      }
      if (sparks.length > 160) sparks = sparks.slice(-160);
    };

    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        if (f.y > h + 12) flakes[i] = spawn(true);
      }
      if (sparks.length) {
        for (const p of sparks) {
          p.age += dt;
          p.vy += 260 * dt;
          p.vx *= 1 - 1.5 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        sparks = sparks.filter((p) => p.age < p.life);
      }
      draw(t);
    };
    raf = requestAnimationFrame(loop);

    const onVisible = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', burst, { passive: true });
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', burst);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [night]);

  return <canvas ref={ref} className="snowfall" aria-hidden />;
}
