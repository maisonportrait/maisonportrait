// The colour maths behind CSS filters, gradients and blend modes, ready for the shader.
// It lets the classic Instagram looks recreated by CSSgram (github.com/una/CSSgram, MIT licence,
// Copyright (c) 2015 Una Kravets) be copied in with the values CSSgram uses.
// See public/third-party-licenses.txt.

export type RGBA = [number, number, number, number];

export type CssFn = 'brightness' | 'contrast' | 'saturate' | 'sepia' | 'grayscale' | 'hue-rotate';
export interface CssOp { fn: CssFn; v: number }

/** The value at which each CSS filter changes nothing. Used to turn a look down. */
const IDENTITY: Record<CssFn, number> = { brightness: 1, contrast: 1, saturate: 1, sepia: 0, grayscale: 0, 'hue-rotate': 0 };

// The shader knows each blend mode by its place in this list, counting from 1.
const BLENDS = ['multiply', 'overlay', 'darken', 'lighten', 'color-dodge', 'soft-light', 'exclusion'] as const;
export type BlendMode = (typeof BLENDS)[number];

const SHAPES = ['flat', 'right', 'radial'] as const;

/** A sheet of colour laid over the photo. */
export interface Overlay {
  shape: (typeof SHAPES)[number];
  stops: { c: RGBA; at: number }[];
  centre: [number, number]; // radial only, as a fraction from the top left
  blend: BlendMode;
  opacity: number;
}

// The most the shader has room for.
export const MAX_OPS = 4;
export const MAX_OVERLAYS = 2;
const MAX_STOPS = 3;

/** "contrast(1.2) saturate(1.35)" → the same steps, in the same order. */
export function cssFilter(s: string): CssOp[] {
  const out = [...s.matchAll(/([a-z-]+)\((-?[\d.]+)(?:deg)?\)/g)].map((m): CssOp => {
    if (!(m[1] in IDENTITY)) throw new Error(`Unknown filter: ${m[1]}`);
    return { fn: m[1] as CssFn, v: parseFloat(m[2]) };
  });
  if (out.length > MAX_OPS) throw new Error(`Too many filter steps: ${s}`);
  return out;
}

