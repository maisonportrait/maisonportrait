// Small booth sounds, made in the browser so there are no audio files to load.
let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem('mp-muted') === '1';
} catch {
  /* private mode */
}

export const isMuted = () => muted;

export function setMuted(v: boolean) {
  muted = v;
  try { localStorage.setItem('mp-muted', v ? '1' : '0'); } catch { /* ignore */ }
}

/** Must be called from a tap, or phones keep the sound off. */
export function wakeSound() {
  if (muted) return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function beep(high = false) {
  if (muted || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = high ? 1320 : 880;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.16);
}

export function shutter() {
  try { navigator.vibrate?.(30); } catch { /* not supported */ }
  if (muted || !ctx) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.09);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const click = (at: number, vol: number) => {
    const src = ctx!.createBufferSource();
    const gain = ctx!.createGain();
    src.buffer = buf;
    gain.gain.value = vol;
    src.connect(gain).connect(ctx!.destination);
    src.start(at);
  };
  click(t, 0.3);
  click(t + 0.08, 0.2);
}
