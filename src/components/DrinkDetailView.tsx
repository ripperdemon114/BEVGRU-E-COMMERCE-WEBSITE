import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import { FLAVOURS, type FlavourSpec } from '../data/flavours';
import { PACK_12_PRICE, formatINR, type BillableCartItem } from '../lib/billingMath';
import {
  getIndexDirection,
  getSpecTabDirection,
  type DrinkSpecTab,
} from '../lib/navigation';
import { CanSprite } from './CanSprite';

interface DrinkDetailViewProps {
  flavour: FlavourSpec;
  onSelectFlavourIndex: (index: number) => void;
  onBackToShop: () => void;
  onAddToCart: (item: Omit<BillableCartItem, 'quantity'>, quantity?: number) => void;
  onBuyNow: (item: Omit<BillableCartItem, 'quantity'>, quantity?: number) => void;
}

const B_VITAMINS = [
  { code: 'B1', name: 'Thiamine', amount: '1.4 mg', rda: '100%', benefit: 'Converts daily carbs into steady cellular energy' },
  { code: 'B2', name: 'Riboflavin', amount: '2.0 mg', rda: '100%', benefit: 'Protects cells against oxidative fatigue' },
  { code: 'B3', name: 'Niacinamide', amount: '14 mg', rda: '100%', benefit: 'Supports sharp focus without stimulants' },
  { code: 'B5', name: 'Pantothenic Acid', amount: '5.0 mg', rda: '100%', benefit: 'Sustains afternoon mental performance' },
  { code: 'B6', name: 'Pyridoxine', amount: '1.9 mg', rda: '100%', benefit: 'Supports balanced mood and clarity' },
  { code: 'B7', name: 'Biotin', amount: '40 mcg', rda: '100%', benefit: 'Aids clean everyday metabolic function' },
  { code: 'B9', name: 'Folic Acid', amount: '220 mcg', rda: '100%', benefit: 'Supports cellular renewal and vitality' },
  { code: 'B12', name: 'Cyanocobalamin', amount: '2.2 mcg', rda: '100%', benefit: 'Clean alertness with zero caffeine crash' },
] as const;

const DRINK_DEEP_INFO: Record<
  FlavourSpec['id'],
  {
    story: string;
    aromaNote: string;
    finishNote: string;
    servingTemp: string;
    sweetness: number;
    tartness: number;
    fizz: number;
    aroma: number;
    ingredients: string;
    review: { author: string; city: string; text: string };
  }
