import type { Layout } from '../config/layouts';

/** A tiny drawing of a print layout, made from the same numbers that draw the real print. */
export function LayoutIcon({ layout, size = 30 }: { layout: Layout; size?: number }) {
  const k = size / Math.max(layout.w, layout.h);
  return (
    <svg width={Math.round(layout.w * k)} height={Math.round(layout.h * k)} viewBox={`0 0 ${layout.w} ${layout.h}`} aria-hidden>
      <rect width={layout.w} height={layout.h} fill="currentColor" opacity="0.14" />
      <rect x="20" y="20" width={layout.w - 40} height={layout.h - 40} fill="none" stroke="currentColor" strokeWidth="40" opacity="0.5" />
      {layout.slots.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="currentColor" opacity="0.8" />)}
    </svg>
  );
}
