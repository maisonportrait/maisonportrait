// Every photo effect in the booth. To add a new one, copy a line and change the numbers.
// Each number is explained in engine/filter.ts (LookParams).
import { NEUTRAL, type LookParams } from '../engine/filter';
import { cssFilter, layer, scaleOps, scaleOverlays, type Layer } from '../engine/cssgram';

// The owner keeps four groups: Christmas and New Year (only in season), Classics, Popular and City,
// plus Liwa for guests who come from her Liwa event link.
export type LookGroup = 'Liwa' | 'Christmas' | 'New Year' | 'Classics' | 'Popular' | 'City';

export interface Look {
  id: string;
  name: string;
  group: LookGroup;
  p: LookParams;
  /** Seasonal looks are only offered while their occasion is chosen (see config/occasions.ts). */
  occasion?: string;
}

const look = (id: string, name: string, group: LookGroup, p: Partial<LookParams>, occasion?: string): Look => ({
  id, name, group, p: { ...NEUTRAL, ...p }, occasion,
});

/** A classic Instagram look from CSSgram: its CSS filter, and the colours it lays over the photo (bottom one first). */
const popular = (id: string, name: string, filter: string, ...layers: Layer[]) =>
  look(id, name, 'Popular', { css: cssFilter(filter), overlays: layers.map(layer) });

