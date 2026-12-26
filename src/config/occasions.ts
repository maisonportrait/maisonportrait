// Occasion cards. Each occasion is one block: its papers, its greeting, its stickers, words and
// emoji, and the days of the year when the booth shows it first.
//
// Nothing has to be switched on by hand: Christmas and New Year come first on their own dates.
// To force an occasion, add it to the link:  ?occasion=birthday  or  /birthday
// A private event (Liwa) is only shown from its own link:  /liwa
import { FRAMES, type Frame } from './frames';

export interface Occasion {
  id: string;
  name: string;
  nameAr: string;
  /** shown under the name, so the owner can see when it runs */
  when: string;
  inSeason: (d: Date) => boolean;
  /** printed on the card. `main` is the big line, `sub` the small capitals under it. */
  greeting: (d: Date) => { main: string; sub: string } | null;
  papers: Frame[];
  /** sticker id shown on the occasion's button */
  icon: string;
  stickers: string[];
  words: (d: Date) => string[];
  emoji: string[];
  /**
   * Dresses the whole booth while the occasion is running: decorations on the landing page,
   * and the booth starts on this occasion's card and look. Guests can still pick Everyday.
   * Christmas (snow, garland, wreath), New Year (black and gold, balloons, fireworks)
   * and Liwa (the owner's desert poster).
   */
  scene?: 'christmas' | 'newyear' | 'liwa';
  /** The look the camera starts on when the booth is dressed. */
  look?: string;
  /**
   * Only shown to guests who come from its own link (/liwa), for a private event.
   * It never turns itself on, and the main site does not list it.
   */
  linkOnly?: boolean;
}

// ---------- calendar helpers ----------

/** month is 1-12. Handles ranges that cross New Year. */
const between = (d: Date, fromM: number, fromD: number, toM: number, toD: number) => {
  const v = (d.getMonth() + 1) * 100 + d.getDate();
  const a = fromM * 100 + fromD;
  const b = toM * 100 + toD;
  return a <= b ? v >= a && v <= b : v >= a || v <= b;
};

const comingYear = (d: Date) => (d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear());

// ---------- colours ----------

const INK = '#1B1917';
const CREAM = '#F6F1E8';

export const EVERYDAY = 'everyday';

const BIRTHDAY_CONFETTI = ['#E86A8E', '#F2B632', '#6FB7C9', '#8E7AD6', '#F47B3C'];

// Taken from the owner's Liwa poster: the night sky, the gold stars, the red of "A little desert memory".
const LIWA_NIGHT = '#12231A';
const LIWA_GOLD = '#D9AE6A';
const LIWA_RED = '#7E1F1F';

