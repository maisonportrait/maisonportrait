// A look-over page for whoever maintains the booth. It is not linked from anywhere.
//   ?sheet=occasions                 every occasion card on every paper
//   ?sheet=occasions&only=birthday   one occasion, bigger (or several: only=birthday,christmas)
//   ?sheet=papers                    the everyday papers
//   ?sheet=motion               three frames of every GIF template
//   ?sheet=stickers             every sticker
// Add &layout=instant (or strip3) and &look=paris to change the sample.
import { useEffect, useMemo, useRef, useState } from 'react';
import { DemoScene, grabFrame } from '../engine/camera';
import { onAssetReady, preloadAssets, printSize, renderStrip, stickerSrc } from '../engine/compose';
import { TEMPLATES, previewFrames } from '../engine/motion';
import { FRAMES } from '../config/frames';
import { NO_TOUCHES } from '../config/looks';
import { getLayout } from '../config/layouts';
import { EVERYDAY, OCCASIONS } from '../config/occasions';
import { PACKS, STICKERS } from '../config/stickers';
import type { Design, Session } from '../types';

function Print({ session, design, width, tick }: { session: Session; design: Design; width: number; tick: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pw = printSize(design).w;
  useEffect(() => {
    if (ref.current) renderStrip(session, design, { scale: (width * 2) / pw, target: ref.current });
  }, [session, design, width, pw, tick]);
  return <canvas ref={ref} style={{ width, height: 'auto', display: 'block', boxShadow: '0 6px 16px rgba(40,25,15,.2)' }} />;
}

function Frames({ session, design, id, tick }: { session: Session; design: Design; id: string; tick: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.replaceChildren(...previewFrames(session, design, id, [0, 0.34, 0.67]).map((c) => {
      c.style.width = '150px';
      c.style.height = 'auto';
      return c;
    }));
  }, [session, design, id, tick]);
  return <div ref={ref} style={{ display: 'flex', gap: 6 }} />;
}

export function Sheet({ mode, now }: { mode: string; now: Date }) {
  const q = new URLSearchParams(window.location.search);
  const layoutId = q.get('layout') ?? 'strip3';
  const lookId = q.get('look') ?? 'color';
  const only = q.get('only');
  const occasionForMotion = q.get('occasion') ?? EVERYDAY;
  const [tick, setTick] = useState(0);

  useEffect(() => {
    void preloadAssets();
    return onAssetReady(() => setTick((n) => n + 1));
  }, []);

  const session = useMemo<Session>(() => {
    const scene = new DemoScene();
    const shots = [0, 900, 1900, 2800].map((t) => { scene.draw(t); return grabFrame(scene.canvas, scene.canvas.width, scene.canvas.height, false); });
    return { id: 1, shots, takenAt: now };
  }, [now]);

  const base: Design = { lookId, amount: 1, touches: NO_TOUCHES, layoutId, occasionId: EVERYDAY, frameId: 'creme', caption: '', showDate: true, stickers: [] };
  const wide = getLayout(layoutId).w > 1500;
  const width = Number(q.get('w')) || (only ? (wide ? 520 : 250) : wide ? 300 : 150);
  const label = { font: '12px Jost, sans-serif', letterSpacing: '.06em', margin: '0 0 6px' } as const;

  return (
    <main style={{ padding: 24, background: '#EEE5D6', minHeight: '100dvh' }}>
      {mode === 'occasions' && OCCASIONS.filter((o) => !only || only.split(',').includes(o.id)).map((o) => (
        <section key={o.id} style={{ marginBottom: 28 }}>
          <h2 style={{ font: '500 16px Jost, sans-serif', margin: '0 0 10px' }}>
            {o.name} <span className="ar" lang="ar" dir="rtl" style={{ marginInline: 8 }}>{o.nameAr}</span>
            <small style={{ fontWeight: 400, color: '#7B7166' }}>{o.when}{o.inSeason(now) ? ' (running today)' : ''}</small>
          </h2>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {o.papers.map((p) => (
              <div key={p.id}>
                <p style={label}>{p.name}</p>
                <Print session={session} design={{ ...base, occasionId: o.id, frameId: p.id }} width={width} tick={tick} />
              </div>
            ))}
          </div>
        </section>
      ))}

      {mode === 'papers' && (
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {FRAMES.map((p) => (
            <div key={p.id}>
              <p style={label}>{p.name}</p>
              <Print session={session} design={{ ...base, frameId: p.id }} width={width} tick={tick} />
            </div>
          ))}
        </div>
      )}

      {mode === 'motion' && (
        <div style={{ display: 'flex', gap: 26, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {TEMPLATES.map((t) => {
            const occ = OCCASIONS.find((o) => o.id === occasionForMotion);
            return (
              <div key={t.id}>
                <p style={label}>{t.name}</p>
                <Frames session={session} design={{ ...base, occasionId: occ?.id ?? EVERYDAY, frameId: occ?.papers[0].id ?? 'creme' }} id={t.id} tick={tick} />
              </div>
            );
          })}
        </div>
      )}

      {mode === 'stickers' && PACKS.map((pack) => (
        <section key={pack.id} style={{ marginBottom: 22 }}>
          <h2 style={{ font: '500 16px Jost, sans-serif', margin: '0 0 10px' }}>{pack.name}</h2>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {STICKERS.filter((s) => s.pack === pack.id).map((s) => (
              <figure key={s.id} style={{ margin: 0, width: 92, textAlign: 'center', font: '11px Jost, sans-serif' }}>
                <div style={{ height: 84, display: 'grid', placeItems: 'center', background: '#F6F1E8', border: '1px solid #D3C7B3' }}>
                  <img src={stickerSrc(s.id, '#7A1626') ?? ''} alt="" style={{ width: 62, height: 62, objectFit: 'contain' }} />
                </div>
                <figcaption style={{ marginTop: 4 }}>{s.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
