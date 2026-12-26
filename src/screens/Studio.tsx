import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { cardShot, isArabic, onAssetReady, printSize, renderStrip, stickerSrc, textAspect } from '../engine/compose';
import { LOOKS, lookOffered, type Touches } from '../config/looks';
import { LAYOUTS, getLayout } from '../config/layouts';
import type { Frame } from '../config/frames';
import { EMOJI_GROUPS, EVERYDAY, WORDS_AR, WORDS_EN, emojiOk, firstPrintPaper, getFrame, getOccasion, orderedOccasions, papersFor, visibleOccasions } from '../config/occasions';
import { PACKS, STICKERS, STICKER_COLORS, TRAY_PACKS, getSticker } from '../config/stickers';
import { LookPicker } from '../ui/LookPicker';
import { LayoutIcon } from '../ui/LayoutIcon';
import { ShareSheet } from './ShareSheet';
import { IconDownload, IconRetake, IconSpark, IconTrash, IconTurn } from '../ui/icons';
import type { Design, EventInfo, Session, Sticker } from '../types';

export type Tab = 'occasion' | 'looks' | 'layout' | 'paper' | 'stickers' | 'finish';
const TABS: { id: Tab; label: string }[] = [
  { id: 'occasion', label: 'Occasion' },
  { id: 'looks', label: 'Looks' },
  { id: 'layout', label: 'Layout' },
  { id: 'paper', label: 'Paper' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'finish', label: 'Finish' },
];

type Tray = 'art' | 'emoji' | 'words';
const TRAYS: { id: Tray; label: string }[] = [
  { id: 'art', label: 'Stickers' },
  { id: 'emoji', label: 'Emoji' },
  { id: 'words', label: 'Words' },
];

