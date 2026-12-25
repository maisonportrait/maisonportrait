// Decorations for occasion cards, drawn by code so they stay sharp at any size and
// never need image files. Sizes are in pixels of the full-size print, multiplied by `s`.
import type { Frame } from '../config/frames';
import type { Layout } from '../config/layouts';

type Ctx = CanvasRenderingContext2D;

/** Repeatable random numbers, so a print looks the same in the preview and in the saved file. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** True for a dark paper, so thin outlines can switch to a light colour. */
function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 110;
}

// ---------- small shapes ----------

export function sparkle(ctx: Ctx, x: number, y: number, r: number) {
  const k = r * 0.16;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + k, y - k, x + r, y);
  ctx.quadraticCurveTo(x + k, y + k, x, y + r);
  ctx.quadraticCurveTo(x - k, y + k, x - r, y);
  ctx.quadraticCurveTo(x - k, y - k, x, y - r);
  ctx.fill();
}

function starPath(ctx: Ctx, x: number, y: number, r: number, points: number, inner: number, turn = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
}
export const star5 = (ctx: Ctx, x: number, y: number, r: number) => { starPath(ctx, x, y, r, 5, 0.42); ctx.fill(); };
/** The eight-point star of Islamic geometry: two squares laid over each other. */
export const star8 = (ctx: Ctx, x: number, y: number, r: number) => { starPath(ctx, x, y, r, 8, 0.765, 0); };

export function heart(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.15, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.75, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
  ctx.fill();
}

export function crescent(ctx: Ctx, x: number, y: number, r: number, turn = -0.45) {
  const r2 = r * 0.82;
  const dx = r * 0.42;
  const x0 = (dx * dx + r * r - r2 * r2) / (2 * dx);
  const y0 = Math.sqrt(r * r - x0 * x0);
  const t1 = Math.atan2(y0, x0);
  const t2 = Math.atan2(y0, x0 - dx);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.arc(0, 0, r, -t1, t1, true);
  ctx.arc(dx, 0, r2, t2, -t2, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A fanoos, the Ramadan and Eid lantern. (x, y) is the top of its ring, h its height. */
function lantern(ctx: Ctx, x: number, y: number, h: number, metal: string, glass: string) {
  const w = h * 0.5;
  const y1 = y + h * 0.2;
  const y2 = y + h * 0.5;
  const y3 = y + h * 0.82;
  ctx.save();
  ctx.fillStyle = metal;
  ctx.strokeStyle = metal;
  ctx.lineWidth = Math.max(1, h * 0.03);
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(x, y + h * 0.045, h * 0.045, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - w * 0.36, y1); ctx.lineTo(x, y + h * 0.09); ctx.lineTo(x + w * 0.36, y1); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.34, y1); ctx.lineTo(x - w * 0.5, y2); ctx.lineTo(x - w * 0.34, y3);
  ctx.lineTo(x + w * 0.34, y3); ctx.lineTo(x + w * 0.5, y2); ctx.lineTo(x + w * 0.34, y1);
  ctx.closePath();
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y3); ctx.moveTo(x - w * 0.5, y2); ctx.lineTo(x + w * 0.5, y2); ctx.stroke();
  ctx.fillStyle = metal;
  ctx.fillRect(x - w * 0.4, y3, w * 0.8, h * 0.07);
  ctx.beginPath(); ctx.moveTo(x, y3 + h * 0.07); ctx.lineTo(x, y + h * 0.96); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + h * 0.97, h * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function flower(ctx: Ctx, x: number, y: number, r: number, petal: string, centre: string, turn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.36, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centre;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function leaf(ctx: Ctx, x: number, y: number, len: number, angle: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  ctx.restore();
}

function balloon(ctx: Ctx, x: number, y: number, r: number, color: string, endX: number, endY: number, s: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(40,30,30,.55)';
  ctx.lineWidth = Math.max(1, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.22);
  ctx.quadraticCurveTo(x + (endX - x) * 0.2, y + r * 1.22 + (endY - y - r) * 0.6, endX, endY);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.84, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r * 0.14, y + r * 0.98); ctx.lineTo(x + r * 0.14, y + r * 0.98); ctx.lineTo(x, y + r * 1.22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.38)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.38, r * 0.16, r * 0.3, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function burst(ctx: Ctx, x: number, y: number, r: number, color: string, s: number, turn: number) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, 4.5 * s);
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * Math.PI * 2;
    const far = i % 2 ? r * 0.72 : r;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.26, y + Math.sin(a) * r * 0.26);
    ctx.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * (far + 12 * s), y + Math.sin(a) * (far + 12 * s), 4.2 * s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---------- patterns printed on the paper, under the photos ----------

