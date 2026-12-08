// End-to-end checks of the frontend → WebAssembly path, using the same
// scenarios and expected values as the C++ Tests.cpp.
import { describe, expect, it } from 'vitest';
import { attachCard, makePlayers, plantTree, removeCard, setCave, setTreeSlotCount, type UiPlayer } from '../state/gameStore';
import type { Position } from '../state/types';
import { fetchCatalog, scoreGame } from './engine';

const catalog = await fetchCatalog();
const id = (name: string) => {
  const s = catalog.find((c) => c.name === name);
  if (!s) throw new Error(`unknown species ${name}`);
  return s.id;
};

/** Build a player: [[tree, [[card, position, matching?], ...]], ...] */
function forest(trees: [string, [string, Position, number?][]][], cave = 0): UiPlayer {
  let p = setTreeSlotCount(makePlayers(['x'])[0], trees.length);
  trees.forEach(([tree, cards], i) => {
    const uid = p.trees[i].uid;
    p = plantTree(p, uid, id(tree));
    for (const [card, pos, m] of cards) p = attachCard(p, uid, pos, id(card), m);
  });
  return setCave(p, cave);
}
const empty = () => forest([]);

describe('catalog', () => {
  it('lists all 57 species from the C++ CardFactory', () => {
    expect(catalog).toHaveLength(57);
    expect(catalog.filter((s) => s.category === 'TREE')).toHaveLength(8);
  });
});

describe('scores match Tests.cpp', () => {
  it('fixed scores, cave, totals and winner', async () => {
    const p0 = forest(
      [
        ['Birch', [['European Badger', 'left'], ['Tawny Owl', 'top'], ['Raccoon', 'right']]],
        ['Douglas Fir', []],
      ],
      2,
    );
    const r = await scoreGame([p0, empty()]);
    expect(r.players[0]).toMatchObject({ treeScore: 6, animalScore: 7, caveScore: 2, totalScore: 15 });
    expect(r.players[1].totalScore).toBe(0);
    expect(r.winners).toEqual([0]);
    // attached order is top, bottom, left, right
    expect(r.players[0].trees[0]).toEqual({ score: 1, attached: [5, 2, 0] });
  });

  it('shared positions, Silver Fir, Wood Ant, Beech Marten', async () => {
    const r = await scoreGame([
      forest([
        ['Silver Fir', [['European Hare', 'left'], ['European Hare', 'left'], ['Red Fox', 'right'], ['Wood Ant', 'bottom'], ['Tawny Owl', 'top']]],
        ['Birch', [['Beech Marten', 'left']]],
      ]),
    ]);
    // top: owl 5 | bottom: ant 2 | left: hare 2, hare 2 | right: fox 4
    expect(r.players[0].trees[0]).toEqual({ score: 10, attached: [5, 2, 2, 2, 4] });
    expect(r.players[0].trees[1].attached).toEqual([5]);
  });

  it('Roe Deer stores its own matching count; Lynx, Squirrel, Bee', async () => {
    const r = await scoreGame([
      forest([
        ['Oak', [['Red Squirrel', 'left'], ['Lynx', 'right']]],
        ['Oak', [['Roe Deer', 'left', 4], ['Violet Carpenter Bee', 'bottom']]],
      ]),
    ]);
    expect(r.players[0].trees[0].attached).toEqual([5, 10]);
    expect(r.players[0].trees[1].attached).toEqual([0, 12]); // bee (bottom) 0, deer (left) 12
  });

  it('Linden & Woodpecker compare all forests', async () => {
    const me = forest([['Linden', [['Great Spotted Woodpecker', 'top']]]]);
    const tie = await scoreGame([me, forest([['Linden', []]])]);
    expect(tie.players[0].trees[0]).toEqual({ score: 3, attached: [10] });
    const behind = await scoreGame([me, forest([['Linden', []], ['Linden', []]])]);
    expect(behind.players[0].trees[0]).toEqual({ score: 1, attached: [0] });
  });

  it('lookup tables (Horse Chestnut, Fireflies, butterflies, Fire Salamander)', async () => {
    const r = await scoreGame([
      forest([
        ['Horse Chestnut', [['Fireflies', 'bottom'], ['Peacock Butterfly', 'left'], ['Fire Salamander', 'right']]],
        ['Horse Chestnut', []],
        ['Birch', [['Fireflies', 'bottom'], ['Purple Emperor', 'left'], ['Fire Salamander', 'right']]],
      ]),
    ]);
    expect(r.players[0].trees[0]).toEqual({ score: 4, attached: [10, 3, 15] });
    expect(r.players[0].trees[1].score).toBe(0); // the set is scored once, on the first chestnut
  });

  it('Horse Chestnuts score once as a set', async () => {
    const seven = await scoreGame([forest(Array.from({ length: 7 }, () => ['Horse Chestnut', []]))]);
    expect(seven.players[0].treeScore).toBe(49);
    const withBee = await scoreGame([forest([['Horse Chestnut', []], ['Horse Chestnut', [['Violet Carpenter Bee', 'bottom']]]])]);
    expect(withBee.players[0].treeScore).toBe(9);
  });
});

describe('editing', () => {
  it('removing a card updates the score (no stale data)', async () => {
    let p = forest([['Birch', [['Tawny Owl', 'top'], ['Red Fox', 'right'], ['European Hare', 'left']]]]);
    expect((await scoreGame([p])).players[0].animalScore).toBe(5 + 2 + 1);
    p = removeCard(p, p.trees[0].uid, 'left', p.trees[0].attached.left[0].uid);
    expect((await scoreGame([p])).players[0].animalScore).toBe(5);
  });

  it('empty tree slots are ignored and ties are reported', async () => {
    const a = setTreeSlotCount(setCave(empty(), 5), 3);
    const b = forest([['Douglas Fir', []]]);
    const r = await scoreGame([a, b]);
    expect(r.players[0].trees).toHaveLength(0);
    expect(r.winners).toEqual([0, 1]);
  });
});
