// Paper styles for the print. To add a paper, add a line here.
// Papers that belong to an occasion (Christmas, Birthday ...) live in occasions.ts.
import type { PartyId } from '../engine/party';

export type Pattern = 'stars' | 'stripes' | 'gingham' | 'dots' | 'geo' | 'confetti' | 'snow';

/** Decorations drawn on the print by code. Each one is explained in engine/ornaments.ts. */
export type Ornament = 'lanterns' | 'bunting' | 'floral' | 'garland' | 'fireworks' | 'balloons' | 'band' | 'clips' | 'diamonds';

/** A designed card that holds one photo. Each one is drawn in engine/cards.ts. */
export type CardId = 'starlight' | 'ace' | 'liwa' | 'ny-black' | 'ny-pearl' | 'ny-rose';

export interface Frame {
  id: string;
  name: string;
  /** the paper colour. On a picture paper it is the label behind the logo. */
  bg: string;
  ink: string; // colour of the date and caption
  logo: string | null; // null keeps the logo in its own burgundy
  pattern?: Pattern;
  patternColor?: string;
  /** a picture to print the paper with, from /public/papers */
  image?: string;
  /** a designed card with one photo, in place of a layout */
  card?: CardId;
  /** colour of the greeting on an occasion card */
  accent?: string;
  ornaments?: Ornament[];
  /** colours used by the ornaments and by confetti */
  palette?: string[];
  /** a New Year paper in one of the three party colours (engine/party.ts): shiny balloons, gold light, a big shiny year */
  party?: PartyId;
}

const INK = '#1B1917';
const CREAM = '#F6F1E8';
const ROUGE = '#7A1626';

/** The owner's own papers. Each gets a cream label so the logo reads on the pattern. */
export const PICTURE_PAPERS: Frame[] = [
  { id: 'guepard', name: 'Guépard', bg: CREAM, ink: INK, logo: null, accent: '#9A6A2A', image: '/papers/cheetah.jpg' },
  { id: 'zebre', name: 'Zèbre', bg: CREAM, ink: INK, logo: null, accent: ROUGE, image: '/papers/zebra.jpg', ornaments: ['clips'] },
  { id: 'tigre', name: 'Tigre', bg: CREAM, ink: INK, logo: null, accent: '#B8923A', image: '/papers/tiger.jpg' },
  { id: 'etoiles-bleues', name: 'Rayures étoilées', bg: CREAM, ink: INK, logo: null, accent: '#B8923A', image: '/papers/star-stripes.jpg' },
  { id: 'olive', name: 'Olive', bg: CREAM, ink: INK, logo: null, accent: '#B8923A', image: '/papers/olive-stars.jpg' },
  { id: 'arlequin', name: 'Arlequin', bg: CREAM, ink: INK, logo: null, accent: '#B8923A', image: '/papers/harlequin.jpg' },
];

export const FRAMES: Frame[] = [
  { id: 'creme', name: 'Crème', bg: '#F5F0E6', ink: INK, logo: null },
  ...PICTURE_PAPERS,
  { id: 'noir', name: 'Noir', bg: '#161412', ink: CREAM, logo: CREAM },
  { id: 'bordeaux', name: 'Bordeaux', bg: ROUGE, ink: CREAM, logo: CREAM },
  { id: 'blush', name: 'Blush', bg: '#F2DAD5', ink: INK, logo: null },
  { id: 'sauge', name: 'Sauge', bg: '#D9DFCB', ink: INK, logo: null },
  { id: 'ciel', name: 'Ciel', bg: '#D6E1EA', ink: INK, logo: null },
  { id: 'beurre', name: 'Beurre', bg: '#F4E6B4', ink: INK, logo: null },
  { id: 'lilas', name: 'Lilas', bg: '#E6DDF1', ink: INK, logo: null },
  { id: 'sable', name: 'Sable', bg: '#E9D9BD', ink: INK, logo: null },
  { id: 'kraft', name: 'Kraft', bg: '#C8A67A', ink: '#2A1A12', logo: '#2A1A12' },
  { id: 'vichy', name: 'Vichy', bg: '#F5F0E6', ink: INK, logo: null, pattern: 'gingham', patternColor: ROUGE },
  { id: 'rayures', name: 'Rayures', bg: '#F5F0E6', ink: INK, logo: null, pattern: 'stripes', patternColor: ROUGE },
  { id: 'pois', name: 'Pois', bg: '#F2DAD5', ink: INK, logo: null, pattern: 'dots', patternColor: ROUGE },
  { id: 'etoiles', name: 'Nuit étoilée', bg: '#1A2036', ink: CREAM, logo: CREAM, pattern: 'stars', patternColor: '#E6CF98' },
  { id: 'perle', name: 'Perle', bg: '#F7F3EC', ink: '#3A2A1A', logo: null, pattern: 'geo', patternColor: '#B8923A' },
];
