// The effects engine. One WebGL shader draws every look in the booth.
// A "look" is only a set of numbers (see config/looks.ts), so adding a new
// effect never needs new drawing code, and the live preview uses the exact
// same code as the final photo.
import { MAX_OPS, MAX_OVERLAYS, packOps, packOverlays, type CssOp, type Overlay } from './cssgram';

export type RGB = [number, number, number];

export interface LookParams {
  exposure: number; // -1..1, in stops
  contrast: number; // -1..1
  saturation: number; // -1..1
  temp: number; // -1 cool .. 1 warm
  tint: number; // -1 green .. 1 pink
  fade: number; // 0..1, lifts the blacks like old paper
  bw: number; // 0..1
  duo: number; // 0..1, two-colour print
  duoA: RGB; // dark colour
  duoB: RGB; // light colour
  shTint: RGB; // colour pushed into the shadows
  shAmt: number;
  hiTint: RGB; // colour pushed into the highlights
  hiAmt: number;
  grain: number;
  vignette: number;
  glow: number;
  soft: number;
  leak: number; // light leak
  aberr: number; // colour fringing
  halftone: number; // printed dots
  scan: number; // video scan lines
  poster: number; // flat poster colours
  geo: number; // 0 none, 1 fisheye, 2 mirror, 3 twins, 4 pop-art grid
  snow: number; // 0..1, falling snow (moves in the live camera, frozen in the photo)
  lights: number; // 0..1, warm fairy lights glowing around the edges
  smooth: number; // 0..1, soft skin: smooths skin and keeps eyes, lashes and hair sharp
  glints: number; // 0..1, little stars of light that twinkle, in fxA (New Year)
  confetti: number; // 0..1, falling confetti in fxA, fxB and white (New Year)
  spots: number; // 0..1, disco lights drifting over the picture, in fxA, fxB and white (New Year)
  fxA: RGB; // first colour of the glints, confetti and disco lights
  fxB: RGB; // second colour of the confetti and disco lights
  overlays: Overlay[]; // sheets of colour laid over the photo, as in CSS (see cssgram.ts)
  css: CssOp[]; // CSS filter steps, applied after the overlays
}

export const NEUTRAL: LookParams = {
  exposure: 0, contrast: 0, saturation: 0, temp: 0, tint: 0, fade: 0, bw: 0,
  duo: 0, duoA: [0, 0, 0], duoB: [1, 1, 1],
  shTint: [0, 0, 0], shAmt: 0, hiTint: [1, 1, 1], hiAmt: 0,
  grain: 0, vignette: 0, glow: 0, soft: 0, leak: 0, aberr: 0,
  halftone: 0, scan: 0, poster: 0, geo: 0, snow: 0, lights: 0, smooth: 0,
  glints: 0, confetti: 0, spots: 0, fxA: [1, 0.82, 0.45], fxB: [1, 1, 1],
  overlays: [], css: [],
};

export interface DrawOpts {
  mirror?: boolean;
  seed?: number; // changes the grain and where the light leak sits
  amount?: number; // 0..1, how strong the look is
  time?: number; // seconds, moves the snow and twinkles the lights. Photos use a fixed time from the seed.
}

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uScale;
uniform float uSeed;
uniform float uAmount;
uniform float uExposure, uContrast, uSaturation, uTemp, uTint, uFade, uBW;
uniform float uDuo;
uniform vec3 uDuoA, uDuoB;
uniform vec3 uShTint, uHiTint;
uniform float uShAmt, uHiAmt;
uniform float uGrain, uVignette, uGlow, uSoft, uLeak, uAberr, uHalftone, uScan, uPoster;
uniform float uGeo;
uniform float uSnow, uLights, uTime, uSmooth;
uniform float uGlints, uConfetti, uSpots;
uniform vec3 uFxA, uFxB;
uniform mat4 uCss[${MAX_OPS}];
uniform vec4 uOvColor[${MAX_OVERLAYS * 3}];
uniform vec3 uOvAt[${MAX_OVERLAYS}];
uniform vec3 uOvHow[${MAX_OVERLAYS}];
uniform vec2 uOvCentre[${MAX_OVERLAYS}];

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }

