import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { camErrorKind, closeCamera, openCamera, type CamError, type Facing } from './engine/camera';
import { warmUpEffects } from './engine/filter';
import { clearPhotoCache, preloadAssets, printSize, renderStrip } from './engine/compose';
import { NO_TOUCHES, getLook } from './config/looks';
import { EVERYDAY, getOccasion, inSeason, papersFor } from './config/occasions';
import { Landing } from './screens/Landing';
import { Permission } from './screens/Permission';
import { Booth } from './screens/Booth';
import { Developing } from './screens/Developing';
import { Studio } from './screens/Studio';
import { Sheet } from './screens/Sheet';
import { NotFound } from './site/NotFound';
import type { Occasion } from './config/occasions';
import type { Design, EventInfo, Session } from './types';

type Screen = 'landing' | 'permission' | 'booth' | 'developing' | 'studio';

const query = () => new URLSearchParams(window.location.search);

/** A private booth for an event is just a link: ?event=Sara+%26+Tom&sub=12+June+2027 */
function readEvent(): EventInfo | null {
  const q = query();
  const name = (q.get('event') ?? '').trim().slice(0, 40);
  if (!name) return null;
  return { name, sub: (q.get('sub') ?? '').trim().slice(0, 40) };
}

/** Today. A link can pretend it is another day (?date=2026-12-02) to check an occasion ahead of time. */
function readNow(): Date {
  const asked = query().get('date');
  const d = asked ? new Date(`${asked}T12:00:00`) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** The page address without its slashes: 'booth', 'birthday', or '' for the home address. */
const pathName = () => window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();

/**
 * The owner can start the booth on an occasion with a link: ?occasion=birthday, or simply /birthday.
 * Her Liwa event is only reached this way: maisonportraite.com/liwa
 */
function readOccasion(): string | null {
  const asked = query().get('occasion') ?? (pathName() || null);
  return asked && getOccasion(asked) ? asked : null;
}

/**
 * The occasion that dresses the booth: the one in the link, or one running today that has a scene
 * (Christmas). A private event booth is never dressed for a season unless its link asks for it.
 */
function dressedFor(linked: string | null, seasonal: Occasion | null, event: EventInfo | null): Occasion | null {
  if (linked) return getOccasion(linked) ?? null;
  if (!event && seasonal?.scene) return seasonal;
  return null;
}

/**
 * The photo booth: /booth, an occasion link such as /birthday or /liwa, a private event link
 * (/?event=...), and the look-over pages (?sheet=...). Any other address is not a page.
 */
export default function BoothApp() {
  const path = pathName();
  const known = path === '' || path === 'booth' || !!getOccasion(path);
  return known ? <PhotoBooth /> : <NotFound />;
}

function PhotoBooth() {
  const now = useMemo(readNow, []);
  const event = useMemo(readEvent, []);
  const linked = useMemo(readOccasion, []);
  const seasonal = useMemo(() => inSeason(now)[0] ?? null, [now]);
  const sheet = useMemo(() => query().get('sheet'), []);
  const dressed = useMemo(() => dressedFor(linked, seasonal, event), [linked, seasonal, event]);
  const scene = dressed?.scene ?? null;

  const [screen, setScreen] = useState<Screen>('landing');
  const [design, setDesign] = useState<Design>(() => {
    const occasionId = dressed?.id ?? EVERYDAY;
    return {
      lookId: dressed?.look ? getLook(dressed.look).id : 'bw', amount: 1, touches: NO_TOUCHES, layoutId: 'strip3',
      occasionId, frameId: papersFor(occasionId)[0].id,
      caption: '', showDate: true, stickers: [],
    };
  });
  const [session, setSession] = useState<Session | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [demo, setDemo] = useState(false);
  const [facing, setFacing] = useState<Facing>('user');
  const [camError, setCamError] = useState<CamError | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { void preloadAssets(); warmUpEffects(); }, []);
  useEffect(() => { document.title = 'Maison Portrait | Digital Photo Booth'; }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  const patch = useCallback((p: Partial<Design>) => setDesign((d) => ({ ...d, ...p })), []);

  const camRun = useRef(0); // goes up each time the camera is opened or closed, so a late answer is ignored
  const camLost = useRef<number[]>([]); // when the phone cut the camera

  // Leaving the booth for another page of the site (the back button, a link) lets go of the camera.
  const live = useRef<MediaStream | null>(null);
  useEffect(() => { live.current = stream; }, [stream]);
  useEffect(() => () => { camRun.current++; closeCamera(live.current); }, []);

  const stopCamera = useCallback(() => {
    camRun.current++;
    setStream((s) => { closeCamera(s); return null; });
  }, []);

  async function startCamera(want: Facing) {
    const id = ++camRun.current;
    setBusy(true);
    try {
      // Phones cannot run the front and back cameras together, so let go of the old one first.
      if (stream) { closeCamera(stream); setStream(null); }
      const next = await openCamera(want);
      if (camRun.current !== id) { closeCamera(next); return; }
      // Fires only when the phone cuts the camera (a call, another app), not when the booth closes it.
      next.getVideoTracks()[0]?.addEventListener('ended', () => { if (camRun.current === id) cameraLost(want); });
      setStream(next);
      setFacing(want);
      setDemo(false);
      setCamError(null);
      setScreen('booth');
    } catch (err) {
      if (camRun.current !== id) return;
      setCamError(camErrorKind(err));
      setScreen('permission');
    } finally {
      setBusy(false);
    }
  }

  /** Open the camera again by itself. If it is cut more than three times in 15 seconds, ask the guest to try again. */
  function cameraLost(want: Facing) {
    const t = Date.now();
    camLost.current = [...camLost.current.filter((x) => t - x < 15_000), t];
    if (camLost.current.length <= 3) { void startCamera(want); return; }
    camLost.current = [];
    stopCamera();
    setCamError('busy');
    setScreen('permission');
  }

  function finish(shots: HTMLCanvasElement[]) {
    stopCamera();
    clearPhotoCache();
    setSession({ id: Date.now(), shots, takenAt: query().get('date') ? now : new Date() });
    setScreen('developing');
  }

  function retake() {
    if (demo) setScreen('booth');
    else void startCamera(facing);
  }

  if (sheet) return <Sheet mode={sheet} now={now} />;

  // The public booth links back to the rest of the site. A private event link and the Liwa booth
  // stand on their own, so they show neither the way home nor the shop.
  const site = !event && linked !== 'liwa';

  // On the landing page, greet with the occasion from the link, or the one running today.
  const greeting = (getOccasion(linked ?? '') ?? seasonal)?.greeting(now)?.main ?? '';
  const landing = <Landing event={event} greeting={greeting} scene={scene} home={site} onEnter={() => setScreen('permission')} />;

  if (screen === 'landing') return landing;

  if (screen === 'permission') {
    return (
      <Permission
        error={camError}
        busy={busy}
        scene={scene}
        onAllow={() => void startCamera(facing)}
        onDemo={() => { stopCamera(); setDemo(true); setCamError(null); setScreen('booth'); }}
        onBack={() => setScreen('landing')}
      />
    );
  }

  if (screen === 'booth') {
    return (
      <Booth
        stream={stream}
        demo={demo}
        facing={facing}
        design={design}
        patch={patch}
        onFlip={() => void startCamera(facing === 'user' ? 'environment' : 'user')}
        onDone={(shots) => finish(shots)}
        onBack={() => { stopCamera(); setScreen('landing'); }}
      />
    );
  }

  if (screen === 'developing' && session) {
    const pw = printSize(design).w;
    return (
      <Developing
        work={() => { renderStrip(session, design, { scale: Math.min(1, 900 / pw), event }); }}
        scene={scene}
        onDone={() => setScreen('studio')}
      />
    );
  }

  if (session) {
    return (
      <Studio
        session={session}
        design={design}
        patch={patch}
        event={event}
        now={now}
        pinned={linked}
        startTab={linked || seasonal ? 'occasion' : 'looks'}
        shop={site}
        onRetake={retake}
      />
    );
  }
  return landing;
}
