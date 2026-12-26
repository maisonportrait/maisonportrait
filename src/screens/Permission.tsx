import { inAppBrowser, type CamError } from '../engine/camera';
import { Wordmark } from './Landing';
import { ChristmasNight, NightSky, SantaHat, type Scene } from '../ui/Festive';
import { DesertFloor } from '../ui/Liwa';
import { PartyNight } from '../ui/NewYear';
import { IconBack } from '../ui/icons';

interface Props {
  error: CamError | null;
  busy: boolean;
  scene: Scene | null;
  onAllow: () => void;
  onDemo: () => void;
  onBack: () => void;
}

export function Permission({ error, busy, scene, onAllow, onDemo, onBack }: Props) {
  const app = inAppBrowser();
  const xmas = scene === 'christmas';
  const liwa = scene === 'liwa';
  const ny = scene === 'newyear';
  const night = xmas || liwa || ny;

  let help: string | null = null;
  if (error && app) {
    help = `You are inside the ${app} browser, which can block the camera. Open the menu (the three dots) and choose "Open in browser".`;
  } else if (error === 'denied') {
    help = 'The camera is blocked for this site. Allow it in your browser settings and try again.';
  } else if (error === 'unavailable') {
    help = 'No camera was found on this device. Try again on your phone.';
  } else if (error === 'busy') {
    help = 'The camera stopped. Close any call or app that is using it, then try again.';
  }

  return (
    <main className={'page' + (scene ? ' is-' + scene : '')}>
      {xmas && <ChristmasNight />}
      {liwa && <><NightSky gold /><DesertFloor /></>}
      {ny && <PartyNight />}
      <header className="page-head has-back">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back"><IconBack /></button>
        <Wordmark />
      </header>
      <section className="permission">
        <div className="permission-art">
          {/* At night the cream drawing reads on the dark sky; the ink one is for her cream page. */}
          <img src={night ? '/brand/face-light.png' : '/brand/face-ink.png'} alt={xmas ? 'Hand-drawn face with stars, wearing a Santa hat' : 'Hand-drawn face with stars'} />
          {xmas && <SantaHat tone="light" />}
        </div>
        <h1>Allow camera access?</h1>
        <p className="permission-text">We need your camera to take your portraits. Your photos stay on your device.</p>
        {help && <p className="permission-help" role="alert">{help}</p>}
        <button type="button" className="btn btn-primary" onClick={onAllow} disabled={busy}>
          {busy ? 'REQUESTING...' : error ? 'TRY AGAIN' : 'ALLOW CAMERA'}
        </button>
        {error && <button type="button" className="link-caps" onClick={onDemo}>CONTINUE IN DEMO MODE</button>}
        <div className="hand permission-note">
          {xmas ? <>Merry moments<br />look good on you.</> : liwa ? <>Desert nights<br />look good on you.</> : ny ? <>Golden moments<br />look good on you.</> : <>Real moments<br />look good on you.</>}
        </div>
      </section>
    </main>
  );
}