export function drawPattern(ctx: Ctx, W: number, H: number, frame: Frame, s: number) {
  if (!frame.pattern) return;
  const col = frame.patternColor ?? frame.ink;
  const colours = frame.palette ?? [col];
  ctx.save();
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  if (frame.pattern === 'stripes') {
    ctx.globalAlpha = 0.5;
    const period = 64 * s;
    for (let x = period / 2; x < W; x += period) ctx.fillRect(x - 2.5 * s, 0, 5 * s, H);
  } else if (frame.pattern === 'gingham') {
    ctx.globalAlpha = 0.2;
    const band = 60 * s;
    for (let x = 0; x < W; x += band * 2) ctx.fillRect(x, 0, band, H);
    for (let y = 0; y < H; y += band * 2) ctx.fillRect(0, y, W, band);
  } else if (frame.pattern === 'dots') {
    ctx.globalAlpha = 0.45;
    const step = 110 * s;
    let rowN = 0;
    for (let y = step / 2; y < H + step; y += step * 0.86, rowN++) {
      for (let x = (rowN % 2 ? step : step / 2) - step / 2; x < W + step; x += step) {
        ctx.beginPath(); ctx.arc(x, y, 12 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (frame.pattern === 'stars') {
    const rnd = seeded(77);
    const count = Math.round((W * H) / (s * s) / 52000);
    for (let i = 0; i < count; i++) {
      ctx.globalAlpha = 0.45 + rnd() * 0.55;
      sparkle(ctx, rnd() * W, rnd() * H, (9 + rnd() * 20) * s);
    }
  } else if (frame.pattern === 'geo') {
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = Math.max(1, 2.6 * s);
    ctx.lineJoin = 'round';
    const cell = 150 * s;
    for (let y = cell / 2, r = 0; y < H + cell; y += cell, r++) {
      for (let x = cell / 2; x < W + cell; x += cell) {
        star8(ctx, x, y, 44 * s);
        ctx.stroke();
        ctx.save();
        ctx.translate(x + cell / 2, y + cell / 2);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-13 * s, -13 * s, 26 * s, 26 * s);
        ctx.restore();
      }
    }
  } else if (frame.pattern === 'confetti') {
    const rnd = seeded(31);
    const count = Math.round((W * H) / (s * s) / 8500);
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < count; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      ctx.fillStyle = colours[Math.floor(rnd() * colours.length)];
      if (rnd() < 0.45) {
        ctx.beginPath(); ctx.arc(x, y, (6 + rnd() * 6) * s, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rnd() * Math.PI);
        ctx.fillRect(-13 * s, -4.5 * s, 26 * s, 9 * s);
        ctx.restore();
      }
    }
  } else if (frame.pattern === 'snow') {
    const rnd = seeded(12);
    const dots = Math.round((W * H) / (s * s) / 7000);
    for (let i = 0; i < dots; i++) {
      ctx.globalAlpha = 0.45 + rnd() * 0.5;
      ctx.beginPath(); ctx.arc(rnd() * W, rnd() * H, (3 + rnd() * 5.5) * s, 0, Math.PI * 2); ctx.fill();
    }
    const flakes = Math.round((W * H) / (s * s) / 80000);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, 2.6 * s);
    for (let i = 0; i < flakes; i++) {
      ctx.globalAlpha = 0.6 + rnd() * 0.4;
      const x = rnd() * W;
      const y = rnd() * H;
      const r = (16 + rnd() * 12) * s;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** True when the paper is busy enough that the words in the footer need a plain label behind them. */
export const needsLabel = (frame: Frame) => !!frame.image || (!!frame.pattern && frame.pattern !== 'geo');

// ---------- decorations that hang over the edges of the photos ----------

interface Span { x0: number; x1: number; top: number; W: number; H: number }

function quad(t: number, a: number, c: number, b: number) {
  return (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;
}

/** Draws a hanging line from x0 to x1 and calls `each` at even steps along it. */
function swag(ctx: Ctx, x0: number, x1: number, y: number, sag: number, step: number, s: number, string: string, each: (x: number, y: number, angle: number, i: number) => void) {
  const cy = y + sag * 2;
  ctx.save();
  ctx.strokeStyle = string;
  ctx.lineWidth = Math.max(1, 3 * s);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo((x0 + x1) / 2, cy, x1, y);
  ctx.stroke();
  ctx.restore();
  const n = Math.max(2, Math.round((x1 - x0) / step));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = x0 + (x1 - x0) * t;
    const py = quad(t, y, cy, y);
    const slope = (2 * (1 - 2 * t) * (cy - y)) / (x1 - x0);
    each(px, py, Math.atan(slope), i);
  }
}

function swagRanges(span: Span, s: number): [number, number][] {
  const count = Math.max(1, Math.round((span.x1 - span.x0) / (1150 * s)));
  const a = -14 * s;
  const b = span.W + 14 * s;
  return Array.from({ length: count }, (_, i) => [a + ((b - a) * i) / count, a + ((b - a) * (i + 1)) / count] as [number, number]);
}

function lanterns(ctx: Ctx, span: Span, frame: Frame, s: number) {
  const metal = frame.palette?.[0] ?? frame.accent ?? frame.ink;
  const glass = 'rgba(255,236,190,.82)';
  let n = Math.max(3, Math.round((span.x1 - span.x0) / (204 * s)));
  if (n % 2 === 0) n += 1;
  const mid = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const x = span.x0 + ((span.x1 - span.x0) * (i + 0.5)) / n;
    const d = Math.abs(i - mid);
    const isLantern = d % 2 === 1;
    const len = (isLantern ? 96 : d === 0 ? 110 : 60) * s;
    ctx.save();
    ctx.strokeStyle = metal;
    ctx.lineWidth = Math.max(1, 2.4 * s);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke();
    ctx.fillStyle = metal;
    if (isLantern) lantern(ctx, x, len, 156 * s, metal, glass);
    else if (d === 0) crescent(ctx, x - 5 * s, len + 46 * s, 50 * s);
    else { star8(ctx, x, len + 34 * s, 36 * s); ctx.fill(); }
    ctx.restore();
  }
}

function bunting(ctx: Ctx, span: Span, frame: Frame, s: number) {
  const colours = frame.palette ?? [frame.accent ?? frame.ink];
  const dark = frame.ink;
  const edge = isDark(frame.bg) ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.22)';
  for (const [a, b] of swagRanges(span, s)) {
    swag(ctx, a, b, 46 * s, 70 * s, 112 * s, s, dark, (x, y, angle, i) => {
      const c = colours[i % colours.length];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-44 * s, -2 * s);
      ctx.lineTo(44 * s, -2 * s);
      ctx.lineTo(0, 96 * s);
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.lineWidth = Math.max(0.6, 1.4 * s);
      ctx.stroke();
      ctx.restore();
    });
  }
}

function garland(ctx: Ctx, span: Span, frame: Frame, s: number) {
  const baubles = frame.palette ?? ['#C8102E', '#E6CF98'];
  const rnd = seeded(5);
  for (const [a, b] of swagRanges(span, s)) {
    const y = 34 * s;
    const sag = 84 * s;
    const cy = y + sag * 2;
    ctx.save();
    ctx.lineCap = 'round';
    const steps = Math.round((b - a) / (7 * s));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = a + (b - a) * t;
      const py = quad(t, y, cy, y);
      for (let k = 0; k < 3; k++) {
        const ang = Math.PI / 2 + (rnd() - 0.5) * 2.7;
        const len = (36 + rnd() * 34) * s;
        ctx.strokeStyle = rnd() < 0.5 ? '#2F8F5B' : '#1E6B41';
        ctx.lineWidth = Math.max(1, (3.5 + rnd() * 2.5) * s);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len * 0.8);
        ctx.stroke();
      }
    }
    ctx.restore();
    swag(ctx, a, b, y, sag, 176 * s, s, 'rgba(0,0,0,0)', (x, py, _angle, i) => {
      const r = (i % 2 ? 26 : 32) * s;
      const by = py + 44 * s + r;
      ctx.save();
      ctx.fillStyle = baubles[i % baubles.length];
      ctx.beginPath(); ctx.arc(x, by, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.34, by - r * 0.36, r * 0.16, r * 0.28, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C9A24B';
      ctx.fillRect(x - 6 * s, by - r - 7 * s, 12 * s, 9 * s);
      ctx.restore();
    });
  }
}

