import type { SpriteBox } from '../lib/sliderMath';

export interface FruitPieceSpec {
  readonly id: string;
  readonly itemIndex: 1 | 2 | 3;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly rot: number;
  readonly mirror: boolean;
  readonly layer: 'fruit' | 'corner';
  readonly durationSec: number;
  readonly delaySec: number;
}

export interface ShadowEllipseSpec {
  readonly id: string;
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
}

export interface FlavourSpec {
  readonly id: 'grape' | 'lemon' | 'passion' | 'apple';
  readonly tabLabel: string;
  readonly word: string;
  readonly fullName: string;
  readonly backdrop: string;
  readonly accent: string;
  readonly sheetUrl: string;
  /** High-resolution can cut-out (same crop as boxes[0]); use for every can render. */
  readonly canUrl: string;
  readonly productUrl: string;
  readonly pricePack6: number;
  readonly volumeLabel: string;
  readonly tagline: string;
  readonly tastingNotes: string;
  readonly boxes: readonly [SpriteBox, SpriteBox, SpriteBox, SpriteBox];
  readonly can: { readonly x: number; readonly y: number; readonly w: number };
  readonly pieces: readonly FruitPieceSpec[];
}

export const FLOOR_SHADOWS: readonly ShadowEllipseSpec[] = [
  { id: 'left-fruit', cx: 345, cy: 650, w: 170, h: 24 },
  { id: 'center-can', cx: 720, cy: 708, w: 268, h: 28 },
  { id: 'right-fruit', cx: 1318, cy: 638, w: 160, h: 22 },
  { id: 'bottom-right-fruit', cx: 1045, cy: 760, w: 150, h: 22 },
];

export const DISCOVERY_PACK = {
  id: 'discovery-pack',
  name: 'Discovery Variety Pack',
  subtitle: '4 × 320 ml cans · All four flavours',
  price: 799,
  url: 'https://bevgru.com/products/variety-pack',
} as const;

