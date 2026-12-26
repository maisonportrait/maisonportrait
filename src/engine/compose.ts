// Builds the finished pictures: the print and the Instagram story.
// The studio preview and the saved file both come from renderStrip, so what
// the guest sees is what they get. Moving pictures are in motion.ts.
import { sharedEngine } from './filter';
import { bottomReserve, drawOrnaments, drawPattern, needsLabel } from './ornaments';
import { CARDS, SCRIPT, drawCard } from './cards';
import { resolveLook } from '../config/looks';
import { getLayout, type Layout } from '../config/layouts';
import type { Frame } from '../config/frames';
import { getFrame, getOccasion } from '../config/occasions';
import { getSticker, STICKERS, type StickerDef } from '../config/stickers';
import type { Design, EventInfo, Session, Sticker } from '../types';
import { BRAND } from './brand';
import { GOLD, PARTY, ROSE, partyDecor, partyGround, shinyText, streaks, yearFor } from './party';

export { BRAND };

// ---------- pictures and fonts ----------

const images = new Map<string, HTMLImageElement | null>();
const listeners = new Set<() => void>();

/** Called when a sticker, the logo or a font finishes loading, so previews can redraw. */
export function onAssetReady(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

/** A picture by address. Returns null until it has loaded, then tells the previews to redraw. */
export function image(key: string, src: string): HTMLImageElement | null {
  const hit = images.get(key);
  if (hit !== undefined) return hit && hit.complete && hit.naturalWidth ? hit : null;
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => listeners.forEach((fn) => fn());
  im.onerror = () => images.set(key, null);
  im.src = src;
  images.set(key, im);
  return null;
}

/** Resolves when a picture has loaded, or failed. Used before saving, so the file is never missing its paper. */
function imageReady(key: string, src: string): Promise<void> {
  image(key, src);
  const im = images.get(key);
  if (!im || (im.complete && im.naturalWidth)) return Promise.resolve();
  return new Promise((done) => {
    im.addEventListener('load', () => done(), { once: true });
    im.addEventListener('error', () => done(), { once: true });
  });
}

/** Waits for the pictures and the font the chosen paper needs. Call it before saving a print. */
export async function assetsReady(design: Design): Promise<void> {
  const frame = getFrame(design.frameId);
  const waits: Promise<unknown>[] = [imageReady('logo', BRAND.logo)];
  if (frame.image) waits.push(imageReady(`paper|${frame.image}`, frame.image));
  if (frame.card) {
    CARDS[frame.card].assets.forEach((a) => waits.push(imageReady(a.key, a.src)));
    waits.push(document.fonts.load(`400 60px ${SCRIPT}`, 'Happy Birthday Lucky to Have You').catch(() => null));
    waits.push(document.fonts.load('500 60px "EB Garamond"', 'A').catch(() => null));
  }
  // The New Year papers and cards: the shiny year and the Arabic greeting.
  if (frame.party || frame.card?.startsWith('ny-')) {
    waits.push(document.fonts.load('800 60px Jost', 'HAPPY NEW YEAR 2027').catch(() => null));
    waits.push(document.fonts.load('700 60px "Aref Ruqaa"', 'كل عام وأنتم بخير').catch(() => null));
  }
  await Promise.all(waits);
}

export function stickerSrc(id: string, color: string): string | null {
  const def = getSticker(id);
  if (!def) return null;
  if (def.img) return def.img;
  if (def.words) return wordsSticker(def);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((def.svg ?? '').split('currentColor').join(color));
}

const painted = new Map<string, string>();
/**
 * A sticker of shiny words (the year, Happy New Year), drawn with the site's bold font.
 * It is kept once the font has loaded; until then it is drawn again each time.
 */
function wordsSticker(def: StickerDef): string {
  const hit = painted.get(def.id);
  if (hit) return hit;
  const words = def.words!;
  const p = words.shine === 'rose' ? ROSE : GOLD;
  const H = 300;
  const W = Math.round(H * def.aspect);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const lines = words.year ? [yearFor(new Date())] : (words.lines ?? []);
  if (lines.length === 1) shinyText(ctx, lines[0], W / 2, H * 0.78, H * 0.86, p, W * 0.94);
  else {
    shinyText(ctx, lines[0], W / 2, H * 0.44, H * 0.4, p, W * 0.94);
    shinyText(ctx, lines[1] ?? '', W / 2, H * 0.9, H * 0.36, p, W * 0.94);
  }
  const url = c.toDataURL('image/png');
  if (document.fonts.check('800 40px Jost', lines.join(' '))) painted.set(def.id, url);
  return url;
}

function stickerImage(id: string, color: string) {
  const def = getSticker(id);
  const src = stickerSrc(id, color);
  if (!src) return null;
  // A words sticker may be drawn again once the font is in, so its picture is keyed by what it holds.
  return image(def?.words ? `st|${id}|${src.length}` : `st|${id}|${def?.fixed ? '' : color}`, src);
}

const tinted = new Map<string, HTMLCanvasElement>();
/** The logo, in its own burgundy (null) or recoloured to sit on a dark or coloured paper. */
export function logo(color: string | null): CanvasImageSource | null {
  const im = image('logo', BRAND.logo);
  if (!im || !color) return im;
  let c = tinted.get(color);
  if (!c) {
    c = document.createElement('canvas');
    c.width = im.naturalWidth;
    c.height = im.naturalHeight;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(im, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
    tinted.set(color, c);
  }
  return c;
}

// ---------- words ----------

export const isArabic = (text: string) => /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/.test(text);
const HAND = 'Caveat, cursive';
const ARABIC = '"Aref Ruqaa", "Geeza Pro", "Noto Naskh Arabic", serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

/** Handwriting for Latin words, calligraphy for Arabic words. */
function setHand(ctx: CanvasRenderingContext2D, text: string, size: number) {
  const ar = isArabic(text);
  ctx.font = ar ? `700 ${size}px ${ARABIC}` : `600 ${size}px ${HAND}`;
  // Arabic reads right to left, so a number after the words must land on the left.
  try { ctx.direction = ar ? 'rtl' : 'ltr'; } catch { /* older browsers */ }
}

/** Load the logo, her drawings and the fonts before the first print is drawn. */
export async function preloadAssets(): Promise<void> {
  image('logo', BRAND.logo);
  image('face', '/brand/face-light.png');
  for (const s of STICKERS) if (s.img) stickerImage(s.id, '');
  try {
    await Promise.all([
      document.fonts.load('600 40px Caveat', 'Maison'),
      document.fonts.load('400 28px Jost', 'MAISON 2026'),
      document.fonts.load('500 28px Jost', 'MAISON 2026'),
      document.fonts.load('800 40px Jost', 'HAPPY NEW YEAR 2027'),
      document.fonts.load('700 40px "Aref Ruqaa"', 'عيد ميلاد سعيد 2027'),
      document.fonts.load(`400 40px ${SCRIPT}`, 'Happy Birthday'),
    ]);
  } catch {
    /* the print still works with fallback fonts */
  }
  listeners.forEach((fn) => fn());
}

let noise: HTMLCanvasElement | null = null;
function paperNoise() {
  if (noise) return noise;
  noise = document.createElement('canvas');
  noise.width = noise.height = 200;
  const ctx = noise.getContext('2d')!;
  const id = ctx.createImageData(200, 200);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255;
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
    id.data[i + 3] = Math.random() * 14;
  }
  ctx.putImageData(id, 0, 0);
  return noise;
}

// ---------- small drawing helpers ----------

/** Centred text with letter spacing. Done by hand because not every phone supports ctx.letterSpacing. */
export function spacedText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = 'left';
  try { ctx.direction = 'ltr'; } catch { /* older browsers */ }
  chars.forEach((ch, i) => { ctx.fillText(ch, x, y); x += widths[i] + spacing; });
  ctx.textAlign = align;
}
const spacedWidth = (ctx: CanvasRenderingContext2D, text: string, spacing: number) =>
  [...text].reduce((w, ch) => w + ctx.measureText(ch).width + spacing, -spacing);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};