export const LOOKS: Look[] = [
  // Christmas: snow and fairy lights move in the live camera and are frozen into the photo.
  look('snow', 'Snowfall', 'Christmas', { bw: 1, contrast: 0.1, snow: 1 }, 'christmas'),
  look('snowday', 'Snow Day', 'Christmas', {
    temp: -0.12, exposure: 0.06, saturation: -0.08, fade: 0.12, hiTint: [0.94, 0.97, 1], hiAmt: 0.15, soft: 0.05, snow: 1,
  }, 'christmas'),
  look('candle', 'Candlelight', 'Christmas', {
    temp: 0.28, tint: 0.04, exposure: 0.02, contrast: 0.08, saturation: 0.05, hiTint: [1, 0.9, 0.72], hiAmt: 0.15,
    glow: 0.45, soft: 0.08, vignette: 0.4, grain: 0.15, lights: 1,
  }, 'christmas'),

  // New Year, in the colours of the three New Year cards: black and gold, pearl and gold, rose gold.
  // The glints, the confetti and the disco lights move in the live camera and are frozen into the photo.
  look('goldsparkle', 'Gold Sparkle', 'New Year', {
    temp: 0.18, exposure: 0.02, contrast: 0.1, hiTint: [1, 0.9, 0.7], hiAmt: 0.15, glow: 0.3, vignette: 0.3,
    glints: 1, fxA: [1, 0.83, 0.45],
  }, 'new-year'),
  look('goldhour', 'Gold Hour', 'New Year', {
    temp: 0.32, tint: 0.05, exposure: 0.06, contrast: 0.06, saturation: 0.08, hiTint: [1, 0.86, 0.6], hiAmt: 0.24,
    glow: 0.42, vignette: 0.25, smooth: 0.4,
  }, 'new-year'),
  look('goldconfetti', 'Gold Confetti', 'New Year', {
    temp: 0.08, exposure: 0.05, contrast: 0.06, saturation: 0.06, smooth: 0.3,
    confetti: 1, fxA: [0.89, 0.69, 0.29], fxB: [0.98, 0.86, 0.55],
  }, 'new-year'),
  look('pearlglow', 'Pearl Glow', 'New Year', {
    tint: 0.14, temp: 0.06, exposure: 0.1, fade: 0.1, saturation: -0.04, hiTint: [1, 0.9, 0.92], hiAmt: 0.22,
    glow: 0.45, soft: 0.12, smooth: 0.55,
  }, 'new-year'),
  look('glambw', 'Glam B&W', 'New Year', {
    bw: 1, contrast: 0.28, exposure: 0.04, hiTint: [0.92, 0.96, 1], hiAmt: 0.12, glow: 0.35, vignette: 0.2,
    glints: 0.9, fxA: [1, 1, 1],
  }, 'new-year'),
  look('roseglow', 'Rose Glow', 'New Year', {
    tint: 0.14, temp: 0.16, exposure: 0.07, fade: 0.08, saturation: 0.02, hiTint: [1, 0.86, 0.8], hiAmt: 0.24,
    shTint: [0.18, 0.08, 0.08], shAmt: 0.2, glow: 0.4, soft: 0.06, smooth: 0.5,
  }, 'new-year'),
  look('disco', 'Disco Lights', 'New Year', {
    tint: 0.16, contrast: 0.12, saturation: 0.14, shTint: [0.2, 0.06, 0.24], shAmt: 0.25, hiTint: [1, 0.85, 0.95], hiAmt: 0.18,
    glow: 0.25, vignette: 0.3, spots: 0.9, fxA: [1, 0.55, 0.75], fxB: [0.78, 0.6, 1],
  }, 'new-year'),
  look('pinkconfetti', 'Pink Confetti', 'New Year', {
    temp: 0.08, tint: 0.06, exposure: 0.05, contrast: 0.06, saturation: 0.06, smooth: 0.3,
    confetti: 1, fxA: [0.95, 0.55, 0.68], fxB: [0.85, 0.59, 0.5],
  }, 'new-year'),

  // Liwa: the colours of her desert poster. Warm gold light, rose sand, and a green desert night.
  look('desertgold', 'Desert Gold', 'Liwa', {
    temp: 0.3, tint: 0.04, exposure: 0.07, contrast: 0.05, saturation: 0.06, hiTint: [1, 0.88, 0.66], hiAmt: 0.22,
    glow: 0.3, vignette: 0.22, smooth: 0.4,
  }, 'liwa'),
  look('rosedune', 'Rose Dune', 'Liwa', {
    tint: 0.2, temp: 0.12, exposure: 0.08, fade: 0.16, saturation: -0.04, hiTint: [1, 0.86, 0.84], hiAmt: 0.2,
    shTint: [0.2, 0.1, 0.14], shAmt: 0.2, soft: 0.06, smooth: 0.45,
  }, 'liwa'),
  look('desertnight', 'Desert Night', 'Liwa', {
    contrast: 0.12, saturation: -0.12, temp: 0.06, shTint: [0.03, 0.13, 0.09], shAmt: 0.32, hiTint: [1, 0.92, 0.78], hiAmt: 0.16,
    vignette: 0.38, grain: 0.12,
  }, 'liwa'),

  // The three looks from the original booth, kept as they were.
  look('bw', 'B&W', 'Classics', { bw: 1, contrast: 0.1 }),
  look('color', 'Color', 'Classics', {}),
  look('sepia', 'Sepia', 'Classics', { duo: 0.85, duoA: [0.2, 0.12, 0.06], duoB: [1, 0.95, 0.84], contrast: 0.03 }),

  // Popular: the classic Instagram filters as recreated by the open-source project CSSgram, with CSSgram's values.
  popular('clarendon', 'Clarendon', 'contrast(1.2) saturate(1.35)', { bg: 'rgba(127, 187, 227, 0.2)', blend: 'overlay' }),
  popular('gingham', 'Gingham', 'brightness(1.05) hue-rotate(-10deg)', { bg: '#e6e6fa', blend: 'soft-light' }),
  popular('lark', 'Lark', 'contrast(0.9)', { bg: '#22253f', blend: 'color-dodge' }, { bg: 'rgba(242, 242, 242, 0.8)', blend: 'darken' }),
  popular('valencia', 'Valencia', 'contrast(1.08) brightness(1.08) sepia(0.08)', { bg: '#3a0339', blend: 'exclusion', opacity: 0.5 }),
  popular('mayfair', 'Mayfair', 'contrast(1.1) saturate(1.1)', {
    bg: { radial: [['rgba(255, 255, 255, 0.8)'], ['rgba(255, 200, 200, 0.6)'], ['#111111', 60]], at: [40, 40] }, blend: 'overlay', opacity: 0.4,
  }),
  popular('hudson', 'Hudson', 'brightness(1.2) contrast(0.9) saturate(1.1)', {
    bg: { radial: [['#a6b1ff', 50], ['#342134']] }, blend: 'multiply', opacity: 0.5,
  }),
  popular('aden', 'Aden', 'hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.2)', {
    bg: { right: [['rgba(66, 10, 14, 0.2)'], ['transparent']] }, blend: 'darken',
  }),
  popular('reyes', 'Reyes', 'sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)', { bg: '#efcdad', blend: 'soft-light', opacity: 0.5 }),
  popular('lofi', 'Lo-Fi', 'saturate(1.1) contrast(1.5)', { bg: { radial: [['transparent', 70], ['#222222', 150]] }, blend: 'multiply' }),
  popular('moon', 'Moon', 'grayscale(1) contrast(1.1) brightness(1.1)', { bg: '#a0a0a0', blend: 'soft-light' }, { bg: '#383838', blend: 'lighten' }),

  // City: soft, flattering selfie filters in the style of the city filters in the Instagram camera.
  // Paris and Abu Dhabi smooth the skin as well. These are our own settings, not copies.
  look('paris', 'Paris', 'City', {
    exposure: 0.12, contrast: -0.08, saturation: -0.04, temp: -0.03, tint: 0.04, fade: 0.08,
    hiTint: [1, 0.97, 0.97], hiAmt: 0.12, glow: 0.15, smooth: 0.75,
  }),
  look('abudhabi', 'Abu Dhabi', 'City', {
    temp: 0.3, exposure: 0.1, saturation: 0.1, contrast: 0.04, hiTint: [1, 0.9, 0.7], hiAmt: 0.22, glow: 0.25, smooth: 0.45,
  }),
  look('la', 'Los Angeles', 'City', {
    temp: 0.22, saturation: 0.22, exposure: 0.08, contrast: 0.08, hiTint: [1, 0.93, 0.8], hiAmt: 0.15, vignette: 0.15, smooth: 0.25,
  }),
  look('jaipur', 'Jaipur', 'City', { tint: 0.3, temp: 0.12, saturation: 0.2, exposure: 0.05, hiTint: [1, 0.85, 0.9], hiAmt: 0.2, smooth: 0.25 }),
  look('rio', 'Rio', 'City', { saturation: 0.35, temp: 0.1, tint: 0.12, exposure: 0.08, contrast: 0.1, hiTint: [1, 0.88, 0.85], hiAmt: 0.15 }),
  look('oslo', 'Oslo', 'City', {
    temp: -0.15, saturation: -0.25, fade: 0.35, contrast: -0.05, exposure: 0.05, shTint: [0.1, 0.16, 0.22], shAmt: 0.3,
  }),
  look('melbourne', 'Melbourne', 'City', {
    temp: 0.18, saturation: -0.18, fade: 0.3, contrast: -0.04, hiTint: [1, 0.94, 0.78], hiAmt: 0.2, grain: 0.15,
  }),
  look('cairo', 'Cairo', 'City', {
    temp: 0.3, saturation: -0.2, fade: 0.3, hiTint: [1, 0.9, 0.7], hiAmt: 0.25, shTint: [0.25, 0.15, 0.08], shAmt: 0.25, grain: 0.2,
  }),
  look('lagos', 'Lagos', 'City', {
    temp: 0.15, tint: 0.05, saturation: 0.3, contrast: 0.22, shTint: [0.25, 0.08, 0.05], shAmt: 0.2, vignette: 0.2,
  }),
  look('jakarta', 'Jakarta', 'City', {
    temp: -0.1, exposure: 0.1, contrast: 0.18, saturation: 0.18, shTint: [0.05, 0.12, 0.25], shAmt: 0.25,
  }),
  look('buenosaires', 'Buenos Aires', 'City', {
    fade: 0.4, contrast: 0.05, saturation: -0.12, shTint: [0.12, 0.18, 0.24], shAmt: 0.3, hiTint: [1, 0.92, 0.8], hiAmt: 0.2,
  }),
  look('newyork', 'New York', 'City', {
    saturation: -0.6, contrast: 0.25, temp: -0.08, shTint: [0.06, 0.08, 0.12], shAmt: 0.2, vignette: 0.25, grain: 0.15,
  }),
];

