// Whether her event poster is showing. The home page opens it once per visit; a tap on the event
// card, the line at the top of the shop or the booth's sign board opens it again.
import { useSyncExternalStore } from 'react';

const SEEN = 'mp-poster';
let open = false;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (open === next) return;
  open = next;
  listeners.forEach((fn) => fn());
}

/** True once the poster has been shown in this visit, so the home page does not open it again. */
export function posterSeen(): boolean {
  try { return sessionStorage.getItem(SEEN) === '1'; } catch { return false; }
}

export function openPoster() {
  try { sessionStorage.setItem(SEEN, '1'); } catch { /* private mode: it may show again next time */ }
  set(true);
}

export const closePoster = () => set(false);

export const usePosterOpen = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => open);
