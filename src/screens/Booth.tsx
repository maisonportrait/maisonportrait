import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FilterEngine } from '../engine/filter';
import { DemoScene, grabFrame, setTorch, type Facing } from '../engine/camera';
import { beep, isMuted, setMuted, shutter, wakeSound } from '../engine/sound';
import { resolveLook } from '../config/looks';
import { LAYOUTS, getLayout } from '../config/layouts';
import { LookPicker } from '../ui/LookPicker';
import { LayoutIcon } from '../ui/LayoutIcon';
import { Wordmark } from './Landing';
import { IconBack, IconFlash, IconFlip, IconMute, IconSound, IconSpark, IconTimer } from '../ui/icons';
import type { Design } from '../types';

interface Props {
  stream: MediaStream | null;
  demo: boolean;
  facing: Facing;
  design: Design;
  patch: (p: Partial<Design>) => void;
  onFlip: () => void;
  onDone: (shots: HTMLCanvasElement[]) => void;
  onBack: () => void;
}

const TIMERS = [3, 5, 10];
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
/** How long the screen stays lit before the photo, so the camera has time to adjust to the light. */
const FLASH_HOLD = 650;

/**
 * 'light': the screen is lit, like the front flash on Snapchat. 'out': it fades after the photo.
 * 'blink': the short white blink that shows a photo was taken, with no flash.
 */
type Flash = 'off' | 'light' | 'out' | 'blink';