// The order here is the order on the Occasion tab and in the sticker trays: Christmas, Birthday, New Year.
export const OCCASIONS: Occasion[] = [
  {
    id: 'christmas', name: 'Christmas', nameAr: 'ميلاد مجيد', when: '6 to 25 Dec',
    inSeason: (d) => between(d, 12, 6, 12, 25),
    greeting: () => ({ main: 'Merry Christmas', sub: '' }),
    papers: [
      { id: 'xmas-pine', name: 'Pine', bg: '#1F3B2D', ink: CREAM, logo: CREAM, accent: '#E6CF98', pattern: 'snow', patternColor: CREAM, ornaments: ['garland'], palette: ['#C8102E', '#E6CF98', '#F6F1E8'] },
      { id: 'xmas-red', name: 'Red', bg: '#8E1B26', ink: CREAM, logo: CREAM, accent: '#F6E7C1', pattern: 'snow', patternColor: CREAM, ornaments: ['garland'], palette: ['#F6E7C1', '#E6CF98', '#F6F1E8'] },
      { id: 'xmas-snow', name: 'Snow', bg: '#F5F2EA', ink: '#1F3B2D', logo: null, accent: '#C8102E', pattern: 'snow', patternColor: '#B7C8BE', ornaments: ['garland'], palette: ['#C8102E', '#C9A24B', '#1F6B3A'] },
      { id: 'xmas-olive', name: 'Olive', bg: CREAM, ink: '#1F3B2D', logo: null, accent: '#B3122B', image: '/papers/olive-stars.jpg' },
      { id: 'xmas-harlequin', name: 'Harlequin', bg: CREAM, ink: '#3A1218', logo: null, accent: '#B3122B', image: '/papers/harlequin.jpg' },
    ],
    icon: 'tree',
    stickers: ['tree', 'santa-hat', 'snowman', 'reindeer', 'wreath', 'gingerbread', 'stocking', 'candy-cane', 'bauble', 'bell', 'holly', 'cocoa', 'gift', 'snowflake', 'star', 'sparkles'],
    words: () => ['Merry Christmas', 'ميلاد مجيد', 'Ho ho ho', 'Joy', 'Let it snow', 'Cosy season', 'Merry & bright'],
    emoji: ['🎄', '🎅', '🤶', '⛄', '❄️', '🦌', '🍪', '☕', '🧦', '🎁', '⭐', '🔔', '🕯️', '🎀', '❤️', '✨'],
    scene: 'christmas',
    look: 'snow',
  },
  {
    id: 'birthday', name: 'Birthday', nameAr: 'عيد ميلاد', when: 'Any day',
    inSeason: () => false,
    greeting: () => ({ main: 'عيد ميلاد سعيد', sub: 'HAPPY BIRTHDAY' }),
    papers: [
      // Two designed cards from the owner, then the confetti papers.
      { id: 'bday-starlight', name: 'Starlight', bg: '#EDE6DC', ink: INK, logo: null, card: 'starlight' },
      { id: 'bday-ace', name: 'Ace of hearts', bg: '#F3EEE2', ink: '#A3162B', logo: null, card: 'ace' },
      { id: 'bday-blush', name: 'Blush', bg: '#FBE6E8', ink: '#3A1F2B', logo: null, accent: '#C2476B', pattern: 'confetti', ornaments: ['balloons'], palette: BIRTHDAY_CONFETTI },
      { id: 'bday-butter', name: 'Butter', bg: '#FBF0C2', ink: '#3A2A1A', logo: null, accent: '#C2476B', pattern: 'confetti', ornaments: ['balloons'], palette: BIRTHDAY_CONFETTI },
      { id: 'bday-sky', name: 'Sky', bg: '#DCEBF5', ink: '#1B2A3A', logo: '#1B2A3A', accent: '#2F6F9F', pattern: 'confetti', ornaments: ['balloons'], palette: ['#E86A8E', '#F2B632', '#2F8FB7', '#8E7AD6', '#F47B3C'] },
    ],
    icon: 'cake',
    stickers: ['cake', 'cupcake', 'balloons', 'balloon', 'candles', 'popper', 'bunting', 'party-hat', 'gift', 'tiara', 'crown', 'disco', 'bow', 'heart-full', 'sparkles'],
    words: () => ['عيد ميلاد سعيد', 'سنة حلوة', 'Happy birthday', 'Birthday girl', 'Make a wish', 'Another year fabulous', 'Cheers to you'],
    emoji: ['🎂', '🧁', '🍰', '🎈', '🎉', '🎊', '🎁', '🥳', '🍭', '🍬', '👑', '🎀', '💖', '🕯️', '✨'],
  },
  {
    id: 'new-year', name: 'New Year', nameAr: 'سنة جديدة', when: '27 Dec to 2 Jan',
    inSeason: (d) => between(d, 12, 27, 1, 2),
    greeting: (d) => ({ main: 'كل عام وأنتم بخير', sub: `HAPPY NEW YEAR ${comingYear(d)}` }),
    // Three styles, each as a one-photo card and as a paper for the strip: black and gold, pearl and gold, rose gold.
    papers: [
      { id: 'ny-black-card', name: 'Black & Gold', bg: '#0E0D0C', ink: '#F4EBDA', logo: '#E9C979', card: 'ny-black' },
      { id: 'ny-pearl-card', name: 'Pearl & Gold', bg: '#FBF7F0', ink: '#3B2F22', logo: '#A87A22', card: 'ny-pearl' },
      { id: 'ny-rose-card', name: 'Rose Gold', bg: '#F6D9D3', ink: '#4A2A24', logo: '#A3574A', card: 'ny-rose' },
      { id: 'ny-black', name: 'Black strip', bg: '#0E0D0C', ink: '#F4EBDA', logo: '#E9C979', accent: '#E3B04B', party: 'black', palette: ['#E3B04B', '#F4F1EC', '#B07A1E'] },
      { id: 'ny-pearl', name: 'Pearl strip', bg: '#FBF7F0', ink: '#3B2F22', logo: '#A87A22', accent: '#A87A22', party: 'pearl', palette: ['#E3B04B', '#C98A28', '#F4F1EC'] },
      { id: 'ny-rose', name: 'Rose strip', bg: '#F6D9D3', ink: '#4A2A24', logo: '#A3574A', accent: '#B0604F', party: 'rose', palette: ['#D9967F', '#F2B2C1', '#FFFFFF'] },
    ],
    icon: 'ny-firework',
    stickers: ['ny-balloon-gold', 'ny-balloon-white', 'ny-balloon-confetti', 'ny-balloons', 'ny-year', 'ny-hny', 'ny-firework', 'ny-stars', 'ny-sparkler', 'ny-clock', 'ny-gift', 'ny-balloon-rose', 'ny-balloon-pink', 'ny-heart', 'ny-year-rose', 'ny-disco', 'ny-crown', 'ny-bow'],
    words: (d) => [`${comingYear(d)}`, 'سنة جديدة سعيدة', 'Happy New Year', `Hello ${comingYear(d)}`, 'New year, same girls'],
    emoji: ['🎆', '🎇', '🎉', '🎊', '✨', '⭐', '🥳', '🕛', '🌙', '💫'],
    scene: 'newyear',
    look: 'goldsparkle',
  },
  {
    // Her event at Mezair'ah Fort in Liwa with Project*2, 21 Dec to 2 Jan, styled on her poster.
    // Guests reach it from its own link or QR code: maisonportrait.com/liwa
    id: 'liwa', name: 'Liwa', nameAr: 'ليوا', when: 'Event link: /liwa',
    linkOnly: true,
    inSeason: () => false,
    greeting: () => ({ main: 'A little desert memory', sub: 'MEZAIR’AH FORT · LIWA' }),
    papers: [
      // Her poster, with the guest's photo held up in front of the booth.
      { id: 'liwa-poster', name: 'In Liwa', bg: LIWA_NIGHT, ink: CREAM, logo: CREAM, card: 'liwa' },
      { id: 'liwa-night', name: 'Desert night', bg: LIWA_NIGHT, ink: '#F1E6D2', logo: '#F1E6D2', accent: LIWA_GOLD, pattern: 'stars', patternColor: LIWA_GOLD, ornaments: ['diamonds'], palette: [LIWA_GOLD, '#F1E6D2', '#E8AB8D'] },
      { id: 'liwa-sand', name: 'Pink sand', bg: '#E9B49A', ink: '#4A2418', logo: LIWA_RED, accent: LIWA_RED, ornaments: ['diamonds'], palette: [LIWA_RED, LIWA_GOLD, '#F1E6D2'] },
      // The cream strip that comes out of the booth on her poster.
      { id: 'liwa-print', name: 'Booth print', bg: '#F2E6D0', ink: '#3B2A1A', logo: null, accent: LIWA_RED, ornaments: ['diamonds'], palette: [LIWA_RED, LIWA_GOLD, '#4D2D15'] },
    ],
    icon: 'palm',
    stickers: ['desert-star', 'palm', 'dates', 'fort', 'dunes', 'moon', 'mp-star', 'sparkles', 'heart', 'bow'],
    words: () => ['ليوا', 'Liwa', 'A little desert memory', 'ليالي ليوا', 'Desert nights', 'Under the stars', 'ذكرى من ليوا'],
    emoji: ['🌴', '🐎', '🌙', '⭐', '🌟', '✨', '🏜️', '🌅', '🔥', '☕', '🤍', '📸'],
    scene: 'liwa',
    look: 'desertgold',
  },
];

