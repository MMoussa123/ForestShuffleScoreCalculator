import { useMemo, useState } from 'react';
import { CardArt } from '../components/CardArt';
import { CardMenu } from '../components/CardMenu';
import { useDrag } from '../components/DragProvider';
import { Modal } from '../components/Modal';
import { Stepper } from '../components/Stepper';
import { TreePlot } from '../components/TreePlot';
import type { PlayerResult, SpeciesInfo } from '../engine/engine';
import {
  addTreeSlot,
  attachCard,
  countCards,
  plantTree,
  removeCard,
  removeTree,
  setMatching,
  type UiPlayer,
} from '../state/gameStore';
import type { PlacedCard, Position } from '../state/types';

const ROE_DEER = 'Roe Deer';

type Dialog =
  | { kind: 'roe'; treeUid: string; pos: Position; edit?: PlacedCard }
  | { kind: 'card'; treeUid: string; pos: Position; card: PlacedCard }
  | { kind: 'tree'; treeUid: string };

interface Props {
  players: UiPlayer[];
  index: number;
  catalog: SpeciesInfo[];
  live?: PlayerResult;
  update: (fn: (p: UiPlayer) => UiPlayer) => void;
  onSelectPlayer: (i: number) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ForestScreen({ players, index, catalog, live, update, onSelectPlayer, onBack, onNext }: Props) {
  const player = players[index];
  const byId = useMemo(() => new Map(catalog.map((s) => [s.id, s])), [catalog]);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [roeCount, setRoeCount] = useState(1);
  const { held, clearHeld } = useDrag();

  const handleAttach = (treeUid: string, pos: Position, s: SpeciesInfo) => {
    if (s.name === ROE_DEER) {
      setRoeCount(1);
      setDialog({ kind: 'roe', treeUid, pos });
    } else {
      update((p) => attachCard(p, treeUid, pos, s.id));
    }
  };

  const roeDeerId = catalog.find((s) => s.name === ROE_DEER)?.id;
  const confirmRoe = () => {
    if (dialog?.kind !== 'roe' || roeDeerId === undefined) return;
    const { treeUid, pos, edit } = dialog;
    update((p) => (edit ? setMatching(p, treeUid, pos, edit.uid, roeCount) : attachCard(p, treeUid, pos, roeDeerId, roeCount)));
    setDialog(null);
  };

  const dialogTree = dialog ? player.trees.find((t) => t.uid === dialog.treeUid) : undefined;
  const dialogTreeName = dialogTree?.speciesId != null ? byId.get(dialogTree.speciesId)?.name : '';

  return (
    <main className="screen screen--forest" onPointerDown={(e) => held?.mode === 'tap' && e.target === e.currentTarget && clearHeld()}>
      <div className="forest-top">
        <nav className="player-tabs" aria-label="Players">
          {players.map((p, i) => (
            <button
              key={i}
              className={`player-tab ${i === index ? 'player-tab--on' : ''}`}
              onClick={() => onSelectPlayer(i)}
              aria-current={i === index}
            >
              {p.name}
              {p.setup && <span className="player-tab__count">{countCards(p)}🃏</span>}
            </button>
          ))}
        </nav>
        <CardMenu catalog={catalog} />
      </div>

      <header className="forest-header">
        <h1 className="heading heading--small">
          🌲 <span className="hl">{player.name}</span>'s forest
        </h1>
        {live && (
          <div className="live-score" title="Running total so far (cave included). Linden & Woodpecker compare with everyone.">
            🌰 <strong>{live.totalScore}</strong> pts so far
          </div>
        )}
      </header>

      <section className="forest" aria-label={`${player.name}'s trees`}>
        {player.trees.map((tree, i) => (
          <TreePlot
            key={tree.uid}
            index={i}
            tree={tree}
            byId={byId}
            result={live?.trees[player.trees.slice(0, i).filter((t) => t.speciesId !== null).length]}
            onPlant={(s) => update((p) => plantTree(p, tree.uid, s.id))}
            onAttach={(pos, s) => handleAttach(tree.uid, pos, s)}
            onCardClick={(pos, card) => setDialog({ kind: 'card', treeUid: tree.uid, pos, card })}
            onTreeClick={() => setDialog({ kind: 'tree', treeUid: tree.uid })}
            onRemoveSlot={() => update((p) => removeTree(p, tree.uid))}
          />
        ))}
        <button className="add-tree" onClick={() => update(addTreeSlot)}>
          <span>＋</span>
          Add a tree slot
        </button>
      </section>

      <footer className="forest-footer">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Back
        </button>
        <button className="btn" onClick={onNext}>
          Next: the cave 🕳️ →
        </button>
      </footer>

      {dialog?.kind === 'roe' && (
        <Modal title="🦌 Roe Deer check-in" onClose={() => setDialog(null)}>
          <div className="modal__art">
            <CardArt name={ROE_DEER} />
          </div>
          <p>
            How many cards in your <strong>entire completed forest</strong> show the same printed tree symbol as this Roe
            Deer (including the Roe Deer itself)?
          </p>
          <Stepper value={roeCount} onChange={setRoeCount} min={1} max={200} label="matching symbols" />
          <p className="muted">Worth 3 × {roeCount} = {3 * roeCount} points</p>
          <div className="row">
            <button className="btn btn--ghost" onClick={() => setDialog(null)}>
              Cancel
            </button>
            <button className="btn" onClick={confirmRoe}>
              {dialog.edit ? 'Save' : 'Place deer'}
            </button>
          </div>
        </Modal>
      )}

      {dialog?.kind === 'card' &&
        (() => {
          const sp = byId.get(dialog.card.speciesId)!;
          const idx = POS_INDEX(dialogTree!, dialog.pos, dialog.card.uid);
          return (
            <Modal title={sp.name} onClose={() => setDialog(null)}>
              <div className="modal__art">
                <CardArt name={sp.name} />
              </div>
              <p className="muted">
                {dialog.pos} of {dialogTreeName}
                {idx > 0 && ` (shared spot, card ${idx + 1})`}
              </p>
              {dialog.card.matching !== undefined && (
                <p>
                  Matching tree symbols: <strong>{dialog.card.matching}</strong>
                </p>
              )}
              <div className="row">
                {sp.name === ROE_DEER && (
                  <button
                    className="btn btn--ghost"
                    onClick={() => {
                      setRoeCount(dialog.card.matching ?? 1);
                      setDialog({ kind: 'roe', treeUid: dialog.treeUid, pos: dialog.pos, edit: dialog.card });
                    }}
                  >
                    ✏️ Edit count
                  </button>
                )}
                <button
                  className="btn btn--danger"
                  onClick={() => {
                    update((p) => removeCard(p, dialog.treeUid, dialog.pos, dialog.card.uid));
                    setDialog(null);
                  }}
                >
                  🗑️ Remove card
                </button>
                <button className="btn" onClick={() => setDialog(null)}>
                  Done
                </button>
              </div>
            </Modal>
          );
        })()}

      {dialog?.kind === 'tree' && dialogTree && (
        <Modal title={dialogTreeName ?? 'Tree'} onClose={() => setDialog(null)}>
          <div className="modal__art">
            <CardArt name={dialogTreeName} />
          </div>
          <p className="muted">To swap the species, drop a different tree card on this tree.</p>
          <div className="row">
            <button
              className="btn btn--danger"
              onClick={() => {
                update((p) => removeTree(p, dialog.treeUid));
                setDialog(null);
              }}
            >
              🪓 Chop tree{countAttached(dialogTree) ? ` + ${countAttached(dialogTree)} cards` : ''}
            </button>
            <button className="btn" onClick={() => setDialog(null)}>
              Done
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}

const POS_INDEX = (tree: { attached: Record<Position, PlacedCard[]> }, pos: Position, uid: string) =>
  tree.attached[pos].findIndex((c) => c.uid === uid);

const countAttached = (tree: { attached: Record<Position, PlacedCard[]> }) =>
  Object.values(tree.attached).reduce((n, s) => n + s.length, 0);
