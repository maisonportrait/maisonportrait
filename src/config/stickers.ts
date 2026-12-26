// Stickers. Drawn as simple line art so they sit well next to the Maison Portrait drawings.
// "currentColor" is replaced by the colour the guest picks. A sticker marked `fixed` keeps its own colours.

export type Pack = 'christmas' | 'birthday' | 'newyear' | 'liwa' | 'chic' | 'maison';

export interface StickerDef {
  id: string;
  name: string;
  pack: Pack;
  /** width / height */
  aspect: number;
  /** SVG markup, or a picture from /brand */
  svg?: string;
  img?: string;
  /** true when the sticker has its own colours and ignores the colour picker */
  fixed?: boolean;
  /**
   * Big shiny letters, drawn when first needed (engine/compose.ts) because a sticker picture cannot use
   * the site's fonts: `year` for the coming year, or the lines given, in gold or rose gold.
   */
  words?: { year?: boolean; lines?: string[]; shine: 'gold' | 'rose' };
}

export const PACKS: { id: Pack; name: string }[] = [
  { id: 'christmas', name: 'Christmas' },
  { id: 'birthday', name: 'Birthday' },
  { id: 'newyear', name: 'New Year' },
  { id: 'liwa', name: 'Liwa' },
  { id: 'chic', name: 'Chic' },
  { id: 'maison', name: 'Maison' },
];

/**
 * The sticker tray shows the occasions first (Christmas, then Birthday, then New Year, each from its
 * list in occasions.ts), then these packs.
 */
export const TRAY_PACKS: Pack[] = ['chic', 'maison'];

const line = (w: number) => `fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const S = line(5);
const T = line(3.5);
const F = 'fill="currentColor"';
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/** Points of a five-point star, for the stickers that need several of them. */
function star5(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.42 : r;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}
const sparklePath = (cx: number, cy: number, r: number) => {
  const k = r * 0.16;
  return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
};
/** The long eight-point star from her Liwa poster: four long rays, four short ones between. */
function longStar(cx: number, cy: number, long: number, short: number, waist: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = ((-90 + i * 22.5) * Math.PI) / 180;
    const rr = i % 2 ? waist : i % 4 === 0 ? long : short;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}
const rays = (cx: number, cy: number, r0: number, r1: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const far = i % 2 ? r1 * 0.78 : r1;
    return `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a) * far).toFixed(1)} ${(cy + Math.sin(a) * far).toFixed(1)}`;
  }).join('');

// ---------- New Year: full colour, shiny like the balloons on the New Year cards ----------

type Shine = { light: string; mid: string; dark: string; edge: string };
const N_GOLD: Shine = { light: '#FFF3C4', mid: '#F2C65A', dark: '#B07A1E', edge: '#7E520D' };
const N_WHITE: Shine = { light: '#FFFFFF', mid: '#F1EEE9', dark: '#B9B1A6', edge: '#9A9186' };
const N_BLACK: Shine = { light: '#7A7A7A', mid: '#262626', dark: '#050505', edge: '#000000' };
const N_ROSE: Shine = { light: '#FFE9DF', mid: '#EBB09A', dark: '#B26D58', edge: '#87473A' };
const N_BLUSH: Shine = { light: '#FFF0F3', mid: '#F5BFCB', dark: '#D07D92', edge: '#A5576C' };
const n = (v: number) => (Math.round(v * 10) / 10).toString();

/** A metal gradient from top to bottom (light, body, shadow, body, shadow). */
const metal = (id: string, p: Shine) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.light}"/><stop offset=".38" stop-color="${p.mid}"/><stop offset=".62" stop-color="${p.dark}"/><stop offset=".8" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/></linearGradient>`;
const glow = (id: string, p: Shine) =>
  `<radialGradient id="${id}" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="${p.light}"/><stop offset=".5" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/></radialGradient>`;

const bodyPath = (cx: number, cy: number, r: number) =>
  `M${cx} ${n(cy - r * 1.12)}C${n(cx + r * 1.08)} ${n(cy - r * 1.12)} ${n(cx + r * 1.02)} ${n(cy + r * 0.5)} ${cx} ${n(cy + r * 1.1)}C${n(cx - r * 1.02)} ${n(cy + r * 0.5)} ${n(cx - r * 1.08)} ${n(cy - r * 1.12)} ${cx} ${n(cy - r * 1.12)}Z`;
const knotPath = (cx: number, cy: number, r: number) => `M${n(cx - r * 0.1)} ${n(cy + r * 1.22)}L${n(cx + r * 0.1)} ${n(cy + r * 1.22)}L${cx} ${n(cy + r * 1.06)}Z`;
const curl = (x: number, y: number, r: number, len: number) =>
  `M${x} ${n(y)}c${n(-r * 0.25)} ${n(r * 0.5 * len)} ${n(r * 0.25)} ${n(r * 0.8 * len)} 0 ${n(r * 1.3 * len)}s${n(-r * 0.2)} ${n(r * 0.6 * len)} ${n(r * 0.05)} ${n(r * 1.2 * len)}`;
const shineMarks = (cx: number, cy: number, r: number, strong = 0.75) =>
  `<ellipse cx="${n(cx - r * 0.36)}" cy="${n(cy - r * 0.48)}" rx="${n(r * 0.16)}" ry="${n(r * 0.32)}" fill="#fff" opacity="${strong}" transform="rotate(28 ${n(cx - r * 0.36)} ${n(cy - r * 0.48)})"/>` +
  `<ellipse cx="${n(cx + r * 0.42)}" cy="${n(cy + r * 0.45)}" rx="${n(r * 0.08)}" ry="${n(r * 0.16)}" fill="#fff" opacity=".35" transform="rotate(28 ${n(cx + r * 0.42)} ${n(cy + r * 0.45)})"/>`;