interface Props {
  session: Session;
  design: Design;
  patch: (p: Partial<Design>) => void;
  event: EventInfo | null;
  now: Date;
  /** The occasion from the link (/liwa), shown first everywhere. */
  pinned: string | null;
  startTab: Tab;
  /** Offer the keychain from the shop once the guest has saved her photos. */
  shop: boolean;
  onRetake: () => void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
const uid = () => Math.random().toString(36).slice(2, 9);
const CREAM = '#F6F1E8';

/** Split typed text into whole emoji, so a flag or a family is never cut in half. */
function graphemes(text: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new () => { segment: (t: string) => Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg().segment(text), (s) => s.segment) : Array.from(text);
}

/** The small tile for a paper. A card shows itself, drawn with the guest's photo (`card`). */
function swatch(f: Frame, card?: string): CSSProperties {
  if (card) return { backgroundColor: f.bg, backgroundImage: `url(${card})`, backgroundSize: 'cover', backgroundPosition: 'center' };
  if (f.image) return { backgroundColor: f.bg, backgroundImage: `url(${f.image.replace('/papers/', '/papers/thumbs/')})`, backgroundSize: 'cover', backgroundPosition: 'center' };
  const c = f.patternColor ?? f.accent ?? f.ink;
  if (f.pattern === 'stripes') return { background: `repeating-linear-gradient(90deg, ${f.bg} 0 6px, ${c}99 6px 7.5px)` };
  if (f.pattern === 'gingham') {
    return {
      backgroundColor: f.bg,
      backgroundImage: `linear-gradient(90deg, ${c}40 50%, transparent 50%), linear-gradient(${c}40 50%, transparent 50%)`,
      backgroundSize: '12px 12px',
    };
  }
  if (f.pattern === 'dots') return { backgroundColor: f.bg, backgroundImage: `radial-gradient(${c}99 24%, transparent 27%)`, backgroundSize: '11px 11px' };
  if (f.pattern === 'stars' || f.pattern === 'snow') {
    return {
      backgroundColor: f.bg,
      backgroundImage: `radial-gradient(${c} 12%, transparent 15%), radial-gradient(${c} 9%, transparent 12%)`,
      backgroundSize: '17px 19px, 23px 13px',
      backgroundPosition: '2px 3px, 9px 8px',
    };
  }
  if (f.pattern === 'confetti' && f.palette) {
    const [a, b, d] = f.palette;
    return {
      backgroundColor: f.bg,
      backgroundImage: `radial-gradient(${a} 14%, transparent 17%), radial-gradient(${b} 12%, transparent 15%), radial-gradient(${d ?? a} 10%, transparent 13%)`,
      backgroundSize: '19px 21px, 23px 17px, 15px 25px',
      backgroundPosition: '2px 3px, 11px 9px, 6px 15px',
    };
  }
  if (f.pattern === 'geo') return { backgroundColor: f.bg, backgroundImage: `linear-gradient(45deg, ${c}30 25%, transparent 25% 75%, ${c}30 75%)`, backgroundSize: '12px 12px' };
  return { background: f.bg };
}

export function Studio({ session, design, patch, event, now, pinned, startTab, shop, onRetake }: Props) {
  const [tab, setTab] = useState<Tab>(startTab);
  const [tray, setTray] = useState<Tray>('art');
  const [selected, setSelected] = useState<string | null>(null);
  const [ink, setInk] = useState(STICKER_COLORS[1].value);
  const [word, setWord] = useState('');
  const [emoji, setEmoji] = useState('');
  const [sharing, setSharing] = useState(false);
  const [stage, setStage] = useState({ w: 320, h: 420 });
  const [assets, setAssets] = useState(0);

  const stageEl = useRef<HTMLDivElement>(null);
  const printEl = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const layout = getLayout(design.layoutId);
  const frame = getFrame(design.frameId);
  const card = frame.card ? frame : null;
  const size = printSize(design);
  const occasion = getOccasion(design.occasionId);
  const occasions = useMemo(() => orderedOccasions(now, pinned), [now, pinned]);
  const trayOccasions = useMemo(() => visibleOccasions(pinned), [pinned]);
  const papers = papersFor(design.occasionId);

  // Tall strips are shown bigger while decorating, so stickers are easy to place.
  const ar = size.w / size.h;
  const fitW = Math.max(70, Math.min(stage.w - 40, (stage.h - 32) * ar));
  const decorating = tab === 'stickers';
  const printW = Math.round(decorating ? Math.max(fitW, Math.min(stage.w - 72, 290)) : fitW);
  // Draw the preview at the size it is shown, so it stays sharp and fast on any phone.
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const scale = Math.min(1, Math.max(260, printW * dpr) / size.w);

  useEffect(() => onAssetReady(() => setAssets((n) => n + 1)), []);

  useEffect(() => {
    const el = stageEl.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Redraw the print whenever a choice changes.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (canvas.current) renderStrip(session, design, { scale, target: canvas.current, event });
    });
    return () => cancelAnimationFrame(raf);
  }, [session, design, event, scale, assets]);

  // The look previews use the guest's first photo.
  const thumb = useMemo(() => {
    const shot = session.shots[0];
    if (!shot) return null;
    const c = document.createElement('canvas');
    c.width = 150;
    c.height = 200;
    const k = Math.max(c.width / shot.width, c.height / shot.height);
    c.getContext('2d')!.drawImage(shot, (c.width - shot.width * k) / 2, (c.height - shot.height * k) / 2, shot.width * k, shot.height * k);
    return c;
  }, [session]);

  // Small copies of each photo, for choosing which one goes on a card.
  const shotThumbs = useMemo(() => session.shots.map((shot) => {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 128;
    const k = Math.max(c.width / shot.width, c.height / shot.height);
    c.getContext('2d')!.drawImage(shot, (c.width - shot.width * k) / 2, (c.height - shot.height * k) / 2, shot.width * k, shot.height * k);
    return c.toDataURL('image/jpeg', 0.8);
  }), [session]);

  // The card tiles in Paper show the card itself, with the guest's photo in it.
  const cardTiles = useMemo(() => {
    const out: Record<string, string> = {};
    if (tab !== 'paper') return out;
    for (const f of papers) {
      if (!f.card) continue;
      const k = 150 / printSize({ ...design, frameId: f.id }).w;
      out[f.id] = renderStrip(session, { ...design, frameId: f.id, stickers: [] }, { scale: k }).toDataURL('image/jpeg', 0.85);
    }
    return out;
    // Only what changes the cards' look: the photo, the look and the papers on offer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, papers, session, design.lookId, design.amount, design.touches, design.cardShot, assets]);

  const setStickers = (stickers: Sticker[]) => patch({ stickers });
  const update = (id: string, p: Partial<Sticker>) => setStickers(design.stickers.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const current = design.stickers.find((s) => s.id === selected) ?? null;

  function chooseOccasion(id: string) {
    if (id === design.occasionId) return;
    patch({ occasionId: id, frameId: papersFor(id)[0].id });
  }

  function spot() {
    const sr = stageEl.current?.getBoundingClientRect();
    const pr = printEl.current?.getBoundingClientRect();
    const y = sr && pr ? (sr.top + sr.height / 2 - pr.top) / pr.height : 0.4;
    // Scatter new pieces around the middle of what the guest can see, so they do not pile up.
    const jx = pr ? Math.min(0.3, 70 / pr.width) : 0.2;
    const jy = pr ? Math.min(0.3, 90 / pr.height) : 0.05;
    return { x: clamp(0.5 + (Math.random() - 0.5) * 2 * jx, 0.12, 0.88), y: clamp(y + (Math.random() - 0.5) * 2 * jy, 0.05, 0.95) };
  }

  function add(st: Omit<Sticker, 'id' | 'x' | 'y'>) {
    const made: Sticker = { ...st, id: uid(), ...spot() };
    setStickers([...design.stickers, made]);
    setSelected(made.id);
  }

  function addArt(id: string) {
    const def = getSticker(id);
    if (!def) return;
    add({
      kind: 'art', ref: id, color: def.fixed ? '' : ink, aspect: def.aspect,
      size: clamp((360 / size.w) * clamp(Math.sqrt(def.aspect), 0.7, 1.5), 0.06, 0.6),
      rot: Math.round((Math.random() - 0.5) * 20),
    });
  }

  function addWord(text: string) {
    const clean = text.trim().slice(0, 28);
    if (!clean) return;
    const aspect = textAspect(clean);
    add({ kind: 'text', ref: clean, color: ink, aspect, size: clamp((150 * aspect) / size.w, 0.12, 0.86), rot: Math.round((Math.random() - 0.5) * 12) });
    setWord('');
  }

  function addEmoji(text: string) {
    const clean = graphemes(text.trim()).filter((g) => g.trim()).slice(0, 3).join('');
    if (!clean) return;
    const aspect = textAspect(clean, 'emoji');
    add({ kind: 'emoji', ref: clean, color: '', aspect, size: clamp((210 * aspect) / size.w, 0.06, 0.8), rot: Math.round((Math.random() - 0.5) * 16) });
    setEmoji('');
  }

  /** A layout prints all the photos, so picking one while on a one-photo card moves to a paper for prints. */
  function chooseLayout(id: string) {
    patch(card ? { layoutId: id, frameId: firstPrintPaper(design.occasionId).id } : { layoutId: id });
  }

  /** Scroll the tray so a group starts at the left (or the top, where the tray wraps). */
  function jumpTo(index: number) {
    const el = document.getElementById(`tray-${tray}-${index}`);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest', inline: 'start' });
  }

  function chooseInk(value: string) {
    setInk(value);
    if (!current) return;
    if (current.kind === 'text' || (current.kind === 'art' && !getSticker(current.ref)?.fixed)) update(current.id, { color: value });
  }

  function remove(id: string) {
    setStickers(design.stickers.filter((s) => s.id !== id));
    setSelected(null);
  }

  function drag(e: RPointerEvent, st: Sticker, mode: 'move' | 'turn') {
    e.preventDefault();
    e.stopPropagation();
    setSelected(st.id);
    const rect = printEl.current!.getBoundingClientRect();
    const cx = rect.left + st.x * rect.width;
    const cy = rect.top + st.y * rect.height;
    const sx = e.clientX;
    const sy = e.clientY;
    const a0 = Math.atan2(sy - cy, sx - cx);
    const d0 = Math.max(10, Math.hypot(sx - cx, sy - cy));
    const others = design.stickers;
    const move = (ev: PointerEvent) => {
      const p: Partial<Sticker> = mode === 'move'
        ? { x: clamp(st.x + (ev.clientX - sx) / rect.width, 0, 1), y: clamp(st.y + (ev.clientY - sy) / rect.height, 0, 1) }
        : {
          rot: st.rot + ((Math.atan2(ev.clientY - cy, ev.clientX - cx) - a0) * 180) / Math.PI,
          size: clamp((st.size * Math.hypot(ev.clientX - cx, ev.clientY - cy)) / d0, 0.05, 1.6),
        };
      setStickers(others.map((s) => (s.id === st.id ? { ...s, ...p } : s)));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function surprise() {
    const looks = LOOKS.filter((l) => l.id !== design.lookId && lookOffered(l, design.occasionId, ''));
    const touches: Touches = {
      grain: pick([0, 0, 1, 2] as const), leak: Math.random() < 0.25, vignette: Math.random() < 0.3,
      glow: Math.random() < 0.2, stamp: Math.random() < 0.25, smooth: design.touches.smooth,
    };
    const others = papers.filter((f) => f.id !== design.frameId);
    patch({ lookId: pick(looks).id, amount: 1, frameId: others.length ? pick(others).id : design.frameId, touches });
  }

  const touch = (p: Partial<Touches>) => patch({ touches: { ...design.touches, ...p } });

  // The owner's order in every tray: Christmas, then Birthday, then New Year, then everything else.
  // A guest from an event link (/liwa) sees that event first.
  const artGroups = [
    ...trayOccasions.map((o) => ({ name: o.name, ids: o.stickers.filter((id) => getSticker(id)) })),
    ...PACKS.filter((p) => TRAY_PACKS.includes(p.id)).map((p) => ({ name: p.name, ids: STICKERS.filter((s) => s.pack === p.id).map((s) => s.id) })),
  ];
  const emojiGroups = [
    ...trayOccasions.map((o) => ({ name: o.name, items: o.emoji })),
    ...EMOJI_GROUPS,
  ].map((g) => ({ ...g, items: g.items.filter(emojiOk) }));
  const wordGroups = [
    ...trayOccasions.map((o) => ({ name: o.name, items: o.words(session.takenAt) })),
    { name: 'عربي', items: WORDS_AR },
    { name: 'English', items: WORDS_EN },
  ];
  const trayGroups = tray === 'art' ? artGroups : tray === 'emoji' ? emojiGroups : wordGroups;
  const shotPick = cardShot(session, design);
  const inkOnTray = ink === CREAM ? '#1B1917' : ink;

  return (
    <main className="studio">
      <header className="bar">
        <button type="button" className="bar-btn" onClick={onRetake}><IconRetake /> Retake</button>
        <button type="button" className="bar-btn" onClick={surprise}><IconSpark /> Surprise me</button>
        <button type="button" className="btn btn-primary btn-small" onClick={() => { setSelected(null); setSharing(true); }}><IconDownload /> SAVE</button>
      </header>

      <div className="stage" ref={stageEl} onPointerDown={() => setSelected(null)}>
        <div className="print" ref={printEl} style={{ width: printW, aspectRatio: `${size.w} / ${size.h}` }}>
          <canvas ref={canvas} aria-label="Your print" role="img" />
          {design.stickers.map((st) => (
            <div
              key={st.id}
              className={'st' + (st.id === selected ? ' is-on' : '')}
              style={{
                left: `${st.x * 100}%`, top: `${st.y * 100}%`, width: `${st.size * 100}%`, aspectRatio: String(st.aspect),
                transform: `translate(-50%, -50%) rotate(${st.rot}deg)`,
              }}
              onPointerDown={(e) => drag(e, st, 'move')}
            >
              {st.id === selected && (
                <>
                  <button type="button" className="st-knob st-del" onPointerDown={(e) => e.stopPropagation()} onClick={() => remove(st.id)} aria-label="Remove">
                    <IconTrash />
                  </button>
                  <span className="st-knob st-turn" onPointerDown={(e) => drag(e, st, 'turn')} role="img" aria-label="Drag to resize and turn"><IconTurn /></span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <section className="panel" aria-label={TABS.find((t) => t.id === tab)?.label}>
        {tab === 'occasion' && (
          <>
            <div className="scroller">
              <button type="button" className={'tile tile-occ' + (design.occasionId === EVERYDAY ? ' is-on' : '')} aria-pressed={design.occasionId === EVERYDAY} onClick={() => chooseOccasion(EVERYDAY)}>
                <span className="occ-art" style={{ background: '#F5F0E6' }}><img src="/brand/asterisk.png" alt="" /></span>
                <b>Everyday</b>
                <small>Maison Portrait</small>
              </button>
              {occasions.map((o) => {
                const p = o.papers[0];
                const live = o.inSeason(now);
                return (
                  <button key={o.id} type="button" className={'tile tile-occ' + (o.id === design.occasionId ? ' is-on' : '')} aria-pressed={o.id === design.occasionId} onClick={() => chooseOccasion(o.id)}>
                    <span className="occ-art" style={{ background: p.bg }}>
                      <img src={stickerSrc(o.icon, p.accent ?? p.ink) ?? ''} alt="" />
                      {live && <i className="occ-now">Now</i>}
                    </span>
                    <b>{o.name}</b>
                    <small className="ar" lang="ar" dir="rtl">{o.nameAr}</small>
                  </button>
                );
              })}
            </div>
            <p className="panel-hint">
              {occasion
                ? `The greeting is printed on your card. Its colours are in Paper, and its stickers, emoji and words come first in Stickers.`
                : 'Pick an occasion to turn your print into a greeting card.'}
            </p>
          </>
        )}

        {tab === 'looks' && (
          <>
            <LookPicker thumb={thumb} value={design.lookId} occasionId={design.occasionId} onChange={(lookId) => patch({ lookId })} />
            <label className="slider">
              <span>Strength</span>
              <input type="range" min={0} max={100} value={Math.round(design.amount * 100)} onChange={(e) => patch({ amount: Number(e.target.value) / 100 })} />
              <output>{Math.round(design.amount * 100)}%</output>
            </label>
          </>
        )}

        {tab === 'layout' && (
          <>
            <div className="scroller">
              {LAYOUTS.map((l) => {
                const on = !card && l.id === layout.id;
                return (
                  <button key={l.id} type="button" className={'tile' + (on ? ' is-on' : '')} onClick={() => chooseLayout(l.id)} aria-pressed={on}>
                    <span className="tile-art"><LayoutIcon layout={l} size={54} /></span>
                    <b>{l.name}</b>
                    <small>{l.hint}</small>
                  </button>
                );
              })}
            </div>
            {card && <p className="panel-hint">{card.name} is a card with one photo. Pick a layout to print your photos on paper instead.</p>}
          </>
        )}

        {tab === 'paper' && (
          <>
            {/* An occasion with one paper (Liwa: her poster) shows no choice while it is on. */}
            {!(papers.length === 1 && papers[0].id === design.frameId) && (
              <div className="scroller">
                {papers.map((f) => (
                  <button key={f.id} type="button" className={'tile' + (f.card ? ' is-card' : '') + (f.id === design.frameId ? ' is-on' : '')} onClick={() => patch({ frameId: f.id })} aria-pressed={f.id === design.frameId}>
                    <span className="tile-paper" style={swatch(f, cardTiles[f.id])} />
                    <b>{f.name}</b>
                  </button>
                ))}
              </div>
            )}
            {papers.length === 1 && papers[0].id === design.frameId && !(card && session.shots.length > 1) && (
              <p className="panel-hint">Your photo is on the {papers[0].name} poster.</p>
            )}
            {card && session.shots.length > 1 && (
              <div className="shot-pick" role="radiogroup" aria-label="Photo on the card">
                <span className="finish-label">Photo</span>
                {shotThumbs.map((src, i) => (
                  <button key={i} type="button" role="radio" aria-checked={i === shotPick} aria-label={`Photo ${i + 1}`} className={'shot-btn' + (i === shotPick ? ' is-on' : '')} onClick={() => patch({ cardShot: i })}>
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            )}
            {!card && occasion && <p className="panel-hint">These are the papers for {occasion.name}. Choose Everyday in Occasion to see all the others.</p>}
          </>
        )}

        {tab === 'stickers' && (
          <>
            <div className="tray-head">
              <div className="seg seg-small" role="tablist" aria-label="What to add">
                {TRAYS.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={t.id === tray} className={'seg-btn' + (t.id === tray ? ' is-on' : '')} onClick={() => setTray(t.id)}>{t.label}</button>
                ))}
              </div>
              <span className="tray-hint">{current ? 'Drag to move. Corner to resize.' : 'Tap one to add it.'}</span>
            </div>

            {tray !== 'emoji' && (
              <div className="inks" role="radiogroup" aria-label="Colour">
                {STICKER_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={c.value === ink}
                    aria-label={c.name}
                    className={'ink' + (c.value === ink ? ' is-on' : '')}
                    onClick={() => chooseInk(c.value)}
                  ><i style={{ background: c.value }} /></button>
                ))}
              </div>
            )}

            <div className="tray-jump" aria-label="Go to">
              {trayGroups.map((g, i) => (
                <button key={g.name} type="button" className="tray-jump-btn" onClick={() => jumpTo(i)}>{g.name}</button>
              ))}
            </div>

            {tray === 'art' && (
              <div className={'tray' + (ink === CREAM ? ' is-dark' : '')}>
                {artGroups.map((g, i) => (
                  <div className="tray-pack" key={g.name} id={`tray-art-${i}`}>
                    <span className="tray-label">{g.name}</span>
                    {g.ids.map((id) => (
                      <button key={id} type="button" className="sticker-btn" onClick={() => addArt(id)} aria-label={`Add ${getSticker(id)?.name}`}>
                        <img src={stickerSrc(id, ink) ?? ''} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {tray === 'emoji' && (
              <>
                <div className="tray">
                  {emojiGroups.map((g, i) => (
                    <div className="tray-pack" key={g.name} id={`tray-emoji-${i}`}>
                      <span className="tray-label">{g.name}</span>
                      {g.items.map((e) => (
                        <button key={e} type="button" className="sticker-btn emoji-btn" onClick={() => addEmoji(e)} aria-label={`Add ${e}`}>{e}</button>
                      ))}
                    </div>
                  ))}
                </div>
                <form className="word-form" onSubmit={(e) => { e.preventDefault(); addEmoji(emoji); }}>
                  <input value={emoji} onChange={(e) => setEmoji(e.target.value)} maxLength={24} placeholder="Or type any emoji from your keyboard" aria-label="Type any emoji" enterKeyHint="done" />
                  <button type="submit" className="chip is-on" disabled={!emoji.trim()}>Add</button>
                </form>
              </>
            )}

            {tray === 'words' && (
              <>
                <div className="tray is-words">
                  {wordGroups.map((g, i) => (
                    <div className="tray-pack" key={g.name} id={`tray-words-${i}`}>
                      <span className="tray-label">{g.name}</span>
                      {g.items.map((w) => (
                        <button key={w} type="button" className={'word-btn ' + (isArabic(w) ? 'ar' : 'hand')} dir="auto" style={{ color: inkOnTray }} onClick={() => addWord(w)}>{w}</button>
                      ))}
                    </div>
                  ))}
                </div>
                <form className="word-form" onSubmit={(e) => { e.preventDefault(); addWord(word); }}>
                  <input value={word} onChange={(e) => setWord(e.target.value)} maxLength={28} dir="auto" placeholder="Write your own words" aria-label="Your own words" enterKeyHint="done" />
                  <button type="submit" className="chip is-on" disabled={!word.trim()}>Add</button>
                </form>
              </>
            )}
          </>
        )}

        {tab === 'finish' && (
          <div className="finish">
            {card ? <p className="panel-hint finish-hint">{card.name} has its own words, so there is no caption or date on it.</p> : (
            <div className="finish-row">
              <label className="finish-label" htmlFor="caption">{occasion ? 'From' : 'Under the logo'}</label>
              <input
                id="caption"
                className={'finish-input ' + (isArabic(design.caption) ? 'ar' : 'hand')}
                value={design.caption}
                onChange={(e) => patch({ caption: e.target.value })}
                maxLength={30}
                dir="auto"
                placeholder={event?.name || (occasion ? 'your name' : 'a name, a place, a day')}
              />
              <button type="button" className={'chip' + (design.showDate ? ' is-on' : '')} aria-pressed={design.showDate} onClick={() => patch({ showDate: !design.showDate })}>Date</button>
            </div>
            )}
            <div className="finish-row">
              <span className="finish-label">Film grain</span>
              <div className="chips" role="radiogroup" aria-label="Film grain">
                {(['Off', 'Soft', 'Heavy'] as const).map((name, i) => (
                  <button key={name} type="button" role="radio" aria-checked={design.touches.grain === i} className={'chip' + (design.touches.grain === i ? ' is-on' : '')} onClick={() => touch({ grain: i as 0 | 1 | 2 })}>{name}</button>
                ))}
              </div>
            </div>
            <div className="finish-row">
              <span className="finish-label">Extras</span>
              <div className="chips">
                {([['smooth', 'Soft skin'], ['leak', 'Light leak'], ['vignette', 'Vignette'], ['glow', 'Glow'], ['stamp', 'Date stamp']] as const).map(([key, name]) => (
                  <button key={key} type="button" aria-pressed={design.touches[key]} className={'chip' + (design.touches[key] ? ' is-on' : '')} onClick={() => touch({ [key]: !design.touches[key] })}>{name}</button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <nav className="tabs" role="tablist" aria-label="Edit your print">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} className={'tab' + (t.id === tab ? ' is-on' : '')} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </nav>

      {sharing && <ShareSheet session={session} design={design} event={event} shop={shop} onClose={() => setSharing(false)} />}
    </main>
  );
}
