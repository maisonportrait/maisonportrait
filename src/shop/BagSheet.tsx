// The bag, as a sheet that rises from the bottom of the phone. Checkout hands over to Shopify.
import { useEffect, useRef, useState } from 'react';
import { navigate } from '../router';
import { shopConnected } from '../config/shop';
import { IconClose, IconMinus, IconPlus } from '../ui/icons';
import { ProductArt } from './Art';
import { MAX_QTY, bag, bagCount, bagTotal, closeBag, formatMoney, imageAt, useBag, useBagOpen } from './bag';
import { openCheckout } from './shopify';

export function BagSheet() {
  const open = useBagOpen();
  return open ? <Sheet /> : null;
}

function Sheet() {
  const lines = useBag();
  const live = shopConnected();
  const total = bagTotal(lines);
  const count = bagCount(lines);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const title = useRef<HTMLHeadingElement>(null);

  // While open: Escape closes, the page behind stays still, and focus goes back where it was after.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const scroll = root.style.overflow;
    root.style.overflow = 'hidden';
    title.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeBag(); };
    // Coming back from Shopify with the phone's back button shows this page as it was: unlock Checkout.
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pageshow', onShow);
      root.style.overflow = scroll;
      before?.focus?.();
    };
  }, []);

  async function checkout() {
    if (!live || busy || !lines.length) return;
    setBusy(true);
    setProblem('');
    try {
      const url = await openCheckout(lines.map((l) => ({ id: l.id, qty: l.qty })));
      window.location.assign(url);
    } catch (err) {
      console.error('[shop] checkout did not open', err);
      setProblem('Checkout did not open. Check your connection and try again.');
      setBusy(false);
    }
  }

  function shop() {
    closeBag();
    navigate('/shop');
  }

  return (
    <div className="bag-back" onPointerDown={(e) => { if (e.target === e.currentTarget) closeBag(); }}>
      <div className="bag" role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <div className="bag-head">
          <h2 id="bag-title" className="bag-title" tabIndex={-1} ref={title}>Your bag{count ? <span> ({count})</span> : null}</h2>
          <button type="button" className="icon-btn" onClick={closeBag} aria-label="Close the bag"><IconClose /></button>
        </div>

        {!lines.length ? (
          <div className="bag-empty">
            <img src="/brand/face-ink.webp" alt="" width="712" height="712" />
            <p>Your bag is empty.</p>
            <button type="button" className="btn btn-primary" onClick={shop}>SEE THE SHOP</button>
          </div>
        ) : (
          <>
            <ul className="bag-lines">
              {lines.map((l) => (
                <li key={l.id} className="bag-line">
                  <span className={'bag-thumb is-' + (l.image ? 'photo' : l.art ?? 'none')}>
                    {l.image ? <img src={imageAt(l.image, 200)} alt="" /> : l.art && <ProductArt kind={l.art} tint={l.tint} />}
                  </span>
                  <span className="bag-line-main">
                    <span className="bag-line-name">{l.name}</span>
                    {l.option && <span className="bag-line-option">{l.option}</span>}
                    <span className="bag-line-row">
                      <span className="stepper is-small" role="group" aria-label={`Quantity of ${l.name}`}>
                        <button type="button" className="stepper-btn" onClick={() => bag.setQty(l.id, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.name}` : 'One less'}><IconMinus /></button>
                        <output className="stepper-n" aria-live="polite">{l.qty}</output>
                        <button type="button" className="stepper-btn" onClick={() => bag.setQty(l.id, l.qty + 1)} disabled={l.qty >= MAX_QTY} aria-label="One more"><IconPlus /></button>
                      </span>
                      <button type="button" className="bag-remove" onClick={() => bag.remove(l.id)}>Remove</button>
                    </span>
                  </span>
                  <span className="bag-line-price">{formatMoney({ ...l.price, amount: l.price.amount * l.qty })}</span>
                </li>
              ))}
            </ul>

            <div className="bag-foot">
              <div className="bag-total"><span>Subtotal</span><b>{total && formatMoney(total)}</b></div>
              <p className="bag-small">Delivery is worked out at checkout.</p>
              {live ? (
                <button type="button" className="btn btn-primary bag-checkout" onClick={checkout} disabled={busy}>
                  {busy ? 'OPENING CHECKOUT' : 'CHECKOUT'}
                </button>
              ) : (
                <button type="button" className="btn btn-primary bag-checkout" disabled>CHECKOUT OPENS SOON</button>
              )}
              <p className="bag-small" role={problem ? 'alert' : undefined}>
                {problem || (live ? 'You pay on Shopify’s secure checkout.' : 'The shop is a preview. Orders open once it is connected to Shopify.')}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
