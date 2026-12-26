// New Year: shiny balloons, gold fireworks, gold light streaks and big shiny letters, in three colours:
//   black  black and gold, with gold, white and black balloons
//   pearl  ivory and gold, with clear balloons full of gold confetti
//   rose   blush pink and rose gold
// Used by the New Year cards (cards.ts) and the New Year papers (compose.ts, ornaments.ts).
// Sizes are in pixels of whatever the caller is drawing in.
import { seeded } from './ornaments';
import type { Layout } from '../config/layouts';

type Ctx = CanvasRenderingContext2D;

/** The colours of something shiny: its highlight, its body, its shadow and its edge. */
export interface Shine { light: string; mid: string; dark: string; edge: string }

export const GOLD: Shine = { light: '#FFF3C4', mid: '#F2C65A', dark: '#B07A1E', edge: '#7E520D' };
export const WHITE: Shine = { light: '#FFFFFF', mid: '#F1EEE9', dark: '#B9B1A6', edge: '#9A9186' };
export const BLACK: Shine = { light: '#7A7A7A', mid: '#262626', dark: '#050505', edge: '#000000' };
export const ROSE: Shine = { light: '#FFE9DF', mid: '#EBB09A', dark: '#B26D58', edge: '#87473A' };
export const BLUSH: Shine = { light: '#FFF0F3', mid: '#F5BFCB', dark: '#D07D92', edge: '#A5576C' };

export type PartyId = 'black' | 'pearl' | 'rose';
/** A balloon is shiny in one colour, or clear with gold confetti inside. */
export type BalloonKind = Shine | 'clear';

export interface PartyStyle {
  /** the paper, from top to bottom */
  bg: string;
  bg2: string;
  /** the shiny letters and stars */
  text: Shine;
  fire: string;
  /** the light streaks, the gold dust and the line round the photo */
  streak: string;
  logo: string;
  /** the small capitals */
  sub: string;
  /** the Arabic greeting */
  ar: string;
  balloons: BalloonKind[];
}

export const PARTY: Record<PartyId, PartyStyle> = {
  black: { bg: '#0E0D0C', bg2: '#1C1A17', text: GOLD, fire: '#E3B04B', streak: '#E8C46A', logo: '#E9C979', sub: '#F4EBDA', ar: '#E3B04B', balloons: [GOLD, WHITE, GOLD, BLACK, GOLD] },
  pearl: { bg: '#FBF7F0', bg2: '#EFE3CF', text: GOLD, fire: '#C9962F', streak: '#D2A443', logo: '#A87A22', sub: '#3B2F22', ar: '#A87A22', balloons: ['clear', GOLD, WHITE, 'clear', GOLD] },
  rose: { bg: '#F6D9D3', bg2: '#EDB9AF', text: ROSE, fire: '#C98470', streak: '#D69A86', logo: '#A3574A', sub: '#4A2A24', ar: '#B0604F', balloons: [ROSE, BLUSH, WHITE, ROSE, BLUSH] },
};

/** The greeting printed on the New Year cards. */
export const NY_ARABIC = 'كل عام وأنتم بخير';
const ARABIC_FONT = '"Aref Ruqaa", "Geeza Pro", "Noto Naskh Arabic", serif';

/** The year on the cards: from December on, the year that is coming. */
export const yearFor = (d: Date) => String(d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear());

/** Light at the top, a dark band low down, light again: the way polished metal catches the light. */
function shineGradient(ctx: Ctx, y0: number, y1: number, p: Shine) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, p.light);
  g.addColorStop(0.38, p.mid);
  g.addColorStop(0.62, p.dark);
  g.addColorStop(0.8, p.mid);
  g.addColorStop(1, p.dark);
  return g;
}

/** The paper: a soft fall of colour from top to bottom, dusted with gold. */
export function partyGround(ctx: Ctx, W: number, H: number, st: PartyStyle, s: number, seed: number) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, st.bg);
  g.addColorStop(1, st.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  dust(ctx, W, H, Math.round((W * H) / (s * s) / 16000), st.streak, seed, 0.8 * s, 3.2 * s);
}