function color(s: string): RGBA {
  if (s === 'transparent') return [0, 0, 0, 0];
  const hex = s.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (hex) return [parseInt(hex[1], 16) / 255, parseInt(hex[2], 16) / 255, parseInt(hex[3], 16) / 255, 1];
  const rgba = s.match(/^rgba\(([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)$/);
  if (rgba) return [+rgba[1] / 255, +rgba[2] / 255, +rgba[3] / 255, +rgba[4]];
  throw new Error(`Unknown colour: ${s}`);
}

/** A colour stop: the colour, and its position in percent when the CSS gives one. */
type Stop = [string, number?];

export interface Layer {
  /** A colour, `radial` for radial-gradient(circle [at x% y%], …), or `right` for linear-gradient(to right, …). */
  bg: string | { radial: Stop[]; at?: [number, number] } | { right: Stop[] };
  blend: BlendMode;
  opacity?: number;
}

export function layer({ bg, blend, opacity = 1 }: Layer): Overlay {
  const centre: [number, number] = typeof bg === 'object' && 'radial' in bg && bg.at ? [bg.at[0] / 100, bg.at[1] / 100] : [0.5, 0.5];
  if (typeof bg === 'string') return { shape: 'flat', stops: [{ c: color(bg), at: 0 }], centre, blend, opacity };
  const radial = 'radial' in bg;
  const stops = radial ? bg.radial : bg.right;
  if (stops.length > MAX_STOPS) throw new Error('Too many colours in one overlay');
  // CSS starts at 0%, ends at 100% and puts a middle colour halfway, unless told otherwise.
  const first = (stops[0][1] ?? 0) / 100;
  const last = (stops[stops.length - 1][1] ?? 100) / 100;
  return {
    shape: radial ? 'radial' : 'right',
    stops: stops.map(([c, at], i) => ({
      c: color(c),
      at: at !== undefined ? at / 100 : first + ((last - first) * i) / (stops.length - 1),
    })),
    centre, blend, opacity,
  };
}

/** Turn the steps down. 1 is the full filter, 0 changes nothing. */
export const scaleOps = (ops: CssOp[], a: number): CssOp[] =>
  ops.map(({ fn, v }) => ({ fn, v: IDENTITY[fn] + (v - IDENTITY[fn]) * a }));
export const scaleOverlays = (list: Overlay[], a: number): Overlay[] => list.map((o) => ({ ...o, opacity: o.opacity * a }));

// The colour matrices from the W3C Filter Effects spec: nine numbers in rows, then what is added to every channel.
function matrix({ fn, v }: CssOp): number[] {
  switch (fn) {
    case 'brightness': return [v, 0, 0, 0, v, 0, 0, 0, v, 0];
    case 'contrast': return [v, 0, 0, 0, v, 0, 0, 0, v, 0.5 - 0.5 * v];
    case 'saturate': return [
      0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v,
      0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v,
      0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v, 0,
    ];
    case 'grayscale': {
      const t = 1 - v;
      return [
        0.2126 + 0.7874 * t, 0.7152 - 0.7152 * t, 0.0722 - 0.0722 * t,
        0.2126 - 0.2126 * t, 0.7152 + 0.2848 * t, 0.0722 - 0.0722 * t,
        0.2126 - 0.2126 * t, 0.7152 - 0.7152 * t, 0.0722 + 0.9278 * t, 0,
      ];
    }
    case 'sepia': {
      const t = 1 - v;
      return [
        0.393 + 0.607 * t, 0.769 - 0.769 * t, 0.189 - 0.189 * t,
        0.349 - 0.349 * t, 0.686 + 0.314 * t, 0.168 - 0.168 * t,
        0.272 - 0.272 * t, 0.534 - 0.534 * t, 0.131 + 0.869 * t, 0,
      ];
    }
    case 'hue-rotate': {
      const c = Math.cos((v * Math.PI) / 180);
      const s = Math.sin((v * Math.PI) / 180);
      return [
        0.213 + 0.787 * c - 0.213 * s, 0.715 - 0.715 * c - 0.715 * s, 0.072 - 0.072 * c + 0.928 * s,
        0.213 - 0.213 * c + 0.143 * s, 0.715 + 0.285 * c + 0.140 * s, 0.072 - 0.072 * c - 0.283 * s,
        0.213 - 0.213 * c - 0.787 * s, 0.715 - 0.715 * c + 0.715 * s, 0.072 + 0.928 * c + 0.072 * s, 0,
      ];
    }
  }
}

/** The steps as shader matrices (columns first, the added part in the last column). Unused places change nothing. */
export function packOps(ops: CssOp[]): Float32Array {
  const out = new Float32Array(16 * MAX_OPS);
  for (let i = 0; i < MAX_OPS; i++) {
    const m = matrix(ops[i] ?? { fn: 'brightness', v: 1 });
    const o = i * 16;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) out[o + col * 4 + row] = m[row * 3 + col];
      out[o + 12 + row] = m[9];
    }
    out[o + 15] = 1;
  }
  return out;
}

/** The overlays as shader numbers. Colours are multiplied by their alpha, which is how CSS blends a gradient. */
export function packOverlays(list: Overlay[]) {
  const colors = new Float32Array(4 * MAX_STOPS * MAX_OVERLAYS);
  const at = new Float32Array(3 * MAX_OVERLAYS);
  const how = new Float32Array(3 * MAX_OVERLAYS); // blend mode, opacity (0 is no overlay), shape
  const centre = new Float32Array(2 * MAX_OVERLAYS);
  list.forEach((l, i) => {
    for (let s = 0; s < MAX_STOPS; s++) {
      const stop = l.stops[Math.min(s, l.stops.length - 1)];
      const [r, g, b, a] = stop.c;
      colors.set([r * a, g * a, b * a, a], (i * MAX_STOPS + s) * 4);
      at[i * 3 + s] = stop.at;
    }
    how.set([BLENDS.indexOf(l.blend) + 1, l.opacity, SHAPES.indexOf(l.shape)], i * 3);
    centre.set(l.centre, i * 2);
  });
  return { colors, at, how, centre };
}