> = {
  grape: {
    story:
      'Crafted around lush dark Concord grape aromatics with crisp micro-carbonation. Hubba Grape delivers full-bodied vineyard sweetness naturally balanced with stevia—zero sugar syrup, zero caffeine jitters.',
    aromaNote: 'Ripe dark Concord grape & subtle berry skin',
    finishNote: 'Clean, chilled, bone-dry sparkling finish',
    servingTemp: 'Serve icy at 3–4°C or over large clear cubes',
    sweetness: 76,
    tartness: 48,
    fizz: 84,
    aroma: 88,
    ingredients:
      'Carbonated purified water, natural Concord grape flavouring substances, acidity regulator (INS 330), full-spectrum B-vitamin blend (B1, B2, B3, B5, B6, B7, B9, B12), plant-derived steviol glycosides (INS 960).',
    review: {
      author: 'Ananya Verma',
      city: 'Bengaluru',
      text: 'Replaced my 4 PM cold brew completely. Crisp Concord grape flavour with zero artificial aftertaste, and I still fall asleep easily at night.',
    },
  },
  lemon: {
    story:
      'Sunlit lemon zest meets high-sparkle refreshment. Lemon Love cuts cleanly through warm afternoons and post-match fatigue with bright citrus tartness and all 8 essential B-vitamins.',
    aromaNote: 'Freshly zested Meyer lemon & bright citrus oil',
    finishNote: 'Zingy, thirst-quenching effervescent snap',
    servingTemp: 'Serve straight from the fridge at 4°C with a fresh mint sprig',
    sweetness: 52,
    tartness: 88,
    fizz: 92,
    aroma: 80,
    ingredients:
      'Carbonated purified water, natural pressed lemon flavouring extracts, acidity regulator (INS 330), full-spectrum B-vitamin blend (B1, B2, B3, B5, B6, B7, B9, B12), steviol glycosides (INS 960).',
    review: {
      author: 'Kabir Malhotra',
      city: 'Mumbai',
      text: 'We keep chilled Lemon Love cans courtside after evening padel matches. Bright citrus fizz without the heavy sugar crash of sodas.',
    },
  },
  passion: {
    story:
      'Bold tropical passion fruit aroma layered over delicate sparkling bubbles. Poppy Passion Fruit is engineered for long creative afternoons when you want vivid flavour and calm focus.',
    aromaNote: 'Sun-ripened golden passion fruit & tropical nectar',
    finishNote: 'Tangy, aromatic lift with crisp dry clarity',
    servingTemp: 'Serve chilled at 4°C in a tall glass over crushed ice',
    sweetness: 68,
    tartness: 74,
    fizz: 82,
    aroma: 94,
    ingredients:
      'Carbonated purified water, natural passion fruit botanical extracts, acidity regulator (INS 330), full-spectrum B-vitamin blend (B1, B2, B3, B5, B6, B7, B9, B12), steviol glycosides (INS 960).',
    review: {
      author: 'Meera Nair',
      city: 'Kochi',
      text: 'Started with the Discovery 4-pack and immediately switched to 12-packs of Passion Fruit. Easily the most aromatic zero-sugar drink I have tried.',
    },
  },
  apple: {
    story:
      'Crisp orchard red apple snap captured in a sparkling 320 ml can. Snappy Apple pairs juicy first-bite freshness with balanced tartness and zero added sugar for an effortless daily refresher.',
    aromaNote: 'Chilled Himalayan red apple & crisp orchard peel',
    finishNote: 'Bright, juicy tartness with light sparkling bubbles',
    servingTemp: 'Serve extra cold at 3°C straight from the can',
    sweetness: 72,
    tartness: 66,
    fizz: 88,
    aroma: 82,
    ingredients:
      'Carbonated purified water, natural crisp red apple flavouring extracts, acidity regulator (INS 330), full-spectrum B-vitamin blend (B1, B2, B3, B5, B6, B7, B9, B12), steviol glycosides (INS 960).',
    review: {
      author: 'Rohan Kapoor',
      city: 'New Delhi',
      text: 'Tastes like biting into a chilled crisp apple with sparkling fizz. Zero sugar and zero caffeine makes it my go-to evening desk drink.',
    },
  },
};

const flavourPanelVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 68,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: -direction * 52,
    scale: 0.985,
  }),
};

const specTabPanelVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 52,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: -direction * 40,
  }),
};