export const FLAVOURS: readonly FlavourSpec[] = [
  {
    id: 'grape',
    tabLabel: 'Grape',
    word: 'Grape',
    fullName: 'Hubba Grape',
    backdrop: '#C2B0DC',
    accent: '#5B3A82',
    sheetUrl: '/assets/sheets/grape.webp',
    canUrl: '/assets/cans/grape.webp',
    productUrl: 'https://bevgru.com/products/hubba-grape',
    pricePack6: 949,
    volumeLabel: '6 × 320 ml cans · Zero Sugar · Zero Caffeine',
    tagline: 'Juicy dark Concord grape fizz fortified with 100% RDA of all 8 B-vitamins.',
    tastingNotes: 'Lush dark grape · Crisp sparkling finish · Naturally sweetened with stevia',
    boxes: [
      { x: 356, y: 114, w: 311, h: 795 },
      { x: 1196, y: 240, w: 680, h: 544 },
      { x: 218, y: 1196, w: 587, h: 680 },
      { x: 1196, y: 1292, w: 680, h: 488 },
    ],
    can: { x: 610, y: 148, w: 220 },
    pieces: [
      { id: 'g-tl', itemIndex: 2, x: 383, y: 174, w: 106, rot: 0, mirror: false, layer: 'fruit', durationSec: 3.6, delaySec: -0.9 },
      { id: 'g-ur', itemIndex: 3, x: 958, y: 232, w: 138, rot: 4, mirror: false, layer: 'fruit', durationSec: 4.3, delaySec: -2.4 },
      { id: 'g-ml', itemIndex: 1, x: 282, y: 468, w: 162, rot: -8, mirror: false, layer: 'fruit', durationSec: 3.9, delaySec: -1.7 },
      { id: 'g-fr', itemIndex: 1, x: 1236, y: 452, w: 150, rot: 15, mirror: true, layer: 'fruit', durationSec: 4.7, delaySec: -3.1 },
      { id: 'g-lr', itemIndex: 2, x: 970, y: 586, w: 112, rot: 26, mirror: false, layer: 'fruit', durationSec: 3.4, delaySec: -0.4 },
      { id: 'g-bl', itemIndex: 1, x: -24, y: 582, w: 286, rot: 0, mirror: false, layer: 'corner', durationSec: 4.9, delaySec: -2.9 },
      { id: 'g-tr', itemIndex: 3, x: 1286, y: 66, w: 220, rot: -10, mirror: false, layer: 'corner', durationSec: 4.1, delaySec: -1.3 },
    ],
  },
  {
    id: 'lemon',
    tabLabel: 'Lemon',
    word: 'Lemon',
    fullName: 'Lemon Love',
    backdrop: '#B4D58A',
    accent: '#3F6212',
    sheetUrl: '/assets/sheets/lemon.webp',
    canUrl: '/assets/cans/lemon.webp',
    productUrl: 'https://bevgru.com/products/lemon-love',
    pricePack6: 949,
    volumeLabel: '6 × 320 ml cans · Zero Sugar · Zero Caffeine',
    tagline: 'Bright sunlit citrus zest balanced for crisp everyday hydration and clean focus.',
    tastingNotes: 'Fresh pressed lemon · Zesty sparkling lift · Zero artificial colours',
    boxes: [
      { x: 355, y: 111, w: 314, h: 801 },
      { x: 1208, y: 172, w: 656, h: 680 },
      { x: 212, y: 1196, w: 599, h: 680 },
      { x: 1196, y: 1198, w: 680, h: 676 },
    ],
    can: { x: 610, y: 148, w: 220 },
    pieces: [
      { id: 'l-tl', itemIndex: 2, x: 376, y: 168, w: 138, rot: -150, mirror: true, layer: 'fruit', durationSec: 4.1, delaySec: -1.5 },
      { id: 'l-ur', itemIndex: 3, x: 960, y: 228, w: 146, rot: 0, mirror: false, layer: 'fruit', durationSec: 3.5, delaySec: -0.7 },
      { id: 'l-ml', itemIndex: 1, x: 298, y: 460, w: 160, rot: 0, mirror: false, layer: 'fruit', durationSec: 4.6, delaySec: -3.4 },
      { id: 'l-fr', itemIndex: 2, x: 1202, y: 462, w: 144, rot: -25, mirror: false, layer: 'fruit', durationSec: 3.8, delaySec: -2.1 },
      { id: 'l-lr', itemIndex: 2, x: 948, y: 600, w: 144, rot: 10, mirror: true, layer: 'fruit', durationSec: 4.4, delaySec: -0.3 },
      { id: 'l-bl', itemIndex: 1, x: -16, y: 572, w: 256, rot: 0, mirror: false, layer: 'corner', durationSec: 4.8, delaySec: -2.7 },
      { id: 'l-tr', itemIndex: 3, x: 1292, y: 58, w: 204, rot: 0, mirror: false, layer: 'corner', durationSec: 3.3, delaySec: -1.8 },
    ],
  },
  {
    id: 'passion',
    tabLabel: 'Passion',
    word: 'Passion',
    fullName: 'Poppy Passion Fruit',
    backdrop: '#F3DA8A',
    accent: '#7C2D12',
    sheetUrl: '/assets/sheets/passion.webp',
    canUrl: '/assets/cans/passion.webp',
    productUrl: 'https://bevgru.com/products/poppy-passion-fruit',
    pricePack6: 949,
    volumeLabel: '6 × 320 ml cans · Zero Sugar · Zero Caffeine',
    tagline: 'Aromatic golden passion fruit packed with B-complex performance without the crash.',
    tastingNotes: 'Tangy tropical pulp · Sun-ripened aroma · Crisp effervescent finish',
    boxes: [
      { x: 356, y: 113, w: 311, h: 797 },
      { x: 1196, y: 181, w: 680, h: 662 },
      { x: 172, y: 1203, w: 680, h: 666 },
      { x: 1298, y: 1196, w: 476, h: 680 },
    ],
    can: { x: 610, y: 148, w: 220 },
    pieces: [
      { id: 'p-tl', itemIndex: 1, x: 382, y: 152, w: 128, rot: 0, mirror: false, layer: 'fruit', durationSec: 3.7, delaySec: -2.2 },
      { id: 'p-ur', itemIndex: 2, x: 966, y: 223, w: 138, rot: -10, mirror: true, layer: 'fruit', durationSec: 4.5, delaySec: -0.6 },
      { id: 'p-ml', itemIndex: 3, x: 300, y: 468, w: 118, rot: 15, mirror: false, layer: 'fruit', durationSec: 3.4, delaySec: -3.5 },
      { id: 'p-fr', itemIndex: 2, x: 1236, y: 462, w: 148, rot: 20, mirror: false, layer: 'fruit', durationSec: 4.2, delaySec: -1.4 },
      { id: 'p-lr', itemIndex: 1, x: 954, y: 582, w: 132, rot: -12, mirror: false, layer: 'fruit', durationSec: 4.9, delaySec: -2.8 },
      { id: 'p-bl', itemIndex: 3, x: -8, y: 556, w: 206, rot: 12, mirror: false, layer: 'corner', durationSec: 4.0, delaySec: -0.8 },
      { id: 'p-tr', itemIndex: 1, x: 1290, y: 58, w: 202, rot: 0, mirror: false, layer: 'corner', durationSec: 3.5, delaySec: -3.0 },
    ],
  },
  {
    id: 'apple',
    tabLabel: 'Apple',
    word: 'Apple',
    fullName: 'Snappy Apple',
    backdrop: '#F2AFC0',
    accent: '#881337',
    sheetUrl: '/assets/sheets/apple.webp',
    canUrl: '/assets/cans/apple.webp',
    productUrl: 'https://bevgru.com/products/snappy-apple',
    pricePack6: 949,
    volumeLabel: '6 × 320 ml cans · Zero Sugar · Zero Caffeine',
    tagline: 'Crisp orchard red apple snap with zero sugar, zero preservatives, and clean stamina.',
    tastingNotes: 'Chilled red apple · Bright crisp tartness · Light sparkling bubbles',
    boxes: [
      { x: 353, y: 110, w: 317, h: 803 },
      { x: 1233, y: 172, w: 606, h: 680 },
      { x: 173, y: 1196, w: 678, h: 680 },
      { x: 1219, y: 1196, w: 634, h: 680 },
    ],
    can: { x: 609, y: 148, w: 222 },
    pieces: [
      { id: 'a-tl', itemIndex: 1, x: 374, y: 144, w: 124, rot: 0, mirror: false, layer: 'fruit', durationSec: 4.4, delaySec: -1.1 },
      { id: 'a-ur', itemIndex: 2, x: 956, y: 225, w: 126, rot: 20, mirror: false, layer: 'fruit', durationSec: 3.6, delaySec: -2.6 },
      { id: 'a-ml', itemIndex: 3, x: 290, y: 458, w: 136, rot: -10, mirror: false, layer: 'fruit', durationSec: 4.1, delaySec: -0.5 },
      { id: 'a-fr', itemIndex: 3, x: 1246, y: 438, w: 132, rot: 15, mirror: false, layer: 'fruit', durationSec: 3.3, delaySec: -3.2 },
      { id: 'a-lr', itemIndex: 2, x: 962, y: 562, w: 138, rot: -15, mirror: false, layer: 'fruit', durationSec: 4.7, delaySec: -1.9 },
      { id: 'a-bl', itemIndex: 1, x: -12, y: 552, w: 242, rot: 0, mirror: false, layer: 'corner', durationSec: 4.2, delaySec: -3.6 },
      { id: 'a-tr', itemIndex: 3, x: 1292, y: 60, w: 202, rot: 20, mirror: false, layer: 'corner', durationSec: 3.8, delaySec: -0.9 },
    ],
  },
];