/** The orange date that old film cameras burned into the corner of a photo. */
function dateStamp(ctx: CanvasRenderingContext2D, w: number, h: number, when: Date) {
  const two = (n: number) => String(n).padStart(2, '0');
  const text = `'${two(when.getFullYear() % 100)} ${two(when.getMonth() + 1)} ${two(when.getDate())}`;
  const dh = Math.max(10, h * 0.034);
  const dw = dh * 0.52;
  const step = dw * 1.5;
  const total = text.length * step;
  let x = w - total - w * 0.045;
  const y = h - dh - h * 0.04;
  ctx.save();
  ctx.strokeStyle = '#FFAE45';
  ctx.fillStyle = '#FFAE45';
  ctx.shadowColor = '#FF6A00';
  ctx.shadowBlur = dh * 0.45;
  ctx.lineWidth = dh * 0.13;
  ctx.lineCap = 'round';
  const g = dh * 0.07;
  for (const ch of text) {
    if (ch === "'") {
      ctx.beginPath(); ctx.moveTo(x + dw * 0.7, y); ctx.lineTo(x + dw * 0.55, y + dh * 0.22); ctx.stroke();
    } else if (SEGMENTS[ch]) {
      const m = y + dh / 2;
      const b = y + dh;
      const seg: Record<string, [number, number, number, number]> = {
        a: [x + g, y, x + dw - g, y], b: [x + dw, y + g, x + dw, m - g], c: [x + dw, m + g, x + dw, b - g],
        d: [x + g, b, x + dw - g, b], e: [x, m + g, x, b - g], f: [x, y + g, x, m - g], g: [x + g, m, x + dw - g, m],
      };
      ctx.beginPath();
      for (const s of SEGMENTS[ch]) { const [x1, y1, x2, y2] = seg[s]; ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      ctx.stroke();
    }
    x += step;
  }
  ctx.restore();
}

// ---------- photos ----------

const photoCache = new Map<string, HTMLCanvasElement>();
export function clearPhotoCache() { photoCache.clear(); }

/** One photo with the chosen look, cut to fit its place on the print. Cached, so moving a sticker stays smooth. */
export function photo(session: Session, index: number, w: number, h: number, design: Design): HTMLCanvasElement {
  w = Math.round(w);
  h = Math.round(h);
  const key = [session.id, index, w, h, design.lookId, design.amount, JSON.stringify(design.touches)].join('|');
  const hit = photoCache.get(key);
  if (hit) return hit;
  if (photoCache.size > 44) photoCache.delete(photoCache.keys().next().value as string);
  const shot = session.shots[index];
  const out = sharedEngine().render(shot, shot.width, shot.height, w, h, resolveLook(design.lookId, design.amount, design.touches), { seed: index * 13 + 5 });
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(out, 0, 0);
  if (design.touches.stamp) dateStamp(ctx, w, h, session.takenAt);
  photoCache.set(key, c);
  return c;
}

// ---------- the print ----------

/**
 * A picture paper, fitted to the width. A tall strip repeats it, upside down every other time,
 * so the pattern runs on without a seam.
 */
function pictureFill(ctx: CanvasRenderingContext2D, W: number, H: number, src: string) {
  const im = image(`paper|${src}`, src);
  if (!im) return;
  const th = (im.naturalHeight * W) / im.naturalWidth;
  if (th >= H) { ctx.drawImage(im, 0, (H - th) / 2, W, th); return; }
  for (let i = 0, y = 0; y < H; i++, y += th) {
    if (i % 2 === 0) { ctx.drawImage(im, 0, y, W, th); continue; }
    ctx.save();
    ctx.translate(0, y + th);
    ctx.scale(1, -1);
    ctx.drawImage(im, 0, 0, W, th);
    ctx.restore();
  }
}

/** The paper: colour or picture, pattern and a little grain. */
export function paper(ctx: CanvasRenderingContext2D, W: number, H: number, frame: Frame, s: number, pattern = true) {
  ctx.fillStyle = frame.bg;
  ctx.fillRect(0, 0, W, H);
  if (frame.party) {
    // New Year: the colour falls from top to bottom, gold dust, and gold light along the top and bottom edges.
    const st = PARTY[frame.party];
    const n = frame.party === 'black' ? 1 : frame.party === 'pearl' ? 2 : 3;
    partyGround(ctx, W, H, st, s, 91 + n);
    streaks(ctx, 8 * s, W - 8 * s, 0, 64 * s, st.streak, 31 + n, { step: 16 * s, w: 4 * s });
    // The light rising from the bottom leaves the middle clear for the date.
    streaks(ctx, 8 * s, W - 8 * s, H, 88 * s, st.streak, 41 + n, { step: 16 * s, w: 4 * s, up: true, skip: (x) => x > W * 0.3 && x < W * 0.7 });
  }
  if (frame.image) pictureFill(ctx, W, H, frame.image);
  if (pattern) drawPattern(ctx, W, H, frame, s);
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = ctx.createPattern(paperNoise(), 'repeat')!;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

interface Line {
  h: number;
  gap: number;
  draw: (y: number) => void;
}

/** A line of words that shrinks to fit the width it is given. */
function fitted(ctx: CanvasRenderingContext2D, text: string, size: number, max: number, set: (size: number) => void): number {
  set(size);
  const w = ctx.measureText(text).width;
  if (w <= max) return size;
  const next = (size * max) / w;
  set(next);
  return next;
}

function footer(ctx: CanvasRenderingContext2D, layout: Layout, frame: Frame, design: Design, session: Session, s: number, event: EventInfo | null) {
  const f = layout.footer;
  const cx = (f.x + f.w / 2) * s;
  const greet = getOccasion(design.occasionId)?.greeting(session.takenAt) ?? null;
  const caption = (design.caption || event?.name || '').trim();
  const dateText = (event?.sub || '').trim().toUpperCase()
    || (design.showDate ? session.takenAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase() : '');
  const accent = frame.accent ?? frame.ink;
  const party = frame.party ? PARTY[frame.party] : null;
  // On a New Year paper the balloons stand in the footer's corners, so the words keep to the middle.
  const maxW = (f.w - (party ? 560 : 190)) * s;
  const mark = logo(frame.logo);

  // Build the lines once at size k, measure them, and shrink everything together if they do not fit.
  const build = (k: number): Line[] => {
    const u = s * k;
    const lines: Line[] = [];
    const logoLine = (width: number, gap: number) => {
      const w = Math.min(width, f.w * (greet ? 0.42 : 0.62)) * u;
      lines.push({ h: w * BRAND.logoRatio, gap, draw: (y) => { if (mark) ctx.drawImage(mark, cx - w / 2, y, w, w * BRAND.logoRatio); } });
    };
    const captionLine = (size: number, gap: number) => {
      if (!caption) return;
      lines.push({
        h: size * u, gap,
        draw: (y) => {
          ctx.fillStyle = frame.ink;
          fitted(ctx, caption, size * u, maxW, (px) => setHand(ctx, caption, px));
          ctx.fillText(caption, cx, y + (size * u) / 2);
        },
      });
    };
    const dateLine = (size: number) => {
      if (!dateText) return;
      lines.push({
        h: size * u, gap: 0,
        draw: (y) => {
          ctx.fillStyle = frame.ink;
          ctx.font = `400 ${size * u}px Jost, sans-serif`;
          spacedText(ctx, dateText, cx, y + (size * u) / 2, 10 * u);
        },
      });
    };

    if (!greet) {
      logoLine(720, caption ? 18 * u : 30 * u);
      captionLine(84, 30 * u);
      dateLine(28);
    } else {
      if (party) {
        // New Year: the big shiny year first, then HAPPY NEW YEAR without the year.
        const yh = 150 * u;
        lines.push({ h: yh, gap: 14 * u, draw: (y) => shinyText(ctx, yearFor(session.takenAt), cx, y + yh * 0.9, 172 * u, party.text, maxW) });
      }
      const ar = isArabic(greet.main);
      const size = (ar ? 112 : 104) * u;
      const mainLine: Line = {
        h: size * (ar ? 1.12 : 0.92), gap: 12 * u,
        draw: (y) => {
          ctx.fillStyle = accent;
          const px = fitted(ctx, greet.main, size, maxW, (v) => setHand(ctx, greet.main, v));
          ctx.fillText(greet.main, cx, y + size * (ar ? 0.5 : 0.46) + (size - px) * 0.1);
        },
      };
      const sub = party ? greet.sub.replace(/\s*\d{4}$/, '') : greet.sub;
      const subLine: Line = {
        h: 25 * u, gap: 24 * u,
        draw: (y) => {
          ctx.fillStyle = frame.ink;
          let px = 25 * u;
          ctx.font = `500 ${px}px Jost, sans-serif`;
          const w = spacedWidth(ctx, sub, 9 * u);
          if (w > maxW) { px *= maxW / w; ctx.font = `500 ${px}px Jost, sans-serif`; }
          spacedText(ctx, sub, cx, y + (25 * u) / 2, 9 * u * (px / (25 * u)));
        },
      };
      // New Year reads: the year, HAPPY NEW YEAR, then the Arabic greeting.
      if (party && sub) lines.push({ ...subLine, gap: 18 * u }, mainLine);
      else lines.push(mainLine, ...(sub ? [subLine] : []));
      captionLine(66, 20 * u);
      logoLine(430, 20 * u);
      dateLine(24);
    }
    if (lines.length) lines[lines.length - 1].gap = 0;
    return lines;
  };

  const height = (lines: Line[]) => lines.reduce((sum, l) => sum + l.h + l.gap, 0);
  // A border along the bottom edge (Liwa's diamonds) takes its share of the footer first.
  const fh = f.h - bottomReserve(frame);
  const room = fh * s - 52 * s;
  const natural = height(build(1));
  const lines = build(Math.min(1, room / Math.max(1, natural)));
  const total = height(lines);
  let y = f.y * s + (fh * s - total) / 2 - 6 * s;

  if (needsLabel(frame)) {
    const pw = Math.min(f.w - 110, 980) * s;
    const ph = Math.min(fh * s - 40 * s, total + 84 * s);
    ctx.save();
    roundRect(ctx, cx - pw / 2, f.y * s + (fh * s - ph) / 2 - 6 * s, pw, ph, 14 * s);
    ctx.fillStyle = frame.bg;
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = frame.accent ?? frame.patternColor ?? frame.ink;
    ctx.lineWidth = Math.max(1, 2.5 * s);
    ctx.stroke();
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const l of lines) {
    l.draw(y);
    y += l.h + l.gap;
  }
}

const TEXT_BOX = 1.15;
const EMOJI_BOX = 1.18;

function drawSticker(ctx: CanvasRenderingContext2D, st: Sticker, W: number, H: number) {
  const w = st.size * W;
  const h = w / st.aspect;
  ctx.save();
  ctx.translate(st.x * W, st.y * H);
  ctx.rotate((st.rot * Math.PI) / 180);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (st.kind === 'text') {
    setHand(ctx, st.ref, h / TEXT_BOX);
    ctx.fillStyle = st.color;
    ctx.fillText(st.ref, 0, 0);
  } else if (st.kind === 'emoji') {
    ctx.font = `${h / EMOJI_BOX}px ${EMOJI}`;
    ctx.fillStyle = '#000';
    ctx.fillText(st.ref, 0, h * 0.04);
  } else {
    const im = stickerImage(st.ref, st.color);
    if (im) ctx.drawImage(im, -w / 2, -h / 2, w, h);
  }
  ctx.restore();
}

let measurer: CanvasRenderingContext2D | null = null;
/** Width / height of a word or an emoji, so its box matches what is drawn. */
export function textAspect(text: string, kind: 'text' | 'emoji' = 'text'): number {
  measurer ??= document.createElement('canvas').getContext('2d')!;
  if (kind === 'emoji') {
    measurer.font = `100px ${EMOJI}`;
    return Math.max(0.6, measurer.measureText(text || ' ').width / (100 * EMOJI_BOX));
  }
  setHand(measurer, text, 100);
  return Math.max(0.4, measurer.measureText(text || ' ').width / (100 * TEXT_BOX));
}

export interface StripOpts {
  /** 1 is full size. The studio preview uses a smaller number. */
  scale: number;
  target?: HTMLCanvasElement;
  event?: EventInfo | null;
}

/** The size of the full print in pixels: the layout's, or the card's when the paper is a one-photo card. */
export function printSize(design: Design): { w: number; h: number } {
  const card = getFrame(design.frameId).card;
  return card ? CARDS[card] : getLayout(design.layoutId);
}

/** Which photo a one-photo card shows: the one the guest picked, or the first. */
export const cardShot = (session: Session, design: Design) => Math.min(Math.max(0, design.cardShot ?? 0), session.shots.length - 1);

export function renderStrip(session: Session, design: Design, opts: StripOpts): HTMLCanvasElement {
  const layout = getLayout(design.layoutId);
  const frame = getFrame(design.frameId);
  const size = printSize(design);
  const s = opts.scale;
  const W = Math.round(size.w * s);
  const H = Math.round(size.h * s);
  const c = opts.target ?? document.createElement('canvas');
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext('2d')!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  if (frame.card) {
    const pick = cardShot(session, design);
    drawCard(ctx, frame.card, W, H, s, (w, h) => (pick >= 0 ? photo(session, pick, w, h, design) : null), session.takenAt);
    for (const st of design.stickers) drawSticker(ctx, st, W, H);
    return c;
  }
  paper(ctx, W, H, frame, s);
  layout.slots.forEach((r, i) => {
    const x = Math.round(r.x * s);
    const y = Math.round(r.y * s);
    const w = Math.round(r.w * s);
    const h = Math.round(r.h * s);
    if (session.shots.length) ctx.drawImage(photo(session, i % session.shots.length, w, h, design), x, y);
    ctx.strokeStyle = 'rgba(0,0,0,.12)';
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeRect(x, y, w, h);
  });
  drawOrnaments(ctx, layout, frame, s);
  if (frame.party) partyDecor(ctx, layout, frame.party, s);
  footer(ctx, layout, frame, design, session, s, opts.event ?? null);
  for (const st of design.stickers) drawSticker(ctx, st, W, H);
  return c;
}

// ---------- Instagram story (1080 x 1920) ----------

/** The red velvet curtain from the booth, used behind the story and some moving pictures. */
export function curtain(ctx: CanvasRenderingContext2D, W: number, H: number, fold: number) {
  for (let x = 0; x < W; x += fold) {
    const g = ctx.createLinearGradient(x, 0, x + fold, 0);
    g.addColorStop(0, '#84202E');
    g.addColorStop(0.5, '#6A1320');
    g.addColorStop(1, '#84202E');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, fold + 1, H);
  }
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(30,4,8,.55)');
  shade.addColorStop(0.18, 'rgba(30,4,8,0)');
  shade.addColorStop(0.82, 'rgba(30,4,8,0)');
  shade.addColorStop(1, 'rgba(30,4,8,.6)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
}

export function renderStory(session: Session, design: Design, event: EventInfo | null): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  // A card made at story size is the story itself.
  const size = printSize(design);
  if (size.w === W && size.h === H) return renderStrip(session, design, { scale: 1, event });
  const strip = renderStrip(session, design, { scale: 1, event });
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  curtain(ctx, W, H, 108);

  const mark = logo('#F6F1E8');
  if (mark) ctx.drawImage(mark, (W - 520) / 2, 120, 520, 520 * BRAND.logoRatio);

  const k = Math.min(830 / strip.width, 1330 / strip.height);
  const sw = strip.width * k;
  const sh = strip.height * k;
  ctx.save();
  ctx.translate(W / 2, 1010);
  ctx.rotate((-3 * Math.PI) / 180);
  ctx.shadowColor = 'rgba(20,2,6,.55)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 30;
  ctx.fillStyle = '#000';
  ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
  ctx.shadowColor = 'transparent';
  ctx.drawImage(strip, -sw / 2, -sh / 2, sw, sh);
  ctx.restore();

  ctx.fillStyle = '#F6F1E8';
  ctx.textBaseline = 'middle';
  ctx.font = '400 30px Jost, sans-serif';
  spacedText(ctx, BRAND.handle.toUpperCase(), W / 2, 1790, 9);
  return c;
}

/** Words for a card footer in a moving picture: the occasion greeting, or nothing. */
export function greetingFor(design: Design, session: Session): string {
  return getOccasion(design.occasionId)?.greeting(session.takenAt)?.main ?? '';
}

/** Draw a line of handwriting or calligraphy, centred, shrunk to fit. */
export function handLine(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number, size: number, max: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitted(ctx, text, size, max, (px) => setHand(ctx, text, px));
  ctx.fillText(text, cx, cy);
  ctx.restore();
}
