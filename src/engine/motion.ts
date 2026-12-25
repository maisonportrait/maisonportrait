// Moving pictures: GIF templates, and the same templates saved as a video.
// A template is a small recipe: how many frames, how long each one shows, and how to draw
// frame number i. To add a template, add it to TEMPLATES and to the switch in `plan`.
import { BRAND, curtain, greetingFor, handLine, image, logo, paper, photo, printSize, renderStrip } from './compose';
import { heart, seeded, sparkle } from './ornaments';
import { getFrame } from '../config/occasions';
import type { Design, EventInfo, Session } from '../types';

export interface Template {
  id: string;
  name: string;
  about: string;
}

export const TEMPLATES: Template[] = [
  { id: 'flip', name: 'Flip', about: 'Your portraits, one after the other.' },
  { id: 'sparkle', name: 'Sparkle', about: 'Twinkling stars over your portraits.' },
  { id: 'hearts', name: 'Hearts', about: 'Hearts floating up.' },
  { id: 'confetti', name: 'Confetti', about: 'Confetti in the colours of your card.' },
  { id: 'lights', name: 'Lights', about: 'Mirror lights chasing around the frame.' },
  { id: 'zoom', name: 'Zoom', about: 'A quick push in on every portrait.' },
  { id: 'film', name: 'Film', about: 'Your portraits on a roll of film.' },
  { id: 'curtain', name: 'Curtain', about: 'The booth curtain opens on you.' },
  { id: 'print', name: 'Your print', about: 'The whole print, stickers and all.' },
];

interface Plan {
  canvas: HTMLCanvasElement;
  frames: number;
  delay: number;
  draw: (i: number) => void;
}

const BRAND_CONFETTI = ['#7A1626', '#C9A24B', '#E58FA1', '#F6F1E8', '#1B1917'];
const even = (n: number) => { const r = Math.round(n); return r + (r % 2); };
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Builds the recipe for one template. `u` is the size unit: 1 gives a 420 pixel wide picture
 * (small enough for a GIF), a larger number gives a sharper one for video.
 */
