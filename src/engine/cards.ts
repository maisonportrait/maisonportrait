// Greeting cards that hold one photo. Each is drawn at its own size, not on a layout:
//   starlight  the owner's striped birthday card (drape, gold stars, torn paper), with
//              "Happy Birthday" across the top and the Maison Portrait logo at the bottom
//   ace        an ace of hearts playing card, the photo in a lace heart, "Lucky to Have You"
//   liwa       the owner's Liwa event poster, the photo held up as a print in front of the booth
//   ny-black, ny-pearl, ny-rose
//              New Year in three colours: HAPPY NEW YEAR on top, the photo framed by shiny balloons
//              and gold fireworks, and a big shiny year at the bottom (drawn in engine/party.ts)
// The words use the free script closest to the Maison Portrait logo, made a little bolder to match it.
// Sizes are in pixels of the full-size card, multiplied by `s`.
import type { CardId } from '../config/frames';
import { BRAND, image, logo, paper } from './compose';
import { NY_ARABIC, PARTY, arabicLine, partyBalloon, partyGround, shinyStar, shinyText, sparkBurst, streaks, yearFor, type PartyId } from './party';

export const SCRIPT = '"Waiting for the Sunrise", cursive';

type Ctx = CanvasRenderingContext2D;
interface Rect { x: number; y: number; w: number; h: number }
type Pt = [number, number];

export interface CardDef {
  w: number;
  h: number;
  /** where the photo goes */
  window: Rect;
  /** pictures the card needs before it can be saved: a cache key and an address */
  assets: { key: string; src: string }[];
}

const ART = { key: 'card|starlight', src: '/papers/birthday-frame.jpg' };
// White where the torn paper is, so the photo can take its shape.
const WINDOW = { key: 'card|starlight-window', src: '/papers/birthday-frame-window.png' };
const POSTER = { key: 'card|liwa', src: '/papers/liwa-poster.jpg' };
const NY_WINDOW: Rect = { x: 128, y: 380, w: 824, h: 1092 };

export const CARDS: Record<CardId, CardDef> = {
  // The size of an Instagram story, so the story is the card itself.
  starlight: { w: 1080, h: 1920, window: { x: 89, y: 509, w: 930, h: 1192 }, assets: [ART, WINDOW] },
  ace: { w: 1200, h: 1680, window: { x: 170, y: 478, w: 860, h: 752 }, assets: [] },
  // At the owner's request the photo is big and covers her event text ("at PROJECT*2", the dates,
  // the fort and the hours: rows 591 to 833). The print starts under "IN LIWA" (ends at row 480)
  // and stops above "A little desert memory." (starts at row 1692).
  liwa: { w: 1080, h: 1920, window: { x: 160, y: 578, w: 760, h: 950 }, assets: [POSTER] },
  // New Year, the size of an Instagram story. The photo is 3:4, with its corners cut round.
  'ny-black': { w: 1080, h: 1920, window: NY_WINDOW, assets: [] },
  'ny-pearl': { w: 1080, h: 1920, window: NY_WINDOW, assets: [] },
  'ny-rose': { w: 1080, h: 1920, window: NY_WINDOW, assets: [] },
};

const BURGUNDY = '#7A1626';
const CARD_RED = '#A3162B';
const HALO = '#F8F3EC';

/** The photo for the card at the size asked, or null on a sample with no photo. */
export type PhotoAt = (w: number, h: number) => CanvasImageSource | null;

// ---------- words ----------

/** The size at which `text` in the script is `width` wide. */
function scriptSize(ctx: Ctx, text: string, width: number) {
  ctx.font = `400 100px ${SCRIPT}`;
  return (100 * width) / Math.max(1, ctx.measureText(text).width);
}

/** A line of the script, centred on (cx, cy) and turned by `angle` degrees. A halo keeps it readable on a busy card. */
function script(ctx: Ctx, text: string, cx: number, cy: number, size: number, angle: number, color: string, halo: string | null) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  try { ctx.direction = 'ltr'; } catch { /* older browsers */ }
  ctx.font = `400 ${size}px ${SCRIPT}`;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (halo) {
    ctx.save();
    ctx.strokeStyle = halo;
    ctx.shadowColor = halo;
    ctx.shadowBlur = size * 0.32;
    ctx.lineWidth = size * 0.16;
    ctx.globalAlpha = 0.85;
    ctx.strokeText(text, 0, 0);
    ctx.strokeText(text, 0, 0);
    ctx.restore();
  }
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.032;
  ctx.fillText(text, 0, 0);
  ctx.strokeText(text, 0, 0);
  ctx.restore();
}

