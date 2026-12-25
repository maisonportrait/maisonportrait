// Print layouts. All sizes are in pixels of the final saved picture.
export interface Rect { x: number; y: number; w: number; h: number }

export interface Layout {
  id: string;
  name: string;
  hint: string;
  shots: number;
  w: number;
  h: number;
  slots: Rect[];
  footer: Rect;
}

const PAD = 90;
const GAP = 54;

function column(count: number, pw: number, ph: number, foot: number): Pick<Layout, 'w' | 'h' | 'slots' | 'footer'> {
  const slots = Array.from({ length: count }, (_, i) => ({ x: PAD, y: PAD + i * (ph + GAP), w: pw, h: ph }));
  const fy = PAD + count * ph + (count - 1) * GAP;
  const w = pw + PAD * 2;
  return { w, h: fy + foot, slots, footer: { x: 0, y: fy, w, h: foot } };
}

// The owner keeps two: the classic strip and the instant. To bring one back, add a line here.
export const LAYOUTS: Layout[] = [
  // Same size as the strip on the original site.
  { id: 'strip3', name: 'Classic strip', hint: '3 portraits', shots: 3, ...column(3, 1020, 1360, 470) },
  { id: 'instant', name: 'Instant', hint: '1 square', shots: 1, ...column(1, 1220, 1220, 440) },
];

export const getLayout = (id: string): Layout => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];