float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

vec3 samp(vec2 uv) {
  vec2 t = (uv - 0.5) * uScale + 0.5;
  return texture2D(uTex, clamp(t, 0.0, 1.0)).rgb;
}

// Soft skin. Averages nearby pixels that are close in colour (skin next to skin) and
// ignores pixels that differ (an eyelash, the edge of the hair), so detail stays sharp.
vec3 skin(vec2 uv, vec3 c0) {
  vec3 acc = c0;
  float wsum = 1.0;
  float asp = uRes.x / uRes.y;
  for (int i = 0; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    float r = sqrt((fi + 0.5) / 16.0) * 0.011;
    vec3 s = samp(uv + vec2(cos(a), sin(a) * asp) * r);
    vec3 d = s - c0;
    float w = exp(-dot(d, d) * 90.0);
    acc += s * w;
    wsum += w;
  }
  return acc / wsum;
}

// One layer of snowflakes. Each grid cell may hold one flake, which falls and sways a little.
float flakes(vec2 p, float scale, float speed, float size, float t, float salt) {
  vec2 q = p * scale;
  q.y += t * speed * scale;
  q.x += sin(q.y * 0.35 + salt) * 0.4;
  vec2 cell = floor(q);
  vec2 f = fract(q);
  float h = hash(cell + salt);
  if (h > 0.55) return 0.0;
  float h2 = hash(cell.yx + salt * 1.7 + 4.1);
  vec2 c = vec2(0.25 + 0.5 * h2, 0.25 + 0.5 * fract(h * 13.7));
  c.x += 0.08 * sin(t * (0.8 + h2) + h * 40.0);
  float r = size * (0.6 + 0.6 * fract(h * 31.1));
  return 1.0 - smoothstep(r * 0.25, r, length(f - c));
}

float snowField(float t) {
  vec2 p = vec2(vUv.x * uRes.x / uRes.y, vUv.y);
  float s = flakes(p, 4.0, 0.11, 0.07, t, 1.0) * 0.95;
  s += flakes(p, 7.0, 0.08, 0.08, t, 7.0) * 0.8;
  s += flakes(p, 12.0, 0.055, 0.09, t, 13.0) * 0.6;
  return clamp(s, 0.0, 1.0);
}

// Soft warm bulbs out of focus, kept to the edges so the face stays clear.
vec3 fairyLights(float t) {
  vec2 p = vec2(vUv.x * uRes.x / uRes.y, vUv.y) * 5.0;
  vec2 cell = floor(p);
  vec2 f = fract(p);
  float h = hash(cell + 21.0);
  vec2 c = vec2(0.3 + 0.4 * hash(cell + 5.0), 0.3 + 0.4 * h);
  float d = length(f - c);
  float r = 0.16 + 0.12 * fract(h * 17.0);
  float disc = 1.0 - smoothstep(r * 0.7, r, d);
  float halo = 1.0 - smoothstep(0.0, r * 2.2, d);
  float twinkle = 0.55 + 0.45 * sin(t * (1.2 + h * 2.0) + h * 30.0);
  float edge = smoothstep(0.7, 1.1, length((vUv - 0.5) * 2.0));
  vec3 col = mix(vec3(1.0, 0.78, 0.42), vec3(1.0, 0.9, 0.7), fract(h * 9.0));
  return col * (disc * 0.55 + halo * 0.35) * twinkle * edge * step(0.35, h);
}

