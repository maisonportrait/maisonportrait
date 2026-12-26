// One product: photos to swipe, the choices, and Add to bag in reach of the thumb.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from '../router';
import { SHOP_OPEN } from '../config/shop';
import { IconBack, IconMinus, IconPlus } from '../ui/icons';
import { SiteBar } from '../site/SiteBar';
import { EventLine } from '../site/EventPoster';
import { SiteFooter } from '../site/SiteFooter';
import { ProductArt } from './Art';
import { MAX_QTY, bag, formatMoney, imageAt, openBag } from './bag';
import { tintFor } from './catalog';
import { PreviewNote, ProductTile } from './ShopPage';
import { findVariant, firstChoice, useProducts } from './useShop';
import type { Img, ShopProduct } from './types';

export function ProductPage({ handle }: { handle: string }) {
  const { products, error, retry } = useProducts();
  const product = products?.find((p) => p.handle === handle) ?? null;

  useEffect(() => {
    document.title = product ? `${product.name} | Maison Portrait` : 'Shop | Maison Portrait';
  }, [product]);

  const back = <Link to="/shop" className="icon-btn" aria-label="Back to the shop"><IconBack /></Link>;

  if (error || !products || !product) {
    return (
      <div className="site product-page">
        <EventLine />
        <SiteBar start={back} />
        <main className="shop">
          {error ? (
            <div className="shop-state" role="alert">
              <p>{error}</p>
              <button type="button" className="btn btn-primary btn-small" onClick={retry}>TRY AGAIN</button>
            </div>
          ) : !products ? (
            <div className="shop-state" aria-busy="true"><div className="gallery-slide is-loading" /></div>
          ) : (
            <div className="shop-state">
              <h1 className="shop-title is-small">This product is not in the shop.</h1>
              <Link to="/shop" className="btn btn-primary btn-small">SEE THE SHOP</Link>
            </div>
          )}
        </main>
      </div>
    );
  }

  return <ProductView key={product.handle} product={product} others={products.filter((p) => p !== product)} back={back} />;
}