/** Her logo, centred on (cx, cy), turned by `angle` degrees, with an optional soft halo behind it. */
function logoAt(ctx: Ctx, cx: number, cy: number, width: number, angle: number, halo: string | null) {
  const mark = logo(null);
  if (!mark) return;
  const h = width * BRAND.logoRatio;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angle * Math.PI) / 180);
  const glow = halo ? logo(halo) : null;
  if (glow && halo) {
    ctx.save();
    ctx.shadowColor = halo;
    ctx.shadowBlur = h * 0.55;
    for (let k = 0; k < 3; k++) ctx.drawImage(glow, -width / 2, -h / 2, width, h);
    ctx.restore();
  }
  ctx.drawImage(mark, -width / 2, -h / 2, width, h);
  ctx.restore();
}

// ---------- the heart ----------

// A heart in a 1 x 1 box: six curves from the dip at the top, round the left lobe, down to the point and back.
const HEART: [Pt, Pt, Pt][] = [
  [[0.5, 0.06], [0.4, 0], [0.27, 0]],
  [[0.1, 0], [0, 0.13], [0, 0.3]],
  [[0, 0.52], [0.2, 0.72], [0.5, 1]],
  [[0.8, 0.72], [1, 0.52], [1, 0.3]],
  [[1, 0.13], [0.9, 0], [0.73, 0]],
  [[0.6, 0], [0.5, 0.06], [0.5, 0.16]],
];
const HEART_START: Pt = [0.5, 0.16];

function heartPath(ctx: Ctx, r: Rect) {
  const at = ([u, v]: Pt): Pt => [r.x + u * r.w, r.y + v * r.h];
  ctx.beginPath();
  ctx.moveTo(...at(HEART_START));
  for (const [a, b, c] of HEART) ctx.bezierCurveTo(...at(a), ...at(b), ...at(c));
  ctx.closePath();
}

/** Points along the heart's outline, close together. */
function heartPoints(r: Rect, per = 120): Pt[] {
  const pts: Pt[] = [];
  let p0 = HEART_START;
  for (const [a, b, c] of HEART) {
    for (let i = 0; i < per; i++) {
      const t = i / per;
      const k = 1 - t;
      const u = k * k * k * p0[0] + 3 * k * k * t * a[0] + 3 * k * t * t * b[0] + t * t * t * c[0];
      const v = k * k * k * p0[1] + 3 * k * k * t * a[1] + 3 * k * t * t * b[1] + t * t * t * c[1];
      pts.push([r.x + u * r.w, r.y + v * r.h]);
    }
    p0 = c;
  }
  return pts;
}

/** A small solid heart centred on (cx, cy), `w` wide. */
function smallHeart(ctx: Ctx, cx: number, cy: number, w: number) {
  const h = w * 0.9;
  heartPath(ctx, { x: cx - w / 2, y: cy - h / 2, w, h });
  ctx.fill();
}

/** The heart's box made smaller by `d` on every side: the heart drawn in it sits `d` inside the first. */
const inside = (r: Rect, d: number): Rect => ({ x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d });

