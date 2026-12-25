import type { ReactNode } from 'react';

const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
const icon = (children: ReactNode) => () => <svg {...base}>{children}</svg>;

export const IconBack = icon(<path d="M15 5l-7 7 7 7" />);
export const IconArrow = () => (
  <svg width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M0 6h24M19 1l5 5-5 5" /></svg>
);
export const IconSound = icon(<><path d="M4 10v4h3l5 4V6L7 10H4z" /><path d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" /></>);
export const IconMute = icon(<><path d="M4 10v4h3l5 4V6L7 10H4z" /><path d="M16 9.500l5 5M21 9.500l-5 5" /></>);
export const IconFlip = icon(<><path d="M20 12a8 8 0 0 1-13.700 5.600M4 12a8 8 0 0 1 13.700-5.600" /><path d="M18 2.500v4h-4M6 21.500v-4h4" /></>);
export const IconPhotos = icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.500" cy="10" r="1.500" /><path d="M21 15l-5-5-8 9" /></>);
export const IconFlash = icon(<path d="M13 2L5 13.500h5.500L9.500 22 18 10.500h-5.500L13 2z" />);
export const IconTimer = icon(<><circle cx="12" cy="13.500" r="7.500" /><path d="M12 13.500V9.500M9.500 2.500h5" /></>);
export const IconRetake = icon(<path d="M20 12a8 8 0 1 1-2.600-5.900M20 3v5h-5" />);
export const IconDownload = icon(<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3" />);
export const IconShare = icon(<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" />);
export const IconClose = icon(<path d="M6 6l12 12M18 6L6 18" />);
export const IconTrash = icon(<path d="M5 7h14M10 7V4.500h4V7M7 7l1 12.500h8L17 7" />);
export const IconBag = icon(<><path d="M5.500 8.500h13l-1 11.500h-11l-1-11.500z" /><path d="M9 8.500V7a3 3 0 0 1 6 0v1.500" /></>);
export const IconPlus = icon(<path d="M12 6v12M6 12h12" />);
export const IconMinus = icon(<path d="M6 12h12" />);
export const IconTurn = icon(<path d="M5 19L19 5M19 5h-6M19 5v6M5 19h6M5 19v-6" />);
export const IconSpark = () => (
  <svg width="20" height="20" viewBox="0 0 100 100" aria-hidden><path fill="currentColor" d="M50 4C54 34 66 46 96 50 66 54 54 66 50 96 46 66 34 54 4 50 34 46 46 34 50 4Z" /></svg>
);
export const IconInstagram = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.400" cy="6.600" r="1" fill="currentColor" stroke="none" /></svg>
);
