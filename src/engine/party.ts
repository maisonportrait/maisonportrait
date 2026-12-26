// New Year: gold fireworks, gold light streaks and big shiny letters, in three colours:
//   black  black and gold
//   pearl  ivory and gold
//   rose   blush pink and rose gold
// Used by the New Year cards (cards.ts) and the New Year papers (compose.ts).
// Sizes are in pixels of whatever the caller is drawing in.
import { seeded } from './ornaments';
import type { Layout } from '../config/layouts';

type Ctx = CanvasRenderingContext2D;

/** The colours of something shiny: its highlight, its body, its shadow and its edge. */
export interface Shine { light: string; mid: string; dark: string; edge: string }

export const GOLD: Shine = { light: '#FFF3C4', mid: '#F2C65A', dark: '#B07A1E', edge: '#7E520D' };
export const ROSE: Shine = { light: '#FFE9DF', mid: '#EBB09A', dark: '#B26D58', edge: '#87473A' };

export type PartyId = 'black' | 'pearl' | 'rose';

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
}

export const PARTY: Record<PartyId, PartyStyle> = {
  black: { bg: '#0E0D0C', bg2: '#1C1A17', text: GOLD, fire: '#E3B04B', streak: '#E8C46A', logo: '#E9C979', sub: '#F4EBDA', ar: '#E3B04B' },
  pearl: { bg: '#FBF7F0', bg2: '#EFE3CF', text: GOLD, fire: '#C9962F', streak: '#D2A443', logo: '#A87A22', sub: '#3B2F22', ar: '#A87A22' },
  rose: { bg: '#F6D9D3', bg2: '#EDB9AF', text: ROSE, fire: '#C98470', streak: '#D69A86', logo: '#A3574A', sub: '#4A2A24', ar: '#B0604F' },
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
 * A New Year paper's decorations over the photos: gold fireworks on the right and the left of the photos,
 * and fireworks and stars in the corners of the footer. In print pixels times `s`.
 */
export function partyDecor(ctx: Ctx, layout: Layout, id: PartyId, s: number) {
  const st = PARTY[id];
  const slots = layout.slots;
  const W = layout.w;
  const burstAt = (x: number, y: number, r: number, seed: number, rays = 18) =>
    sparkBurst(ctx, x * s, y * s, r * s, st.fire, seed, { w: (r > 60 ? 3 : 2.8) * s, rays });
  // A small one in each gap between the photos.
  for (let i = 0; i < slots.length - 1; i++) {
    const a = slots[i];
    burstAt(i % 2 ? W - 44 : 44, (a.y + a.h + slots[i + 1].y) / 2, 44, 300 + i);
  }
  // A bigger one on the edge of each photo, left and right in turn.
  slots.forEach((r, i) => {
    const left = i % 2 === 0;
    burstAt(left ? r.x - 6 : r.x + r.w + 6, i === 0 ? r.y + 56 : r.y + 120, i === 0 ? 64 : 58, 310 + i, 22);
  });
  if (slots.length === 1) {
    const r = slots[0];
    burstAt(44, r.y + r.h * 0.42, 44, 300);
    burstAt(r.x + r.w + 6, r.y + r.h * 0.62, 58, 311, 22);
  }
  const f = layout.footer;
  burstAt(f.x + 128, f.y + 186, 100, 320, 26);
  burstAt(f.x + 232, f.y + 306, 48, 321);
  burstAt(f.x + f.w - 124, f.y + 176, 100, 322, 26);
  shinyStar(ctx, (f.x + f.w - 200) * s, (f.y + 322) * s, 20 * s, st.text);
  shinyStar(ctx, (f.x + 240) * s, (f.y + 98) * s, 16 * s, st.text);
}