/** Tiny round specks of gold. */
export function dust(ctx: Ctx, W: number, H: number, n: number, color: string, seed: number, rMin: number, rMax: number, alpha = 0.8) {
  const r = seeded(seed);
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = r() * H;
    const rad = rMin + r() * (rMax - rMin);
    ctx.globalAlpha = 0.35 + r() * (alpha - 0.35);
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * A curtain of gold light: dotted lines of different lengths hanging from `y` (or rising from it).
 * `skip` leaves a gap, so the logo stays clear.
 */
export function streaks(ctx: Ctx, x0: number, x1: number, y: number, maxLen: number, color: string, seed: number,
  o: { step: number; w: number; up?: boolean; alpha?: number; skip?: (x: number) => boolean }) {
  const r = seeded(seed);
  const alpha = o.alpha ?? 0.9;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = o.w;
  ctx.lineCap = 'round';
  ctx.setLineDash([o.w, o.w * 1.6]);
  for (let x = x0; x <= x1; x += o.step) {
    const len = maxLen * (0.35 + r() * 0.65);
    const a = alpha * (0.5 + r() * 0.5);
    if (o.skip?.(x)) continue;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, o.up ? y - len : y + len);
    ctx.stroke();
  }
  ctx.restore();
}

/** A firework: many thin rays, long and short, with a dot at the end of every other one. */
export function sparkBurst(ctx: Ctx, cx: number, cy: number, r: number, color: string, seed: number,
  o: { w: number; rays?: number; alpha?: number }) {
  const rnd = seeded(seed);
  const rays = o.rays ?? 28;
  ctx.save();
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = o.w;
  ctx.lineCap = 'round';
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rnd() * 0.08;
    const r1 = r * (0.18 + rnd() * 0.12);
    const r2 = r * (0.6 + rnd() * 0.4);
    ctx.beginPath();
    ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
    ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a));
    ctx.stroke();
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.arc(cx + (r2 + o.w * 2) * Math.cos(a), cy + (r2 + o.w * 2) * Math.sin(a), o.w * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A five-point star in shiny metal. */
export function shinyStar(ctx: Ctx, cx: number, cy: number, r: number, p: Shine, turn = 0) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5 + (turn * Math.PI) / 180;
    const rr = i % 2 ? r * 0.45 : r;
    const x = cx + rr * Math.cos(a);
    const y = cy + rr * Math.sin(a);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = shineGradient(ctx, cy - r, cy + r, p);
  ctx.fill();
  ctx.strokeStyle = p.edge;
  ctx.lineWidth = r * 0.05;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** The balloon's outline, its top at -1.12 r and its knot at 1.1 r. */
function balloonBody(ctx: Ctx, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.12);
  ctx.bezierCurveTo(r * 1.08, -r * 1.12, r * 1.02, r * 0.5, 0, r * 1.1);
  ctx.bezierCurveTo(-r * 1.02, r * 0.5, -r * 1.08, -r * 1.12, 0, -r * 1.12);
  ctx.closePath();
}

