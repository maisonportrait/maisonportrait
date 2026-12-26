import { useState } from 'react';
import { BRAND, isArabic } from '../engine/compose';
import { IconArrow, IconBack, IconInstagram } from '../ui/icons';
import { Link } from '../router';
import { ChristmasNight, Garland, Gifts, Land, SantaHat, SnowCap, SnowDrift, Strands, Tree, Wreath, type Scene } from '../ui/Festive';
import { LiwaLanding } from '../ui/Liwa';
import { PartyBalloons, PartyNight } from '../ui/NewYear';
import { activePromo, promoShort } from '../config/promo';
import { openPoster } from '../site/poster';
import type { EventInfo } from '../types';

export function Wordmark({ small = false }: { small?: boolean }) {
  return (
    <div className={'wordmark' + (small ? ' is-small' : '')}>
      {/* The light copy of the logo for the screen. The saved prints draw the full-size one. */}
      <img src="/brand/wordmark.webp" alt="Maison Portrait" width="900" height="190" />
      {!small && <div className="wordmark-sub">DIGITAL PHOTO BOOTH</div>}
    </div>
  );
}

function Lamp({ side }: { side: 'left' | 'right' }) {
  return <div className={`lamp lamp-${side}`}><i /><b /></div>;
}

interface Props {
  event: EventInfo | null;
  greeting: string;
  /** Decorations for the season, or null for her everyday booth. */
  scene: Scene | null;
  /** Show the way back to the home page (not on a private event link). */
  home: boolean;
  onEnter: () => void;
}

export function Landing({ event, greeting, scene, home, onEnter }: Props) {
  const xmas = scene === 'christmas';
  const ny = scene === 'newyear';
  const [opening, setOpening] = useState(false);
  // Her event, on the booth's sign board. Not on a private event link.
  const promo = home ? activePromo() : null;

  // Her Liwa event has its own landing page: her poster.
  if (scene === 'liwa') return <LiwaLanding onEnter={onEnter} />;

  function enter() {
    if (opening) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) return onEnter();
    setOpening(true);
    window.setTimeout(onEnter, 820);
  }

  return (
    <main className={'page' + (event || greeting ? ' has-line' : '') + (scene ? ' is-' + scene : '')}>
      {xmas && <ChristmasNight />}
      {ny && <PartyNight />}
      <header className={'page-head' + (home ? ' has-back' : '')}>
        {home && <Link to="/" className="icon-btn" aria-label="Back to the Maison Portrait home page"><IconBack /></Link>}
        <Wordmark />
      </header>
      {event
        ? <p className="event-line">for {event.name}</p>
        : greeting && <p className={'event-line ' + (isArabic(greeting) ? 'ar' : '')} dir="auto">{greeting}</p>}
      <section className="landing">
        <div className={'facade' + (opening ? ' is-open' : '')}>
          {xmas && <Land />}
          <div className="facade-cornice">
            {xmas && <SnowCap />}
            {promo && !opening && (
              <button type="button" className="facade-news" onClick={openPoster} aria-haspopup="dialog">
                {promoShort(promo)} <IconArrow />
              </button>
            )}
          </div>
          {xmas && <Garland />}
          <div className="facade-body">
            {xmas && <Strands />}
            <Lamp side="left" />
            <Lamp side="right" />
            <div className="facade-panel facade-sign">
              <div>
                <span>COME IN</span><span>BE YOU</span><span>TAKE THREE</span><span>KEEP THEM</span>
                <i />
              </div>
            </div>
            <div className="doorway">
              <div className="curtain curtain-l" />
              <div className="curtain curtain-r" />
              <div className="doorway-face">
                <img src="/brand/face-light.png" alt={xmas ? 'Hand-drawn face with stars, wearing a Santa hat' : 'Hand-drawn face with stars'} />
                {xmas && <SantaHat tone="light" />}
              </div>
            </div>
            <div className="facade-panel">
              {xmas ? <Wreath /> : <img className="facade-star" src="/brand/star-gold.png" alt="" />}
            </div>
            {xmas && <><Tree side="left" /><Tree side="right" /><Gifts side="left" /><Gifts side="right" /></>}
            {ny && <><PartyBalloons side="left" /><PartyBalloons side="right" /></>}
          </div>
          <div className="facade-step">{xmas && <SnowDrift />}</div>
        </div>
        <button type="button" className="btn btn-primary landing-enter" onClick={enter}>ENTER <IconArrow /></button>
      </section>
      <footer className="page-foot">
        <a href={BRAND.instagram} target="_blank" rel="noopener" aria-label="Maison Portrait on Instagram"><IconInstagram /></a>
      </footer>
    </main>
  );
}
