// Immutable helpers for editing players' forests. The UI never holds C++
// objects: each scoring call sends a fresh snapshot of this state to the
// engine, which rebuilds every card from scratch. Removing or editing a card
// therefore cannot leave stale pointers or outdated scores behind.

import { emptyTree, newId, type PlayerState, type Position, type TreeSlot } from './types';

export interface UiPlayer extends PlayerState {
  /** Has this player chosen their starting number of tree slots yet? */
  setup: boolean;
}

export const makePlayers = (names: string[]): UiPlayer[] =>
  names.map((name, i) => ({
    name: name.trim() || `Player ${i + 1}`,
    trees: [],
    cave: 0,
    setup: false,
  }));

function updateTree(player: UiPlayer, treeUid: string, fn: (t: TreeSlot) => TreeSlot): UiPlayer {
  return { ...player, trees: player.trees.map((t) => (t.uid === treeUid ? fn(t) : t)) };
}

export function setTreeSlotCount(player: UiPlayer, count: number): UiPlayer {
  const trees = player.trees.slice(0, Math.max(count, player.trees.filter((t) => t.speciesId !== null).length));
  while (trees.length < count) trees.push(emptyTree());
  return { ...player, trees, setup: true };
}

export const addTreeSlot = (player: UiPlayer): UiPlayer => ({ ...player, trees: [...player.trees, emptyTree()] });

export const removeTree = (player: UiPlayer, treeUid: string): UiPlayer => ({
  ...player,
  trees: player.trees.filter((t) => t.uid !== treeUid),
});

/** Place (or swap) the tree species in a slot; attached cards stay put. */
export const plantTree = (player: UiPlayer, treeUid: string, speciesId: number): UiPlayer =>
  updateTree(player, treeUid, (t) => ({ ...t, speciesId }));

export const attachCard = (
  player: UiPlayer,
  treeUid: string,
  position: Position,
  speciesId: number,
  matching?: number,
): UiPlayer =>
  updateTree(player, treeUid, (t) => ({
    ...t,
    attached: { ...t.attached, [position]: [...t.attached[position], { uid: newId(), speciesId, matching }] },
  }));

export const removeCard = (player: UiPlayer, treeUid: string, position: Position, cardUid: string): UiPlayer =>
  updateTree(player, treeUid, (t) => ({
    ...t,
    attached: { ...t.attached, [position]: t.attached[position].filter((c) => c.uid !== cardUid) },
  }));

export const setMatching = (
  player: UiPlayer,
  treeUid: string,
  position: Position,
  cardUid: string,
  matching: number,
): UiPlayer =>
  updateTree(player, treeUid, (t) => ({
    ...t,
    attached: {
      ...t.attached,
      [position]: t.attached[position].map((c) => (c.uid === cardUid ? { ...c, matching } : c)),
    },
  }));

export const setCave = (player: UiPlayer, cave: number): UiPlayer => ({ ...player, cave: Math.max(0, cave) });

export const isFull = (t: TreeSlot) =>
  t.attached.top.length > 0 && t.attached.bottom.length > 0 && t.attached.left.length > 0 && t.attached.right.length > 0;

/** Number of cards placed in a forest (trees + attached). */
export const countCards = (p: PlayerState) =>
  p.trees.reduce(
    (n, t) => n + (t.speciesId === null ? 0 : 1) + Object.values(t.attached).reduce((m, s) => m + s.length, 0),
    0,
  );