/** Red scalloped lace round the heart in `box`, the way the heart is trimmed on the owner's card. */
function lace(ctx: Ctx, box: Rect, s: number) {
  const pts = heartPoints(box);
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    area += x1 * y2 - x2 * y1;
  }
  const sign = area > 0 ? 1 : -1;
  const normals: Pt[] = pts.map((_, i) => {
    const [ax, ay] = pts[(i - 3 + n) % n];
    const [bx, by] = pts[(i + 3) % n];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    return [(sign * (by - ay)) / l, (-sign * (bx - ax)) / l];
  });
  // Where the outline turns sharply (the dip at the top, the point at the bottom) the lace is left plain,
  // so its scallops and threads do not pile up there.
  const calm = pts.map((_, i) => {
    const a = normals[(i - 8 + n) % n];
    const b = normals[(i + 8) % n];
    return a[0] * b[0] + a[1] * b[1] > 0.55;
  });
  /** Every `step` along the outline, pushed out by `d`, with the index of the outline point. */
  const every = (step: number, d: number): [number, number, number][] => {
    const out: [number, number, number][] = [];
    let run = step;
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i];
      const [px, py] = pts[(i - 1 + n) % n];
      run += Math.hypot(x - px, y - py);
      if (run >= step && calm[i]) { run = 0; out.push([x + normals[i][0] * d, y + normals[i][1] * d, i]); }
    }
    return out;
  };

  const band = 38 * s;
  const inset = 12 * s;
  const r = 12.5 * s;
  const c = document.createElement('canvas');
  c.width = ctx.canvas.width;
  c.height = ctx.canvas.height;
  const L = c.getContext('2d')!;
  L.lineJoin = 'round';
  L.lineCap = 'round';

  // The band: the heart's outline drawn thick, which stays clean in the dip, with scallops on its outer edge.
  L.strokeStyle = L.fillStyle = '#9A1A2B';
  L.lineWidth = 2 * (band - r * 0.5);
  heartPath(L, box);
  L.stroke();
  const scallops = every(r * 1.75, band - r * 0.5);
  for (const [x, y] of scallops) { L.beginPath(); L.arc(x, y, r, 0, Math.PI * 2); L.fill(); }

  // Cut out the middle, then the eyelets: one in each scallop and a row along the band.
  L.globalCompositeOperation = 'destination-out';
  heartPath(L, inside(box, inset));
  L.fill();
  for (const [x, y] of scallops) { L.beginPath(); L.arc(x, y, r * 0.34, 0, Math.PI * 2); L.fill(); }
  for (const [x, y] of every(15 * s, band * 0.36)) { L.beginPath(); L.arc(x, y, 2.8 * s, 0, Math.PI * 2); L.fill(); }

  // Threads: a pale zigzag across the band, and a darker cord along the inner edge.
  L.globalCompositeOperation = 'source-atop';
  L.strokeStyle = 'rgba(255,196,206,.42)';
  L.lineWidth = Math.max(1, 1.7 * s);
  L.beginPath();
  let last = -99;
  every(9 * s, 0).forEach(([, , k], j) => {
    const d = j % 2 ? band * 0.64 : band * 0.12;
    const x = pts[k][0] + normals[k][0] * d;
    const y = pts[k][1] + normals[k][1] * d;
    if (k - last > 12) L.moveTo(x, y); else L.lineTo(x, y);
    last = k;
  });
  L.stroke();
  L.strokeStyle = 'rgba(70,0,14,.5)';
  L.lineWidth = Math.max(1, 3.2 * s);
  heartPath(L, inside(box, inset - 2.4 * s));
  L.stroke();

  ctx.save();
  ctx.shadowColor = 'rgba(70,10,20,.32)';
  ctx.shadowBlur = 9 * s;
  ctx.shadowOffsetY = 3 * s;
  ctx.drawImage(c, 0, 0);
  ctx.restore();
}

// ---------- the cards ----------

const scaled = (r: Rect, s: number): Rect => ({ x: Math.round(r.x * s), y: Math.round(r.y * s), w: Math.round(r.w * s), h: Math.round(r.h * s) });

function starlight(ctx: Ctx, W: number, H: number, s: number, photoAt: PhotoAt) {
  const art = image(ART.key, ART.src);
  const mask = image(WINDOW.key, WINDOW.src);
  ctx.fillStyle = '#EDE6DC';
  ctx.fillRect(0, 0, W, H);
  if (art) ctx.drawImage(art, 0, 0, W, H);
  const r = scaled(CARDS.starlight.window, s);
  const shot = photoAt(r.w, r.h);
  if (shot && mask) {
    // The photo takes the shape of the torn paper; the gold stars stay on top of it.
    const off = document.createElement('canvas');
    off.width = r.w;
    off.height = r.h;
    const o = off.getContext('2d')!;
    o.drawImage(shot, 0, 0, r.w, r.h);
    o.globalCompositeOperation = 'destination-in';
    o.drawImage(mask, -r.x, -r.y, W, H);
    ctx.drawImage(off, r.x, r.y);
  }
  // Where the owner drew her lines: "Happy Birthday" across the top, the logo at the bottom.
  const size = scriptSize(ctx, 'Happy Birthday', 640 * s);
  script(ctx, 'Happy Birthday', 562 * s, 262 * s, size, -6.8, BURGUNDY, HALO);
  logoAt(ctx, 808 * s, 1712 * s, 384 * s, -7.2, HALO);
}