function ProductView({ product, others, back }: { product: ShopProduct; others: ShopProduct[]; back: ReactNode }) {
  const [chosen, setChosen] = useState(() => firstChoice(product));
  const [qty, setQty] = useState(1);
  const variant = findVariant(product, chosen);
  const first = product.options[0];
  const tint = tintFor(first?.values.find((v) => v.name === chosen[first.name]));
  const choice = product.options.map((o) => chosen[o.name]).filter(Boolean).join(' / ');

  /** Is there a version in stock with this value, given the other choices? */
  const inStock = (option: string, value: string) =>
    product.variants.some((v) => v.available && v.options[option] === value
      && product.options.every((o) => o.name === option || v.options[o.name] === chosen[o.name]));

  function add() {
    if (!variant?.available) return;
    bag.add({
      id: variant.id,
      handle: product.handle,
      name: product.name,
      option: product.options.length ? choice : '',
      price: variant.price,
      image: (variant.image ?? product.images[0])?.url ?? null,
      art: product.art,
      tint,
    }, qty);
    setQty(1);
    openBag();
  }

  const label = !variant ? 'CHOOSE ONE' : variant.available ? 'ADD TO BAG' : 'SOLD OUT';

  return (
    <div className="site product-page">
      <EventLine />
      <SiteBar start={back} />
      <PreviewNote />
      <main className="product">
        <Gallery product={product} focus={variant?.image ?? null} tint={tint} />

        <div className="product-body">
          <h1 className="product-name">{product.name}</h1>
          {product.line && <p className="product-line">{product.line}</p>}
          {!SHOP_OPEN && <p className="soon-tag">Coming soon</p>}
          {SHOP_OPEN && variant && (
            <p className="product-price">
              {formatMoney(variant.price)}
              {variant.compareAt && <s aria-label={`was ${formatMoney(variant.compareAt)}`}>{formatMoney(variant.compareAt)}</s>}
            </p>
          )}

          {product.options.map((o) => (
            <fieldset key={o.name} className="choose">
              <legend className="choose-label">{o.name}: <b>{chosen[o.name]}</b></legend>
              <div className="choose-row" role="radiogroup" aria-label={o.name}>
                {o.values.map((v) => {
                  const on = chosen[o.name] === v.name;
                  const swatch = tintFor(v);
                  const out = !inStock(o.name, v.name);
                  return (
                    <button
                      key={v.name}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={'choose-btn' + (on ? ' is-on' : '') + (out ? ' is-out' : '')}
                      onClick={() => setChosen((c) => ({ ...c, [o.name]: v.name }))}
                    >
                      {swatch && <i style={{ background: swatch }} />}
                      {v.name}
                      {out && <span className="sr-only"> (sold out)</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          {SHOP_OPEN && <>
          <div className="qty">
            <span className="choose-label" id="qty-label">Quantity</span>
            <div className="stepper" role="group" aria-labelledby="qty-label">
              <button type="button" className="stepper-btn" onClick={() => setQty((n) => Math.max(1, n - 1))} disabled={qty <= 1} aria-label="One less"><IconMinus /></button>
              <output className="stepper-n" aria-live="polite">{qty}</output>
              <button type="button" className="stepper-btn" onClick={() => setQty((n) => Math.min(MAX_QTY, n + 1))} disabled={qty >= MAX_QTY} aria-label="One more"><IconPlus /></button>
            </div>
          </div>

          {/* Pinned to the bottom of the phone, in reach of the thumb. On a computer it sits here. */}
          <div className="buy-bar">
            <div className="buy-bar-in">
              <div className="buy-bar-what">
                <span className="buy-bar-name">{choice || product.name}</span>
                <span className="buy-bar-price">{variant ? formatMoney({ ...variant.price, amount: variant.price.amount * qty }) : ''}</span>
              </div>
              <button type="button" className="btn btn-primary buy-bar-btn" onClick={add} disabled={!variant?.available}>{label}</button>
            </div>
          </div>
          </>}

          <div className="product-about">
            {product.about.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          {product.details.length > 0 && (
            <dl className="details">
              {product.details.map((d) => (
                <div key={d.label} className="details-row"><dt>{d.label}</dt><dd>{d.value}</dd></div>
              ))}
            </dl>
          )}
        </div>

        {others.length > 0 && (
          <section className="also" aria-labelledby="also-title">
            <h2 id="also-title" className="also-title">Goes well with</h2>
            <ul className="home-shop-grid">
              {others.slice(0, 2).map((p) => <li key={p.handle}><ProductTile product={p} compact /></li>)}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

/** Swipe through the photos. With no photos yet, her drawing in the chosen colour. */
function Gallery({ product, focus, tint }: { product: ShopProduct; focus: Img | null; tint: string | null }) {
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const photos = product.images;

  // Choosing a colour that has its own photo shows that photo.
  const focusIndex = useMemo(() => (focus ? photos.findIndex((p) => p.url === focus.url) : -1), [focus, photos]);
  useEffect(() => {
    const el = track.current;
    if (!el || focusIndex < 0) return;
    el.scrollTo({ left: focusIndex * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [focusIndex]);

  if (!photos.length) {
    return (
      <div className="gallery">
        <div className={'gallery-slide is-art is-' + (product.art ?? 'none')}>
          {product.art && <ProductArt kind={product.art} tint={tint} swing={product.art === 'keychain'} />}
        </div>
      </div>
    );
  }

  function onScroll() {
    const el = track.current;
    if (el) setAt(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
  }

  function go(i: number) {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  }

  return (
    <div className="gallery">
      <div className="gallery-track" ref={track} onScroll={onScroll} tabIndex={0} aria-label={`${product.name} photos`}>
        {photos.map((p, i) => (
          <div key={p.url} className="gallery-slide">
            <img
              src={imageAt(p.url, 800)}
              srcSet={`${imageAt(p.url, 800)} 1x, ${imageAt(p.url, 1400)} 2x`}
              alt={p.alt}
              width={p.w}
              height={p.h}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="gallery-dots">
          {photos.map((p, i) => (
            <button key={p.url} type="button" className={'gallery-dot' + (i === at ? ' is-on' : '')} onClick={() => go(i)} aria-label={`Photo ${i + 1} of ${photos.length}`} aria-current={i === at} />
          ))}
        </div>
      )}
    </div>
  );
}
