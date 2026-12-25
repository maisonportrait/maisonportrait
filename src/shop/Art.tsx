// Ink drawings of the products, in the style of her camera and face drawings. They stand in for
// product photos until she adds hers in Shopify. The "photo" inside each one is her face drawing.
import { useId } from 'react';
import type { ArtKind } from './types';

const INK = '#1B1917';
const PAPER = '#FBF8F2';
const ROUGE = '#7A1626';
const FACE = '/brand/face-ink.webp';

/** An id that is safe inside url(#...) whatever React's id format is. */
const useSvgId = () => 'a' + useId().replace(/[^a-zA-Z0-9_-]/g, '');

interface ArtProps {
  tint?: string | null;
  /** Let the keychain sway on its nail. */
  swing?: boolean;
  className?: string;
}

export function KeychainArt({ tint, swing = false, className = '' }: ArtProps) {
  const id = useSvgId();
  const glass = tint ?? '#DCE6E8';
  return (
    <svg viewBox="0 0 240 320" className={`art art-keychain${swing ? ' is-swing' : ''} ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}p`}><rect x="82.5" y="160" width="75" height="100" /></clipPath>
        <clipPath id={`${id}f`}><rect x="62" y="140" width="116" height="166" rx="13" /></clipPath>
      </defs>
      <circle cx="120" cy="16" r="3.2" fill={INK} />
      <g className="art-swing">
        {/* split ring, jump ring and chain */}
        <circle cx="120" cy="44" r="25" fill="none" stroke={INK} strokeWidth="2.6" />
        <path d="M99.5 56 A23 23 0 1 1 141 52" fill="none" stroke={INK} strokeWidth="1.3" opacity=".7" />
        <ellipse cx="120" cy="77" rx="5.5" ry="9" fill="none" stroke={INK} strokeWidth="2.2" />
        <ellipse cx="120" cy="93" rx="2.6" ry="8" fill="none" stroke={INK} strokeWidth="2" />
        <ellipse cx="120" cy="109" rx="5.5" ry="9" fill="none" stroke={INK} strokeWidth="2.2" />
        <ellipse cx="120" cy="125" rx="2.6" ry="8" fill="none" stroke={INK} strokeWidth="2" />
        {/* the clear frame and its tab */}
        <path d="M106 141 V130 Q106 124 112 124 H128 Q134 124 134 130 V141" fill={glass} fillOpacity=".6" stroke={INK} strokeWidth="2.2" />
        <circle cx="120" cy="131" r="3.6" fill="#F6F1E8" stroke={INK} strokeWidth="1.6" />
        <rect x="62" y="140" width="116" height="166" rx="13" fill={glass} fillOpacity=".6" stroke={INK} strokeWidth="2.4" />
        <rect x="63.5" y="141" width="116" height="166" rx="13" fill="none" stroke={INK} strokeWidth=".9" opacity=".35" transform="rotate(.6 120 223)" />
        {/* the instant print slipped inside */}
        <rect x="76" y="153" width="88" height="140" rx="1.5" fill={PAPER} stroke={INK} strokeWidth="1.4" />
        <rect x="82.5" y="160" width="75" height="100" fill="#ECE5D8" />
        <image href={FACE} x="35" y="125" width="170" height="170" clipPath={`url(#${id}p)`} />
        <rect x="82.5" y="160" width="75" height="100" fill="none" stroke={INK} strokeWidth="1" />
        {/* light on the acrylic */}
        <path d="M70 172 V200 M70 208 V215" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
        <polygon points="104,140 130,140 88,306 62,306" fill="#fff" opacity=".2" clipPath={`url(#${id}f)`} />
      </g>
      <path d="M196 40 L191 80 M176 52 L212 66 M178 72 L208 48" stroke={ROUGE} strokeWidth="3.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function BookArt({ tint, className = '' }: ArtProps) {
  const id = useSvgId();
  const cover = tint ?? '#EADFCB';
  return (
    <svg viewBox="0 0 320 250" className={`art art-book ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${id}c`}><rect width="26" height="30" /></clipPath>
        <g id={`${id}s`}>
          <rect width="26" height="30" fill="#E7DFD1" />
          <image href={FACE} x="-17" y="-16" width="60" height="60" clipPath={`url(#${id}c)`} />
          <rect width="26" height="30" fill="none" stroke={INK} strokeWidth=".8" />
        </g>
        <g id={`${id}t`}>
          <rect width="34" height="132" fill={PAPER} stroke={INK} strokeWidth="1.2" />
          <use href={`#${id}s`} x="4" y="4" />
          <use href={`#${id}s`} x="4" y="38" />
          <use href={`#${id}s`} x="4" y="72" />
          <path d="M8 116 q3 -6 6 0 t6 0 t6 0" stroke={ROUGE} strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </g>
        <linearGradient id={`${id}l`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor="#3C2814" stopOpacity=".22" />
          <stop offset=".3" stopColor="#3C2814" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#3C2814" stopOpacity=".22" />
          <stop offset=".3" stopColor="#3C2814" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the cover, then the open pages */}
      <path d="M14 42 Q88 30 160 40 Q232 30 306 42 L304 222 Q232 212 160 222 Q88 212 16 222 Z" fill={cover} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M26 48 Q92 38 158 48 V212 Q92 202 28 212 Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M162 48 Q228 38 294 48 L292 212 Q228 202 162 212 Z" fill={PAPER} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M26 48 Q92 38 158 48 V212 Q92 202 28 212 Z" fill={`url(#${id}l)`} />
      <path d="M162 48 Q228 38 294 48 L292 212 Q228 202 162 212 Z" fill={`url(#${id}r)`} />
      <path d="M28 216 Q92 206 158 216 M162 216 Q228 206 292 216" stroke={INK} strokeWidth=".9" opacity=".5" fill="none" />
      {/* strips and a print, each in its clear sleeve */}
      <use href={`#${id}t`} transform="translate(44 62) rotate(-2)" />
      <use href={`#${id}t`} transform="translate(100 60) rotate(1.5)" />
      <use href={`#${id}t`} transform="translate(184 61) rotate(-1)" />
      <g transform="translate(234 72) rotate(4)">
        <rect width="42" height="58" fill={PAPER} stroke={INK} strokeWidth="1.2" />
        <use href={`#${id}s`} transform="translate(4 4) scale(1.3)" />
      </g>
      <g fill="#fff" fillOpacity=".24" stroke={INK} strokeOpacity=".3" strokeWidth=".7">
        <rect x="38" y="56" width="46" height="144" />
        <rect x="94" y="56" width="46" height="144" />
        <rect x="178" y="56" width="46" height="144" />
        <rect x="230" y="64" width="54" height="76" />
      </g>
      <text x="232" y="160" fontFamily="Caveat, cursive" fontSize="14.5" fill={INK} transform="rotate(-4 232 160)">keep them</text>
      <path d="M157 38 H163 V234 L160 228 L157 234 Z" fill={ROUGE} />
      <path d="M296 6 L293 30 M284 13 L306 21 M285 25 L304 11" stroke={ROUGE} strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function ProductArt({ kind, tint, swing, className }: ArtProps & { kind: ArtKind }) {
  return kind === 'keychain' ? <KeychainArt tint={tint} swing={swing} className={className} /> : <BookArt tint={tint} className={className} />;
}