export const getOccasion = (id: string): Occasion | null => OCCASIONS.find((o) => o.id === id) ?? null;

/** Occasions running today, most specific first. */
export const inSeason = (d: Date): Occasion[] => OCCASIONS.filter((o) => o.inSeason(d));

/**
 * The occasions a guest can pick, in the owner's order (Christmas, Birthday, New Year).
 * The occasion from the link comes first; a link-only one (Liwa) shows only then.
 */
export function visibleOccasions(pinned: string | null): Occasion[] {
  const pin = pinned ? getOccasion(pinned) : null;
  return [...(pin ? [pin] : []), ...OCCASIONS.filter((o) => o !== pin && !o.linkOnly)];
}

/** For the Occasion tab: the link's occasion, then the ones running today, then the rest. */
export function orderedOccasions(d: Date, pinned: string | null = null): Occasion[] {
  const list = visibleOccasions(pinned);
  const first = list.filter((o) => o.id === pinned || o.inSeason(d));
  return [...first, ...list.filter((o) => !first.includes(o))];
}

const ALL_PAPERS: Frame[] = [...FRAMES, ...OCCASIONS.flatMap((o) => o.papers)];
/** Any paper by id, everyday or occasion. */
export const getFrame = (id: string): Frame => ALL_PAPERS.find((f) => f.id === id) ?? FRAMES[0];

