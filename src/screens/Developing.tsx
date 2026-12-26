import { useEffect, useState } from 'react';
import { Wordmark } from './Landing';
import { BRAND } from '../engine/compose';
import { ChristmasNight, Garland, Land, NightSky, SnowCap, SnowDrift, Strands, type Scene } from '../ui/Festive';
import { DesertLand } from '../ui/Liwa';
import { PartyNight } from '../ui/NewYear';

/** The short wait while the print is made. The first print is really drawn during this time. */
export function Developing({ work, scene, onDone }: { work: () => void; scene: Scene | null; onDone: () => void }) {
  const xmas = scene === 'christmas';
  const liwa = scene === 'liwa';
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const total = 1900;
    let worked = false;
    const tick = window.setInterval(() => {
      const p = Math.min(100, ((performance.now() - start) / total) * 100);
      setProgress(p);
      if (!worked && p > 20) { worked = true; work(); }
      if (p >= 100) { window.clearInterval(tick); onDone(); }
    }, 60);
    return () => window.clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className={'page' + (scene ? ' is-' + scene : '')}>
      {xmas && <ChristmasNight />}
      {liwa && <NightSky gold />}
      {scene === 'newyear' && <PartyNight />}
      <header className="page-head"><Wordmark /></header>
      <section className="landing">
        <div className="facade is-inside">
          {xmas && <Land />}
          {liwa && <DesertLand />}
          <div className="facade-cornice">
            {xmas && <SnowCap />}
            {liwa && <img className="liwa-sign" src={BRAND.logo} alt="" />}
          </div>
          {xmas && <Garland />}
          <div className="facade-body">
            {xmas && <Strands />}
            <div className="lamp lamp-left"><i /><b /></div>
            <div className="lamp lamp-right"><i /><b /></div>
            <div className="curtain-side" />
            <div className="developing">
              <svg width="120" height="150" viewBox="0 0 120 150" fill="none" stroke="#1B1917" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <g className="developing-strip">
                  <rect x="40" y="12" width="40" height="122" fill="#F8F3EA" />
                  <rect x="46" y="20" width="28" height="32" fill="#8F8B86" strokeWidth="1.6" />
                  <rect x="46" y="58" width="28" height="32" fill="#8F8B86" strokeWidth="1.6" />
                  <rect x="46" y="96" width="28" height="32" fill="#8F8B86" strokeWidth="1.6" />
                </g>
                <path d="M14 58l14 8M8 84h16M18 112l12-8M106 44l-12 8M112 70h-16M104 98l-12-8" />
              </svg>
              <div className="developing-title">CREATING YOUR<br />PORTRAITS...</div>
              <div className="developing-bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
                <div style={{ width: `${Math.round(progress)}%` }} />
              </div>
              <div className="developing-note">GOOD THINGS<br />TAKE A MOMENT.</div>
            </div>
            <div className="curtain-side" />
          </div>
          <div className="facade-step">{xmas && <SnowDrift />}</div>
        </div>
      </section>
    </main>
  );
}