/** A shiny balloon with its string. `string` is false when a bunch draws its own strings. */
function shinyBalloon(id: string, cx: number, cy: number, r: number, p: Shine, len: number, string = true) {
  return `<defs>${glow(id, p)}</defs>` +
    (string ? `<path d="${curl(cx, cy + r * 1.22, r, len)}" fill="none" stroke="${p.dark}" stroke-width="${n(r * 0.05)}" stroke-linecap="round"/>` : '') +
    `<path d="${bodyPath(cx, cy, r)}" fill="url(#${id})"/><path d="${knotPath(cx, cy, r)}" fill="${p.dark}"/>${shineMarks(cx, cy, r)}`;
}

/** A clear balloon full of gold confetti. */
function clearBalloon(cx: number, cy: number, r: number, len: number) {
  let dots = '';
  const gold = ['#E3B04B', '#F2C65A', '#C98A28'];
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996;
    const d = Math.sqrt((i + 0.5) / 30) * r * 0.92;
    dots += `<circle cx="${n(cx + d * Math.cos(a))}" cy="${n(cy + d * Math.sin(a) * 1.05 + r * 0.08)}" r="${n(r * (0.05 + (i % 3) * 0.025))}" fill="${gold[i % 3]}"/>`;
  }
  return `<defs><clipPath id="cl"><path d="${bodyPath(cx, cy, r)}"/></clipPath></defs>` +
    `<path d="${curl(cx, cy + r * 1.22, r, len)}" fill="none" stroke="#B9A98F" stroke-width="${n(r * 0.05)}" stroke-linecap="round"/>` +
    `<path d="${bodyPath(cx, cy, r)}" fill="#FFFFFF" fill-opacity=".55" stroke="#D9CBB3" stroke-width="${n(r * 0.05)}"/><g clip-path="url(#cl)">${dots}</g>` +
    `<path d="${knotPath(cx, cy, r)}" fill="#E9E2D6"/>${shineMarks(cx, cy, r, 0.9)}`;
}

function heartBalloon(cx: number, cy: number, r: number, p: Shine) {
  const heart = `M${cx} ${n(cy + r)}C${n(cx - r * 1.3)} ${n(cy + r * 0.1)} ${n(cx - r * 1.2)} ${n(cy - r * 1.1)} ${n(cx - r * 0.5)} ${n(cy - r * 0.95)}C${n(cx - r * 0.15)} ${n(cy - r * 0.88)} ${cx} ${n(cy - r * 0.55)} ${cx} ${n(cy - r * 0.55)}C${cx} ${n(cy - r * 0.55)} ${n(cx + r * 0.15)} ${n(cy - r * 0.88)} ${n(cx + r * 0.5)} ${n(cy - r * 0.95)}C${n(cx + r * 1.2)} ${n(cy - r * 1.1)} ${n(cx + r * 1.3)} ${n(cy + r * 0.1)} ${cx} ${n(cy + r)}Z`;
  return `<defs>${glow('h', p)}</defs><path d="${curl(cx, cy + r * 1.02, r, 0.62)}" fill="none" stroke="${p.dark}" stroke-width="${n(r * 0.05)}" stroke-linecap="round"/>` +
    `<path d="${heart}" fill="url(#h)"/><ellipse cx="${n(cx - r * 0.55)}" cy="${n(cy - r * 0.45)}" rx="${n(r * 0.14)}" ry="${n(r * 0.28)}" fill="#fff" opacity=".7" transform="rotate(35 ${n(cx - r * 0.55)} ${n(cy - r * 0.45)})"/>`;
}

