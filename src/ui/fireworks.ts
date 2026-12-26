// Real fireworks for the New Year booth: round bursts of sparkling gold that go off on the right and
// the left at the same moment, mirrored, so the booth stays square in the middle. No rockets and no
// streaks: every spark is a glowing dot that flies out, slows, drops a little, twinkles and fades.
// On a phone nothing is drawn beside the booth, only in the sky above it. One canvas behind the page,
// so the booth and her logo stand in front. It rests while the tab is hidden, and shows the bursts
// standing still for people who ask their phone for less motion.

const TAU = Math.PI * 2;
const MAX_SPARKS = 900;

interface Spark {
  x: number; y: number; vx: number; vy: number;
  age: number; life: number;
  /** air drag per second, and gravity in pixels per second per second */
  drag: number; fall: number;
  size: number; color: string; flicker: boolean;
}
interface Flash { x: number; y: number; r: number; age: number }
/** Where the left-hand fireworks go off (the right-hand ones mirror them), and how far down they may show. */
interface Zone { x: [number, number]; y: [number, number]; floor: number }

const GOLDS = ['#FFE7A8', '#F2C65A', '#FFD98A'];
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
  let floor = Infinity;
  let sparks: Spark[] = [];
  let flashes: Flash[] = [];

  /** The free sky beside the booth, measured from the page each time a pair goes off. */
  function zone(): Zone {
    const page = canvas.parentElement;
    const box = canvas.getBoundingClientRect();
    const booth = page?.querySelector('.facade')?.getBoundingClientRect();
    const top = booth ? booth.top - box.top : H * 0.34;
    const left = booth ? Math.max(0, booth.left - box.left) : 0;
    if (left > R * 2.2) {
      // A wide screen: the fireworks go off in the open sky beside the booth.
      const h = booth ? booth.height : H;
      return { x: [Math.max(R, left - R * 2.2), left - R * 0.8], y: [H * 0.12, Math.min(H * 0.5, top + h * 0.4)], floor: H };
    }
    // A phone: high on each side of her logo, and never down the sides of the booth.
    const hi = Math.max(R * 1.3, top - R * 0.35);
    return { x: [W * 0.1, W * 0.17], y: [Math.min(R * 0.9, hi - 20), hi], floor: booth ? top + 6 : H };
  }

  /** One round shell: gold sparks in a ring, a few filling the middle, some white-hot. */
  function shell(x: number, y: number): Spark[] {
    const out: Spark[] = [];
    const n = 84;
    const color = GOLDS[Math.floor(rnd() * GOLDS.length)];
    const drag = 2.7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.1;
      const ring = rnd() < 0.62 ? 0.85 + rnd() * 0.15 : 0.15 + Math.sqrt(rnd()) * 0.68;
      const v = R * drag * ring;
      out.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0,
        life: 1.1 + rnd() * 0.5, drag, fall: 60,
        size: 1.5 + rnd() * 0.7,
        color: rnd() < 0.2 ? WHITE_HOT : color,
        flicker: rnd() < 0.55,
      });
    }
    // Now and then a small white ring inside the gold one.
    if (rnd() < 0.4) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        const v = R * drag * 0.45;
        out.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.9 + rnd() * 0.3, drag, fall: 60, size: 1.3, color: WHITE_HOT, flicker: true });
      }
    }
    return out;
  }

  /** A burst on the left and its mirror on the right, at the same moment. */
  function pair() {
    const z = zone();
    floor = z.floor;
    const x = lerp(z.x[0], z.x[1], rnd());
    const y = lerp(z.y[0], z.y[1], rnd());
    const left = shell(x, y);
    const right = left.map((s) => ({ ...s, x: W - s.x, vx: -s.vx }));
    sparks.push(...left, ...right);
    flashes.push({ x, y, r: R * 0.9, age: 0 }, { x: W - x, y, r: R * 0.9, age: 0 });
  }

  function step(dt: number) {
    for (const s of sparks) {
      s.age += dt;
      const d = Math.exp(-s.drag * dt);
      s.vx *= d;
      s.vy = s.vy * d + s.fall * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    sparks = sparks.filter((s) => s.age < s.life);
    for (const f of flashes) f.age += dt;
    flashes = flashes.filter((f) => f.age < 0.32);
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, Math.min(H, floor));
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (const f of flashes) {
      const a = 0.42 * (1 - f.age / 0.32);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `rgba(255, 220, 150, ${a.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    for (const s of sparks) {
      const p = s.age / s.life;
      let a = p < 0.5 ? 1 : (1 - p) / 0.5;
      if (s.flicker && p > 0.45 && rnd() < 0.4) a *= 0.2;
      ctx.fillStyle = s.color;
      // A soft glow round each spark, then the spark itself.
      ctx.globalAlpha = a * 0.22;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 2.8, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Less motion: one pair of bursts held at their fullest. */
  function drawStill() {
    sparks = [];
    flashes = [];
    pair();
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
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    wait -= dt;
    if (wait <= 0 && W > 0) {
      if (sparks.length < MAX_SPARKS) pair();
      wait = 1.1 + rnd() * 0.6;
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
