import type { SpeciesInfo, TreeResult } from '../engine/engine';
import { isFull } from '../state/gameStore';
import { POSITIONS, type PlacedCard, type Position, type TreeSlot } from '../state/types';
import { CardArt } from './CardArt';
import { useDrag, useDropTarget } from './DragProvider';

const isTree = (s: SpeciesInfo) => s.category === 'TREE';
const notTree = (s: SpeciesInfo) => s.category !== 'TREE';

interface SlotProps {
  id: string;
  accepts: (s: SpeciesInfo) => boolean;
  onDrop: (s: SpeciesInfo) => void;
  kind: 'tree' | Position;
  label: string;
  extra?: boolean;
}

/** An empty "+" slot that accepts dropped cards. */
function Slot({ id, accepts, onDrop, kind, label, extra }: SlotProps) {
  const { active, props } = useDropTarget(id, accepts, onDrop);
  return (
    <div
      {...props}
      className={`slot slot--${kind} ${active ? 'slot--active' : ''} ${extra ? 'slot--extra' : ''}`}
      aria-label={label}
      role="button"
    >
      <span className="slot__plus" aria-hidden>
        +
      </span>
    </div>
  );
}

interface PlacedProps {
  dropId: string;
  card: { name: string; score?: number; badge?: string };
  accepts: (s: SpeciesInfo) => boolean;
  onDrop: (s: SpeciesInfo) => void;
  onClick: () => void;
  className: string;
}

/** A placed card. Dropping a compatible card on it stacks/replaces. */
function Placed({ dropId, card, accepts, onDrop, onClick, className }: PlacedProps) {
  const { active, props } = useDropTarget(dropId, accepts, onDrop);
  const { held } = useDrag();
  return (
    <button
      {...props}
      onClick={props.onClick ?? (held ? undefined : onClick)}
      className={`placed ${className} ${active ? 'placed--active' : ''}`}
      title={`${card.name}${card.score !== undefined ? ` — ${card.score} pts` : ''} (click to edit or remove)`}
    >
      <CardArt name={card.name} />
      {card.score !== undefined && <span className="score-badge">{card.score}</span>}
      {card.badge && <span className="info-badge">{card.badge}</span>}
    </button>
  );
}

export interface TreePlotProps {
  index: number;
  tree: TreeSlot;
  byId: Map<number, SpeciesInfo>;
  result?: TreeResult;
  onPlant: (species: SpeciesInfo) => void;
  onAttach: (pos: Position, species: SpeciesInfo) => void;
  onCardClick: (pos: Position, card: PlacedCard) => void;
  onTreeClick: () => void;
  onRemoveSlot: () => void;
}

export function TreePlot({ index, tree, byId, result, onPlant, onAttach, onCardClick, onTreeClick, onRemoveSlot }: TreePlotProps) {
  const { held } = useDrag();
  const treeSpecies = tree.speciesId !== null ? byId.get(tree.speciesId) : undefined;

  if (!treeSpecies) {
    return (
      <div className="plot plot--empty">
        <Slot id={`${tree.uid}-tree`} kind="tree" accepts={isTree} onDrop={onPlant} label={`Empty tree slot ${index + 1}`} />
        <button className="plot__remove" onClick={onRemoveSlot} aria-label="Remove this empty tree slot" title="Remove slot">
          ✕
        </button>
      </div>
    );
  }

  // Scores come back from the engine flattened in POSITIONS order.
  const scoreOf: Record<string, number> = {};
  if (result) {
    let i = 0;
    for (const pos of POSITIONS) for (const c of tree.attached[pos]) scoreOf[c.uid] = result.attached[i++];
  }

  // When all four spots are taken, show extra "+" slots around every occupied
  // spot while a card is being held. They vanish once the card is placed.
  const showExtra = held !== null && notTree(held.species) && isFull(tree);

  return (
    <div className={`plot ${showExtra ? 'plot--expanded' : ''}`}>
      {POSITIONS.map((pos) => {
        const stack = tree.attached[pos];
        return (
          <div key={pos} className={`plot__spot plot__spot--${pos}`}>
            {stack.length === 0 ? (
              <Slot
                id={`${tree.uid}-${pos}`}
                kind={pos}
                accepts={notTree}
                onDrop={(s) => onAttach(pos, s)}
                label={`${pos} of ${treeSpecies.name}`}
              />
            ) : (
              <div className={`stack stack--${pos}`} style={{ ['--n' as string]: stack.length }}>
                {stack.map((card, i) => {
                  const sp = byId.get(card.speciesId);
                  return (
                    <Placed
                      key={card.uid}
                      dropId={`${card.uid}-stack`}
                      card={{
                        name: sp?.name ?? '?',
                        score: scoreOf[card.uid],
                        badge: card.matching ? `🌲×${card.matching}` : undefined,
                      }}
                      accepts={notTree}
                      onDrop={(s) => onAttach(pos, s)}
                      onClick={() => onCardClick(pos, card)}
                      className={`placed--${pos} placed--layer${Math.min(i, 5)}`}
                    />
                  );
                })}
                {stack.length > 1 && <span className="stack__count">×{stack.length}</span>}
                {showExtra && (
                  <Slot
                    id={`${tree.uid}-${pos}-extra`}
                    kind={pos}
                    extra
                    accepts={notTree}
                    onDrop={(s) => onAttach(pos, s)}
                    label={`Share the ${pos} spot of ${treeSpecies.name}`}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
      <div className="plot__spot plot__spot--tree">
        <Placed
          dropId={`${tree.uid}-tree`}
          card={{ name: treeSpecies.name, score: result?.score }}
          accepts={isTree}
          onDrop={onPlant}
          onClick={onTreeClick}
          className="placed--tree"
        />
      </div>
    </div>
  );
}
