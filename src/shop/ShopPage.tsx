// The shop: every product as one large tile, so each gets the whole width of the phone.
import { useEffect } from 'react';
import { Link } from '../router';
import { SHOP_OPEN, shopConnected } from '../config/shop';
import { IconArrow, IconBack } from '../ui/icons';
import { SiteBar } from '../site/SiteBar';
import { EventLine } from '../site/EventPoster';
import { SiteFooter } from '../site/SiteFooter';
import { ProductArt } from './Art';
import { formatMoney, imageAt } from './bag';
import { tintFor } from './catalog';
import { fromPrice, useProducts } from './useShop';
import type { ShopProduct } from './types';

/** Shown on every shop page while the shop is a preview, so nobody takes a sample for the real thing. */
export function PreviewNote() {
  if (!SHOP_OPEN || shopConnected()) return null;
  return <p className="preview-note">Preview: sample drawings, prices and colours.</p>;
}

/** A product photo at the right size for the phone, or her drawing when there is no photo yet. */
export function ProductPicture({ product, tint, swing = false, width = 700 }: { product: ShopProduct; tint?: string | null; swing?: boolean; width?: number }) {
  const photo = product.images[0];
  if (photo) {
    return (
      <img
        src={imageAt(photo.url, width)}
        srcSet={`${imageAt(photo.url, width)} 1x, ${imageAt(photo.url, width * 2)} 2x`}
        alt={photo.alt}
        width={photo.w}
        height={photo.h}
        loading="lazy"
      />
    );
  }
  return product.art ? <ProductArt kind={product.art} tint={tint ?? tintFor(product.options[0]?.values[0])} swing={swing} /> : null;
}

export function ProductTile({ product, compact = false }: { product: ShopProduct; compact?: boolean }) {
  const price = fromPrice(product);
  const several = new Set(product.variants.map((v) => v.price.amount)).size > 1;
  const soldOut = product.variants.length > 0 && product.variants.every((v) => !v.available);
  return (
    <Link to={`/shop/${product.handle}`} className={'product-tile' + (compact ? ' is-compact' : '')}>
      <span className={'product-tile-art is-' + (product.art ?? 'photo')}>
        <ProductPicture product={product} swing={!compact && product.art === 'keychain'} width={compact ? 360 : 700} />
        {!SHOP_OPEN ? <span className="product-flag">Coming soon</span> : soldOut && <span className="product-flag">Sold out</span>}
      </span>
      <span className="product-tile-row">
        <span className="product-tile-name">{product.name}</span>
        {SHOP_OPEN && price && !compact && <span className="product-tile-price">{several ? 'from ' : ''}{formatMoney(price)}</span>}
      </span>
      {product.line && <span className="product-tile-line">{product.line}</span>}
      {!compact && <span className="product-tile-go">See it <IconArrow /></span>}
    </Link>
  );
}

export function ShopPage() {
  const { products, error, retry } = useProducts();
  useEffect(() => { document.title = 'Shop | Maison Portrait'; }, []);

  return (
    <div className="site shop-page">
      <EventLine />
      <SiteBar start={<Link to="/" className="icon-btn" aria-label="Back to the home page"><IconBack /></Link>} />
      <PreviewNote />
      <main className="shop">
        <header className="shop-head">
          <h1 className="shop-title">Keep them.</h1>
          <p className="shop-intro">Little things for keeping your booth photos close.</p>
          {!SHOP_OPEN && <p className="soon-tag">Coming soon</p>}
        </header>

        {error ? (
          <div className="shop-state" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-primary btn-small" onClick={retry}>TRY AGAIN</button>
          </div>
        ) : !products ? (
          <ul className="shop-list" aria-busy="true" aria-label="Loading the shop">
            {[0, 1].map((i) => <li key={i} className="product-tile is-loading"><span className="product-tile-art" /><span className="skeleton" /><span className="skeleton is-short" /></li>)}
          </ul>
        ) : products.length === 0 ? (
          <div className="shop-state"><p>The shop is being filled. Come back soon.</p></div>
        ) : (
          <ul className="shop-list">
            {products.map((p) => <li key={p.handle}><ProductTile product={p} /></li>)}
          </ul>
        )}

        <Link to="/booth" className="booth-band">
          <span className="booth-band-words">
            <span className="booth-band-small">No photos yet?</span>
            <span className="booth-band-big">Take three first</span>
          </span>
          <IconArrow />
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
