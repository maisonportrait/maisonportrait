// Loads the products once per visit: the preview catalog straight away, or Shopify's products.
import { useCallback, useEffect, useState } from 'react';
import { shopConnected } from '../config/shop';
import { CATALOG } from './catalog';
import { bag } from './bag';
import { fetchProducts, lastCheckoutDone } from './shopify';
import type { ShopProduct, Variant } from './types';

let loaded: ShopProduct[] | null = shopConnected() ? null : CATALOG;
let loading: Promise<ShopProduct[]> | null = null;

function load(): Promise<ShopProduct[]> {
  if (loaded) return Promise.resolve(loaded);
  loading ??= fetchProducts()
    .then((list) => { loaded = list; return list; })
    .finally(() => { loading = null; });
  return loading;
}

export interface ShopState {
  /** null while loading. */
  products: ShopProduct[] | null;
  error: string | null;
  retry: () => void;
}

export function useProducts(): ShopState {
  const [products, setProducts] = useState<ShopProduct[] | null>(loaded);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (loaded) { setProducts(loaded); return; }
    let dead = false;
    setError(null);
    load().then(
      (list) => { if (!dead) setProducts(list); },
      (err: unknown) => {
        console.error('[shop] products did not load', err);
        if (!dead) setError('The shop did not load. Check your connection and try again.');
      },
    );
    return () => { dead = true; };
  }, [attempt]);

  return { products, error, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}

/** The variant that matches every chosen option, if there is one. */
export function findVariant(p: ShopProduct, chosen: Record<string, string>): Variant | null {
  return p.variants.find((v) => p.options.every((o) => v.options[o.name] === chosen[o.name])) ?? null;
}

/** What to select first: the first version that is in stock, or simply the first. */
export function firstChoice(p: ShopProduct): Record<string, string> {
  const v = p.variants.find((x) => x.available) ?? p.variants[0];
  return v ? Object.fromEntries(p.options.map((o) => [o.name, v.options[o.name] ?? o.values[0]?.name ?? ''])) : {};
}

/** The lowest price, for the product tiles. */
export function fromPrice(p: ShopProduct) {
  const prices = p.variants.map((v) => v.price);
  return prices.length ? prices.reduce((a, b) => (b.amount < a.amount ? b : a)) : null;
}

// When a buyer comes back from a paid checkout, empty her bag.
if (shopConnected()) {
  lastCheckoutDone().then((done) => { if (done) bag.clear(); }, () => { /* offline: try next visit */ });
}