function plan(session: Session, design: Design, event: EventInfo | null, id: string, u: number): Plan {
  const frame = getFrame(design.frameId);
  const k = session.shots.length;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const size = (w: number, h: number) => { canvas.width = even(w); canvas.height = even(h); };
  const colours = frame.palette?.length ? frame.palette : BRAND_CONFETTI;
  const greeting = greetingFor(design, session);

  // ----- the card most templates share: one portrait on the chosen paper -----
  const W = 420 * u;
  const pad = 22 * u;
  const pw = W - pad * 2;
  const ph = Math.round((pw * 4) / 3);
  const foot = 88 * u;
  const H = pad + ph + foot;
  const shots = () => session.shots.map((_, i) => photo(session, i, pw, ph, design));

  const cardBase = () => {
    paper(ctx, canvas.width, canvas.height, frame, 0.4 * u, false);
    const mark = logo(frame.logo);
    const cy = pad + ph + foot / 2;
    if (greeting) {
      handLine(ctx, greeting, W / 2, cy - 15 * u, 34 * u, pw, frame.accent ?? frame.ink);
      if (mark) ctx.drawImage(mark, (W - 118 * u) / 2, cy + 12 * u, 118 * u, 118 * u * BRAND.logoRatio);
    } else if (mark) {
      const lw = 230 * u;
      ctx.drawImage(mark, (W - lw) / 2, cy - (lw * BRAND.logoRatio) / 2, lw, lw * BRAND.logoRatio);
    }
  };
  const card = (shot: HTMLCanvasElement, zoom = 1) => {
    cardBase();
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, pw, ph);
    ctx.clip();
    const w = pw * zoom;
    const h = ph * zoom;
    ctx.drawImage(shot, pad - (w - pw) / 2, pad - (h - ph) / 2, w, h);
    ctx.restore();
  };

  // Pieces that float over the picture. Speeds are whole numbers so the loop joins up without a jump.
  const pieces = (count: number, seed: number) => {
    const rnd = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: rnd(), y: rnd(), speed: 1 + Math.floor(rnd() * 2), phase: rnd(), size: rnd(), colour: Math.floor(rnd() * 97), turn: rnd(),
    }));
  };
  const perShot = (n: number, i: number) => Math.floor((i / n) * k) % k;

  if (id === 'sparkle' || id === 'hearts' || id === 'confetti') {
    size(W, H);
    const list = shots();
    const n = 12;
    const bits = pieces(id === 'confetti' ? 36 : id === 'hearts' ? 13 : 16, id.length * 7);
    const heartColours = ['#7A1626', '#E58FA1', '#F6F1E8', '#C2476B'];
    return {
      canvas, frames: n, delay: 130,
      draw: (i) => {
        card(list[perShot(n, i)]);
        const t = i / n;
        ctx.save();
        for (const b of bits) {
          if (id === 'sparkle') {
            const tw = 0.5 + 0.5 * Math.sin(Math.PI * 2 * (t * b.speed + b.phase));
            ctx.globalAlpha = 0.3 + 0.7 * tw;
            ctx.fillStyle = '#FFF8E7';
            ctx.shadowColor = '#F2C94C';
            ctx.shadowBlur = 10 * u;
            sparkle(ctx, b.x * W, b.y * (H - foot * 0.5), (7 + 20 * b.size) * (0.3 + 0.7 * tw) * u);
          } else if (id === 'hearts') {
            const f = (b.y + t * b.speed) % 1;
            ctx.globalAlpha = 0.92;
            ctx.fillStyle = heartColours[b.colour % heartColours.length];
            heart(ctx, b.x * W + Math.sin(Math.PI * 2 * (t + b.phase)) * 10 * u, H * 1.08 - f * H * 1.16, (9 + 13 * b.size) * u);
          } else {
            const f = (b.y + t * b.speed) % 1;
            ctx.globalAlpha = 0.95;
            ctx.fillStyle = colours[b.colour % colours.length];
            ctx.save();
            ctx.translate(b.x * W + Math.sin(Math.PI * 2 * (t + b.phase)) * 8 * u, -0.05 * H + f * H * 1.1);
            ctx.rotate(Math.PI * 2 * (t * b.speed + b.turn));
            if (b.size < 0.4) { ctx.beginPath(); ctx.arc(0, 0, 4.5 * u, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(-7 * u, -2.6 * u, 14 * u, 5.2 * u);
            ctx.restore();
          }
        }
        ctx.restore();
      },
    };
  }

  if (id === 'zoom') {
    size(W, H);
    const list = shots();
    const each = Math.max(3, Math.round(12 / k));
    const n = each * k;
    return {
      canvas, frames: n, delay: 110,
      draw: (i) => {
        const sub = i % each;
        card(list[Math.floor(i / each) % k], 1 + 0.05 * sub);
        if (sub === 0) {
          ctx.fillStyle = 'rgba(255,255,255,.34)';
          ctx.fillRect(pad, pad, pw, ph);
        }
      },
    };
  }

  if (id === 'lights') {
    const LW = 420 * u;
    const gap = 44 * u;
    const lw = LW - gap * 2;
    const lh = Math.round((lw * 4) / 3);
    const LH = gap + lh + gap + 46 * u;
    size(LW, LH);
    const list = session.shots.map((_, i) => photo(session, i, lw, lh, design));
    // Bulbs sit on the line half way between the picture and the edge.
    const bulbs: [number, number][] = [];
    const x0 = gap / 2;
    const y0 = gap / 2;
    const x1 = LW - gap / 2;
    const y1 = gap + lh + gap / 2;
    const nx = Math.round((x1 - x0) / (38 * u));
    const ny = Math.round((y1 - y0) / (38 * u));
    for (let i = 0; i < nx; i++) bulbs.push([x0 + ((x1 - x0) * i) / nx, y0]);
    for (let i = 0; i < ny; i++) bulbs.push([x1, y0 + ((y1 - y0) * i) / ny]);
    for (let i = 0; i < nx; i++) bulbs.push([x1 - ((x1 - x0) * i) / nx, y1]);
    for (let i = 0; i < ny; i++) bulbs.push([x0, y1 - ((y1 - y0) * i) / ny]);
    const n = 4 * k;
    return {
      canvas, frames: n, delay: 150,
      draw: (i) => {
        curtain(ctx, canvas.width, canvas.height, 44 * u);
        ctx.drawImage(list[Math.floor(i / 4) % k], gap, gap);
        bulbs.forEach(([bx, by], b) => {
          const on = (b + i) % 4 === 0;
          ctx.save();
          ctx.fillStyle = on ? '#FFF6D8' : '#B8923A';
          if (on) { ctx.shadowColor = '#FFD98A'; ctx.shadowBlur = 16 * u; }
          ctx.beginPath(); ctx.arc(bx, by, (on ? 8 : 6.5) * u, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        const mark = logo('#F6F1E8');
        if (mark) ctx.drawImage(mark, (LW - 150 * u) / 2, y1 + 14 * u, 150 * u, 150 * u * BRAND.logoRatio);
      },
    };
  }

  if (id === 'film') {
    const FW = 420 * u;
    const FH = 600 * u;
    size(FW, FH);
    const fw = 244 * u;
    const fh = Math.round((fw * 4) / 3);
    const step = fh + 16 * u;
    const list = session.shots.map((_, i) => photo(session, i, fw, fh, design));
    const band = 316 * u;
    const bx = (FW - band) / 2;
    const n = 6 * k;
    return {
      canvas, frames: n, delay: 100,
      draw: (i) => {
        // Hold a portrait for three frames, then wind the film on to the next one.
        const at = Math.floor(i / 6) + (i % 6 < 3 ? 0 : ease((i % 6 - 2) / 4));
        const offset = at * step;
        ctx.fillStyle = '#F6F1E8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#17130F';
        ctx.fillRect(bx, 0, band, canvas.height);
        const mid = (FH - fh) / 2;
        for (let j = -2; j <= k + 2; j++) {
          const y = mid + j * step - offset;
          if (y > FH || y + fh < 0) continue;
          ctx.drawImage(list[((j % k) + k) % k], (FW - fw) / 2, y);
        }
        ctx.fillStyle = '#F6F1E8';
        // The gap between holes divides the frame step exactly, so the loop joins up without a jump.
        const hole = step / 11;
        const shift = offset % hole;
        for (let y = -hole - shift; y < FH + hole; y += hole) {
          ctx.fillRect(bx + 10 * u, y, 14 * u, 16 * u);
          ctx.fillRect(bx + band - 24 * u, y, 14 * u, 16 * u);
        }
        const fade = ctx.createLinearGradient(0, FH - 96 * u, 0, FH);
        fade.addColorStop(0, 'rgba(23,19,15,0)');
        fade.addColorStop(1, 'rgba(23,19,15,.9)');
        ctx.fillStyle = fade;
        ctx.fillRect(bx, FH - 96 * u, band, 96 * u);
        const mark = logo('#F6F1E8');
        if (mark) ctx.drawImage(mark, (FW - 140 * u) / 2, FH - 44 * u, 140 * u, 140 * u * BRAND.logoRatio);
      },
    };
  }

  if (id === 'curtain') {
    size(W, H);
    const list = shots();
    const n = 4 + 3 * k + 3;
    return {
      canvas, frames: n, delay: 120,
      draw: (i) => {
        const closing = n - 1 - i;
        const open = i <= 4 ? ease(i / 4) : closing < 3 ? ease(closing / 3) : 1;
        card(list[Math.min(k - 1, Math.max(0, Math.floor((i - 4) / 3)))]);
        const half = (canvas.width / 2) * (1 - open * 0.88);
        if (half > 1) {
          const fold = 22 * u * (1 - open * 0.7);
          for (const side of [0, 1]) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(side ? canvas.width - half : 0, 0, half, canvas.height);
            ctx.clip();
            if (side) ctx.translate(canvas.width - half, 0);
            curtain(ctx, half + fold, canvas.height, fold);
            ctx.restore();
          }
          const face = image('face', '/brand/face-light.png');
          if (face && open < 0.3) {
            ctx.save();
            ctx.globalAlpha = 1 - open / 0.3;
            const fs = 190 * u;
            ctx.drawImage(face, (canvas.width - fs) / 2, (canvas.height - fs) / 2, fs, fs);
            ctx.restore();
          }
        }
      },
    };
  }

  if (id === 'print') {
    const layout = printSize(design);
    const ar = layout.w / layout.h;
    const bits = pieces(30, 9);
    if (ar < 0.45) {
      // A long strip: the camera travels down it and back.
      const PW = 420 * u;
      const PH = 600 * u;
      size(PW, PH);
      const sw = 372 * u;
      const strip = renderStrip(session, design, { scale: sw / layout.w, event });
      const travel = Math.max(0, strip.height + 48 * u - PH);
      const n = 18;
      return {
        canvas, frames: n, delay: 130,
        draw: (i) => {
          const t = 0.5 - 0.5 * Math.cos((Math.PI * 2 * i) / n);
          curtain(ctx, canvas.width, canvas.height, 44 * u);
          ctx.save();
          ctx.shadowColor = 'rgba(20,2,6,.5)';
          ctx.shadowBlur = 24 * u;
          ctx.shadowOffsetY = 10 * u;
          ctx.drawImage(strip, (PW - sw) / 2, 24 * u - travel * t);
          ctx.restore();
        },
      };
    }
    // Any other print fits in one view, with confetti in the colours of the card.
    const PW = (ar > 1.2 ? 520 : 420) * u;
    const PH = (ar > 1.2 ? 400 : 580) * u;
    size(PW, PH);
    const fit = Math.min((PW - 44 * u) / layout.w, (PH - 44 * u) / layout.h);
    const strip = renderStrip(session, design, { scale: fit, event });
    const n = 12;
    return {
      canvas, frames: n, delay: 130,
      draw: (i) => {
        const t = i / n;
        curtain(ctx, canvas.width, canvas.height, 44 * u);
        ctx.save();
        ctx.translate(PW / 2, PH / 2);
        ctx.rotate((Math.sin(Math.PI * 2 * t) * 1.1 * Math.PI) / 180);
        ctx.shadowColor = 'rgba(20,2,6,.5)';
        ctx.shadowBlur = 24 * u;
        ctx.shadowOffsetY = 10 * u;
        ctx.drawImage(strip, -strip.width / 2, -strip.height / 2);
        ctx.restore();
        for (const b of bits) {
          const f = (b.y + t * b.speed) % 1;
          ctx.save();
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = colours[b.colour % colours.length];
          ctx.translate(b.x * PW, -0.05 * PH + f * PH * 1.1);
          ctx.rotate(Math.PI * 2 * (t * b.speed + b.turn));
          if (b.size < 0.4) { ctx.beginPath(); ctx.arc(0, 0, 4.5 * u, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(-7 * u, -2.6 * u, 14 * u, 5.2 * u);
          ctx.restore();
        }
      },
    };
  }

  // 'flip', and the fallback for an unknown id: forward then back, like a little film.
  size(W, H);
  const list = shots();
  const order = list.map((_, i) => i);
  if (order.length > 2) order.push(...order.slice(1, -1).reverse());
  return { canvas, frames: order.length, delay: 420, draw: (i) => card(list[order[i]]) };
}

/** A few still frames of a template, for the look-over page (?sheet=motion). */
export function previewFrames(session: Session, design: Design, id: string, at: number[]): HTMLCanvasElement[] {
  const p = plan(session, design, null, id, 1);
  return at.map((t) => {
    p.draw(Math.min(p.frames - 1, Math.floor(t * p.frames)));
    const c = document.createElement('canvas');
    c.width = p.canvas.width;
    c.height = p.canvas.height;
    c.getContext('2d')!.drawImage(p.canvas, 0, 0);
    return c;
  });
}

type Progress = (done: number, total: number) => void;
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function renderGif(session: Session, design: Design, event: EventInfo | null, template: string, onProgress?: Progress): Promise<Blob> {
  const mod = await import('gifenc');
  const enc = mod.GIFEncoder ? mod : mod.default;
  const p = plan(session, design, event, template, 1);
  const ctx = p.canvas.getContext('2d', { willReadFrequently: true })!;
  const gif = enc.GIFEncoder();
  for (let i = 0; i < p.frames; i++) {
    p.draw(i);
    const { data } = ctx.getImageData(0, 0, p.canvas.width, p.canvas.height);
    const palette = enc.quantize(data, 256);
    gif.writeFrame(enc.applyPalette(data, palette), p.canvas.width, p.canvas.height, { palette, delay: p.delay });
    onProgress?.(i + 1, p.frames);
    await pause(0);
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}

/** The video format this phone can record, or null. Instagram, TikTok and Snapchat want video, not GIF. */
export function videoType(): string | null {
  if (typeof MediaRecorder === 'undefined' || !('captureStream' in HTMLCanvasElement.prototype)) return null;
  const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  return types.find((t) => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } }) ?? null;
}

export async function renderVideo(session: Session, design: Design, event: EventInfo | null, template: string, onProgress?: Progress): Promise<Blob> {
  const type = videoType();
  if (!type) throw new Error('video is not supported here');
  const p = plan(session, design, event, template, 720 / 420);
  p.draw(0);
  const stream = p.canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5_000_000 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((resolve, reject) => {
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error('recording failed'));
  });
  recorder.start();
  // Play the loop enough times to last about four seconds.
  const loops = Math.min(5, Math.max(2, Math.ceil(4000 / (p.frames * p.delay))));
  const total = loops * p.frames;
  for (let i = 0; i < total; i++) {
    p.draw(i % p.frames);
    onProgress?.(i + 1, total);
    await pause(p.delay);
  }
  await pause(120);
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());
  return new Blob(chunks, { type: type.split(';')[0] });
}
