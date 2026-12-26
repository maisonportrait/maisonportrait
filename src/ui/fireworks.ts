// Real fireworks for the New Year booth. Rockets shoot up on the right and the left of the booth and
// burst into gold sparks that droop, twinkle and fade. One canvas behind the page, so the booth and
// her logo stand in front of the fireworks. It rests while the tab is hidden, and shows two bursts
// standing still for people who ask their phone for less motion.

const TAU = Math.PI * 2;
/** How often a spark's trail takes a new point, in seconds, whatever the screen's refresh rate. */
const STEP = 1 / 40;
const MAX_SPARKS = 900;

interface Spark {
  x: number; y: number; vx: number; vy: number;
  age: number; life: number;
  /** air drag per second, and gravity in pixels per second per second */
  drag: number; fall: number;
  size: number; color: string; flicker: boolean;
  trail: number[]; keep: number; clock: number;
}
interface Rocket { x0: number; y0: number; x1: number; y1: number; t: number; dur: number; willow: boolean; trail: number[]; clock: number }
interface Flash { x: number; y: number; r: number; age: number }
/** Where the left-hand fireworks go off; the right-hand ones mirror them. */
interface Zone { x: [number, number]; y: [number, number]; x0: number; y0: number; wide: boolean }

const GOLDS = ['#FFE7A8', '#F2C65A', '#FFD98A'];
const WILLOW = '#E9B955';
const WHITE_HOT = '#FFF8EA';