function ace(ctx: Ctx, W: number, H: number, s: number, photoAt: PhotoAt) {
  paper(ctx, W, H, { id: 'ace', name: 'Ace', bg: '#F3EEE2', ink: CARD_RED, logo: null }, s);
  const r = scaled(CARDS.ace.window, s);
  const shot = photoAt(r.w, r.h);
  ctx.save();
  heartPath(ctx, r);
  ctx.clip();
  if (shot) ctx.drawImage(shot, r.x, r.y, r.w, r.h);
  else { ctx.fillStyle = '#E8D5CE'; ctx.fillRect(r.x, r.y, r.w, r.h); }
  ctx.restore();
  lace(ctx, r, s);

  // The corners: A and a heart, and the same upside down at the bottom right.
  const corner = () => {
    ctx.fillStyle = CARD_RED;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 ${152 * s}px "EB Garamond", Georgia, serif`;
    ctx.fillText('A', 92 * s, 192 * s);
    smallHeart(ctx, 92 * s, 262 * s, 96 * s);
  };
  corner();
  ctx.save();
  ctx.translate(W, H);
  ctx.rotate(Math.PI);
  corner();
  ctx.restore();

  // Two lines, the second a little to the right, as on the owner's card.
  const size = scriptSize(ctx, 'Have You', 440 * s);
  script(ctx, 'Lucky to', 574 * s, 1342 * s, size, -8, CARD_RED, null);
  script(ctx, 'Have You', 626 * s, 1342 * s + size * 0.92, size, -8, CARD_RED, null);
  logoAt(ctx, W / 2, 1612 * s, 210 * s, 0, null);
}

/**
 * Her Liwa poster, and the guest's photo big on a cream instant print, turned a little,
 * in front of her event text and the booth. The title, "IN LIWA" and the tagline stay readable.
 * "Liwa" and the day are written on the white edge.
 */
function liwa(ctx: Ctx, W: number, H: number, s: number, photoAt: PhotoAt, when: Date) {
  const art = image(POSTER.key, POSTER.src);
  ctx.fillStyle = '#102016';
  ctx.fillRect(0, 0, W, H);
  if (art) ctx.drawImage(art, 0, 0, W, H);

  const r = CARDS.liwa.window;
  const pad = 18;
  const foot = 84;
  const fw = r.w + pad * 2;
  const fh = r.h + pad + foot;
  ctx.save();
  ctx.translate((r.x + r.w / 2) * s, (r.y - pad + fh / 2) * s);
  ctx.rotate((2 * Math.PI) / 180);
  ctx.scale(s, s);
  ctx.save();
  ctx.shadowColor = 'rgba(6, 14, 9, .55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#F5EDE0';
  ctx.fillRect(-fw / 2, -fh / 2, fw, fh);
  ctx.restore();
  const px = -fw / 2 + pad;
  const py = -fh / 2 + pad;
  const shot = photoAt(Math.round(r.w * s), Math.round(r.h * s));
  if (shot) ctx.drawImage(shot, px, py, r.w, r.h);
  else { ctx.fillStyle = '#2C3A31'; ctx.fillRect(px, py, r.w, r.h); }
  ctx.strokeStyle = 'rgba(0, 0, 0, .14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, r.w, r.h);
  const day = when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const words = `Liwa, ${day}`;
  const size = Math.min(58, scriptSize(ctx, words, r.w * 0.82));
  script(ctx, words, 0, fh / 2 - foot / 2 + 2, size, 0, '#7E1F1F', null);
  ctx.restore();
}

/** The New Year photo's outline: a rectangle whose four corners are cut in with a curve. */
function nyWindowPath(ctx: Ctx) {
  const { x, y, w, h } = NY_WINDOW;
  const c = 72;
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.quadraticCurveTo(x + w - c, y + c, x + w, y + c);
  ctx.lineTo(x + w, y + h - c);
  ctx.quadraticCurveTo(x + w - c, y + h - c, x + w - c, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.quadraticCurveTo(x + c, y + h - c, x, y + h - c);
  ctx.lineTo(x, y + c);
  ctx.quadraticCurveTo(x + c, y + c, x + c, y);
  ctx.closePath();
}

/**
 * New Year: HAPPY NEW YEAR and the Arabic greeting on top, the photo framed by shiny balloons and
 * gold fireworks, a big shiny year and her logo at the bottom, with gold light hanging along both edges.
 */
function newYear(ctx: Ctx, id: PartyId, s: number, photoAt: PhotoAt, when: Date) {
  const st = PARTY[id];
  const n = id === 'black' ? 1 : id === 'pearl' ? 2 : 3;
  const B = (i: number) => st.balloons[i % st.balloons.length];
  ctx.save();
  ctx.scale(s, s);
  partyGround(ctx, 1080, 1920, st, 1, 81 + n);
  streaks(ctx, 8, 1072, 0, 140, st.streak, 11 + n, { step: 10, w: 2.8 });
  sparkBurst(ctx, 140, 256, 108, st.fire, 1, { w: 2.4, alpha: 0.9 });
  sparkBurst(ctx, 944, 256, 108, st.fire, 2, { w: 2.4, alpha: 0.9 });
  sparkBurst(ctx, 64, 940, 80, st.fire, 3, { w: 2.4, alpha: 0.7 });
  sparkBurst(ctx, 1020, 1120, 80, st.fire, 4, { w: 2.4, alpha: 0.7 });
  shinyText(ctx, 'HAPPY NEW YEAR', 540, 232, 80, st.text, 800);
  shinyStar(ctx, 56, 200, 18, st.text);
  shinyStar(ctx, 1024, 200, 18, st.text);
  shinyStar(ctx, 240, 316, 12, st.text);
  shinyStar(ctx, 840, 316, 12, st.text);
  arabicLine(ctx, NY_ARABIC, 540, 332, 60, st.ar, 560);

  // The photo.
  const r = NY_WINDOW;
  const shot = photoAt(Math.round(r.w * s), Math.round(r.h * s));
  ctx.save();
  nyWindowPath(ctx);
  ctx.clip();
  if (shot) ctx.drawImage(shot, r.x, r.y, r.w, r.h);
  else { ctx.fillStyle = id === 'black' ? '#2A2722' : '#E8D9C6'; ctx.fillRect(r.x, r.y, r.w, r.h); }
  ctx.restore();
  nyWindowPath(ctx);
  ctx.strokeStyle = st.streak;
  ctx.lineWidth = 4.8;
  ctx.stroke();

  // Balloons over the corners of the photo.
  partyBalloon(ctx, 148, 524, 68, B(0), { turn: -12, len: 1.1, seed: 1 });
  partyBalloon(ctx, 224, 600, 48, B(1), { turn: 6, len: 1, seed: 2 });
  partyBalloon(ctx, 972, 864, 64, B(2), { turn: 10, len: 1.2, seed: 3 });
  partyBalloon(ctx, 132, 1336, 72, B(3), { turn: -8, len: 0.8, seed: 4 });
  partyBalloon(ctx, 940, 1352, 64, B(4), { turn: 8, len: 0.8, seed: 5 });
  partyBalloon(ctx, 1016, 1272, 44, B(1), { turn: 16, len: 0.8, seed: 6 });

  // The bottom: gold light rising, fireworks, the year, stars and her logo.
  streaks(ctx, 8, 1072, 1920, 128, st.streak, 21 + n, { step: 10, w: 2.8, up: true, skip: (x) => x > 360 && x < 720 });
  sparkBurst(ctx, 168, 1692, 92, st.fire, 5, { w: 2.4, alpha: 0.8 });
  sparkBurst(ctx, 920, 1680, 92, st.fire, 6, { w: 2.4, alpha: 0.8 });
  shinyText(ctx, yearFor(when), 540, 1760, 304, st.text, 760);
  shinyStar(ctx, 96, 1600, 28, st.text, 10);
  shinyStar(ctx, 988, 1584, 32, st.text, -8);
  shinyStar(ctx, 140, 1800, 20, st.text);
  shinyStar(ctx, 940, 1812, 22, st.text);
  const mark = logo(st.logo);
  if (mark) ctx.drawImage(mark, 540 - 150, 1808, 300, 300 * BRAND.logoRatio);
  ctx.restore();
}

export function drawCard(ctx: Ctx, id: CardId, W: number, H: number, s: number, photoAt: PhotoAt, when: Date = new Date()) {
  if (id === 'starlight') starlight(ctx, W, H, s, photoAt);
  else if (id === 'liwa') liwa(ctx, W, H, s, photoAt, when);
  else if (id === 'ny-black') newYear(ctx, 'black', s, photoAt, when);
  else if (id === 'ny-pearl') newYear(ctx, 'pearl', s, photoAt, when);
  else if (id === 'ny-rose') newYear(ctx, 'rose', s, photoAt, when);
  else ace(ctx, W, H, s, photoAt);
}