export const LOOK_GROUPS: LookGroup[] = ['Liwa', 'Christmas', 'New Year', 'Classics', 'Popular', 'City'];

/** Is this look offered right now? Seasonal looks show while their occasion is chosen, or while they are in use. */
export const lookOffered = (l: Look, occasionId: string, current: string) => !l.occasion || l.occasion === occasionId || l.id === current;

export const getLook = (id: string): Look => LOOKS.find((l) => l.id === id) ?? LOOKS[0];

/** Finishing touches the guest can add on top of any look. */
export interface Touches {
  grain: 0 | 1 | 2;
  leak: boolean;
  vignette: boolean;
  glow: boolean;
  stamp: boolean; // orange camera date in the corner
  smooth: boolean; // soft skin on top of any look
}

export const NO_TOUCHES: Touches = { grain: 0, leak: false, vignette: false, glow: false, stamp: false, smooth: false };

/** Turn a look down. 1 is the full look, 0 is the plain photo. Shapes like Fisheye stay on. */
export function scaleLook(p: LookParams, amount: number): LookParams {
  if (amount >= 1) return p;
  const a = Math.max(0, amount);
  return {
    ...p,
    exposure: p.exposure * a, contrast: p.contrast * a, saturation: p.saturation * a, temp: p.temp * a,
    tint: p.tint * a, fade: p.fade * a, bw: p.bw * a, duo: p.duo * a, shAmt: p.shAmt * a, hiAmt: p.hiAmt * a,
    grain: p.grain * a, vignette: p.vignette * a, glow: p.glow * a, soft: p.soft * a, leak: p.leak * a,
    aberr: p.aberr * a, halftone: p.halftone * a, scan: p.scan * a, poster: p.poster * a,
    snow: p.snow * a, lights: p.lights * a, smooth: p.smooth * a,
    glints: p.glints * a, confetti: p.confetti * a, spots: p.spots * a,
    overlays: scaleOverlays(p.overlays, a), css: scaleOps(p.css, a),
  };
}

/** The final numbers for a photo: the look at the chosen strength, plus the finishing touches. */
export function resolveLook(lookId: string, amount: number, t: Touches): LookParams {
  return withTouches(scaleLook(getLook(lookId).p, amount), t);
}

export function withTouches(p: LookParams, t: Touches): LookParams {
  return {
    ...p,
    grain: Math.max(p.grain, t.grain * 0.4),
    leak: t.leak ? Math.max(p.leak, 0.65) : p.leak,
    vignette: t.vignette ? Math.max(p.vignette, 0.5) : p.vignette,
    glow: t.glow ? Math.max(p.glow, 0.7) : p.glow,
    soft: t.glow ? Math.max(p.soft, 0.25) : p.soft,
    smooth: t.smooth ? Math.max(p.smooth, 0.7) : p.smooth,
  };
}
