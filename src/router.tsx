// Moving between the pages of the site (home, shop, booth) without reloading. Cloudflare serves
// index.html for every address, so any page can also be opened directly from a link.
import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const emit = () => listeners.forEach((fn) => fn());

/** The current address, such as '/shop/keychain'. A page re-renders when it changes. */
export function usePath(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The address on screen. A back step that keeps it (closing the event poster) changes no page. */
const here = () => window.location.pathname + window.location.search;
let shown = here();

/** Swap the page, as a soft cross-fade where the browser can (view transitions). */
function swap(update: () => void, toTop: boolean) {
  const run = () => {
    update();
    shown = here();
    flushSync(emit);
    if (toTop) window.scrollTo(0, 0);
  };
  if (document.startViewTransition && !still()) document.startViewTransition(run);
  else run();
}

export function navigate(to: string, { replace = false } = {}) {
  if (to === here()) { window.scrollTo({ top: 0, behavior: still() ? 'auto' : 'smooth' }); return; }
  swap(() => window.history[replace ? 'replaceState' : 'pushState'](null, '', to), true);
}

// The phone's back and forward buttons. The browser puts the scroll back by itself.
window.addEventListener('popstate', () => { if (here() !== shown) swap(() => {}, false); });

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string };

/** A real link (it can be opened in a new tab or copied), that changes page in place when tapped. */
export function Link({ to, onClick, target, ...rest }: LinkProps) {
  function go(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target) return;
    e.preventDefault();
    navigate(to);
  }
  return <a href={to} target={target} onClick={go} {...rest} />;
}