function floral(ctx: Ctx, span: Span, frame: Frame, layout: Layout, s: number) {
  const p = frame.palette ?? [frame.accent ?? frame.ink];
  const petalA = p[0];
  const petalB = p[1] ?? p[0];
  const centre = p[2] ?? frame.ink;
  const green = p[3] ?? '#7C8F6A';
  const spray = (cx: number, cy: number, dir: 1 | -1) => {
    const at = (dx: number, dy: number): [number, number] => [cx + dx * dir * s, cy + dy * dir * s];
    const turn = dir === 1 ? 0 : Math.PI;
    leaf(ctx, ...at(96, 96), 130 * s, turn + Math.PI / 4, green);
    leaf(ctx, ...at(150, 34), 100 * s, turn + 0.2, green);
    leaf(ctx, ...at(34, 150), 100 * s, turn + Math.PI / 2 - 0.2, green);
    leaf(ctx, ...at(40, 96), 70 * s, turn + 2.3, green);
    flower(ctx, ...at(30, 30), 66 * s, petalA, centre, 0.3);
    flower(ctx, ...at(132, 12), 44 * s, petalB, centre, 1.1);
    flower(ctx, ...at(8, 128), 38 * s, petalB, centre, 0.7);
    ctx.fillStyle = petalA;
    for (const [dx, dy] of [[196, 22], [26, 196], [150, 110]] as const) {
      ctx.beginPath(); ctx.arc(...at(dx, dy), 9 * s, 0, Math.PI * 2); ctx.fill();
    }
  };
  spray(span.x0 - 26 * s, span.top - 26 * s, 1);
  const last = layout.slots[layout.slots.length - 1];
  spray((last.x + last.w + 26) * s, (last.y + last.h + 26) * s, -1);
}

