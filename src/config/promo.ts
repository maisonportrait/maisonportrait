// Her event, shown on the site while it runs:
//   - the home page opens on her poster, once per visit;
//   - the home page has a card for it, under the two doors;
//   - the shop pages have a line at the top, and the booth's front has it on the sign board.
// Every one of them opens the same poster. They all switch off by themselves after the last day.
//
// For her next event, change the lines below and put the poster in public/papers (about 900 px
// wide, plus a 320 px copy). To take it down early, set PROMO to null.

export interface Promo {
  title: string;
  place: string;
  /** First and last day, as YYYY-MM-DD. Shown on both days and every day between. */
  from: string;
  to: string;
  hours: string;
  /** The poster, upright (9:16), about 900 px wide, and the same at about 320 px for the card. */
  poster: string;
  posterSmall: string;
  /** Everything the poster says, for people who cannot see it. */
  posterAlt: string;
  /** A map link that opens directions on the phone. */
  directions: string;
  /** The event's own booth, if it has one. */
  booth?: string;
}

const PLACE_ON_MAP = 'Mezair’ah Fort, Liwa, Abu Dhabi';

export const PROMO: Promo | null = {
  title: 'Maison Portrait in Liwa',
  place: 'At PROJECT*2, Mezair’ah Fort',
  from: '2026-12-21',
  to: '2027-01-02',
  hours: '4 PM to midnight',
  poster: '/papers/liwa-poster.webp',
  posterSmall: '/papers/liwa-poster-small.webp',
  posterAlt: 'Poster: Maison Portrait in Liwa, at PROJECT*2. 21 December to 2 January, Mezair’ah Fort, Liwa, 4 PM to midnight. Her photo booth stands in the pink dunes by the fort, between palm trees and a white horse. A little desert memory.',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(PLACE_ON_MAP),
  booth: '/liwa',
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Today on the visitor's phone, as YYYY-MM-DD. A link can pretend it is another day: ?date=2027-01-03 */
export function todayKey(): string {
  const asked = new URLSearchParams(window.location.search).get('date') ?? '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(asked)) return asked;
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The event, if it runs today. */
export function activePromo(): Promo | null {
  if (!PROMO) return null;
  const today = todayKey();
  return today >= PROMO.from && today <= PROMO.to ? PROMO : null;
}

/** '2 January' */
function dayName(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

const lastDay = (p: Promo) => todayKey() === p.to;

/** 'Every day until 2 January', or on the last day 'Last day today'. */
export function promoDays(p: Promo): string {
  return lastDay(p) ? 'Last day today' : `Every day until ${dayName(p.to)}`;
}

/** 'Every day until 2 January, 4 PM to midnight', or on the last day 'Last day today, 4 PM to midnight'. */
export function promoWhen(p: Promo): string {
  return `${promoDays(p)}, ${p.hours}`;
}

/** The short line for the top of the shop pages and the booth's sign board. */
export function promoShort(p: Promo): string {
  return lastDay(p) ? 'Last day in Liwa today' : `Now in Liwa, until ${dayName(p.to)}`;
}
