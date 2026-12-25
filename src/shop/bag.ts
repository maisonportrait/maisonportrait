// The shopping bag. It lives on the buyer's phone (localStorage), so it is still there after a
// reload, and Shopify only hears about it when she taps Checkout.
import { useSyncExternalStore } from 'react';
import { shopConnected } from '../config/shop';
import type { ArtKind, Money } from './types';

export interface BagLine {
  /** The variant id the checkout needs. */
  id: string;
  handle: string;
  name: string;
  /** The chosen option, such as 'Gold', or '' for a product with one version. */
  option: string;
  price: Money;
  image: string | null;
  art: ArtKind | null;
  tint: string | null;
  qty: number;
}

export const MAX_QTY = 10;
const KEY = 'mp-bag';

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const emit = () => listeners.forEach((fn) => fn());

/** Keeps only lines that make sense: a bag filled in the preview is dropped once the shop is live. */
function usable(l: unknown): l is BagLine {
  const x = l as BagLine;
  if (!x || typeof x.id !== 'string' || typeof x.name !== 'string' || typeof x.qty !== 'number') return false;
  if (!x.price || typeof x.price.amount !== 'number') return false;
  return shopConnected() ? x.id.startsWith('gid://shopify/') : x.id.startsWith('sample:');
}

function read(): BagLine[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(usable).map((l) => ({ ...l, qty: Math.min(MAX_QTY, Math.max(1, Math.round(l.qty))) })) : [];
  } catch {
    return [];
  }
}

let lines: BagLine[] = read();

function write(next: BagLine[]) {
  lines = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: the bag lasts until the tab closes */ }
  emit();
}

// A bag changed in another tab shows here too.
window.addEventListener('storage', (e) => { if (e.key === KEY) { lines = read(); emit(); } });

export const bag = {
  add(line: Omit<BagLine, 'qty'>, qty: number) {
    const had = lines.find((l) => l.id === line.id);
    write(had
      ? lines.map((l) => (l.id === line.id ? { ...l, ...line, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
      : [...lines, { ...line, qty: Math.min(MAX_QTY, qty) }]);
  },
  setQty(id: string, qty: number) {
    write(qty < 1 ? lines.filter((l) => l.id !== id) : lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)));
  },
  remove(id: string) { write(lines.filter((l) => l.id !== id)); },
  clear() { write([]); },
};

export const useBag = () => useSyncExternalStore(subscribe, () => lines);
export const bagCount = (list: BagLine[]) => list.reduce((n, l) => n + l.qty, 0);

export function bagTotal(list: BagLine[]): Money | null {
  if (!list.length) return null;
  return { amount: list.reduce((s, l) => s + l.price.amount * l.qty, 0), currency: list[0].price.currency };
}

// ---------- the bag sheet: open from any page ----------

let open = false;
const openListeners = new Set<() => void>();
const setOpen = (v: boolean) => { open = v; openListeners.forEach((fn) => fn()); };
export const openBag = () => setOpen(true);
export const closeBag = () => setOpen(false);
export const isBagOpen = () => open;
export const useBagOpen = () => useSyncExternalStore((fn) => { openListeners.add(fn); return () => { openListeners.delete(fn); }; }, () => open);

/** A Shopify photo at a given width (Shopify's image server resizes it), so phones load small files. */
export function imageAt(url: string, width: number): string {
  if (!url.includes('cdn.shopify.com') && !url.includes('/cdn/shop/')) return url;
  return url + (url.includes('?') ? '&' : '?') + 'width=' + Math.round(width);
}

/** Price as the shop shows it: AED 35, or AED 35.50 when there are fils. */
export function formatMoney(m: Money): string {
  const fils = Math.round(m.amount * 100) % 100 !== 0;
  return `${m.currency} ${m.amount.toLocaleString('en', { minimumFractionDigits: fils ? 2 : 0, maximumFractionDigits: 2 })}`;
}