// New Year: little four-point stars of light that twinkle now and then, and soft round bokeh,
// stronger towards the edges so the face stays clear.
vec3 glintField(float t) {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * asp, vUv.y) * 3.4;
  vec2 cell = floor(p);
  vec2 f = fract(p) - 0.5;
  float h = hash(cell + 41.0);
  vec2 d = f - (vec2(hash(cell + 3.0), hash(cell + 9.0)) - 0.5) * 0.6;
  float size = 0.26 + 0.2 * fract(h * 13.0);
  vec2 a = abs(d) / size;
  float rays = max(0.0, 1.0 - a.x * 9.0 - a.y * 0.9) + max(0.0, 1.0 - a.y * 9.0 - a.x * 0.9);
  float core = 1.0 - smoothstep(0.0, 0.22, length(d) / size);
  float tw = pow(0.5 + 0.5 * sin(t * (1.4 + h * 2.2) + h * 40.0), 2.0);
  float star = (rays * 0.9 + core) * tw * step(0.35, h);
  vec2 p2 = vec2(vUv.x * asp, vUv.y) * 2.6 + vec2(0.0, t * 0.03);
  vec2 cell2 = floor(p2);
  float h2 = hash(cell2 + 77.0);
  vec2 c2 = vec2(0.25 + 0.5 * hash(cell2 + 5.0), 0.25 + 0.5 * h2);
  float r2 = 0.12 + 0.1 * fract(h2 * 7.0);
  float bok = (1.0 - smoothstep(r2 * 0.6, r2, length(fract(p2) - c2))) * 0.3 * step(0.55, h2) * (0.6 + 0.4 * sin(t * 0.8 + h2 * 20.0));
  float edge = 0.35 + 0.65 * smoothstep(0.35, 1.0, length((vUv - 0.5) * 2.0));
  return uFxA * (star + bok) * edge;
}

// One layer of falling confetti: paper strips that spin and turn over, and little dots.
vec4 confettiLayer(vec2 p, float scale, float speed, float t, float salt) {
  vec2 q = p * scale;
  q.y += t * speed * scale;
  vec2 cell = floor(q);
  float h = hash(cell + salt);
  if (h > 0.5) return vec4(0.0);
  vec2 d = fract(q) - 0.5 - (vec2(hash(cell + salt + 3.1), hash(cell + salt + 7.3)) - 0.5) * 0.5;
  float ang = h * 40.0 + t * (1.5 + h * 3.0);
  d = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * d;
  float flip = abs(cos(t * (2.0 + h * 4.0) + h * 20.0));
  float strip = step(abs(d.x), 0.16) * step(abs(d.y), 0.06 * (0.3 + 0.7 * flip));
  float dotm = 1.0 - smoothstep(0.07, 0.09, length(d));
  float m = mix(strip, dotm, step(0.5, fract(h * 17.0)));
  float pick = fract(h * 29.0);
  vec3 col = pick < 0.45 ? uFxA : (pick < 0.8 ? uFxB : vec3(1.0, 0.98, 0.94));
  return vec4(col, m);
}

// Disco lights: soft coloured spots drifting slowly across the picture.
vec3 discoSpots(float t) {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * asp, vUv.y);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    vec2 c = vec2((0.5 + 0.45 * sin(t * (0.21 + fi * 0.03) + fi * 2.1)) * asp, 0.5 + 0.45 * cos(t * (0.17 + fi * 0.025) + fi * 1.3));
    float r = 0.05 + 0.035 * fract(fi * 0.37);
    float d = length(p - c);
    float spot = (1.0 - smoothstep(r * 0.4, r, d)) * 0.5 + (1.0 - smoothstep(0.0, r * 2.4, d)) * 0.25;
    float k = mod(fi, 3.0);
    vec3 col = k < 1.0 ? uFxA : (k < 2.0 ? uFxB : vec3(1.0));
    acc += col * spot;
  }
  return acc;
}

// CSS blend modes: b is the photo, s is the colour on top. The numbers follow BLENDS in cssgram.ts.
// Written without branches, because branches here made the camera screen slower to start.
vec3 blendMode(float m, vec3 b, vec3 s) {
  vec3 r = b * s;
  r = mix(r, mix(2.0 * r, 1.0 - 2.0 * (1.0 - b) * (1.0 - s), step(0.5, b)), step(1.5, m));
  r = mix(r, min(b, s), step(2.5, m));
  r = mix(r, max(b, s), step(3.5, m));
  r = mix(r, min(vec3(1.0), b / max(1.0 - s, 0.0001)), step(4.5, m));
  vec3 d = mix(((16.0 * b - 12.0) * b + 4.0) * b, sqrt(b), step(0.25, b));
  r = mix(r, mix(b - (1.0 - 2.0 * s) * b * (1.0 - b), b + (2.0 * s - 1.0) * (d - b), step(0.5, s)), step(5.5, m));
  return mix(r, b + s - 2.0 * b * s, step(6.5, m));
}

