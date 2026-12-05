// The one place the frontend talks to the C++ scoring engine (WebAssembly).
// It converts UI state into the bridge's text request and parses the JSON
// reply. No scoring logic lives here: every number comes from C++.

import createForestEngine from './forestEngine.js';
import { POSITIONS, type PlayerState } from '../state/types';

export type CardCategory =
  | 'TREE' | 'MAMMAL' | 'BAT' | 'HOOVE' | 'DEER' | 'INSECT' | 'BIRD'
  | 'BUTTERFLY' | 'MUSHROOM' | 'PLANT' | 'AMPHIBIAN';

export interface SpeciesInfo {
  id: number;
  name: string;
  category: CardCategory;
}

export interface TreeResult {
  score: number;
  attached: number[]; // in request order: top, bottom, left, right stacks
}

export interface PlayerResult {
  treeScore: number;
  animalScore: number;
  caveScore: number;
  totalScore: number;
  trees: TreeResult[];
}

export interface GameResult {
  players: PlayerResult[];
  winners: number[];
}

interface Engine {
  score: (request: string) => string;
  catalog: () => string;
}

let enginePromise: Promise<Engine> | null = null;

export function loadEngine(): Promise<Engine> {
  enginePromise ??= createForestEngine().then((m) => ({
    score: m.cwrap('fs_score', 'string', ['string']) as (r: string) => string,
    catalog: m.cwrap('fs_catalog', 'string', []) as () => string,
  }));
  return enginePromise;
}

export async function fetchCatalog(): Promise<SpeciesInfo[]> {
  const engine = await loadEngine();
  return JSON.parse(engine.catalog()) as SpeciesInfo[];
}

/** Serialize players into the bridge request (see bridge/ScoringBridge.h). */
export function buildRequest(players: PlayerState[]): string {
  const lines: string[] = [String(players.length)];
  for (const player of players) {
    const trees = player.trees.filter((t) => t.speciesId !== null);
    lines.push(`${player.cave} ${trees.length}`);
    for (const tree of trees) {
      const cards = POSITIONS.flatMap((pos, posIndex) =>
        tree.attached[pos].map((c) => `${c.speciesId} ${posIndex} ${c.matching ?? 0}`),
      );
      lines.push(`${tree.speciesId} ${cards.length}`, ...cards);
    }
  }
  return lines.join('\n');
}

export async function scoreGame(players: PlayerState[]): Promise<GameResult> {
  const engine = await loadEngine();
  const reply = JSON.parse(engine.score(buildRequest(players)));
  if ('error' in reply) throw new Error(`Scoring engine: ${reply.error}`);
  return reply as GameResult;
}