/** A shiny five-point star. */
const metalStar = (id: string, cx: number, cy: number, r: number, p: Shine, turn = 0) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36 + turn) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${n(cx + Math.cos(a) * rr)} ${n(cy + Math.sin(a) * rr)}`);
  }
  return `<defs>${metal(id, p)}</defs><path d="M${pts.join('L')}Z" fill="url(#${id})" stroke="${p.edge}" stroke-width="${n(r * 0.06)}" stroke-linejoin="round"/>`;
};

/** A firework of thin gold rays, long and short, with dots at their ends. */
function goldBurst(cx: number, cy: number, r: number, color: string, w: number, rays = 30) {
  let s = '';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const r1 = r * (0.2 + (i % 3) * 0.05);
    const r2 = r * (i % 2 ? 0.66 + (i % 5) * 0.04 : 0.92 + (i % 4) * 0.02);
    s += `<path d="M${n(cx + r1 * Math.cos(a))} ${n(cy + r1 * Math.sin(a))}L${n(cx + r2 * Math.cos(a))} ${n(cy + r2 * Math.sin(a))}"/>`;
    if (i % 2 === 0) s += `<circle cx="${n(cx + (r2 + w * 2.2) * Math.cos(a))}" cy="${n(cy + (r2 + w * 2.2) * Math.sin(a))}" r="${n(w * 0.9)}" fill="${color}" stroke="none"/>`;
  }
  return `<g stroke="${color}" stroke-width="${w}" stroke-linecap="round">${s}</g><circle cx="${cx}" cy="${cy}" r="${n(w * 1.8)}" fill="${color}"/>`;
}

const NY_STICKERS: StickerDef[] = [
  { id: 'ny-balloon-gold', name: 'Gold balloon', pack: 'newyear', aspect: 0.62, fixed: true, svg: svg(62, 100, shinyBalloon('b', 31, 32, 24, N_GOLD, 0.6)) },
  { id: 'ny-balloon-white', name: 'White balloon', pack: 'newyear', aspect: 0.62, fixed: true, svg: svg(62, 100, shinyBalloon('b', 31, 32, 24, N_WHITE, 0.6)) },
  { id: 'ny-balloon-confetti', name: 'Confetti balloon', pack: 'newyear', aspect: 0.62, fixed: true, svg: svg(62, 100, clearBalloon(31, 32, 24, 0.6)) },
  {
    id: 'ny-balloons', name: 'Balloon bunch', pack: 'newyear', aspect: 0.9, fixed: true,
    svg: svg(90, 100, `<path d="M26 47Q38 70 45 97M64 45Q52 70 45 97M45 38Q46 70 45 97" fill="none" stroke="#9A8A6E" stroke-width="1.2"/>` +
      shinyBalloon('k', 26, 24, 18, N_BLACK, 1, false) + shinyBalloon('w', 64, 22, 18, N_WHITE, 1, false) + shinyBalloon('g', 45, 17, 18, N_GOLD, 1, false)),
  },
  { id: 'ny-year', name: 'Year in gold', pack: 'newyear', aspect: 2, fixed: true, words: { year: true, shine: 'gold' } },
  { id: 'ny-hny', name: 'Happy New Year', pack: 'newyear', aspect: 1.7, fixed: true, words: { lines: ['HAPPY', 'NEW YEAR'], shine: 'gold' } },
  { id: 'ny-firework', name: 'Firework', pack: 'newyear', aspect: 1, fixed: true, svg: svg(100, 100, goldBurst(50, 50, 44, '#D9A63E', 1.8)) },
  {
    id: 'ny-stars', name: 'Gold stars', pack: 'newyear', aspect: 1, fixed: true,
    svg: svg(100, 100, metalStar('a', 40, 56, 30, N_GOLD, -8) + metalStar('b', 80, 22, 14, N_GOLD, 10) + metalStar('c', 82, 78, 10, N_GOLD)),
  },
  {
    id: 'ny-sparkler', name: 'Sparkler', pack: 'newyear', aspect: 1, fixed: true,
    svg: svg(100, 100, `<path d="M12 94 56 44" stroke="#8C8C8C" stroke-width="3" stroke-linecap="round"/><path d="M12 94 30 73" stroke="#5E4A2A" stroke-width="4" stroke-linecap="round"/>` +
      goldBurst(60, 38, 30, '#E8B84E', 1.4, 26) + `<circle cx="60" cy="38" r="5" fill="#FFF6D6"/>`),
  },
  {
    id: 'ny-clock', name: 'Midnight clock', pack: 'newyear', aspect: 1, fixed: true,
    svg: svg(100, 100, `<defs>${metal('m', N_GOLD)}</defs>` +
      `<path d="M22 22 34 14M78 22 66 14" stroke="url(#m)" stroke-width="7" stroke-linecap="round"/><circle cx="20" cy="22" r="8" fill="url(#m)"/><circle cx="80" cy="22" r="8" fill="url(#m)"/>` +
      `<circle cx="50" cy="56" r="38" fill="url(#m)" stroke="#7E520D" stroke-width="1.4"/><circle cx="50" cy="56" r="30" fill="#FFFBF0" stroke="#B07A1E" stroke-width="1.2"/>` +
      Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<circle cx="${n(50 + Math.sin(a) * 25)}" cy="${n(56 - Math.cos(a) * 25)}" r="${i % 3 ? 1.2 : 2.2}" fill="#7E520D"/>`; }).join('') +
      `<path d="M50 56V32M50 56V38" stroke="#1B1917" stroke-width="3.4" stroke-linecap="round"/><path d="M50 56 51 35" stroke="#1B1917" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="56" r="3.2" fill="#B07A1E"/>`),
  },
  {
    id: 'ny-gift', name: 'Gift', pack: 'newyear', aspect: 1, fixed: true,
    svg: svg(100, 100, `<defs>${metal('m', N_GOLD)}<linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3836"/><stop offset="1" stop-color="#0E0D0C"/></linearGradient></defs>` +
      `<path d="M50 30C38 10 22 14 26 24 29 31 42 31 50 30ZM50 30C62 10 78 14 74 24 71 31 58 31 50 30Z" fill="url(#m)" stroke="#7E520D" stroke-width="1.2"/>` +
      `<rect x="14" y="30" width="72" height="18" rx="2" fill="url(#k)"/><rect x="20" y="48" width="60" height="44" rx="2" fill="url(#k)"/>` +
      `<rect x="44" y="30" width="12" height="62" fill="url(#m)"/><rect x="14" y="36" width="72" height="6" fill="url(#m)" opacity=".9"/>`),
  },
  { id: 'ny-balloon-rose', name: 'Rose balloon', pack: 'newyear', aspect: 0.62, fixed: true, svg: svg(62, 100, shinyBalloon('b', 31, 32, 24, N_ROSE, 0.6)) },
  { id: 'ny-balloon-pink', name: 'Pink balloon', pack: 'newyear', aspect: 0.62, fixed: true, svg: svg(62, 100, shinyBalloon('b', 31, 32, 24, N_BLUSH, 0.6)) },
  { id: 'ny-heart', name: 'Heart balloon', pack: 'newyear', aspect: 0.8, fixed: true, svg: svg(80, 100, heartBalloon(40, 34, 30, N_ROSE)) },
  { id: 'ny-year-rose', name: 'Year in rose gold', pack: 'newyear', aspect: 2, fixed: true, words: { year: true, shine: 'rose' } },
  {
    id: 'ny-disco', name: 'Disco ball', pack: 'newyear', aspect: 0.8, fixed: true,
    svg: svg(80, 100, `<defs><radialGradient id="d" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFEDE5"/><stop offset=".55" stop-color="#E2A893"/><stop offset="1" stop-color="#9E5E4C"/></radialGradient><clipPath id="dc"><circle cx="40" cy="60" r="34"/></clipPath></defs>` +
      `<path d="M40 2V26" stroke="#9E5E4C" stroke-width="1.6"/><circle cx="40" cy="60" r="34" fill="url(#d)"/><g clip-path="url(#dc)">` +
      Array.from({ length: 64 }, (_, i) => { const row = Math.floor(i / 8); const col = i % 8; const tone = (row * 3 + col * 5) % 7; return `<rect x="${6 + col * 8.6}" y="${26 + row * 8.6}" width="7.4" height="7.4" fill="${tone < 2 ? '#FFF6F0' : tone < 4 ? '#F0C2B1' : '#B9725F'}" opacity="${tone < 2 ? '.85' : '.45'}"/>`; }).join('') +
      `</g><circle cx="40" cy="60" r="34" fill="none" stroke="#87473A" stroke-width="1"/><path d="${sparklePath(27, 46, 8)}" fill="#fff"/>`),
  },
  {
    id: 'ny-crown', name: 'Crown', pack: 'newyear', aspect: 1.25, fixed: true,
    svg: svg(125, 100, `<defs>${metal('m', N_ROSE)}</defs><path d="M14 80 8 26 38 54 62 14 86 54 116 26 110 80Z" fill="url(#m)" stroke="#87473A" stroke-width="2" stroke-linejoin="round"/>` +
      `<rect x="12" y="80" width="100" height="12" rx="2" fill="url(#m)" stroke="#87473A" stroke-width="2"/>` +
      `<circle cx="8" cy="22" r="6" fill="#FFF0F3"/><circle cx="62" cy="10" r="6" fill="#FFF0F3"/><circle cx="116" cy="22" r="6" fill="#FFF0F3"/><circle cx="62" cy="64" r="7" fill="#F5BFCB" stroke="#87473A" stroke-width="1.4"/>`),
  },
  {
    id: 'ny-bow', name: 'Bow', pack: 'newyear', aspect: 1.25, fixed: true,
    svg: svg(125, 100, `<defs>${metal('m', N_GOLD)}</defs><path d="M62 42C44 16 10 18 12 40 14 58 44 54 62 42ZM62 42C80 16 114 18 112 40 110 58 80 54 62 42Z" fill="url(#m)" stroke="#7E520D" stroke-width="1.6"/>` +
      `<path d="M58 46 40 92 52 86 58 96 64 50ZM66 46 84 92 72 86 66 96 60 50Z" fill="url(#m)" stroke="#7E520D" stroke-width="1.6" stroke-linejoin="round"/><circle cx="62" cy="43" r="9" fill="url(#m)" stroke="#7E520D" stroke-width="1.6"/>`),
  },
];