// One sheet of colour over the photo. CSS measures from the top left, and a circle reaches the farthest corner.
vec3 overlaid(vec3 c, vec4 c0, vec4 c1, vec4 c2, vec3 at, vec3 how, vec2 centre) {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y);
  float t = mix(p.x, length((p - centre) * uRes) / length(max(centre, 1.0 - centre) * uRes), step(1.5, how.z));
  vec4 s = mix(c0, c1, clamp((t - at.x) / max(at.y - at.x, 0.0001), 0.0, 1.0));
  s = mix(s, c2, clamp((t - at.y) / max(at.z - at.y, 0.0001), 0.0, 1.0));
  return mix(c, blendMode(how.x, c, s.rgb / max(s.a, 0.0001)), s.a * how.y);
}

vec2 warp(vec2 uv) {
  if (uGeo > 0.5 && uGeo < 1.5) {
    vec2 p = uv * 2.0 - 1.0;
    float r2 = min(dot(p, p), 1.0);
    p *= 0.56 + 0.44 * r2;
    return p * 0.5 + 0.5;
  }
  if (uGeo > 1.5 && uGeo < 2.5) return vec2(0.5 - abs(uv.x - 0.5), uv.y);
  if (uGeo > 2.5 && uGeo < 3.5) return vec2(fract(uv.x * 2.0) * 0.5 + 0.25, uv.y);
  if (uGeo > 3.5) return fract(uv * 2.0);
  return uv;
}