export function Booth({ stream, demo, facing, design, patch, onFlip, onDone, onBack }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frozen = useRef(false);
  const run = useRef(0);
  const scene = useMemo(() => (demo ? new DemoScene() : null), [demo]);

  const [timer, setTimer] = useState(3);
  const [flashOn, setFlashOn] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [shooting, setShooting] = useState(false);
  const [count, setCount] = useState(0);
  const [shotIndex, setShotIndex] = useState(0);
  const [flash, setFlash] = useState<Flash>('off');
  const [thumb, setThumb] = useState<HTMLCanvasElement | null>(null);

  const layout = getLayout(design.layoutId);
  const aspect = layout.slots[0].w / layout.slots[0].h;
  const mirror = !demo && facing === 'user';

  const params = useRef(resolveLook(design.lookId, design.amount, design.touches));
  params.current = resolveLook(design.lookId, design.amount, design.touches);
  const mirrorRef = useRef(mirror);
  mirrorRef.current = mirror;

  const source = useCallback(() => {
    if (scene) return { el: scene.canvas as CanvasImageSource & TexImageSource, w: scene.canvas.width, h: scene.canvas.height };
    const v = video.current;
    // A camera that was cut keeps its last frame, or a tiny black one, so check that it is still running.
    const live = (v?.srcObject as MediaStream | null)?.getVideoTracks()[0]?.readyState === 'live';
    if (v && live && v.readyState >= 2 && v.videoWidth > 2) return { el: v as CanvasImageSource & TexImageSource, w: v.videoWidth, h: v.videoHeight };
    return null;
  }, [scene]);

  // Connect the camera to the hidden video.
  useEffect(() => {
    const v = video.current;
    if (!v || !stream) return;
    v.srcObject = stream;
    v.play().catch(() => { /* starts on the next tap */ });
    return () => { v.srcObject = null; };
  }, [stream]);

  // Live preview: every frame goes through the same engine that makes the final photo.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const engine = new FilterEngine(el);
    let raf = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (frozen.current) return;
      scene?.draw(t);
      const s = source();
      if (!s) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.min(900, el.clientWidth * dpr);
      const ch = cw * (el.clientHeight / Math.max(1, el.clientWidth));
      if (cw < 2 || ch < 2) return;
      engine.render(s.el, s.w, s.h, cw, ch, params.current, { mirror: mirrorRef.current, seed: Math.floor(t / 90), time: (t / 1000) % 300 });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [scene, source]);

  // A small picture of the guest for the look previews, refreshed now and then.
  useEffect(() => {
    if (shooting) return;
    const make = () => {
      const s = source();
      if (!s) return;
      const c = document.createElement('canvas');
      c.width = 150;
      c.height = 200;
      const ctx = c.getContext('2d')!;
      const k = Math.max(c.width / s.w, c.height / s.h);
      if (mirrorRef.current) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
      ctx.drawImage(s.el, (c.width - s.w * k) / 2, (c.height - s.h * k) / 2, s.w * k, s.h * k);
      setThumb(c);
    };
    const first = window.setTimeout(make, 500);
    const every = window.setInterval(make, 2500);
    return () => { window.clearTimeout(first); window.clearInterval(every); };
  }, [shooting, source, facing]);

  useEffect(() => () => { run.current++; }, []);

  async function shoot() {
    if (shooting || !source()) return;
    wakeSound();
    const id = ++run.current;
    const alive = () => run.current === id;
    setShooting(true);
    const shots: HTMLCanvasElement[] = [];
    for (let i = 0; i < layout.shots; i++) {
      setShotIndex(i);
      for (let c = timer; c > 0; c--) {
        setCount(c);
        beep(c === 1);
        await sleep(1000);
        if (!alive()) return;
      }
      setCount(0);
      // The flash: the back camera's torch where the phone allows it, otherwise the whole screen
      // lights up warm white, held long enough for the camera to adjust before the photo.
      let lit: 'torch' | 'screen' | null = null;
      if (flashOn) {
        lit = facing === 'environment' && (await setTorch(stream, true)) ? 'torch' : 'screen';
        if (lit === 'screen') setFlash('light');
        await sleep(lit === 'torch' ? 450 : FLASH_HOLD);
        if (!alive()) { if (lit === 'torch') void setTorch(stream, false); return; }
      }
      // If the camera was cut, wait a moment for it to come back rather than save a black photo.
      let s = source();
      for (let w = 0; !s && w < 40; w++) {
        await sleep(100);
        if (!alive()) return;
        s = source();
      }
      if (!s) { cancel(); return; }
      shots.push(grabFrame(s.el, s.w, s.h, mirrorRef.current));
      frozen.current = true;
      shutter();
      if (lit === 'torch') void setTorch(stream, false);
      setFlash(lit === 'screen' ? 'out' : 'blink');
      await sleep(950);
      if (!alive()) return;
      frozen.current = false;
      setFlash('off');
    }
    onDone(shots);
  }

  function cancel() {
    run.current++;
    frozen.current = false;
    setShooting(false);
    setCount(0);
    setFlash('off');
    if (flashOn && facing === 'environment') void setTorch(stream, false);
  }

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) wakeSound();
  }

  return (
    <main className="booth">
      <header className="bar">
        <button type="button" className="icon-btn" onClick={() => { cancel(); onBack(); }} aria-label="Leave the booth"><IconBack /></button>
        <Wordmark small />
        <button type="button" className="icon-btn" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!muted}>
          {muted ? <IconMute /> : <IconSound />}
        </button>
      </header>

      <div className="vf-wrap">
        <div className={'vf' + (flashOn && !shooting ? ' is-flash' : '')} style={{ '--ar': aspect }}>
          <canvas ref={canvas} />
          <video ref={video} playsInline muted autoPlay />
          <i className="vf-corner tl" /><i className="vf-corner tr" /><i className="vf-corner bl" /><i className="vf-corner br" />
          {shooting && <div className="vf-top">{shotIndex + 1} / {layout.shots}</div>}
          {count > 0 && <div className="vf-count"><span key={`${shotIndex}-${count}`}>{count}</span></div>}
          {!shooting && <div className="vf-ready hand">{flashOn ? 'Flash on. The screen will light you up.' : 'Ready when you are.'}</div>}
          {shooting && count > 0 && <div className="vf-bottom">GET READY...</div>}
          {flash === 'blink' && <div className="vf-blink" />}
        </div>
      </div>

      {!shooting ? (
        <div className="booth-controls">
          <div className="booth-options">
            <div className="chips" role="radiogroup" aria-label="Print layout">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={l.id === layout.id}
                  aria-label={`${l.name}, ${l.hint}`}
                  title={l.name}
                  className={'chip chip-icon' + (l.id === layout.id ? ' is-on' : '')}
                  onClick={() => patch({ layoutId: l.id })}
                >
                  <LayoutIcon layout={l} size={26} />
                </button>
              ))}
            </div>
            <div className="chips">
              <button
                type="button"
                className={'chip' + (design.touches.smooth ? ' is-on' : '')}
                onClick={() => patch({ touches: { ...design.touches, smooth: !design.touches.smooth } })}
                aria-pressed={design.touches.smooth}
                aria-label="Soft skin"
              >
                <IconSpark /> Soft
              </button>
              <button type="button" className="chip" onClick={() => setTimer(TIMERS[(TIMERS.indexOf(timer) + 1) % TIMERS.length])} aria-label={`Countdown ${timer} seconds. Tap to change.`}>
                <IconTimer /> {timer}s
              </button>
              <button type="button" className={'chip chip-flash' + (flashOn ? ' is-on' : '')} onClick={() => setFlashOn(!flashOn)} aria-pressed={flashOn} aria-label="Flash">
                <IconFlash />
              </button>
            </div>
          </div>
          <LookPicker thumb={thumb} value={design.lookId} occasionId={design.occasionId} onChange={(lookId) => patch({ lookId })} />
          <div className="shutter-row">
            <span className="icon-btn is-ghost" />
            <button type="button" className="shutter" onClick={shoot} aria-label={`Take ${layout.shots} ${layout.shots === 1 ? 'photo' : 'photos'}`}><i /></button>
            {demo
              ? <span className="icon-btn is-ghost" />
              : <button type="button" className="icon-btn is-ring" onClick={onFlip} aria-label="Switch camera"><IconFlip /></button>}
          </div>
        </div>
      ) : (
        <div className="booth-controls is-shooting">
          <div className="dots" aria-hidden>
            {Array.from({ length: layout.shots }, (_, i) => <i key={i} className={i < shotIndex || (i === shotIndex && count === 0) ? 'is-done' : i === shotIndex ? 'is-now' : ''} />)}
          </div>
          <button type="button" className="link-caps" onClick={cancel}>CANCEL</button>
        </div>
      )}
      {(flash === 'light' || flash === 'out') && <div className={'screen-flash' + (flash === 'out' ? ' is-out' : '')} aria-hidden />}
    </main>
  );
}