/** A shiny balloon on a curly string, turned by `turn` degrees. */
export function partyBalloon(ctx: Ctx, cx: number, cy: number, r: number, kind: BalloonKind, o: { turn?: number; len?: number; seed?: number } = {}) {
  const len = o.len ?? 1.6;
  const clear = kind === 'clear';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(((o.turn ?? 0) * Math.PI) / 180);

  // The string.
  const x0 = 0;
  const y0 = r * 1.22;
  const x1 = x0;
  const y1 = y0 + r * 1.3 * len;
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = clear ? '#B9A98F' : kind.dark;
  ctx.lineWidth = Math.max(0.6, r * 0.04);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.bezierCurveTo(x0 - r * 0.25, y0 + r * 0.5 * len, x0 + r * 0.25, y0 + r * 0.8 * len, x1, y1);
  ctx.bezierCurveTo(x1 - r * 0.25, y1 + r * 0.5 * len, x1 - r * 0.2, y1 + r * 0.6 * len, x1 + r * 0.05, y1 + r * 1.2 * len);
  ctx.stroke();
  ctx.restore();

  if (clear) {
    balloonBody(ctx, r);
    ctx.fillStyle = 'rgba(255,255,255,.28)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const rnd = seeded(o.seed ?? 7);
    const dots = ['#E3B04B', '#F2C65A', '#C98A28'];
    for (let i = 0; i < 26; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * r * 0.95;
      ctx.fillStyle = dots[i % 3];
      ctx.beginPath();
      ctx.arc(d * Math.cos(a), d * Math.sin(a) * 1.05 + r * 0.1, r * (0.04 + rnd() * 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    balloonBody(ctx, r);
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = r * 0.04;
    ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(-r * 0.22, -r * 0.45, 0, -r * 0.22, -r * 0.45, r * 1.55);
    g.addColorStop(0, kind.light);
    g.addColorStop(0.5, kind.mid);
    g.addColorStop(1, kind.dark);
    balloonBody(ctx, r);
    ctx.fillStyle = g;
    ctx.fill();
  }

  // The knot and the shine.
  ctx.fillStyle = clear ? '#E9E2D6' : kind.dark;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, r * 1.22);
  ctx.lineTo(r * 0.1, r * 1.22);
  ctx.lineTo(0, r * 1.06);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = clear ? 0.85 : 0.75;
  ctx.beginPath();
  ctx.ellipse(-r * 0.36, -r * 0.48, r * 0.16, r * 0.32, (28 * Math.PI) / 180, 0, Math.PI * 2);
  ctx.fill();
  if (!clear) {
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(r * 0.42, r * 0.45, r * 0.08, r * 0.16, (28 * Math.PI) / 180, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Big bold letters in shiny metal, with a little depth, centred on x with their baseline on y.
 * They shrink to `max` wide if they would be wider.
 */
export function shinyText(ctx: Ctx, text: string, x: number, y: number, size: number, p: Shine, max = Infinity) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  try { ctx.direction = 'ltr'; } catch { /* older browsers */ }
  ctx.font = `800 ${size}px Jost, sans-serif`;
  const w = ctx.measureText(text).width;
  if (w > max) {
    size *= max / w;
    ctx.font = `800 ${size}px Jost, sans-serif`;
  }
  const d = Math.max(1, size * 0.03);
  ctx.fillStyle = p.edge;
  ctx.fillText(text, x + d * 0.6, y + d);
  ctx.fillStyle = shineGradient(ctx, y - size, y + size * 0.3, p);
  ctx.fillText(text, x, y);
  ctx.strokeStyle = p.edge;
  ctx.lineWidth = Math.max(0.4, size * 0.008);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, x, y);
  ctx.restore();
}

/** The Arabic greeting in calligraphy, centred on x with its baseline on y. */
export function arabicLine(ctx: Ctx, text: string, x: number, y: number, size: number, color: string, max = Infinity) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  try { ctx.direction = 'rtl'; } catch { /* older browsers */ }
  ctx.font = `700 ${size}px ${ARABIC_FONT}`;
  const w = ctx.measureText(text).width;
  if (w > max) ctx.font = `700 ${(size * max) / w}px ${ARABIC_FONT}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * A New Year paper's decorations over the photos: a balloon on the edge of each photo, a firework in
 * each gap between them, and balloons and stars in the corners of the footer. In print pixels times `s`.
 */
export function partyDecor(ctx: Ctx, layout: Layout, id: PartyId, s: number) {
  const st = PARTY[id];
  const B = (i: number) => st.balloons[i % st.balloons.length];
  const slots = layout.slots;
  const W = layout.w;
  const burstAt = (x: number, y: number, seed: number) => sparkBurst(ctx, x * s, y * s, 44 * s, st.fire, seed, { w: 2.8 * s, rays: 18 });
  for (let i = 0; i < slots.length - 1; i++) {
    const a = slots[i];
    burstAt(i % 2 ? W - 44 : 44, (a.y + a.h + slots[i + 1].y) / 2, 300 + i);
  }
  if (slots.length === 1) {
    const r = slots[0];
    burstAt(44, r.y + r.h * 0.42, 300);
    burstAt(W - 44, r.y + r.h * 0.78, 301);
  }
  slots.forEach((r, i) => {
    const left = i % 2 === 0;
    const x = left ? r.x - 20 : r.x + r.w + 22;
    const y = i === 0 ? r.y + 32 : r.y + 100;
    partyBalloon(ctx, x * s, y * s, (i === 0 ? 48 : 44) * s, B(i === 0 ? 0 : i === 1 ? 2 : 1), { turn: left ? -12 : 12, len: 0.8, seed: 10 + i });
  });
  if (slots.length === 1) {
    const r = slots[0];
    partyBalloon(ctx, (r.x + r.w + 22) * s, (r.y + r.h * 0.55) * s, 44 * s, B(2), { turn: 12, len: 0.8, seed: 11 });
  }
  const f = layout.footer;
  partyBalloon(ctx, (f.x + 120) * s, (f.y + 170) * s, 60 * s, B(3), { turn: -10, len: 0.9, seed: 20 });
  partyBalloon(ctx, (f.x + 208) * s, (f.y + 242) * s, 44 * s, B(4), { turn: 8, len: 0.7, seed: 21 });
  partyBalloon(ctx, (f.x + f.w - 112) * s, (f.y + 162) * s, 60 * s, B(0), { turn: 10, len: 0.9, seed: 22 });
  shinyStar(ctx, (f.x + f.w - 200) * s, (f.y + 322) * s, 20 * s, st.text);
  shinyStar(ctx, (f.x + 240) * s, (f.y + 98) * s, 16 * s, st.text);
}
