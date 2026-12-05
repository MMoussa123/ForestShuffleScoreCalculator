// Where each species' picture sits on the card sheets in public/cards.
// Purely visual: names, categories and scoring come from the C++ engine.

export interface SheetInfo {
  url: string;
  width: number;
  height: number;
  cols: number;
  rows: number;
}

const base = import.meta.env.BASE_URL;

export const SHEETS = {
  // Left/right half cards: 14 columns x 7 rows
  lr: { url: `${base}cards/left-right.webp`, width: 2100, height: 3262, cols: 14, rows: 7 },
  // Top/bottom half cards: 7 columns x 14 rows
  ud: { url: `${base}cards/up-down.webp`, width: 2100, height: 3269, cols: 7, rows: 14 },
  // Trees: 5 columns, rows of 466px (only the first two rows are trees)
  trees: { url: `${base}cards/trees.webp`, width: 1500, height: 2330, cols: 5, rows: 5 },
} satisfies Record<string, SheetInfo>;

export type SheetName = keyof typeof SHEETS;

export interface Crop {
  sheet: SheetName;
  x: number;
  y: number;
  w: number;
  h: number;
}

function cell(sheet: SheetName, row: number, col: number): Crop {
  const s = SHEETS[sheet];
  const w = s.width / s.cols;
  const h = s.height / s.rows;
  const inset = 2; // trim grid gutters
  return { sheet, x: col * w + inset, y: row * h + inset, w: w - inset * 2, h: h - inset * 2 };
}

/** One representative card picture per species, keyed by engine name. */
export const CARD_ART: Record<string, Crop> = {
  // Trees
  Linden: cell('trees', 0, 0),
  Oak: cell('trees', 0, 1),
  'Silver Fir': cell('trees', 0, 2),
  Birch: cell('trees', 0, 3),
  Beech: cell('trees', 0, 4),
  Sycamore: cell('trees', 1, 0),
  'Douglas Fir': cell('trees', 1, 1),
  'Horse Chestnut': cell('trees', 1, 2),

  // Left / right cards
  'European Hare': cell('lr', 0, 0),
  'European Badger': cell('lr', 0, 1),
  'Greater Horseshoe Bat': cell('lr', 0, 3),
  'Red Fox': cell('lr', 0, 5),
  Raccoon: cell('lr', 0, 6),
  'Wild Boar': cell('lr', 0, 8),
  'Brown Long-Eared Bat': cell('lr', 0, 10),
  'Roe Deer': cell('lr', 0, 13),
  'Barbastelle Bat': cell('lr', 1, 2),
  'Brown Bear': cell('lr', 1, 4),
  'Beech Marten': cell('lr', 1, 6),
  'Red Deer': cell('lr', 1, 8),
  Lynx: cell('lr', 1, 12),
  Gnat: cell('lr', 2, 3),
  'Violet Carpenter Bee': cell('lr', 2, 5),
  'Fallow Deer': cell('lr', 2, 8),
  'European Fat Dormouse': cell('lr', 3, 2),
  Wolf: cell('lr', 3, 7),
  "Bechstein's Bat": cell('lr', 3, 10),
  Squeaker: cell('lr', 4, 3),

  // Top / bottom cards
  'Great Spotted Woodpecker': cell('ud', 0, 0),
  Chaffinch: cell('ud', 0, 1),
  'Large Tortoiseshell': cell('ud', 0, 2),
  'Camberwell Beauty': cell('ud', 0, 3),
  'Purple Emperor': cell('ud', 0, 4),
  'Silver-Washed Fritillary': cell('ud', 0, 5),
  'Red Squirrel': cell('ud', 0, 6),
  'Penny Bun': cell('ud', 1, 0),
  'Parasol Mushroom': cell('ud', 1, 1),
  Mole: cell('ud', 1, 2),
  Chanterelle: cell('ud', 1, 3),
  'Fly Agaric': cell('ud', 1, 4),
  Blackberries: cell('ud', 1, 5),
  'Wild Strawberries': cell('ud', 1, 6),
  Bullfinch: cell('ud', 2, 0),
  'Tawny Owl': cell('ud', 2, 1),
  'Eurasian Jay': cell('ud', 2, 2),
  Goshawk: cell('ud', 2, 3),
  'Peacock Butterfly': cell('ud', 2, 6),
  'Tree Ferns': cell('ud', 3, 0),
  'Common Toad': cell('ud', 3, 1),
  'Tree Frog': cell('ud', 3, 5),
  'Fire Salamander': cell('ud', 5, 1),
  Hedgehog: cell('ud', 5, 5),
  Fireflies: cell('ud', 7, 0),
  Moss: cell('ud', 7, 2),
  'Wood Ant': cell('ud', 11, 2),
  'Stag Beetle': cell('ud', 11, 3),
  'Pond Turtle': cell('ud', 11, 6),
};

/** The cave card picture (bottom of the trees & rules sheet). */
export const CAVE_ART: Crop = { sheet: 'trees', x: 902, y: 1866, w: 462, h: 296 };

/** Menu filter groups (by engine category). */
export const CATEGORY_GROUPS: { label: string; emoji: string; categories: string[] }[] = [
  { label: 'All', emoji: '✨', categories: [] },
  { label: 'Trees', emoji: '🌳', categories: ['TREE'] },
  { label: 'Mammals', emoji: '🦊', categories: ['MAMMAL'] },
  { label: 'Hooves & Deer', emoji: '🦌', categories: ['HOOVE', 'DEER'] },
  { label: 'Bats', emoji: '🦇', categories: ['BAT'] },
  { label: 'Birds', emoji: '🐦', categories: ['BIRD'] },
  { label: 'Butterflies', emoji: '🦋', categories: ['BUTTERFLY'] },
  { label: 'Insects', emoji: '🐞', categories: ['INSECT'] },
  { label: 'Plants', emoji: '🌿', categories: ['PLANT'] },
  { label: 'Mushrooms', emoji: '🍄', categories: ['MUSHROOM'] },
  { label: 'Amphibians', emoji: '🐸', categories: ['AMPHIBIAN'] },
];

export const CATEGORY_EMOJI: Record<string, string> = Object.fromEntries(
  CATEGORY_GROUPS.slice(1).flatMap((g) => g.categories.map((c) => [c, g.emoji])),
);