function fireworks(ctx: Ctx, span: Span, frame: Frame, layout: Layout, s: number) {
  const p = frame.palette ?? [frame.accent ?? frame.ink];
  burst(ctx, span.x0 + 36 * s, span.top + 30 * s, 132 * s, p[0], s, 0.2);
  burst(ctx, span.x1 - 70 * s, span.top + 90 * s, 96 * s, p[1] ?? p[0], s, 0.5);
  burst(ctx, (span.x0 + span.x1) / 2 + 60 * s, span.top - 24 * s, 62 * s, p[2] ?? p[0], s, 0);
  burst(ctx, span.x1 - 10 * s, layout.footer.y * s - 30 * s, 84 * s, p[0], s, 0.35);
}

function balloons(ctx: Ctx, span: Span, frame: Frame, s: number) {
  const p = frame.palette ?? [frame.accent ?? frame.ink];
  const cluster = (cx: number, dir: 1 | -1) => {
    const endX = cx + 84 * dir * s;
    const endY = span.top + 300 * s;
    balloon(ctx, cx + 4 * dir * s, span.top + 26 * s, 60 * s, p[2] ?? p[0], endX, endY, s);
    balloon(ctx, cx + 172 * dir * s, span.top + 40 * s, 64 * s, p[1] ?? p[0], endX, endY, s);
    balloon(ctx, cx + 86 * dir * s, span.top + 92 * s, 74 * s, p[0], endX, endY, s);
  };
  cluster(span.x0 - 20 * s, 1);
  cluster(span.x1 + 20 * s, -1);
}

function band(ctx: Ctx, span: Span, frame: Frame, s: number) {
  const colours = frame.palette ?? [frame.ink];
  const h = 11 * s;
  colours.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, span.H - (colours.length - i) * h, span.W, h + 0.5);
  });
}

/** Height of the diamond border, at full size. The footer keeps clear of it (see bottomReserve). */
const DIAMOND_BAND = 58;

/** How much of the bottom edge an ornament takes, so the words in the footer stay above it. */
export const bottomReserve = (frame: Frame) => (frame.ornaments?.includes('diamonds') ? DIAMOND_BAND + 30 : 0);

/**
 * The brown and cream diamond border along the bottom of the owner's Liwa poster,
 * between two thin gold lines.
 */
