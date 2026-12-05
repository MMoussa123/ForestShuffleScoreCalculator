export const POSITIONS = ['top', 'bottom', 'left', 'right'] as const;
export type Position = (typeof POSITIONS)[number];

export interface PlacedCard {
  uid: string;
  speciesId: number;
  /** Roe Deer only: cards in the forest with its printed tree symbol (incl. itself). */
  matching?: number;
}

export interface TreeSlot {
  uid: string;
  speciesId: number | null; // null = empty "+" slot
  attached: Record<Position, PlacedCard[]>;
}

export interface PlayerState {
  name: string;
  trees: TreeSlot[];
  cave: number;
}

let counter = 0;
export const newId = () => `c${Date.now().toString(36)}${(counter++).toString(36)}`;

export const emptyTree = (): TreeSlot => ({
  uid: newId(),
  speciesId: null,
  attached: { top: [], bottom: [], left: [], right: [] },
});