export const STICKERS: StickerDef[] = [
  // ---------- Chic ----------
  { id: 'sparkle', name: 'Sparkle', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${F} d="${sparklePath(50, 50, 46)}"/>`) },
  { id: 'sparkles', name: 'Sparkles', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${F} d="${sparklePath(40, 58, 34)}${sparklePath(78, 26, 18)}${sparklePath(82, 78, 11)}"/>`) },
  { id: 'heart', name: 'Heart', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${line(6)} d="M50 86C20 62 8 44 12 28 16 10 40 8 50 28 60 8 84 10 88 28 92 44 80 62 50 86Z"/>`) },
  { id: 'heart-full', name: 'Full heart', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${F} d="M50 88C18 62 6 44 10 27 15 7 41 6 50 26 59 6 85 7 90 27 94 44 82 62 50 88Z"/>`) },
  { id: 'bow', name: 'Bow', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${line(6)} d="M50 48C30 24 10 26 10 48 10 70 30 72 50 48 70 24 90 26 90 48 90 70 70 72 50 48M46 54 34 90M54 54 66 90"/><circle ${F} cx="50" cy="48" r="7"/>`) },
  { id: 'star', name: 'Star', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${line(6)} d="M50 6 61.200 36.600 93.800 37.800 68.100 57.900 77 89.200 50 71 23 89.200 31.900 57.900 6.200 37.800 38.800 36.600Z"/>`) },
  {
    id: 'butterfly', name: 'Butterfly', pack: 'chic', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M50 30V78M50 30C46 20 40 16 36 16M50 30C54 20 60 16 64 16M50 40C36 14 8 16 10 40 12 54 34 56 50 50M50 40C64 14 92 16 90 40 88 54 66 56 50 50M50 52C34 54 18 62 24 78 30 90 46 80 50 64M50 52C66 54 82 62 76 78 70 90 54 80 50 64"/>`),
  },
  {
    id: 'rose', name: 'Rose', pack: 'chic', aspect: 0.9,
    svg: svg(92, 100, `<path ${S} d="M46 10C64 10 74 24 72 38 70 52 58 60 46 60 34 60 22 52 20 38 18 24 28 10 46 10ZM46 22C38 22 34 28 36 34 38 42 52 44 56 36 59 30 54 26 50 28M46 60C46 74 44 86 40 96"/><path ${F} d="M44 78C32 70 22 74 18 84 30 88 40 86 44 78Z"/>`),
  },
  {
    id: 'tulip', name: 'Tulip', pack: 'chic', aspect: 0.8,
    svg: svg(80, 100, `<path ${S} d="M20 18C20 42 28 52 40 52 52 52 60 42 60 18L50 30 40 14 30 30ZM40 52V96M40 86C30 72 20 70 14 72 18 84 28 92 40 90M40 80C50 66 60 64 66 66 62 78 52 86 40 84"/>`),
  },
  {
    id: 'flower', name: 'Daisy', pack: 'chic', aspect: 1,
    svg: svg(100, 100, `<g ${S}>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="50" cy="24" rx="11" ry="17" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle ${F} cx="50" cy="50" r="9"/>`),
  },
  { id: 'cherry', name: 'Cherries', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${S} d="M32 60C36 36 52 22 70 14M66 62C66 42 68 28 70 14"/><path ${F} d="M70 14C82 6 94 12 96 24 84 28 74 24 70 14Z"/><circle ${F} cx="30" cy="74" r="15"/><circle ${F} cx="68" cy="78" r="15"/>`) },
  {
    id: 'tiara', name: 'Tiara', pack: 'chic', aspect: 1.35,
    svg: svg(100, 74, `<path ${S} d="M10 66C30 58 70 58 90 66M14 64 26 34 36 58 50 18 64 58 74 34 86 64"/><circle ${F} cx="26" cy="29" r="4.5"/><circle ${F} cx="50" cy="12" r="5.5"/><circle ${F} cx="74" cy="29" r="4.5"/>`),
  },
  { id: 'crown', name: 'Crown', pack: 'chic', aspect: 1.2, svg: svg(100, 84, `<path ${line(6)} d="M12 70 8 26 32 46 50 12 68 46 92 26 88 70ZM14 80H86"/><circle ${F} cx="8" cy="22" r="5"/><circle ${F} cx="50" cy="8" r="5"/><circle ${F} cx="92" cy="22" r="5"/>`) },
  { id: 'gem', name: 'Diamond', pack: 'chic', aspect: 1.05, svg: svg(100, 96, `<path ${S} d="M16 34 34 12H66L84 34 50 88ZM16 34H84M34 12 42 34 50 88M66 12 58 34 50 88"/>`) },
  {
    id: 'ring', name: 'Ring', pack: 'chic', aspect: 0.85,
    svg: svg(84, 100, `<circle ${S} cx="42" cy="64" r="28"/><path ${F} d="M30 30 36 20H48L54 30 42 44Z"/><path ${T} d="M42 8V2M22 16 17 11M62 16 67 11"/>`),
  },
  {
    id: 'bag', name: 'Bag', pack: 'chic', aspect: 1.05,
    svg: svg(100, 96, `<path ${S} d="M20 42H80L88 90H12ZM34 42C34 14 66 14 66 42M17 58H83"/><circle ${F} cx="50" cy="58" r="5"/>`),
  },
  { id: 'lipstick', name: 'Lipstick', pack: 'chic', aspect: 0.5, svg: svg(50, 100, `<path ${S} d="M11 56H39V96H11ZM15 44H35V56H15Z"/><path ${F} d="M17 44V26L33 14V44Z"/>`) },
  { id: 'lips', name: 'Lips', pack: 'chic', aspect: 1.6, svg: svg(100, 62, `<path ${F} d="M4 30C18 10 36 6 50 16 64 6 82 10 96 30 80 56 20 56 4 30Z"/><path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.500" stroke-linecap="round" d="M14 30C36 36 64 36 86 30"/>`) },
  {
    id: 'lashes', name: 'Lashes', pack: 'chic', aspect: 1.9,
    svg: svg(100, 52, `<path ${S} d="M12 14C28 36 72 36 88 14M22 26 15 38M36 32 31 46M50 34V48M64 32 69 46M78 26 85 38"/>`),
  },
  { id: 'glasses', name: 'Shades', pack: 'chic', aspect: 2, svg: svg(120, 60, `<circle ${F} cx="32" cy="32" r="22"/><circle ${F} cx="88" cy="32" r="22"/><path ${line(6)} d="M52 28Q60 20 68 28M11 26 2 16M109 26 118 16"/>`) },
  {
    id: 'coffee', name: 'Iced coffee', pack: 'chic', aspect: 0.72,
    svg: svg(72, 100, `<path ${S} d="M14 32H58L52 94H20ZM10 32H62M16 32C16 22 56 22 56 32M40 22 46 4"/><path ${F} d="M36 72C28 66 26 60 30 56 33 54 36 56 36 59 36 56 39 54 42 56 46 60 44 66 36 72Z"/>`),
  },
  {
    id: 'ribbon', name: 'Banner', pack: 'chic', aspect: 2.2,
    svg: svg(110, 50, `<path ${S} d="M18 8H92V36H18ZM18 14 4 8 10 23 4 40 18 34M92 14 106 8 100 23 106 40 92 34"/>`),
  },
  { id: 'moon', name: 'Moon', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${F} d="M64 8A44 44 0 1 0 92 66 36 36 0 1 1 64 8Z"/>`) },
  {
    id: 'sun', name: 'Sunny face', pack: 'chic', aspect: 1,
    svg: svg(100, 100, `<g ${S}><circle cx="50" cy="50" r="24"/><path d="M50 6V16M50 84V94M6 50H16M84 50H94M19 19 26 26M74 74 81 81M19 81 26 74M74 26 81 19"/><path stroke-width="4" d="M39 46Q43 42 47 46M53 46Q57 42 61 46M41 57Q50 65 59 57"/></g>`),
  },
  { id: 'smile', name: 'Smile', pack: 'chic', aspect: 1, svg: svg(100, 100, `<g ${S}><circle cx="50" cy="50" r="42"/><path d="M32 58Q50 78 68 58"/></g><circle ${F} cx="36" cy="40" r="5"/><circle ${F} cx="64" cy="40" r="5"/>`) },
  { id: 'camera', name: 'Camera', pack: 'chic', aspect: 1.25, svg: svg(100, 80, `<g ${S}><path d="M10 24H30L38 12H62L70 24H90V70H10Z"/><circle cx="50" cy="46" r="15"/></g><circle ${F} cx="78" cy="34" r="3.500"/>`) },
  { id: 'bolt', name: 'Flash', pack: 'chic', aspect: 0.75, svg: svg(75, 100, `<path ${F} d="M46 4 8 56H32L24 96 68 40H44Z"/>`) },
  { id: 'arrow', name: 'Arrow', pack: 'chic', aspect: 1.3, svg: svg(104, 80, `<path ${line(6)} d="M8 70C26 26 58 14 90 26M72 10 92 26 74 44"/>`) },
  { id: 'squiggle', name: 'Underline', pack: 'chic', aspect: 3, svg: svg(120, 40, `<path ${line(6)} d="M6 20C18 2 28 38 40 20 52 2 62 38 74 20 86 2 96 38 114 18"/>`) },
  { id: 'asterisk', name: 'Star mark', pack: 'chic', aspect: 1, svg: svg(100, 100, `<path ${line(9)} d="M51 8 48 92M14 31 86 69M17 72 84 27"/>`) },
  {
    id: 'pearls', name: 'Pearls', pack: 'chic', aspect: 1.1,
    svg: svg(100, 92, `${[[10, 14], [20, 31.500], [30, 44], [40, 51.500], [50, 54], [60, 51.500], [70, 44], [80, 31.500], [90, 14]].map(([x, y]) => `<circle ${F} cx="${x}" cy="${y}" r="6.2"/>`).join('')}<path ${F} d="M50 62C44 72 42 78 50 86 58 78 56 72 50 62Z"/>`),
  },
  {
    id: 'perfume', name: 'Perfume', pack: 'chic', aspect: 0.72,
    svg: svg(72, 100, `<path ${S} d="M20 44H52C58 44 62 48 62 54V84C62 92 56 96 48 96H24C16 96 10 92 10 84V54C10 48 14 44 20 44ZM28 44V34H44V44M36 58 46 70 36 82 26 70Z"/><path ${F} d="M24 34V20H48V34Z"/>`),
  },
  { id: 'mirror', name: 'Mirror', pack: 'chic', aspect: 0.77, svg: svg(80, 104, `<circle ${S} cx="40" cy="38" r="30"/><circle ${T} cx="40" cy="38" r="22"/><path ${S} d="M40 68V98M31 98H49"/><path ${F} d="${sparklePath(48, 30, 8)}"/>`) },
  { id: 'polish', name: 'Nail polish', pack: 'chic', aspect: 0.7, svg: svg(70, 100, `<path ${S} d="M14 50H56V88C56 92 52 94 48 94H22C18 94 14 92 14 88ZM24 50V40H46V50M22 62H48"/><path ${F} d="M27 40V8C27 6 29 4 31 4H39C41 4 43 6 43 8V40Z"/>`) },

  // ---------- Christmas ----------
  {
    id: 'tree', name: 'Tree', pack: 'christmas', aspect: 0.8,
    svg: svg(80, 104, `<path ${S} d="M40 16 58 40H50L66 62H56L74 88H6L24 62H14L30 40H22ZM34 88V98H46V88"/><path ${F} d="${star5(40, 9, 8)}"/>`),
  },
  {
    id: 'santa-hat', name: 'Santa hat', pack: 'christmas', aspect: 1.1, fixed: true,
    svg: svg(104, 94, `<path d="M20 74C24 38 44 14 70 12 86 14 92 30 88 46 82 36 72 34 64 40 72 52 78 64 80 74Z" fill="#C8102E"/><rect x="10" y="70" width="80" height="18" rx="9" fill="#fff" stroke="#D9D2C5" stroke-width="1.5"/><circle cx="89" cy="48" r="10" fill="#fff" stroke="#D9D2C5" stroke-width="1.5"/>`),
  },
  {
    id: 'snowman', name: 'Snowman', pack: 'christmas', aspect: 0.81,
    svg: svg(84, 104, `<g ${S}><circle cx="42" cy="74" r="24"/><circle cx="42" cy="37" r="14"/><path d="M27 54C35 60 49 60 57 54M50 58 54 71M19 66 6 56M65 66 78 56"/></g><path ${F} d="M27 23H57V19H51V4H33V19H27Z"/><circle ${F} cx="37" cy="35" r="2.4"/><circle ${F} cx="47" cy="35" r="2.4"/><path ${F} d="M42 39 55 42 42 44Z"/><circle ${F} cx="42" cy="70" r="2.8"/><circle ${F} cx="42" cy="82" r="2.8"/>`),
  },
  {
    id: 'reindeer', name: 'Reindeer', pack: 'christmas', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M36 46C36 36 64 36 64 46V66C64 78 58 88 50 88 42 88 36 78 36 66ZM36 48C28 44 20 46 16 52 24 56 30 56 36 54M64 48C72 44 80 46 84 52 76 56 70 56 64 54M42 38C40 26 32 20 22 18M33 24 30 10M27 21 14 22M58 38C60 26 68 20 78 18M67 24 70 10M73 21 86 22"/><circle ${F} cx="44" cy="58" r="2.8"/><circle ${F} cx="56" cy="58" r="2.8"/><circle ${F} cx="50" cy="78" r="7"/>`),
  },
  {
    id: 'wreath', name: 'Wreath', pack: 'christmas', aspect: 0.96,
    svg: svg(100, 104, `<g ${T}>${Array.from({ length: 14 }, (_, i) => `<path d="M50 8C57 12 58 22 50 26 42 22 43 12 50 8Z" transform="rotate(${((i * 360) / 14).toFixed(1)} 50 50)"/>`).join('')}</g>${[32, 82, 137, 212, 262, 322].map((a) => `<circle ${F} cx="50" cy="19" r="3.6" transform="rotate(${a} 50 50)"/>`).join('')}<path ${S} d="M50 84C42 74 30 76 32 86 34 94 46 92 50 84 54 92 66 94 68 86 70 76 58 74 50 84ZM46 88 40 100M54 88 60 100"/>`),
  },
  {
    id: 'gingerbread', name: 'Gingerbread', pack: 'christmas', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M50 8C59 8 65 14 65 23 65 29 62 33 58 35H76C84 35 84 47 76 47H64L66 63 75 83C78 91 69 95 65 89L56 74H44L35 89C31 95 22 91 25 83L34 63 36 47H24C16 47 16 35 24 35H42C38 33 35 29 35 23 35 14 41 8 50 8Z"/><circle ${F} cx="45" cy="21" r="2.6"/><circle ${F} cx="55" cy="21" r="2.6"/><path ${T} d="M45 28Q50 32 55 28M24 41H30M70 41H76M37 83 40 78M63 83 60 78"/><circle ${F} cx="50" cy="45" r="2.8"/><circle ${F} cx="50" cy="56" r="2.8"/>`),
  },
  {
    id: 'stocking', name: 'Stocking', pack: 'christmas', aspect: 0.8,
    svg: svg(80, 100, `<path ${S} d="M30 26V58C30 62 26 64 22 66 10 72 10 92 26 92 34 92 40 88 46 84L54 78C57 76 58 72 58 68V26M30 48H58"/><path ${F} d="M24 6H64C66 6 68 8 68 10V22C68 24 66 26 64 26H24C22 26 20 24 20 22V10C20 8 22 6 24 6Z"/>`),
  },
  {
    id: 'candy-cane', name: 'Candy cane', pack: 'christmas', aspect: 0.6, fixed: true,
    svg: svg(60, 100, `<path d="M20 92V36C20 14 48 14 48 36V44" fill="none" stroke="#C8102E" stroke-width="13" stroke-linecap="round"/><path d="M20 92V36C20 14 48 14 48 36V44" fill="none" stroke="#fff" stroke-width="13" stroke-dasharray="7 11"/>`),
  },
  { id: 'bauble', name: 'Bauble', pack: 'christmas', aspect: 0.8, svg: svg(80, 100, `<circle ${S} cx="40" cy="60" r="30"/><path ${F} d="M32 30H48V22H32Z"/><path ${T} d="M40 22C40 10 50 10 50 18M12 54C26 64 54 64 68 54"/>`) },
  { id: 'bell', name: 'Bell', pack: 'christmas', aspect: 0.92, svg: svg(92, 100, `<path ${S} d="M46 16C30 16 24 32 24 50 24 64 18 72 12 78H80C74 72 68 64 68 50 68 32 62 16 46 16Z"/><circle ${F} cx="46" cy="87" r="6.5"/><circle ${T} cx="46" cy="10" r="5"/>`) },
  {
    id: 'holly', name: 'Holly', pack: 'christmas', aspect: 1.5, fixed: true,
    svg: svg(120, 80, `<path d="M58 44C46 30 34 34 24 22 22 34 10 38 8 50 20 52 22 64 36 64 46 64 54 54 58 44Z" fill="#1F6B3A"/><path d="M62 44C74 30 86 34 96 22 98 34 110 38 112 50 100 52 98 64 84 64 74 64 66 54 62 44Z" fill="#17552D"/><circle cx="60" cy="46" r="9" fill="#C8102E"/><circle cx="50" cy="34" r="8" fill="#C8102E"/><circle cx="70" cy="34" r="8" fill="#A30D25"/>`),
  },
  {
    id: 'cocoa', name: 'Hot chocolate', pack: 'christmas', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M18 40H70V72C70 84 62 92 50 92H38C26 92 18 84 18 72ZM70 48C84 48 84 70 70 70M34 28C28 20 38 14 32 6M54 28C48 20 58 14 52 6"/><path ${F} d="M44 76C36 70 34 64 38 60 41 58 44 60 44 63 44 60 47 58 50 60 54 64 52 70 44 76Z"/>`),
  },
  {
    id: 'snowflake', name: 'Snowflake', pack: 'christmas', aspect: 1,
    svg: svg(100, 100, `<g ${T}>${[0, 60, 120].map((a) => `<path d="M50 8V92M50 22 41 13M50 22 59 13M50 78 41 87M50 78 59 87" transform="rotate(${a} 50 50)"/>`).join('')}</g>`),
  },

  // ---------- Birthday ----------
  {
    id: 'cake', name: 'Cake', pack: 'birthday', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M10 92H90M18 92V66H82V92M30 66V46H70V66M18 76C26 84 34 68 42 76 50 84 58 68 66 76 74 84 78 74 82 76M50 46V32"/><path ${F} d="M50 30C45 24 50 20 50 14 55 20 55 26 50 30Z"/>`),
  },
  {
    id: 'cupcake', name: 'Cupcake', pack: 'birthday', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M24 54H76L68 92H32ZM38 54 41 92M50 54V92M62 54 59 92M20 54C12 46 20 34 30 38 28 26 44 22 50 30 56 22 72 26 70 38 80 34 88 46 80 54Z"/><circle ${F} cx="50" cy="19" r="6.5"/><path ${T} d="M51 13C52 8 55 5 59 4"/>`),
  },
  {
    id: 'balloons', name: 'Balloons', pack: 'birthday', aspect: 0.82,
    svg: svg(90, 110, `<path ${T} d="M28 56C32 72 40 86 45 104M62 52C58 70 50 86 45 104M45 70V104"/><ellipse fill="currentColor" fill-opacity=".5" cx="28" cy="34" rx="18" ry="22"/><ellipse fill="currentColor" fill-opacity=".72" cx="62" cy="30" rx="18" ry="22"/><ellipse ${F} cx="45" cy="45" rx="19" ry="23"/><path ${F} d="M41 67H49L45 73Z"/>`),
  },
  {
    id: 'balloon', name: 'Balloon', pack: 'birthday', aspect: 0.62,
    svg: svg(62, 100, `<path ${S} d="M31 6C49 6 57 22 55 36 53 52 41 64 31 64 21 64 9 52 7 36 5 22 13 6 31 6ZM31 70C25 78 37 86 31 96"/><path ${F} d="M27 64H35L31 71Z"/>`),
  },
  {
    id: 'candles', name: 'Candles', pack: 'birthday', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M22 50H36V94H22ZM43 38H57V94H43ZM64 56H78V94H64ZM12 94H88"/><path ${T} d="M22 62 36 56M22 76 36 70M43 52 57 46M43 66 57 60M43 80 57 74M64 70 78 64M64 84 78 78"/>${[[29, 46], [50, 34], [71, 52]].map(([x, y]) => `<path ${F} d="M${x} ${y}C${x - 6} ${y - 6} ${x - 2} ${y - 12} ${x} ${y - 18} ${x + 2} ${y - 12} ${x + 6} ${y - 6} ${x} ${y}Z"/>`).join('')}`),
  },
  {
    id: 'popper', name: 'Party popper', pack: 'birthday', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M10 92 28 42 58 74ZM22 58 44 78M17 74 34 86"/><path ${T} d="M42 40C44 28 54 30 56 18M60 58C72 56 74 46 86 48M50 48 70 26"/>${[[38, 22, 0], [70, 14, 30], [84, 32, 60], [78, 70, 15], [62, 40, 45], [90, 58, 70]].map(([x, y, r]) => `<rect ${F} x="${x - 4}" y="${y - 2.5}" width="8" height="5" rx="1" transform="rotate(${r} ${x} ${y})"/>`).join('')}<circle ${F} cx="50" cy="12" r="3"/><circle ${F} cx="90" cy="20" r="3"/>`),
  },
  {
    id: 'bunting', name: 'Bunting', pack: 'birthday', aspect: 2.2,
    svg: svg(120, 54, `<path ${T} d="M4 10Q60 34 116 10"/>${[[18, 15.3], [39, 20.3], [60, 22], [81, 20.3], [102, 15.3]].map(([x, y], i) => `<path ${i % 2 ? 'fill="currentColor" fill-opacity=".55"' : F} d="M${x - 9} ${y}H${x + 9}L${x} ${y + 24}Z"/>`).join('')}`),
  },
  {
    id: 'gift', name: 'Gift', pack: 'birthday', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M16 46H84V92H16ZM10 32H90V46H10ZM50 32V92M50 32C40 12 20 16 28 28 34 36 46 34 50 32 54 34 66 36 72 28 80 16 60 12 50 32Z"/>`),
  },
  { id: 'party-hat', name: 'Party hat', pack: 'birthday', aspect: 0.82, svg: svg(82, 100, `<path ${S} d="M41 14 72 92H10ZM30 42 58 56M22 64 66 78"/><circle ${F} cx="41" cy="9" r="7"/>`) },
  { id: 'fireworks', name: 'Fireworks', pack: 'birthday', aspect: 1, svg: svg(100, 100, `<path ${T} d="${rays(50, 50, 14, 44, 14)}"/><circle ${F} cx="50" cy="50" r="4"/>`) },
  {
    id: 'disco', name: 'Disco ball', pack: 'birthday', aspect: 0.82,
    svg: svg(82, 100, `<path ${T} d="M41 24V6M11 48H71M9 60H73M13 72H69M41 24C27 36 27 80 41 92M41 24C55 36 55 80 41 92M41 24V92"/><circle ${S} cx="41" cy="58" r="34"/>`),
  },

  // ---------- Liwa: the desert of her Liwa poster ----------
  {
    id: 'desert-star', name: 'Desert star', pack: 'liwa', aspect: 1,
    svg: svg(100, 100, `<path ${F} d="${longStar(50, 50, 48, 24, 5)}"/><path ${F} d="${sparklePath(86, 16, 8)}${sparklePath(16, 84, 6)}"/>`),
  },
  {
    id: 'palm', name: 'Palm tree', pack: 'liwa', aspect: 1,
    svg: svg(100, 100, `<path ${S} d="M48 94C49 76 51 60 56 42"/><path ${T} d="M44 86H53M45 77H54M47 68H56M49 59H57M51 50H58"/><path ${S} d="M56 40C44 30 28 31 12 42M56 40C46 24 30 18 16 21M56 40C55 24 50 12 40 6M56 40C62 22 74 14 88 16M56 40C70 30 84 34 92 48M56 40C66 38 76 48 78 62M56 40C46 40 36 48 32 62"/>${[[52, 48], [58, 50], [54, 54], [61, 46]].map(([x, y]) => `<circle ${F} cx="${x}" cy="${y}" r="3.4"/>`).join('')}`),
  },
  {
    id: 'dates', name: 'Dates', pack: 'liwa', aspect: 0.8,
    svg: svg(80, 100, `<path ${S} d="M40 6V24M40 24C30 34 24 46 22 60M40 24C40 40 40 54 40 70M40 24C50 34 56 46 58 60M40 14C32 6 20 6 12 12M40 14C48 6 60 6 68 12"/>${[[22, 64], [31, 72], [40, 76], [49, 72], [58, 64], [26, 80], [36, 87], [46, 87], [55, 80], [40, 96]].map(([x, y]) => `<ellipse ${F} cx="${x}" cy="${y}" rx="4.6" ry="6.4"/>`).join('')}`),
  },
  {
    id: 'fort', name: 'Fort', pack: 'liwa', aspect: 1.25,
    svg: svg(125, 100, `<path ${S} d="M6 92H119M16 92V40Q25 34 34 40V92M91 92V30Q100 24 109 30V92M34 58H91V92M34 58V52H40V58H46V52H52V58H58V52H64V58H70V52H76V58H82V52H88V58M52 92V76Q62.5 66 73 76V92"/><path ${T} d="M25 50V58M100 42V50M100 64V72M44 68V72M81 68V72"/>`),
  },
  {
    id: 'dunes', name: 'Dunes', pack: 'liwa', aspect: 1.25,
    svg: svg(125, 100, `<path ${S} d="M6 78C26 60 44 60 62 72C78 54 100 52 119 66M6 94C34 80 60 82 86 90C96 86 108 85 119 88"/><path ${F} d="M88 12A18 18 0 1 0 104 38 14 14 0 1 1 88 12Z"/><path ${F} d="${sparklePath(34, 26, 7)}${sparklePath(58, 14, 4.5)}"/>`),
  },

  ...NY_STICKERS,

  // ---------- Her own drawings, used as they are ----------
  { id: 'mp-star', name: 'Maison star', pack: 'maison', aspect: 130 / 230, img: '/brand/star-gold.png', fixed: true },
  { id: 'mp-mark', name: 'Maison mark', pack: 'maison', aspect: 142 / 204, img: '/brand/asterisk.png', fixed: true },
  { id: 'mp-face', name: 'Maison face', pack: 'maison', aspect: 1, img: '/brand/face-ink.png', fixed: true },
  { id: 'mp-camera', name: 'Maison camera', pack: 'maison', aspect: 580 / 360, img: '/brand/camera.png', fixed: true },
];

export const STICKER_COLORS = [
  { id: 'ink', name: 'Ink', value: '#1B1917' },
  { id: 'rouge', name: 'Rouge', value: '#7A1626' },
  { id: 'cream', name: 'Cream', value: '#F6F1E8' },
  { id: 'gold', name: 'Gold', value: '#C9A24B' },
  { id: 'pink', name: 'Pink', value: '#E58FA1' },
  { id: 'emerald', name: 'Emerald', value: '#1E7C68' },
  { id: 'sky', name: 'Sky', value: '#6FA3C9' },
];

export const getSticker = (id: string) => STICKERS.find((s) => s.id === id);