void main() {
  vec2 uv = warp(vUv);
  vec3 c;
  if (uAberr > 0.0) {
    vec2 d = (uv - 0.5) * uAberr * 0.014;
    c = vec3(samp(uv + d).r, samp(uv).g, samp(uv - d).b);
  } else {
    c = samp(uv);
  }
  vec3 orig = c;

  if (uSmooth > 0.0) c = mix(c, skin(uv, c), uSmooth * 0.85);

  if (uSoft > 0.0 || uGlow > 0.0) {
    vec3 acc = vec3(0.0);
    float asp = uRes.x / uRes.y;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 0.5236;
      vec2 dir = vec2(cos(a), sin(a) * asp);
      acc += samp(uv + dir * 0.009) + samp(uv + dir * 0.022);
    }
    acc /= 24.0;
    c = mix(c, acc, uSoft * 0.8);
    vec3 bright = max(acc - 0.5, 0.0) * 1.9;
    c = 1.0 - (1.0 - c) * (1.0 - clamp(bright * uGlow, 0.0, 1.0));
  }

  c *= pow(2.0, uExposure);
  c.r *= 1.0 + uTemp * 0.18 + uTint * 0.05;
  c.g *= 1.0 - uTint * 0.10;
  c.b *= 1.0 - uTemp * 0.18 + uTint * 0.05;
  c = (c - 0.5) * (1.0 + uContrast) + 0.5;
  float l = luma(c);
  c = mix(vec3(l), c, 1.0 + uSaturation);
  c = mix(c, vec3(l), uBW);
  c = clamp(c, 0.0, 1.0);
  l = luma(c);

  if (uDuo > 0.0) c = mix(c, mix(uDuoA, uDuoB, l), uDuo);
  c = mix(c, uShTint, uShAmt * (1.0 - smoothstep(0.0, 0.55, l)));
  c = mix(c, uHiTint, uHiAmt * smoothstep(0.45, 1.0, l));
  c = mix(c, c * 0.84 + 0.11, uFade);

  c = overlaid(c, uOvColor[0], uOvColor[1], uOvColor[2], uOvAt[0], uOvHow[0], uOvCentre[0]);
  c = overlaid(c, uOvColor[3], uOvColor[4], uOvColor[5], uOvAt[1], uOvHow[1], uOvCentre[1]);
  c = clamp((uCss[0] * vec4(c, 1.0)).rgb, 0.0, 1.0);
  c = clamp((uCss[1] * vec4(c, 1.0)).rgb, 0.0, 1.0);
  c = clamp((uCss[2] * vec4(c, 1.0)).rgb, 0.0, 1.0);
  c = clamp((uCss[3] * vec4(c, 1.0)).rgb, 0.0, 1.0);

  if (uGeo > 3.5) {
    vec2 q = floor(vUv * 2.0);
    float idx = q.x + q.y * 2.0;
    vec3 tone = vec3(0.96, 0.46, 0.56);
    if (idx > 0.5) tone = vec3(0.98, 0.83, 0.34);
    if (idx > 1.5) tone = vec3(0.36, 0.78, 0.76);
    if (idx > 2.5) tone = vec3(0.71, 0.58, 0.92);
    float pl = floor(luma(c) * 4.0 + 0.5) / 4.0;
    c = mix(vec3(0.09, 0.05, 0.11), tone, smoothstep(0.1, 0.8, pl));
  }

  if (uPoster > 0.0) {
    float n = mix(24.0, 4.0, uPoster);
    c = floor(c * n + 0.5) / n;
  }

  if (uHalftone > 0.0) {
    float cell = uRes.x / 86.0;
    vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (vUv * uRes) / cell;
    vec2 f = fract(g) - 0.5;
    float radius = sqrt(1.0 - luma(c)) * 0.74;
    float ink = 1.0 - smoothstep(radius - 0.1, radius, length(f));
    vec3 inkC = vec3(0.11, 0.10, 0.09);
    vec3 paperC = vec3(0.96, 0.94, 0.89);
    if (uDuo > 0.0) { inkC = uDuoA; paperC = uDuoB; }
    c = mix(c, mix(paperC, inkC, ink), uHalftone);
  }

  if (uScan > 0.0) {
    float line = 0.5 + 0.5 * sin(vUv.y * 1507.96);
    c *= 1.0 - uScan * 0.16 * line;
    c += uScan * 0.03 * hash(vec2(floor(vUv.y * 120.0), uSeed));
  }

  if (uLeak > 0.0) {
    float py = 0.25 + 0.5 * hash(vec2(uSeed + 3.0, 7.0));
    float d1 = distance(vUv, vec2(1.08, py));
    float d2 = distance(vUv, vec2(-0.12, 1.0 - py));
    float a1 = 1.0 - smoothstep(0.0, 0.85, d1);
    float a2 = 1.0 - smoothstep(0.0, 0.6, d2);
    vec3 leak = vec3(1.0, 0.44, 0.16) * a1 * a1 + vec3(0.95, 0.22, 0.30) * a2 * a2 * 0.55;
    c = 1.0 - (1.0 - c) * (1.0 - clamp(leak * uLeak, 0.0, 1.0));
  }

  if (uVignette > 0.0) {
    float d = length((vUv - 0.5) * 2.0);
    c *= 1.0 - uVignette * smoothstep(0.55, 1.5, d);
  }

  if (uLights > 0.0) {
    c = 1.0 - (1.0 - c) * (1.0 - clamp(fairyLights(uTime) * uLights, 0.0, 1.0));
  }

  if (uSpots > 0.0) {
    c = 1.0 - (1.0 - c) * (1.0 - clamp(discoSpots(uTime) * uSpots, 0.0, 1.0));
  }

  if (uGlints > 0.0) {
    c = 1.0 - (1.0 - c) * (1.0 - clamp(glintField(uTime) * uGlints, 0.0, 1.0));
  }

  if (uConfetti > 0.0) {
    vec2 cp = vec2(vUv.x * uRes.x / uRes.y, vUv.y);
    vec4 far = confettiLayer(cp, 8.0, 0.09, uTime, 11.0);
    vec4 near = confettiLayer(cp, 5.0, 0.12, uTime, 3.0);
    c = mix(c, far.rgb, far.a * uConfetti * 0.85);
    c = mix(c, near.rgb, near.a * uConfetti);
  }

  if (uSnow > 0.0) {
    c = mix(c, vec3(1.0, 0.99, 0.97), snowField(uTime) * uSnow);
  }

  if (uGrain > 0.0) {
    vec2 gp = floor(vUv * uRes / max(1.0, uRes.x / 640.0));
    float n = hash(gp + uSeed * 17.0) + hash(gp * 1.37 + uSeed * 31.0) - 1.0;
    float lw = clamp(1.0 - abs(luma(c) - 0.5) * 1.2, 0.3, 1.0);
    c += n * uGrain * 0.17 * lw;
  }

  c = clamp(c, 0.0, 1.0);
  gl_FragColor = vec4(mix(clamp(orig, 0.0, 1.0), c, uAmount), 1.0);
}`;

const UNIFORMS = [
  'uTex', 'uRes', 'uScale', 'uSeed', 'uAmount', 'uExposure', 'uContrast', 'uSaturation', 'uTemp', 'uTint',
  'uFade', 'uBW', 'uDuo', 'uDuoA', 'uDuoB', 'uShTint', 'uHiTint', 'uShAmt', 'uHiAmt', 'uGrain', 'uVignette',
  'uGlow', 'uSoft', 'uLeak', 'uAberr', 'uHalftone', 'uScan', 'uPoster', 'uGeo', 'uSnow', 'uLights', 'uTime', 'uSmooth',
  'uGlints', 'uConfetti', 'uSpots', 'uFxA', 'uFxB',
  'uCss', 'uOvColor', 'uOvAt', 'uOvHow', 'uOvCentre',
] as const;

type Source = TexImageSource & CanvasImageSource;

export class FilterEngine {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private u: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
  private srcW = 1;
  private srcH = 1;
  private lastSrc: Source | null = null;

  constructor(canvas?: HTMLCanvasElement) {
    this.canvas = canvas ?? document.createElement('canvas');
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; });
    this.canvas.addEventListener('webglcontextrestored', () => this.init());
    this.init();
    if (!this.gl) this.ctx2d = this.canvas.getContext('2d');
  }

  /** True when real effects are available. False means the plain 2D fallback is in use. */
  get ok() { return !!this.gl; }

  private init() {
    const gl = this.canvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false,
    }) as WebGLRenderingContext | null;
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader error');
      return s;
    };
    try {
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link error');
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      for (const name of UNIFORMS) this.u[name] = gl.getUniformLocation(prog, name);
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.uniform1i(this.u.uTex!, 0);
      this.gl = gl;
    } catch (err) {
      console.error('[booth] effects engine failed to start', err);
      this.gl = null;
    }
  }

  /** Send a picture (video frame, photo or canvas) to the engine. */
  upload(src: Source, w: number, h: number) {
    this.srcW = Math.max(1, w);
    this.srcH = Math.max(1, h);
    this.lastSrc = src;
    const gl = this.gl;
    if (!gl) return;
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    } catch (err) {
      console.warn('[booth] could not read the picture', err);
    }
  }

  /** Draw the last uploaded picture at the given size with a look. It fills the size like object-fit: cover. */
  draw(ow: number, oh: number, p: LookParams, opts: DrawOpts = {}): HTMLCanvasElement {
    ow = Math.max(1, Math.round(ow));
    oh = Math.max(1, Math.round(oh));
    if (this.canvas.width !== ow || this.canvas.height !== oh) {
      this.canvas.width = ow;
      this.canvas.height = oh;
    }
    const sa = this.srcW / this.srcH;
    const oa = ow / oh;
    let sx = 1;
    let sy = 1;
    if (sa > oa) sx = oa / sa; else sy = sa / oa;

    const gl = this.gl;
    if (!gl) {
      const ctx = this.ctx2d;
      if (ctx && this.lastSrc) {
        const dw = ow / sx;
        const dh = oh / sy;
        ctx.save();
        if (opts.mirror) { ctx.translate(ow, 0); ctx.scale(-1, 1); }
        ctx.drawImage(this.lastSrc, (ow - dw) / 2, (oh - dh) / 2, dw, dh);
        ctx.restore();
      }
      return this.canvas;
    }

    const u = this.u;
    gl.viewport(0, 0, ow, oh);
    gl.uniform2f(u.uRes!, ow, oh);
    gl.uniform2f(u.uScale!, opts.mirror ? -sx : sx, sy);
    gl.uniform1f(u.uSeed!, (opts.seed ?? 0) % 289);
    gl.uniform1f(u.uAmount!, opts.amount ?? 1);
    gl.uniform1f(u.uExposure!, p.exposure);
    gl.uniform1f(u.uContrast!, p.contrast);
    gl.uniform1f(u.uSaturation!, p.saturation);
    gl.uniform1f(u.uTemp!, p.temp);
    gl.uniform1f(u.uTint!, p.tint);
    gl.uniform1f(u.uFade!, p.fade);
    gl.uniform1f(u.uBW!, p.bw);
    gl.uniform1f(u.uDuo!, p.duo);
    gl.uniform3fv(u.uDuoA!, p.duoA);
    gl.uniform3fv(u.uDuoB!, p.duoB);
    gl.uniform3fv(u.uShTint!, p.shTint);
    gl.uniform3fv(u.uHiTint!, p.hiTint);
    gl.uniform1f(u.uShAmt!, p.shAmt);
    gl.uniform1f(u.uHiAmt!, p.hiAmt);
    gl.uniform1f(u.uGrain!, p.grain);
    gl.uniform1f(u.uVignette!, p.vignette);
    gl.uniform1f(u.uGlow!, p.glow);
    gl.uniform1f(u.uSoft!, p.soft);
    gl.uniform1f(u.uLeak!, p.leak);
    gl.uniform1f(u.uAberr!, p.aberr);
    gl.uniform1f(u.uHalftone!, p.halftone);
    gl.uniform1f(u.uScan!, p.scan);
    gl.uniform1f(u.uPoster!, p.poster);
    gl.uniform1f(u.uGeo!, p.geo);
    gl.uniform1f(u.uSnow!, p.snow);
    gl.uniform1f(u.uLights!, p.lights);
    gl.uniform1f(u.uSmooth!, p.smooth);
    gl.uniform1f(u.uGlints!, p.glints);
    gl.uniform1f(u.uConfetti!, p.confetti);
    gl.uniform1f(u.uSpots!, p.spots);
    gl.uniform3fv(u.uFxA!, p.fxA);
    gl.uniform3fv(u.uFxB!, p.fxB);
    gl.uniformMatrix4fv(u.uCss!, false, packOps(p.css));
    const ov = packOverlays(p.overlays);
    gl.uniform4fv(u.uOvColor!, ov.colors);
    gl.uniform3fv(u.uOvAt!, ov.at);
    gl.uniform3fv(u.uOvHow!, ov.how);
    gl.uniform2fv(u.uOvCentre!, ov.centre);
    gl.uniform1f(u.uTime!, opts.time ?? ((opts.seed ?? 0) % 289) * 0.37);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return this.canvas;
  }

  render(src: Source, w: number, h: number, ow: number, oh: number, p: LookParams, opts?: DrawOpts) {
    this.upload(src, w, h);
    return this.draw(ow, oh, p, opts);
  }
}

/**
 * Prepare the effects while the guest is still on the first screen, so the camera screen opens without a pause.
 * The browser keeps the finished work and the real engines reuse it. It is checked only once it is done, so nothing freezes.
 */
export function warmUpEffects() {
  const gl = document.createElement('canvas').getContext('webgl');
  const done = gl?.getExtension('KHR_parallel_shader_compile');
  if (!gl || !done) return; // the engine then prepares itself on the camera screen
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  const check = () => {
    if (gl.isContextLost()) return;
    if (!gl.getProgramParameter(prog, done.COMPLETION_STATUS_KHR)) { setTimeout(check, 100); return; }
    gl.getProgramParameter(prog, gl.LINK_STATUS); // finishes the link, which is what stores it
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  setTimeout(check, 100);
}

let shared: FilterEngine | null = null;
/** One hidden engine shared by thumbnails, the studio preview and the final export. */
export function sharedEngine(): FilterEngine {
  if (!shared) shared = new FilterEngine();
  return shared;
}