function diamonds(ctx: Ctx, span: Span, s: number) {
  const h = DIAMOND_BAND * s;
  const top = span.H - h - 14 * s;
  const n = Math.max(4, Math.round(span.W / (h * 1.14)));
  const dw = span.W / n;
  ctx.fillStyle = '#EFD6B2';
  ctx.fillRect(0, top, span.W, h);
  ctx.fillStyle = '#4D2D15';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * dw;
    ctx.moveTo(cx, top);
    ctx.lineTo(cx + dw / 2, top + h / 2);
    ctx.lineTo(cx, top + h);
    ctx.lineTo(cx - dw / 2, top + h / 2);
    ctx.closePath();
  }
  ctx.fill();
  ctx.fillStyle = '#C9A15E';
  ctx.fillRect(0, top - 5 * s, span.W, 3.5 * s);
  ctx.fillRect(0, top + h + 1.5 * s, span.W, 3.5 * s);
}

/**
 * Each photo mounted on a dark burgundy mat and held at the top by a silver bulldog clip,
 * like prints pinned to a wall.
 */
function clips(ctx: Ctx, layout: Layout, s: number) {
  for (const r of layout.slots) {
    const x = r.x * s;
    const y = r.y * s;
    const w = r.w * s;
    const h = r.h * s;
    const mat = 22 * s;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)';
    ctx.shadowBlur = 18 * s;
    ctx.shadowOffsetY = 6 * s;
    ctx.strokeStyle = '#4A1016';
    ctx.lineWidth = mat;
    ctx.strokeRect(x - mat / 2, y - mat / 2, w + mat, h + mat);
    ctx.restore();

    const cx = x + w / 2;
    const top = y - 30 * s;
    const bw = 112 * s;
    const bh = 54 * s;
    // the wire loop
    ctx.save();
    ctx.strokeStyle = '#8D949C';
    ctx.lineWidth = 6 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.3, top + 8 * s);
    ctx.bezierCurveTo(cx - bw * 0.32, top - 46 * s, cx + bw * 0.32, top - 46 * s, cx + bw * 0.3, top + 8 * s);
    ctx.stroke();
    // the clip, a little wider at the bottom
    ctx.shadowColor = 'rgba(0,0,0,.4)';
    ctx.shadowBlur = 10 * s;
    ctx.shadowOffsetY = 4 * s;
    const g = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    g.addColorStop(0, '#9AA1A9');
    g.addColorStop(0.28, '#EEF0F2');
    g.addColorStop(0.55, '#B8BEC5');
    g.addColorStop(1, '#7E858D');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.42, top);
    ctx.lineTo(cx + bw * 0.42, top);
    ctx.lineTo(cx + bw / 2, top + bh);
    ctx.lineTo(cx - bw / 2, top + bh);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(60,64,70,.55)';
    ctx.lineWidth = Math.max(1, 1.6 * s);
    ctx.stroke();
    // the rolled edge where it bites
    ctx.fillStyle = 'rgba(70,74,80,.45)';
    ctx.fillRect(cx - bw / 2, top + bh - 7 * s, bw, 7 * s);
    ctx.restore();
  }
}

export function drawOrnaments(ctx: Ctx, layout: Layout, frame: Frame, s: number) {
  if (!frame.ornaments?.length) return;
  const top = Math.min(...layout.slots.map((r) => r.y));
  const row = layout.slots.filter((r) => r.y === top);
  const span: Span = {
    x0: Math.min(...row.map((r) => r.x)) * s,
    x1: Math.max(...row.map((r) => r.x + r.w)) * s,
    top: top * s,
    W: layout.w * s,
    H: layout.h * s,
  };
  for (const o of frame.ornaments) {
    ctx.save();
    if (o === 'lanterns') lanterns(ctx, span, frame, s);
    else if (o === 'bunting') bunting(ctx, span, frame, s);
    else if (o === 'garland') garland(ctx, span, frame, s);
    else if (o === 'floral') floral(ctx, span, frame, layout, s);
    else if (o === 'fireworks') fireworks(ctx, span, frame, layout, s);
    else if (o === 'balloons') balloons(ctx, span, frame, s);
    else if (o === 'band') band(ctx, span, frame, s);
    else if (o === 'clips') clips(ctx, layout, s);
    else if (o === 'diamonds') diamonds(ctx, span, s);
    ctx.restore();
  }
}