export function DrinkDetailView({
  flavour,
  onSelectFlavourIndex,
  onBackToShop,
  onAddToCart,
  onBuyNow,
}: DrinkDetailViewProps) {
  const [packSize, setPackSize] = useState<6 | 12>(6);
  const [qty, setQty] = useState(1);
  const [flavourDirection, setFlavourDirection] = useState<1 | -1>(1);
  const [specTab, setSpecTab] = useState<DrinkSpecTab>('vitamins');
  const [specDirection, setSpecDirection] = useState<1 | -1>(1);
  const [addedBanner, setAddedBanner] = useState(false);

  const currentFlavourIndex = FLAVOURS.findIndex((f) => f.id === flavour.id);
  const info = DRINK_DEEP_INFO[flavour.id];

  const handleSelectFlavour = (nextIdx: number) => {
    const dir = getIndexDirection(currentFlavourIndex, nextIdx);
    if (dir !== 0) {
      setFlavourDirection(dir);
    }
    onSelectFlavourIndex(nextIdx);
    setQty(1);
  };

  const handleSelectSpecTab = (nextTab: DrinkSpecTab) => {
    if (nextTab === specTab) return;
    const dir = getSpecTabDirection(specTab, nextTab);
    setSpecDirection(dir === -1 ? -1 : 1);
    setSpecTab(nextTab);
  };
  const unitPrice = packSize === 6 ? flavour.pricePack6 : PACK_12_PRICE;
  const lineTotal = unitPrice * qty;

  const currentItem: Omit<BillableCartItem, 'quantity'> = {
    id: `pack${packSize}-${flavour.id}`,
    name: `${flavour.fullName} (Pack of ${packSize})`,
    subtitle: `${packSize} × 320 ml cans · Zero Sugar · Free Shipping`,
    price: unitPrice,
    accentColor: flavour.backdrop,
    flavourId: flavour.id,
  };

  const handleAdd = () => {
    onAddToCart(currentItem, qty);
    setAddedBanner(true);
    window.setTimeout(() => setAddedBanner(false), 1800);
  };

  return (
    <section
      data-testid="drink-detail-view"
      data-drink-id={flavour.id}
      className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] py-10 text-neutral-900 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Breadcrumb + Single-Drink Flavour Switcher */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBackToShop}
            className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-neutral-600 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All BEVGRU Flavours
          </button>

          <div
            className="inline-flex flex-wrap rounded-lg border border-neutral-200 bg-white p-1"
            role="tablist"
            aria-label="Switch drink details"
          >
            {FLAVOURS.map((fl, idx) => {
              const isSelected = fl.id === flavour.id;
              return (
                <motion.button
                  key={fl.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelectFlavour(idx)}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected ? 'text-white' : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="drink-flavour-tab-pill"
                      transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-neutral-950"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{fl.fullName}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Main Contiguous 2-Column Single-Drink Studio */}
        <AnimatePresence mode="wait" custom={flavourDirection} initial={false}>
          <motion.div
            key={flavour.id}
            custom={flavourDirection}
            variants={flavourPanelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <div className="grid items-stretch gap-8 lg:grid-cols-12">
              {/* Left: Signature Pastel Product Studio */}
              <div
                className="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-3xl p-8 sm:min-h-[480px] lg:col-span-6"
                style={{ backgroundColor: flavour.backdrop }}
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ opacity: 0, x: flavourDirection * 56 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none select-none font-bold tracking-tight text-white/35"
                  style={{ fontSize: 'clamp(4.5rem, 11vw, 8.5rem)', lineHeight: 1 }}
                >
                  {flavour.word}
                </motion.span>

                {/* Floating fruit cuts around the can */}
                <motion.div
                  initial={{ opacity: 0, x: flavourDirection * 42, y: -18, rotate: -18 }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: -6 }}
                  transition={{ duration: 0.54, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute top-10 left-8"
                >
                  <CanSprite flavourId={flavour.id} itemIndex={2} heightPx={86} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: flavourDirection * 58, y: 20, rotate: 18 }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: 8 }}
                  transition={{ duration: 0.56, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute right-8 bottom-10"
                >
                  <CanSprite flavourId={flavour.id} itemIndex={1} heightPx={108} />
                </motion.div>

                <motion.div
                  initial={{
                    opacity: 0,
                    x: flavourDirection * 44,
                    y: 16,
                    rotate: flavourDirection * 6,
                    scale: 0.92,
                  }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                  transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <CanSprite flavourId={flavour.id} itemIndex={0} heightPx={320} />
                </motion.div>
              </div>

              {/* Right: Contiguous Purchase & Product Information Module */}
              <div className="flex flex-col justify-between rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                    <span>BEVGRU Nutraceutical Drink</span>
                    <span aria-hidden="true">·</span>
                    <span>320 ml Aluminium Can</span>
                    <span aria-hidden="true">·</span>
                    <span>In Stock</span>
                  </div>

                  <h1 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
                    {flavour.fullName}
                  </h1>

                  <p className="mt-3 text-sm leading-relaxed text-neutral-600">{info.story}</p>

                  {/* 4 Key Single-Can Facts */}
                  <div className="mt-6 grid grid-cols-4 divide-x divide-neutral-200 rounded-xl border border-neutral-200 bg-[#FAF9F6] py-3.5 text-center">
                    <div>
                      <p className="text-base font-bold text-neutral-950 tabular-nums">0 g</p>
                      <p className="text-[11px] text-neutral-500">Sugar</p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-neutral-950 tabular-nums">0 mg</p>
                      <p className="text-[11px] text-neutral-500">Caffeine</p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-neutral-950 tabular-nums">100%</p>
                      <p className="text-[11px] text-neutral-500">8 B-Vitamins</p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-neutral-950 tabular-nums">10 kcal</p>
                      <p className="text-[11px] text-neutral-500">Per Can</p>
                    </div>
                  </div>

                  {/* Pack Size Selection */}
                  <div className="mt-6">
                    <p className="text-xs font-semibold text-neutral-700">Choose Pack Size</p>
                    <div className="mt-2 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Choose pack size">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={packSize === 6}
                        onClick={() => setPackSize(6)}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          packSize === 6
                            ? 'border-neutral-950 bg-[#FAF9F6]'
                            : 'border-neutral-200 bg-white hover:border-neutral-400'
                        }`}
                      >
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-bold text-neutral-950">Pack of 6</span>
                          <span className="text-sm font-bold text-neutral-950 tabular-nums">
                            {formatINR(flavour.pricePack6)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-neutral-500 tabular-nums">
                          ₹158 / can · Free shipping
                        </p>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={packSize === 12}
                        onClick={() => setPackSize(12)}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          packSize === 12
                            ? 'border-neutral-950 bg-[#FAF9F6]'
                            : 'border-neutral-200 bg-white hover:border-neutral-400'
                        }`}
                      >
                        <div className="flex items-baseline justify-between">
                          <span className="text-sm font-bold text-neutral-950">Pack of 12</span>
                          <span className="text-sm font-bold text-neutral-950 tabular-nums">
                            {formatINR(PACK_12_PRICE)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-emerald-700 tabular-nums">
                          ₹146 / can · Save ₹149
                        </p>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quantity + Add to Cart / Buy Now Bar */}
                <div className="mt-7 space-y-3 border-t border-neutral-100 pt-6">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-[#FAF9F6]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="inline-flex h-10 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-9 text-center text-sm font-bold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => Math.min(10, q + 1))}
                        className="inline-flex h-10 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-bold text-neutral-950 tabular-nums">
                        {formatINR(lineTotal)}
                      </p>
                      <p className="text-[11px] text-neutral-500">
                        Inclusive of 18% GST · Prepaid Free Delivery
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={handleAdd}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-neutral-950 bg-white px-4 text-sm font-semibold text-neutral-950 whitespace-nowrap transition-colors hover:bg-neutral-100"
                    >
                      {addedBanner ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-700" />
                          Added to Cart
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          Add to Cart
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onBuyNow(currentItem, qty)}
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800"
                    >
                      Buy Now
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Deep Single-Drink Details Section (Vitamins / Ingredients / Tasting & Review) */}
            <div className="mt-10 grid gap-8 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-8">
                <div
                  className="flex flex-wrap items-center gap-6 border-b border-neutral-200"
                  role="tablist"
                  aria-label={`${flavour.fullName} specifications`}
                >
                  {(
                    [
                      { id: 'vitamins', label: 'Full B-Vitamin Profile' },
                      { id: 'ingredients', label: 'Ingredients & Nutrition' },
                      { id: 'tasting', label: 'Tasting & Serving Notes' },
                    ] as const
                  ).map((tab) => {
                    const isActive = specTab === tab.id;
                    return (
                      <motion.button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleSelectSpecTab(tab.id)}
                        className={`relative pb-4 text-sm font-semibold whitespace-nowrap transition-colors ${
                          isActive ? 'text-neutral-950' : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                      >
                        {tab.label}
                        {isActive && (
                          <motion.span
                            layoutId="drink-spec-tab-underline"
                            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                            className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-neutral-950"
                            aria-hidden="true"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait" custom={specDirection} initial={false}>
                  {specTab === 'vitamins' && (
                    <motion.div
                      key="spec-vitamins"
                      custom={specDirection}
                      variants={specTabPanelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2"
                    >
                      {B_VITAMINS.map((v, idx) => (
                        <motion.div
                          key={v.code}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.28,
                            delay: idx * 0.03,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-neutral-950">
                              Vitamin {v.code} · {v.name}
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-500">{v.benefit}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-bold text-neutral-950 tabular-nums">
                              {v.rda}
                            </p>
                            <p className="text-[11px] text-neutral-400 tabular-nums">{v.amount}</p>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}

                  {specTab === 'ingredients' && (
                    <motion.div
                      key="spec-ingredients"
                      custom={specDirection}
                      variants={specTabPanelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700"
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: 0.04 }}
                      >
                        <p className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                          Complete Ingredients List
                        </p>
                        <p className="mt-1.5">{info.ingredients}</p>
                      </motion.div>
                      <div className="grid gap-4 border-t border-neutral-100 pt-5 sm:grid-cols-3">
                        {[
                          {
                            title: 'Energy & Carbs',
                            body: '10 kcal · 0 g Total Sugars · 0 g Added Sugars · 0 g Fat',
                            tabular: true,
                          },
                          {
                            title: 'Dietary Standard',
                            body: '100% Vegetarian · Vegan Friendly · Gluten Free · FSSAI Certified',
                            tabular: false,
                          },
                          {
                            title: 'Shelf Life',
                            body: '9 months from manufacture. Store cool, serve chilled.',
                            tabular: false,
                          },
                        ].map((col, idx) => (
                          <motion.div
                            key={col.title}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: 0.08 + idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          >
                            <p className="text-xs font-semibold text-neutral-950">{col.title}</p>
                            <p
                              className={`mt-1 text-xs text-neutral-600 ${
                                col.tabular ? 'tabular-nums' : ''
                              }`}
                            >
                              {col.body}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {specTab === 'tasting' && (
                    <motion.div
                      key="spec-tasting"
                      custom={specDirection}
                      variants={specTabPanelVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="mt-6 space-y-5"
                    >
                      <div className="grid gap-4 sm:grid-cols-3">
                        {[
                          { label: 'Aroma', value: info.aromaNote },
                          { label: 'Finish', value: info.finishNote },
                          { label: 'Serving Ritual', value: info.servingTemp },
                        ].map((card, idx) => (
                          <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: idx * 0.05,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="rounded-xl bg-[#FAF9F6] p-4"
                          >
                            <p className="text-xs font-semibold text-neutral-500">{card.label}</p>
                            <p className="mt-1 text-sm font-semibold text-neutral-950">
                              {card.value}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                      <div className="space-y-3 pt-2">
                        {[
                          { label: 'Crisp Fizz', val: info.fizz },
                          { label: 'Fruit Aroma', val: info.aroma },
                          { label: 'Brightness & Tartness', val: info.tartness },
                          { label: 'Natural Sweetness', val: info.sweetness },
                        ].map((m, idx) => (
                          <div key={m.label}>
                            <div className="flex justify-between text-xs font-semibold text-neutral-800">
                              <span>{m.label}</span>
                              <span className="tabular-nums">{m.val}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                              <motion.div
                                initial={{ width: '0%' }}
                                animate={{ width: `${m.val}%` }}
                                transition={{
                                  duration: 0.65,
                                  delay: 0.1 + idx * 0.07,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                                className="h-full rounded-full bg-neutral-950"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right: Verified Drinker Note + Quick Sibling Flavours */}
              <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                <figure className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
                    Verified {flavour.tabLabel} Review
                  </p>
                  <blockquote className="mt-3 text-sm leading-relaxed text-neutral-800">
                    &ldquo;{info.review.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-4 border-t border-neutral-100 pt-3 text-xs text-neutral-500">
                    <span className="font-semibold text-neutral-950">{info.review.author}</span> ·{' '}
                    {info.review.city}
                  </figcaption>
                </figure>

                <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
                    Explore Other Flavours
                  </p>
                  <div className="mt-4 space-y-2.5">
                    {FLAVOURS.map((sib, idx) => {
                      if (sib.id === flavour.id) return null;
                      return (
                        <motion.button
                          key={sib.id}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelectFlavour(idx)}
                          className="flex w-full items-center justify-between rounded-xl border border-neutral-200 p-2.5 text-left transition-colors hover:border-neutral-900 hover:bg-[#FAF9F6]"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-11 w-11 items-center justify-center rounded-lg"
                              style={{ backgroundColor: sib.backdrop }}
                            >
                              <CanSprite flavourId={sib.id} heightPx={38} />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-neutral-950">{sib.fullName}</p>
                              <p className="text-[11px] text-neutral-500 tabular-nums">
                                6-Pack · {formatINR(sib.pricePack6)}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-neutral-400" aria-hidden="true" />
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
