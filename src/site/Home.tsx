// The home page: her sign, read from top to bottom. COME IN and BE YOU greet; the last two lines
// are the two ways in: TAKE THREE opens the photo booth, KEEP THEM opens the shop.
import { useEffect, useState } from 'react';
import { Link } from '../router';
import { BRAND } from '../engine/brand';
import { IconArrow, IconInstagram } from '../ui/icons';
import { KeychainArt } from '../shop/Art';
import { ProductTile } from '../shop/ShopPage';
import { useProducts } from '../shop/useShop';
import { isBagOpen } from '../shop/bag';
import { activePromo } from '../config/promo';
import { EventCard } from './EventPoster';
import { openPoster, posterSeen } from './poster';
import { MARK, SiteBar } from './SiteBar';
import { SiteFooter } from './SiteFooter';

/** Fetches the booth's code ahead of time, so it opens at once when she taps Take three. */
const loadBooth = () => import('../BoothApp');

/** The intro plays once per visit. Coming back to the home page from the shop skips it. */
function firstTime(): boolean {
  try {
    if (sessionStorage.getItem('mp-intro')) return false;
    sessionStorage.setItem('mp-intro', '1');
  } catch { /* private mode: play it */ }
  return true;
}

export function Home() {
  const [intro] = useState(firstTime);
  const { products } = useProducts();

  useEffect(() => { document.title = 'Maison Portrait | Photo booth and shop'; }, []);
  useEffect(() => {
    const t = window.setTimeout(() => { void loadBooth(); }, 2500);
    return () => window.clearTimeout(t);
  }, []);

  // While her event runs, the home page opens on its poster once per visit: after the intro has
  // finished, and only once the poster has loaded, so it never opens on an empty frame.
  useEffect(() => {
    const promo = activePromo();
    if (!promo || posterSeen()) return;
    let alive = true;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pause = new Promise((done) => window.setTimeout(done, intro && !still ? 2400 : 600));
    const picture = new Image();
    picture.src = promo.poster;
    Promise.all([pause, picture.decode()])
      .then(() => { if (alive && !posterSeen() && !isBagOpen()) openPoster(); })
      .catch(() => { /* the poster did not load: the card under the doors still shows the event */ });
    return () => { alive = false; };
  }, [intro]);

  return (
    <div className={'site home-page' + (intro ? ' is-intro' : '')}>
      <SiteBar
        mark={false}
        start={<a className="icon-btn" href={BRAND.instagram} target="_blank" rel="noopener" aria-label="Maison Portrait on Instagram"><IconInstagram /></a>}
      />
      <main className="home">
        <section className="home-hero">
          <h1 className="home-mark"><img src={MARK} alt="Maison Portrait" width="900" height="190" fetchPriority="high" /></h1>
          <p className="home-sub">PHOTO BOOTH AND KEEPSAKES</p>
          <div className="home-face" aria-hidden="true">
            <img className="home-face-img" src="/brand/face-ink.webp" alt="" width="712" height="712" fetchPriority="high" />
            <img className="home-star is-one" src="/brand/star-gold.png" alt="" width="130" height="230" />
            <img className="home-star is-two" src="/brand/star-gold.png" alt="" width="130" height="230" />
          </div>
          <p className="home-sign"><span>COME IN</span><span>BE YOU</span></p>
        </section>

        <nav className="doors" aria-label="Photo booth and shop">
          <Link to="/booth" className="door door-booth" onPointerDown={() => void loadBooth()} onFocus={() => void loadBooth()}>
            <span className="door-words">
              <span className="door-title">TAKE THREE</span>
              <span className="door-text">Open the photo <span className="nowrap">booth <IconArrow /></span></span>
            </span>
            <img className="door-camera" src="/brand/camera.webp" alt="" width="580" height="360" />
          </Link>
          <Link to="/shop" className="door door-shop">
            <span className="door-words">
              <span className="door-title">KEEP THEM</span>
              <span className="door-text">Keychains and archive <span className="nowrap">books <IconArrow /></span></span>
            </span>
            <span className="door-keychain" aria-hidden="true"><KeychainArt tint="#D9B465" swing /></span>
          </Link>
        </nav>

        <EventCard />

        {products && products.length > 0 && (
          <section className="home-shop" aria-labelledby="home-shop-title">
            <div className="home-shop-head">
              <h2 id="home-shop-title" className="home-shop-title">In the shop</h2>
              <Link to="/shop" className="text-link">See all</Link>
            </div>
            <ul className="home-shop-grid">
              {products.slice(0, 2).map((p) => <li key={p.handle}><ProductTile product={p} compact /></li>)}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