const rnd = Math.random;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Starts the fireworks on `canvas`. Returns the function that stops them. */
export function startFireworks(canvas: HTMLCanvasElement): () => void {
  const maybe = canvas.getContext('2d');
  if (!maybe) return () => {};
  const ctx: CanvasRenderingContext2D = maybe;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0;
  let H = 0;
  let R = 70;
  let dpr = 1;
  let sparks: Spark[] = [];
  let rockets: Rocket[] = [];
  let flashes: Flash[] = [];

  /** The free sky beside the booth, measured from the page each time a rocket goes up. */
  function zone(): Zone {
    const page = canvas.parentElement;
    const box = canvas.getBoundingClientRect();
    const booth = page?.querySelector('.facade')?.getBoundingClientRect();
    const body = page?.querySelector('.facade-body')?.getBoundingClientRect();
    const step = page?.querySelector('.facade-step')?.getBoundingClientRect();
    const top = booth ? booth.top - box.top : H * 0.34;
    const left = booth ? Math.max(0, booth.left - box.left) : 0;
    const floor = step ? Math.min(H, step.top - box.top) : H;
    if (left > R * 2.2) {
      // A wide screen: the fireworks go off in the open sky beside the booth.
      const h = booth ? booth.height : H;
      return { wide: true, x: [Math.max(R, left - R * 2.2), left - R * 0.8], y: [H * 0.12, Math.min(H * 0.5, top + h * 0.4)], x0: 0, y0: floor };
    }
    // A phone: they burst high on each side of her logo, from rockets that climb beside the booth.
    const hi = Math.max(R * 1.3, top - R * 0.25);
    const edge = body ? Math.max(0, body.left - box.left) : 0;
    return { wide: false, x: [W * 0.09, W * 0.16], y: [Math.min(R * 0.9, hi - 20), hi], x0: booth ? Math.max(4, edge / 2) : W * 0.06, y0: floor };
  }

  function launch(right: boolean) {
    const z = zone();
    let x1 = lerp(z.x[0], z.x[1], rnd());
    const y1 = lerp(z.y[0], z.y[1], rnd());
    let x0 = z.wide ? x1 + (rnd() - 0.5) * R * 0.5 : z.x0;
    const y0 = Math.max(z.y0, y1 + R);
    if (right) { x1 = W - x1; x0 = W - x0; }
    const dur = clamp(Math.hypot(x1 - x0, y0 - y1) / 560, 0.55, 1.2);
    rockets.push({ x0, y0, x1, y1, t: 0, dur, willow: rnd() < 0.4, trail: [], clock: 0 });
  }

  /** A shell bursting: a round of sparks, or a gold willow whose long tails droop. */
  function burst(x: number, y: number, willow: boolean) {
    flashes.push({ x, y, r: R * 0.9, age: 0 });
    const n = willow ? 48 : 70;
    const color = willow ? WILLOW : GOLDS[Math.floor(rnd() * GOLDS.length)];
    const drag = willow ? 1.6 : 2.7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.1;
      const shell = rnd() < 0.7 ? 0.84 + rnd() * 0.16 : 0.3 + rnd() * 0.54;
      const v = R * drag * shell;
      sparks.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0,
        life: willow ? 2.2 + rnd() * 0.8 : 1.1 + rnd() * 0.5,
        drag, fall: willow ? 50 : 78,
        size: willow ? 1.25 : 1.35 + rnd() * 0.5,
        color: !willow && rnd() < 0.18 ? WHITE_HOT : color,
        flicker: !willow && rnd() < 0.5,
        trail: [x, y], keep: willow ? 14 : 5, clock: 0,
      });
    }
  }

  function remember(trail: number[], keep: number, x: number, y: number) {
    trail.push(x, y);
    if (trail.length > keep * 2) trail.splice(0, 2);
  }

  function step(dt: number) {
    for (const r of rockets) {
      r.t += dt / r.dur;
      const p = Math.min(1, r.t);
      const x = lerp(r.x0, r.x1, p);
      const y = lerp(r.y0, r.y1, 1 - (1 - p) * (1 - p));
      r.clock += dt;
      if (r.clock >= STEP) { r.clock = 0; remember(r.trail, 6, x, y); }
      // A few sparks fall from the rocket as it climbs.
      if (rnd() < dt * 30) {
        sparks.push({ x, y, vx: (rnd() - 0.5) * 30, vy: 20 + rnd() * 40, age: 0, life: 0.3 + rnd() * 0.2, drag: 3, fall: 120, size: 0.9, color: '#FFD58A', flicker: false, trail: [x, y], keep: 2, clock: 0 });
      }
      if (p >= 1) burst(r.x1, r.y1, r.willow);
    }
    rockets = rockets.filter((r) => r.t < 1);
    for (const s of sparks) {
      s.age += dt;
      const d = Math.exp(-s.drag * dt);
      s.vx *= d;
      s.vy = s.vy * d + s.fall * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.clock += dt;
      if (s.clock >= STEP) { s.clock = 0; remember(s.trail, s.keep, s.x, s.y); }
    }
    sparks = sparks.filter((s) => s.age < s.life);
    for (const f of flashes) f.age += dt;
    flashes = flashes.filter((f) => f.age < 0.32);
  }

  function line(trail: number[], x: number, y: number) {
    ctx.beginPath();
    ctx.moveTo(trail[0], trail[1]);
    for (let i = 2; i < trail.length; i += 2) ctx.lineTo(trail[i], trail[i + 1]);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const f of flashes) {
      const a = 0.42 * (1 - f.age / 0.32);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(255, 220, 150, ${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    for (const r of rockets) {
      const p = Math.min(1, r.t);
      const x = lerp(r.x0, r.x1, p);
      const y = lerp(r.y0, r.y1, 1 - (1 - p) * (1 - p));
      if (r.trail.length) {
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = '#F2C65A';
        ctx.lineWidth = 1.6;
        line(r.trail, x, y);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#FFF3D6';
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, TAU);
      ctx.fill();
    }
    for (const s of sparks) {
      const p = s.age / s.life;
      let a = p < 0.55 ? 1 : (1 - p) / 0.45;
      if (s.flicker && p > 0.5 && rnd() < 0.4) a *= 0.2;
      ctx.globalAlpha = a * 0.55;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size * 0.8;
      line(s.trail, s.x, s.y);
      ctx.globalAlpha = a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, TAU);
      ctx.fill();
    }
  }

  /** Less motion: two bursts, one on each side, held at their fullest. */
  function drawStill() {
    sparks = [];
    rockets = [];
    const z = zone();
    const x = (z.x[0] + z.x[1]) / 2;
    const y = (z.y[0] + z.y[1]) / 2;
    burst(x, y, false);
    burst(W - x, y + R * 0.3, false);
    for (let i = 0; i < 20; i++) step(0.02);
    flashes = [];
    for (const s of sparks) s.flicker = false;
    draw();
  }

  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    R = clamp(W * 0.21, 60, 124);
    if (still) drawStill();
  }

  let raf = 0;
  let last = 0;
  let wait = 0.3;
  let right = false;
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    wait -= dt;
    if (wait <= 0 && W > 0) {
      if (sparks.length < MAX_SPARKS) {
        if (rnd() < 0.2) { launch(false); launch(true); } else { launch(right); right = !right; }
      }
      wait = 0.9 + rnd() * 0.7;
    }
    step(dt);
    draw();
  }
  function play() {
    if (still || raf || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  const onVisible = () => (document.hidden ? pause() : play());

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  document.addEventListener('visibilitychange', onVisible);
  play();
  return () => {
    pause();
    ro.disconnect();
    document.removeEventListener('visibilitychange', onVisible);
  };
}
