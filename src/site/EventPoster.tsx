// Her event on the site, while it runs (the dates are in src/config/promo.ts): her poster over the
// whole screen, like a story, a card on the home page, and a line at the top of the shop pages.
import { useEffect, useRef, type MouseEvent } from 'react';
import { activePromo, promoDays, promoShort, promoWhen, type Promo } from '../config/promo';
import { navigate } from '../router';
import { IconArrow, IconClose } from '../ui/icons';
import { closePoster, openPoster, usePosterOpen } from './poster';

/** Rendered once for the whole site; shows while the poster is open. */
export function PosterSheet() {
  const open = usePosterOpen();
  const promo = activePromo();
  return open && promo ? <Sheet promo={promo} /> : null;
}

const ours = () => (window.history.state as { mpPoster?: boolean } | null)?.mpPoster === true;

/** Close, and take back the step the poster added to the phone's history. */
function close() {
  if (ours()) window.history.back(); // the back step closes it (popstate below)
  else closePoster();
}

function Sheet({ promo }: { promo: Promo }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const scroll = root.style.overflow;
    root.style.overflow = 'hidden';
    title.current?.focus();
    // The phone's back button closes the poster, rather than leaving the site for Instagram.
    if (!ours()) window.history.pushState({ mpPoster: true }, '');
    const onBack = () => closePoster();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('popstate', onBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('popstate', onBack);
      window.removeEventListener('keydown', onKey);
      root.style.overflow = scroll;
      before?.focus?.();
    };
  }, []);

  function toBooth(e: MouseEvent<HTMLAnchorElement>) {
    if (!promo.booth || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const replace = ours(); // the booth takes the poster's place in the history
    closePoster();
    navigate(promo.booth, { replace });
  }

  return (
    <div className="promo-back" role="dialog" aria-modal="true" aria-labelledby="promo-title">
      <h2 id="promo-title" className="sr-only" tabIndex={-1} ref={title}>{promo.title}</h2>
      <div className="promo-in">
        <img className="promo-img" src={promo.poster} alt={promo.posterAlt} width="900" height="1600" />
        <p className="promo-when">{promoWhen(promo)}</p>
        <div className={'promo-actions' + (promo.booth ? '' : ' is-one')}>
          <a className="promo-btn is-main" href={promo.directions} target="_blank" rel="noopener">GET DIRECTIONS</a>
          {promo.booth && <a className="promo-btn" href={promo.booth} onClick={toBooth}>LIWA BOOTH</a>}
        </div>
      </div>
      <button type="button" className="icon-btn promo-close" onClick={close} aria-label="Close the poster"><IconClose /></button>
    </div>
  );
}

/** The card on the home page, under the two doors. */
export function EventCard() {
  const promo = activePromo();
  if (!promo) return null;
  return (
    <section className="promo-card" aria-labelledby="promo-card-title">
      <div className="promo-card-words">
        {/* Her name never breaks across two lines. */}
        <h2 id="promo-card-title" className="promo-card-title">{promo.title.replace('Maison Portrait', 'Maison\u00A0Portrait')}</h2>
        <p className="promo-card-place">{promo.place}</p>
        <p className="promo-card-when"><span>{promoDays(promo)}</span> <span>{promo.hours}</span></p>
        <button type="button" className="promo-card-go" onClick={openPoster} aria-haspopup="dialog">
          See the poster <IconArrow />
        </button>
      </div>
      <img className="promo-card-poster" src={promo.posterSmall} alt="" width="320" height="569" loading="lazy" />
      <svg className="promo-card-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.4 2.6 10.6 12 12-9.4 1.4-11.4 5.6-12 12-.6-6.4-2.6-10.6-12-12 9.4-1.4 11.4-5.6 12-12z" /></svg>
    </section>
  );
}

/** The line at the top of the shop pages. */
export function EventLine() {
  const promo = activePromo();
  if (!promo) return null;
  return (
    <button type="button" className="promo-line" onClick={openPoster} aria-haspopup="dialog">
      <span>{promoShort(promo)}</span>
      <b>See the poster <IconArrow /></b>
    </button>
  );
}
