// The site's pages. The home page and the shop load first and light; the photo booth's code
// (camera, looks, prints) loads only when someone goes to the booth.
import { lazy, Suspense, useEffect } from 'react';
import { usePath } from './router';
import { Home } from './site/Home';
import { ShopPage } from './shop/ShopPage';
import { ProductPage } from './shop/ProductPage';
import { BagSheet } from './shop/BagSheet';
import { closeBag } from './shop/bag';
import { PosterSheet } from './site/EventPoster';
import { closePoster } from './site/poster';

const BoothApp = lazy(() => import('./BoothApp'));

const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/**
 *   /                     home: her sign, with the way into the booth and the shop
 *   /shop                 the shop
 *   /shop/keychain        one product (any Shopify handle works)
 *   /booth                the photo booth
 *   /birthday, /liwa ...  the booth, started on an occasion
 *   /?event=...           a private event booth (old links keep working)
 */
export default function App() {
  const path = usePath().toLowerCase().replace(/\/+$/, '') || '/';
  const q = new URLSearchParams(window.location.search);
  const boothLink = q.has('event') || q.has('occasion') || q.has('sheet');

  useEffect(() => { closeBag(); closePoster(); }, [path]);

  let page;
  if (path === '/' && !boothLink) page = <Home />;
  else if (path === '/shop') page = <ShopPage />;
  else if (path.startsWith('/shop/')) page = <ProductPage handle={decode(path.slice('/shop/'.length))} />;
  else page = <Suspense fallback={<div className="site-wait" role="status" aria-label="Opening the booth" />}><BoothApp /></Suspense>;

  return <>{page}<BagSheet /><PosterSheet /></>;
}
