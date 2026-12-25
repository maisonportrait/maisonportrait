// The shop's own words for each product, and the preview used until Shopify is connected.
// Prices, colours and the drawings here are samples: once Shopify is connected, her real names,
// prices, photos and colours come from Shopify, and only `line` and `details` are kept from here.
import type { ArtKind, ShopProduct } from './types';

interface Entry {
  handle: string;
  name: string;
  line: string;
  about: string[];
  details: { label: string; value: string }[];
  art: ArtKind;
  /** Sample price in AED, for the preview only. */
  price: number;
  option: { name: string; values: { name: string; swatch: string }[] };
}

const ENTRIES: Entry[] = [
  {
    handle: 'keychain',
    name: 'The Keychain',
    line: 'Your favourite print, on your keys.',
    about: ['A keychain made for one instant print. Slip in your favourite shot from the booth and clip it to your keys or your bag.'],
    details: [{ label: 'Holds', value: 'One instant print' }],
    art: 'keychain',
    price: 35,
    option: { name: 'Frame', values: [{ name: 'Clear', swatch: '#DCE6E8' }, { name: 'Gold', swatch: '#D9B465' }, { name: 'Silver', swatch: '#C4C8CC' }] },
  },
  {
    handle: 'archive-book',
    name: 'The Archive Book',
    line: 'Every strip, kept in one place.',
    about: ['A book for your booth strips and prints, so every night at the booth stays together in one place.'],
    details: [{ label: 'Holds', value: 'Booth strips and prints' }],
    art: 'book',
    price: 95,
    option: { name: 'Cover', values: [{ name: 'Cream', swatch: '#EADFCB' }, { name: 'Rouge', swatch: '#7A1626' }, { name: 'Black', swatch: '#26221F' }] },
  },
];

/** The products the site knows by handle, in the order the shop shows them. */
export const KNOWN = new Map(ENTRIES.map((e) => [e.handle, e]));

export const CATALOG: ShopProduct[] = ENTRIES.map((e) => ({
  handle: e.handle,
  name: e.name,
  line: e.line,
  about: e.about,
  details: e.details,
  images: [],
  options: [{ name: e.option.name, values: e.option.values.map((v) => ({ name: v.name, swatch: v.swatch })) }],
  variants: e.option.values.map((v) => ({
    id: `sample:${e.handle}:${v.name.toLowerCase()}`,
    title: v.name,
    available: true,
    price: { amount: e.price, currency: 'AED' },
    compareAt: null,
    options: { [e.option.name]: v.name },
    image: null,
  })),
  art: e.art,
  sample: true,
}));

/** Colours the drawings know, so a chosen frame or cover shows on the drawing. */
const TINTS: Record<string, string> = {
  clear: '#DCE6E8', gold: '#D9B465', silver: '#C4C8CC', rose: '#E9C2BE', pink: '#E9C2BE',
  cream: '#EADFCB', rouge: '#7A1626', red: '#7A1626', black: '#26221F', white: '#F6F1E8', brown: '#6B4A33',
};

/** The colour to draw a product in, from the chosen option value (or its Shopify swatch). */
export function tintFor(value: { name: string; swatch: string | null } | undefined): string | null {
  if (!value) return null;
  return value.swatch ?? TINTS[value.name.trim().toLowerCase()] ?? null;
}
