import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '../router';
import { IconBag } from '../ui/icons';
import { bagCount, openBag, useBag } from '../shop/bag';
import { SHOP_OPEN } from '../config/shop';

export const MARK = '/brand/wordmark.webp';

/** The bag button with its count. The count gives a small hop when something is added. */
export function BagButton() {
  const n = bagCount(useBag());
  const [hop, setHop] = useState(false);
  const before = useRef(n);
  useEffect(() => {
    if (n > before.current) {
      setHop(true);
      const t = window.setTimeout(() => setHop(false), 450);
      before.current = n;
      return () => window.clearTimeout(t);
    }
    before.current = n;
  }, [n]);
  return (
    <button type="button" className="icon-btn bag-btn" onClick={openBag} aria-label={n ? `Your bag, ${n} ${n === 1 ? 'item' : 'items'}` : 'Your bag, empty'} aria-haspopup="dialog">
      <IconBag />
      {n > 0 && <span className={'bag-count' + (hop ? ' is-hop' : '')} aria-hidden="true">{n}</span>}
    </button>
  );
}

interface Props {
  /** What sits on the left: a way back, or the Instagram link on the home page. */
  start?: ReactNode;
  /** The small logo in the middle, linking home. Off on the home page, where the big logo is. */
  mark?: boolean;
}

/** The thin bar at the top of the home and shop pages. */
export function SiteBar({ start, mark = true }: Props) {
  return (
    <header className="site-bar">
      <div className="site-bar-side">{start}</div>
      {mark && <Link to="/" className="site-bar-mark" aria-label="Maison Portrait home"><img src={MARK} alt="" width="900" height="190" /></Link>}
      <div className="site-bar-side is-end">{SHOP_OPEN && <BagButton />}</div>
    </header>
  );
}
