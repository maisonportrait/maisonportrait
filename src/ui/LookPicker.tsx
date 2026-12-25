import { useEffect, useRef } from 'react';
import { LOOKS, LOOK_GROUPS, lookOffered } from '../config/looks';
import { sharedEngine } from '../engine/filter';

const TW = 132;
const TH = 176;

interface Props {
  /** A small picture of the guest. Every look is previewed on it. */
  thumb: HTMLCanvasElement | null;
  value: string;
  /** The chosen occasion. Its own looks (Snowfall at Christmas) come first. */
  occasionId: string;
  onChange: (id: string) => void;
}

/** A row of every look, each shown on the guest's own face instead of a stock sample. */
export function LookPicker({ thumb, value, occasionId, onChange }: Props) {
  const canvases = useRef<Record<string, HTMLCanvasElement | null>>({});
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!thumb) return;
    const engine = sharedEngine();
    engine.upload(thumb, thumb.width, thumb.height);
    for (const l of LOOKS) {
      const c = canvases.current[l.id];
      if (!c) continue;
      const out = engine.draw(TW, TH, l.p, { seed: 3 });
      c.getContext('2d')?.drawImage(out, 0, 0, TW, TH);
    }
  }, [thumb, occasionId]);

  // Keep the chosen look in view, for example after "Surprise me".
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>(`[data-look="${value}"]`);
    const box = row.current;
    if (!el || !box) return;
    const er = el.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    if (er.left >= br.left && er.right <= br.right) return;
    box.scrollTo({ left: box.scrollLeft + (er.left - br.left) - box.clientWidth / 2 + er.width / 2, behavior: 'smooth' });
  }, [value]);

  return (
    <div className="looks" ref={row} role="radiogroup" aria-label="Photo look">
      {LOOK_GROUPS.map((group) => {
        const looks = LOOKS.filter((l) => l.group === group && lookOffered(l, occasionId, value));
        if (!looks.length) return null;
        return (
        <div className="looks-group" key={group}>
          <span className="looks-label">{group}</span>
          {looks.map((l) => (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={l.id === value}
              data-look={l.id}
              className={'look' + (l.id === value ? ' is-on' : '')}
              onClick={() => onChange(l.id)}
            >
              <canvas ref={(el) => { canvases.current[l.id] = el; }} width={TW} height={TH} />
              <span>{l.name}</span>
            </button>
          ))}
        </div>
        );
      })}
    </div>
  );
}
