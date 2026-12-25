import { useEffect, useRef, useState } from 'react';
import { BRAND, assetsReady, renderStory, renderStrip } from '../engine/compose';
import { TEMPLATES, renderGif, renderVideo, videoType } from '../engine/motion';
import { canShare, download, isTouch, share, toBlob } from '../engine/save';
import { IconClose, IconDownload, IconShare } from '../ui/icons';
import { Link } from '../router';
import type { Design, EventInfo, Session } from '../types';

type Mode = 'print' | 'story' | 'gif';
type Format = 'gif' | 'video';
const MODES: { id: Mode; label: string; about: string }[] = [
  { id: 'print', label: 'Print', about: 'Your print at full size.' },
  { id: 'story', label: 'Story', about: 'Sized for an Instagram story.' },
  { id: 'gif', label: 'GIF', about: '' },
];

interface Made { key: string; blob: Blob; url: string; file: string }

interface Props {
  session: Session;
  design: Design;
  event: EventInfo | null;
  /** Once the guest has saved, point her to the keychain in the shop. */
  shop: boolean;
  onClose: () => void;
}

export function ShareSheet({ session, design, event, shop, onClose }: Props) {
  const [mode, setMode] = useState<Mode>('print');
  const [template, setTemplate] = useState(TEMPLATES[0].id);
  const [format, setFormat] = useState<Format>('gif');
  const [made, setMade] = useState<Record<string, Made>>({});
  const [progress, setProgress] = useState('');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const urls = useRef<string[]>([]);
  const video = useRef(videoType());

  const key = mode === 'gif' ? `gif|${template}|${format}` : mode;
  const ready = made[key] ?? null;
  const tpl = TEMPLATES.find((t) => t.id === template)!;
  const about = mode === 'gif' ? tpl.about : MODES.find((m) => m.id === mode)!.about;

  // Make the picture the first time it is asked for. Going back to one that is already made is instant.
  useEffect(() => {
    if (made[key]) return;
    let dead = false;
    setNote('');
    setProgress('');
    const tick = (done: number, total: number) => { if (!dead) setProgress(`${done} / ${total}`); };
    const make = async () => {
      await new Promise((r) => setTimeout(r, 40)); // let the sheet appear first
      await assetsReady(design); // a picture paper or a card must be loaded before it is saved
      if (dead) return;
      let blob: Blob;
      let file: string;
      if (mode === 'print') {
        blob = await toBlob(renderStrip(session, design, { scale: 1, event }));
        file = 'maison-portrait.jpg';
      } else if (mode === 'story') {
        blob = await toBlob(renderStory(session, design, event));
        file = 'maison-portrait-story.jpg';
      } else if (format === 'video') {
        blob = await renderVideo(session, design, event, template, tick);
        file = `maison-portrait-${template}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`;
      } else {
        blob = await renderGif(session, design, event, template, tick);
        file = `maison-portrait-${template}.gif`;
      }
      if (dead) return;
      const url = URL.createObjectURL(blob);
      urls.current.push(url);
      setMade((m) => ({ ...m, [key]: { key, blob, url, file } }));
    };
    make().catch((err) => {
      console.error('[booth] export failed', err);
      if (dead) return;
      if (mode === 'gif' && format === 'video') {
        setFormat('gif');
        setNote('Video did not work on this phone, so here is the GIF.');
      } else {
        setNote('The picture could not be made. Close this and try again.');
      }
    });
    return () => { dead = true; };
    // `made` is left out on purpose: finishing a picture must not start it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, session, design, event]);

  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    window.addEventListener('keydown', onKey);
    const list = urls.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      list.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const shareable = !!ready && isTouch() && canShare(ready.blob, ready.file);

  async function save() {
    if (!ready) return;
    if (shareable) {
      const done = await share(ready.blob, ready.file, `Made at ${BRAND.handle}`);
      if (done) { setNote(`Saved. Tag ${BRAND.handle} so we can see it.`); setSaved(true); }
      return;
    }
    download(ready.blob, ready.file);
    setNote(`Saved as ${ready.file}.`);
    setSaved(true);
  }

  const isVideo = ready?.blob.type.startsWith('video/');

  return (
    <div className="sheet-back" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Save your portraits">
        <button type="button" className="icon-btn sheet-close" onClick={onClose} aria-label="Close"><IconClose /></button>
        <div className="hand sheet-title">Keep the moment.</div>
        <div className="seg" role="tablist" aria-label="What to save">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={m.id === mode} className={'seg-btn' + (m.id === mode ? ' is-on' : '')} onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
        </div>

        {mode === 'gif' && (
          <div className="templates" role="radiogroup" aria-label="GIF style">
            {TEMPLATES.map((t) => (
              <button key={t.id} type="button" role="radio" aria-checked={t.id === template} className={'chip' + (t.id === template ? ' is-on' : '')} onClick={() => setTemplate(t.id)}>{t.name}</button>
            ))}
          </div>
        )}

        <div className={'sheet-view is-' + mode}>
          {ready
            ? isVideo
              ? <video src={ready.url} autoPlay loop muted playsInline aria-label="Your video" />
              : <img src={ready.url} alt={`Your ${mode}`} />
            : <div className="sheet-wait" role="status">{note || `Developing... ${progress}`}</div>}
        </div>

        <p className="sheet-about">{about}</p>

        {mode === 'gif' && video.current && (
          <div className="seg seg-small" role="radiogroup" aria-label="File type">
            <button type="button" role="radio" aria-checked={format === 'gif'} className={'seg-btn' + (format === 'gif' ? ' is-on' : '')} onClick={() => setFormat('gif')}>GIF for WhatsApp</button>
            <button type="button" role="radio" aria-checked={format === 'video'} className={'seg-btn' + (format === 'video' ? ' is-on' : '')} onClick={() => setFormat('video')}>Video for Instagram</button>
          </div>
        )}

        <button type="button" className="btn btn-primary" onClick={save} disabled={!ready}>
          {shareable ? <><IconShare /> SAVE OR SHARE</> : <><IconDownload /> DOWNLOAD</>}
        </button>
        {shareable && ready && (
          <button type="button" className="link-caps" onClick={() => { download(ready.blob, ready.file); setSaved(true); }}>DOWNLOAD THE FILE</button>
        )}
        <p className="sheet-note" aria-live="polite">
          {ready && note ? note : isTouch() && !isVideo ? 'If the button does nothing, press and hold the picture and choose Save.' : ''}
        </p>
        {shop && saved
          ? <Link className="sheet-shop" to="/shop/keychain">Keep it on your keys: see the keychain</Link>
          : <a className="sheet-tag" href={BRAND.instagram} target="_blank" rel="noopener">Share it and tag {BRAND.handle}</a>}
      </div>
    </div>
  );
}