/** The papers a guest can pick right now: the occasion's own, or the everyday ones. */
export const papersFor = (occasionId: string): Frame[] => getOccasion(occasionId)?.papers ?? FRAMES;

/** The first paper that is not a one-photo card, for when the guest picks a layout. */
export const firstPrintPaper = (occasionId: string): Frame => papersFor(occasionId).find((f) => !f.card) ?? FRAMES[0];

// ---------- words and emoji that are always there ----------

export const WORDS_AR = ['حبيبتي', 'يا هلا', 'ما شاء الله', 'كشخة', 'أحلى بنات', 'ذكريات', 'لحظة حلوة', 'يلا', 'ملكة'];
export const WORDS_EN = ['habibti', 'yalla!', 'mashallah', 'besties', 'that girl', 'so chic', 'best day', 'oui!', 'xoxo', 'c’est moi', 'cheese!'];

/** After the occasions (Christmas, Birthday, New Year) the emoji tray shows these. */
export const EMOJI_GROUPS: { name: string; items: string[] }[] = [
  { name: 'Love', items: ['❤️', '🤍', '💕', '💖', '💗', '💘', '💝', '💌', '😘', '🥰', '😍', '🤗'] },
  { name: 'Glam', items: ['💅', '💄', '👠', '👗', '👜', '💍', '💎', '👑', '🎀', '🕶️', '🪞', '✨'] },
  { name: 'Flowers', items: ['🌸', '🌹', '🌷', '🌺', '💐', '🌼', '🌻', '🦋', '🍃'] },
  { name: 'Treats', items: ['🍓', '🍒', '🍩', '🍪', '🍫', '🍬', '🍭', '🧋', '☕', '🍰', '🧁', '🍦'] },
  { name: 'Sparkle', items: ['✨', '💫', '⭐', '🌟', '🌙', '☁️', '🌈', '🎐'] },
  { name: 'Mood', items: ['😂', '🤭', '😎', '😇', '🤩', '😜', '🙈', '🤳', '👯‍♀️', '💃', '🧕'] },
];

/** Windows shows flag emoji as two letters, so the booth hides them there. Phones show the flag. */
const FLAGS_OK = typeof navigator === 'undefined' || !/Windows/i.test(navigator.userAgent);
export const emojiOk = (e: string) => FLAGS_OK || !/[\u{1F1E6}-\u{1F1FF}]/u.test(e);
