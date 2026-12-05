// Pointer-based drag & drop that works with mouse, touch and pen.
//  - Drag a card from the menu and release it over a "+" slot, or
//  - Tap a card to pick it up, then tap a slot (handy on phones).
// On touch screens a horizontal swipe still scrolls the card menu; moving
// the finger downward starts the drag.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { CardArt } from './CardArt';
import type { SpeciesInfo } from '../engine/engine';

export interface Held {
  species: SpeciesInfo;
  mode: 'drag' | 'tap';
}

type DropHandler = { accepts: (s: SpeciesInfo) => boolean; onDrop: (s: SpeciesInfo) => void };

interface DragApi {
  held: Held | null;
  startPress: (e: ReactPointerEvent, species: SpeciesInfo) => void;
  clearHeld: () => void;
  toggleTap: (species: SpeciesInfo) => void;
  registerTarget: (id: string, handler: DropHandler) => () => void;
  dropOn: (id: string) => boolean;
}

const DragContext = createContext<DragApi | null>(null);

export function useDrag(): DragApi {
  const ctx = useContext(DragContext);
  if (!ctx) throw new Error('useDrag must be used inside <DragProvider>');
  return ctx;
}

const THRESHOLD = 8;

export function DragProvider({ children }: { children: ReactNode }) {
  const [held, setHeld] = useState<Held | null>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const targets = useRef(new Map<string, DropHandler>());
  const heldRef = useRef<Held | null>(null);
  heldRef.current = held;

  const registerTarget = useCallback((id: string, handler: DropHandler) => {
    targets.current.set(id, handler);
    return () => {
      if (targets.current.get(id) === handler) targets.current.delete(id);
    };
  }, []);

  const dropOn = useCallback((id: string) => {
    const current = heldRef.current;
    const target = targets.current.get(id);
    if (!current || !target || !target.accepts(current.species)) return false;
    setHeld(null);
    target.onDrop(current.species);
    return true;
  }, []);

  const clearHeld = useCallback(() => setHeld(null), []);

  // Pick a card up (tap / keyboard), or put it back if it is already held.
  const toggleTap = useCallback(
    (species: SpeciesInfo) =>
      setHeld((h) => (h && h.species.id === species.id && h.mode === 'tap' ? null : { species, mode: 'tap' })),
    [],
  );

  const startPress = useCallback(
    (e: ReactPointerEvent, species: SpeciesInfo) => {
      if (e.button !== 0) return;
      const startX = e.clientX;
      const startY = e.clientY;
      const isMouse = e.pointerType === 'mouse';
      let dragging = false;

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!dragging) {
          if (Math.hypot(dx, dy) < THRESHOLD) return;
          // Touch: horizontal swipes belong to the menu scroller.
          if (!isMouse && Math.abs(dx) > Math.abs(dy)) return cleanup();
          dragging = true;
          setHeld({ species, mode: 'drag' });
          document.body.classList.add('is-dragging');
        }
        ev.preventDefault();
        setGhost({ x: ev.clientX, y: ev.clientY });
        // Auto-scroll near the top/bottom edges.
        const edge = 70;
        if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 14);
        else if (ev.clientY < edge) window.scrollBy(0, -14);
      };

      const onUp = (ev: PointerEvent) => {
        cleanup();
        if (!dragging) {
          toggleTap(species);
          return;
        }
        const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('[data-drop]');
        if (!(el && dropOn(el.dataset.drop!))) setHeld(null);
      };

      const onCancel = () => {
        cleanup();
        if (dragging) setHeld(null);
      };

      function cleanup() {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        document.body.classList.remove('is-dragging');
        setGhost(null);
      }

      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [dropOn, toggleTap],
  );

  // Escape puts a held card back.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setHeld(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const api = useMemo(
    () => ({ held, startPress, clearHeld, toggleTap, registerTarget, dropOn }),
    [held, startPress, clearHeld, toggleTap, registerTarget, dropOn],
  );

  return (
    <DragContext.Provider value={api}>
      {children}
      {held?.mode === 'drag' && ghost && (
        <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
          <CardArt name={held.species.name} />
        </div>
      )}
    </DragContext.Provider>
  );
}

/** Register a drop target; returns props to spread on the slot element. */
export function useDropTarget(id: string, accepts: (s: SpeciesInfo) => boolean, onDrop: (s: SpeciesInfo) => void) {
  const { held, registerTarget, dropOn } = useDrag();
  const handler = useRef<DropHandler>({ accepts, onDrop });
  handler.current.accepts = accepts;
  handler.current.onDrop = onDrop;

  useEffect(
    () =>
      registerTarget(id, {
        accepts: (s) => handler.current.accepts(s),
        onDrop: (s) => handler.current.onDrop(s),
      }),
    [id, registerTarget],
  );

  const active = held !== null && accepts(held.species);
  return {
    active,
    props: {
      'data-drop': id,
      onClick: held?.mode === 'tap' && active ? () => dropOn(id) : undefined,
    },
  };
}
