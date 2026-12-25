import type { Touches } from './config/looks';

export interface Sticker {
  id: string;
  kind: 'art' | 'text' | 'emoji';
  /** sticker id for art, the words for text, the emoji itself for emoji */
  ref: string;
  color: string;
  /** centre, 0..1 of the print */
  x: number;
  y: number;
  /** width as a share of the print width */
  size: number;
  rot: number;
  aspect: number;
}

/** Everything the guest chose. The photos themselves are never changed, so any of this can be edited after shooting. */
export interface Design {
  lookId: string;
  amount: number;
  touches: Touches;
  layoutId: string;
  /** 'everyday' or an id from config/occasions.ts */
  occasionId: string;
  frameId: string;
  caption: string;
  showDate: boolean;
  stickers: Sticker[];
  /** which photo a one-photo card shows */
  cardShot?: number;
}

export interface Session {
  id: number;
  shots: HTMLCanvasElement[];
  takenAt: Date;
}

/** Set from the link, for example ?event=Sara+%26+Tom&sub=12+June+2027 */
export interface EventInfo {
  name: string;
  sub: string;
}

declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
