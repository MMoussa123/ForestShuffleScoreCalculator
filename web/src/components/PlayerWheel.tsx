import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

const ITEM = 64; // px height of one number on the wheel

interface Props {
  values: number[];
  value: number;
  onChange: (v: number) => void;
}

/**
 * A spinning drum: scroll, swipe or drag it and the centered number is picked.
 * Arrow keys and tapping a number also work.
 */
export function PlayerWheel({ values, value, onChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(values.indexOf(value) * ITEM);
  const drag = useRef<{ y: number; top: number } | null>(null);
  const settle = useRef<number>(0);

  const scrollToIndex = (i: number, smooth = true) => {
    ref.current?.scrollTo({ top: i * ITEM, behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    scrollToIndex(values.indexOf(value), false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => {
    const top = ref.current!.scrollTop;
    setOffset(top);
    const i = Math.max(0, Math.min(values.length - 1, Math.round(top / ITEM)));
    if (values[i] !== value) onChange(values[i]);
    // Snap after the user stops spinning (also covers mouse drag).
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      if (!drag.current && Math.abs(top - i * ITEM) > 1) scrollToIndex(i);
    }, 120);
  };

  const onKey = (e: KeyboardEvent) => {
    const i = values.indexOf(value);
    if (e.key === 'ArrowUp' && i > 0) scrollToIndex(i - 1);
    else if (e.key === 'ArrowDown' && i < values.length - 1) scrollToIndex(i + 1);
    else return;
    e.preventDefault();
  };

  return (
    <div className="wheel">
      <div className="wheel__window" aria-hidden />
      <div
        ref={ref}
        className="wheel__drum"
        role="spinbutton"
        tabIndex={0}
        aria-valuemin={values[0]}
        aria-valuemax={values[values.length - 1]}
        aria-valuenow={value}
        aria-label="Number of players"
        onScroll={onScroll}
        onKeyDown={onKey}
        // Mouse drag-to-spin (touch already scrolls natively).
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') return;
          drag.current = { y: e.clientY, top: ref.current!.scrollTop };
          (e.target as Element).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current) ref.current!.scrollTop = drag.current.top - (e.clientY - drag.current.y);
        }}
        onPointerUp={() => {
          drag.current = null;
          onScroll();
        }}
      >
        <div style={{ height: ITEM * 2 }} />
        {values.map((v, i) => {
          const dist = (i * ITEM - offset) / ITEM; // -2..2 around the center
          return (
            <button
              key={v}
              tabIndex={-1}
              className={`wheel__item ${v === value ? 'wheel__item--on' : ''}`}
              style={{
                transform: `perspective(400px) rotateX(${dist * -28}deg) scale(${1 - Math.min(Math.abs(dist), 2) * 0.12})`,
                opacity: 1 - Math.min(Math.abs(dist), 2.4) * 0.33,
              }}
              onClick={() => scrollToIndex(i)}
            >
              {v}
            </button>
          );
        })}
        <div style={{ height: ITEM * 2 }} />
      </div>
    </div>
  );
}
