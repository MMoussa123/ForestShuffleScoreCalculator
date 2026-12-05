import { useMemo, useRef, useState, type WheelEvent } from 'react';
import { CATEGORY_EMOJI, CATEGORY_GROUPS } from '../data/cardArt';
import type { SpeciesInfo } from '../engine/engine';
import { CardArt } from './CardArt';
import { useDrag } from './DragProvider';

/** The card menu at the top of the forest screen: filter chips + a horizontal strip. */
export function CardMenu({ catalog }: { catalog: SpeciesInfo[] }) {
  const [group, setGroup] = useState(0);
  const { held, startPress, toggleTap } = useDrag();
  const strip = useRef<HTMLDivElement>(null);

  const cards = useMemo(() => {
    const cats = CATEGORY_GROUPS[group].categories;
    return cats.length ? catalog.filter((s) => cats.includes(s.category)) : catalog;
  }, [catalog, group]);

  // Let a normal mouse wheel scroll the strip sideways.
  const onWheel = (e: WheelEvent) => {
    if (strip.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) strip.current.scrollLeft += e.deltaY;
  };

  return (
    <section className="card-menu" aria-label="Card menu">
      <div className="card-menu__filters" role="tablist">
        {CATEGORY_GROUPS.map((g, i) => (
          <button
            key={g.label}
            role="tab"
            aria-selected={i === group}
            className={`chip ${i === group ? 'chip--on' : ''}`}
            onClick={() => {
              setGroup(i);
              strip.current?.scrollTo({ left: 0, behavior: 'smooth' });
            }}
          >
            <span aria-hidden>{g.emoji}</span> {g.label}
          </button>
        ))}
      </div>
      <div className="card-menu__strip" ref={strip} onWheel={onWheel}>
        {cards.map((s) => (
          <button
            key={s.id}
            className={`menu-card ${s.category === 'TREE' ? 'menu-card--tree' : ''} ${
              held?.species.id === s.id ? 'menu-card--held' : ''
            }`}
            onPointerDown={(e) => startPress(e, s)}
            // detail === 0 means the click came from the keyboard (Enter/Space).
            onClick={(e) => e.detail === 0 && toggleTap(s)}
            title={`${s.name} — drag me to a + slot, or tap me then tap a slot`}
          >
            <CardArt name={s.name} />
            <span className="menu-card__name">
              <span aria-hidden>{CATEGORY_EMOJI[s.category]}</span> {s.name}
            </span>
          </button>
        ))}
      </div>
      <p className="card-menu__hint">
        {held
          ? held.mode === 'tap'
            ? `🖐️ Holding ${held.species.name} — tap a glowing slot (Esc to put it back)`
            : `🖐️ Drop ${held.species.name} on a glowing slot!`
          : '👆 Drag a card onto a + slot — or tap a card, then tap a slot.'}
      </p>
    </section>
  );
}
