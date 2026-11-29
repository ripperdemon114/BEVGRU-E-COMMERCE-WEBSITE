import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Minus, ShoppingBag, ArrowRight, Check, Sparkles } from 'lucide-react';
import { DISCOVERY_PACK, FLAVOURS, type FlavourSpec } from '../data/flavours';
import {
  CUSTOM_BOX_PRICE,
  CUSTOM_BOX_SIZE,
  PACK_12_PRICE,
  formatINR,
  summarizeCustomBox,
  type BillableCartItem,
} from '../lib/billingMath';
import { CanSprite } from './CanSprite';

interface FlavourCatalogProps {
  activeFlavourId: FlavourSpec['id'];
  cart: BillableCartItem[];
  onAddToCart: (item: Omit<BillableCartItem, 'quantity'>) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onBuyNow: (item: Omit<BillableCartItem, 'quantity'>) => void;
  onInspectDrink: (index: number) => void;
}

export function FlavourCatalog({
  activeFlavourId,
  cart,
  onAddToCart,
  onUpdateQty,
  onBuyNow,
  onInspectDrink,
}: FlavourCatalogProps) {
  const [viewMode, setViewMode] = useState<'singles' | 'custom'>('singles');
  const [packSize, setPackSize] = useState<6 | 12>(6);
  const [customCounts, setCustomCounts] = useState<Record<FlavourSpec['id'], number>>({
    grape: 0,
    lemon: 0,
    passion: 0,
    apple: 0,
  });
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const labelMap: Record<string, string> = Object.fromEntries(
    FLAVOURS.map((f) => [f.id, f.tabLabel]),
  );
  const boxSummary = summarizeCustomBox(customCounts, labelMap);

  const triggerAddedFeedback = (id: string) => {
    setJustAddedId(id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === id ? null : curr));
    }, 1200);
  };

  const buildFlavourItem = (flavour: FlavourSpec, size: 6 | 12): Omit<BillableCartItem, 'quantity'> => ({
    id: `pack${size}-${flavour.id}`,
    name: `${flavour.fullName} (Pack of ${size})`,
    subtitle: `${size} × 320 ml cans · Zero Sugar · Free Shipping`,
    price: size === 6 ? flavour.pricePack6 : PACK_12_PRICE,
    accentColor: flavour.backdrop,
    flavourId: flavour.id,
  });

  const buildCustomBoxItem = (): Omit<BillableCartItem, 'quantity'> => {
    const key = FLAVOURS.map((f) => `${f.id}${customCounts[f.id]}`).join('-');
    return {
      id: `custom-box-${key}`,
      name: 'Custom Mix 6-Pack',
      subtitle: `${boxSummary.description} · 6 × 320 ml`,
      price: CUSTOM_BOX_PRICE,
      accentColor: '#C2B0DC',
      flavourId: 'variety',
    };
  };

  const adjustCustomCount = (id: FlavourSpec['id'], delta: 1 | -1) => {
    setCustomCounts((prev) => {
      const current = prev[id];
      const total = Object.values(prev).reduce((a, b) => a + b, 0);
      if (delta === 1 && total >= CUSTOM_BOX_SIZE) return prev;
      if (delta === -1 && current <= 0) return prev;
      return { ...prev, [id]: current + delta };
    });
  };

  const discoveryItem: Omit<BillableCartItem, 'quantity'> = {
    id: DISCOVERY_PACK.id,
    name: DISCOVERY_PACK.name,
    subtitle: DISCOVERY_PACK.subtitle,
    price: DISCOVERY_PACK.price,
    accentColor: '#C2B0DC',
    flavourId: 'variety',
  };

  const discoveryCartEntry = cart.find((c) => c.id === discoveryItem.id);

  // Build visual slots array for custom 6-pack tray
  const customSlots: (FlavourSpec['id'] | null)[] = [];
  FLAVOURS.forEach((f) => {
    for (let i = 0; i < customCounts[f.id]; i++) {
      customSlots.push(f.id);
    }
  });
  while (customSlots.length < CUSTOM_BOX_SIZE) {
    customSlots.push(null);
  }

  return (
    <section
      id="shop"
      data-testid="shop-tab-view"
      className="min-h-[calc(100vh-4rem)] bg-[#FAF9F6] py-10 text-neutral-900 sm:py-14"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Section Header + Mode / Pack Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              Shop BEVGRU · 320 ml Cans
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl [text-wrap:balance]">
              Four crisp flavours. Built for clean everyday lift.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            {/* View Mode Segmented Control */}
            <div
              className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
              role="tablist"
              aria-label="Shop view mode"
            >
              {(
                [
                  { id: 'singles', label: 'Single Flavours' },
                  { id: 'custom', label: 'Build Custom 6-Pack' },
                ] as const
              ).map((mode) => {
                const isActive = viewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setViewMode(mode.id)}
                    className={`relative rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive ? 'text-white' : 'text-neutral-600 hover:text-neutral-950'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="shop-mode-pill"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-neutral-950"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {viewMode === 'singles' && (
              <div
                className="inline-flex rounded-lg border border-neutral-200 bg-white p-1"
                role="group"
                aria-label="Pack size"
              >
                {(
                  [
                    { size: 6 as const, label: 'Pack of 6 · ₹949' },
                    { size: 12 as const, label: 'Pack of 12 · ₹1,749' },
                  ] as const
                ).map((opt) => {
                  const isActive = packSize === opt.size;
                  return (
                    <button
                      key={opt.size}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setPackSize(opt.size)}
                      className={`relative rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap tabular-nums transition-colors ${
                        isActive ? 'text-white' : 'text-neutral-600 hover:text-neutral-950'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="shop-pack-pill"
                          transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                          className="absolute inset-0 rounded-md bg-neutral-950"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Discovery Variety 4-Pack Featured Banner */}
        <div className="mt-10 grid items-stretch gap-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="flex items-center justify-center gap-3 rounded-xl bg-[#F4F1EA] px-4 py-6 lg:col-span-5">
            {FLAVOURS.map((fl, idx) => (
              <button
                key={fl.id}
                type="button"
                onClick={() => onInspectDrink(idx)}
                aria-label={`View full details for ${fl.fullName}`}
                className="transition-transform duration-300 hover:-translate-y-1.5"
              >
                <CanSprite flavourId={fl.id} heightPx={148} />
              </button>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-7 lg:pl-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500">
                <span>Bestseller Starter Box</span>
                <span aria-hidden="true">·</span>
                <span>4 × 320 ml Cans</span>
                <span aria-hidden="true">·</span>
                <span>All 4 Flavours Included</span>
              </div>
              <h3 className="mt-2 text-2xl font-bold text-neutral-950">
                {DISCOVERY_PACK.name}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-600">
                Taste the full lineup in one chilled box—Hubba Grape, Lemon Love, Poppy Passion
                Fruit, and Snappy Apple. Zero sugar, zero caffeine, and 100% RDA of all 8
                B-vitamins in every can.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-100 pt-5">
              <div>
                <p className="text-2xl font-bold text-neutral-950 tabular-nums">
                  {formatINR(DISCOVERY_PACK.price)}
                </p>
                <p className="text-xs text-neutral-500">
                  Inclusive of all taxes · Free prepaid shipping
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {discoveryCartEntry ? (
                  <div className="inline-flex items-center rounded-lg border border-neutral-300 bg-neutral-50">
                    <button
                      type="button"
                      aria-label="Decrease Discovery Variety Pack quantity"
                      onClick={() => onUpdateQty(discoveryItem.id, -1)}
                      className="inline-flex h-11 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {discoveryCartEntry.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase Discovery Variety Pack quantity"
                      onClick={() => onUpdateQty(discoveryItem.id, 1)}
                      className="inline-flex h-11 w-10 items-center justify-center text-neutral-700 hover:text-neutral-950"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(discoveryItem);
                      triggerAddedFeedback(discoveryItem.id);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-neutral-900 bg-white px-5 text-sm font-semibold text-neutral-950 whitespace-nowrap transition-colors hover:bg-neutral-100"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onBuyNow(discoveryItem)}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-neutral-950 px-5 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800"
                >
                  Buy Now
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Single Flavours Grid OR Custom 6-Pack Builder (animated tab transition) */}
        <AnimatePresence mode="wait" initial={false}>
          {viewMode === 'singles' ? (
            <motion.div
              key="shop-singles"
              initial={{ opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {FLAVOURS.map((flavour, idx) => {
                const item = buildFlavourItem(flavour, packSize);
                const existing = cart.find((c) => c.id === item.id);
                const isSelectedInHero = flavour.id === activeFlavourId;
                const wasJustAdded = justAddedId === item.id;

                return (
                  <motion.article
                    key={flavour.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.34,
                      delay: idx * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-shadow duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      isSelectedInHero ? 'border-neutral-900' : 'border-neutral-200'
                    }`}
                  >
                  {/* Pastel Can Studio Header — opens full single-drink info */}
                  <button
                    type="button"
                    onClick={() => onInspectDrink(idx)}
                    aria-label={`Open full details for ${flavour.fullName}`}
                    className="relative flex h-64 w-full items-center justify-center overflow-hidden p-6 transition-opacity"
                    style={{ backgroundColor: flavour.backdrop }}
                  >
                    {/* Subtle floating fruit behind/beside can */}
                    <div className="pointer-events-none absolute -right-4 bottom-3 opacity-85 transition-transform duration-300 group-hover:scale-105">
                      <CanSprite flavourId={flavour.id} itemIndex={1} heightPx={82} />
                    </div>
                    <div className="pointer-events-none absolute top-4 left-4 opacity-80 transition-transform duration-300 group-hover:-translate-y-1">
                      <CanSprite flavourId={flavour.id} itemIndex={2} heightPx={58} />
                    </div>
                    <div className="relative z-10 transition-transform duration-300 group-hover:scale-105">
                      <CanSprite flavourId={flavour.id} itemIndex={0} heightPx={205} />
                    </div>
                  </button>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                        <span>Pack of {packSize} · 320 ml</span>
                        {packSize === 12 && (
                          <span className="font-semibold text-emerald-700">Save ₹149</span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-neutral-950">
                        <button
                          type="button"
                          onClick={() => onInspectDrink(idx)}
                          className="text-left transition-colors hover:text-neutral-600"
                        >
                          {flavour.fullName}
                        </button>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                        {flavour.tastingNotes}
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectDrink(idx)}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900"
                      >
                        Full drink info
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-neutral-100 pt-4">
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-bold text-neutral-950 tabular-nums">
                          {formatINR(item.price)}
                        </span>
                        <span className="text-xs text-neutral-500 tabular-nums">
                          {formatINR(Math.round(item.price / packSize))} / can
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {existing ? (
                          <div className="flex h-10 items-center justify-between rounded-lg border border-neutral-300 bg-neutral-50 px-1">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded text-neutral-700 hover:bg-neutral-200/70"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-bold tabular-nums">
                              {existing.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded text-neutral-700 hover:bg-neutral-200/70"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(item);
                              triggerAddedFeedback(item.id);
                            }}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-semibold text-neutral-900 whitespace-nowrap transition-colors hover:border-neutral-900 hover:bg-neutral-50"
                          >
                            {wasJustAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                Added
                              </>
                            ) : (
                              'Add to Cart'
                            )}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onBuyNow(item)}
                          className="inline-flex h-10 items-center justify-center rounded-lg bg-neutral-950 px-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                  </motion.article>
                );
              })}
            </motion.div>
          ) : (
            /* Interactive Custom 6-Pack Mix-and-Match Studio */
            <motion.div
              key="shop-custom"
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 grid gap-8 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:grid-cols-12"
            >
            <div className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-neutral-950">
                    Mix Your Own 6-Pack
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600">
                    Choose any combination of 6 cans across all four flavours.
                  </p>
                </div>
                <span className="text-sm font-bold text-neutral-950 tabular-nums">
                  {boxSummary.totalCans} / {CUSTOM_BOX_SIZE} cans
                </span>
              </div>

              <div className="divide-y divide-neutral-200 border-y border-neutral-200">
                {FLAVOURS.map((fl) => (
                  <div
                    key={fl.id}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-xl"
                        style={{ backgroundColor: fl.backdrop }}
                      >
                        <CanSprite flavourId={fl.id} heightPx={46} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-neutral-950">{fl.fullName}</p>
                        <p className="text-xs text-neutral-500">{fl.tastingNotes}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Remove one ${fl.fullName} can from custom box`}
                        disabled={customCounts[fl.id] === 0}
                        onClick={() => adjustCustomCount(fl.id, -1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-800 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold tabular-nums">
                        {customCounts[fl.id]}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add one ${fl.fullName} can to custom box`}
                        disabled={boxSummary.totalCans >= CUSTOM_BOX_SIZE}
                        onClick={() => adjustCustomCount(fl.id, 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-300 text-neutral-800 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual 6-Slot Tray + Checkout Actions */}
            <div className="flex flex-col justify-between rounded-xl bg-[#F4F1EA] p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-neutral-600">
                  <span>Your 6-Can Carrier</span>
                  <span className="tabular-nums">
                    {boxSummary.isComplete
                      ? 'Ready to pack'
                      : `Add ${boxSummary.remaining} more`}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  {customSlots.map((slotId, i) => {
                    const slotFlavour = FLAVOURS.find((f) => f.id === slotId);
                    return (
                      <div
                        key={i}
                        className="flex h-28 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white/80 p-2"
                        style={
                          slotFlavour
                            ? {
                                backgroundColor: `${slotFlavour.backdrop}55`,
                                borderStyle: 'solid',
                                borderColor: 'rgba(20,20,19,0.1)',
                              }
                            : undefined
                        }
                      >
                        {slotFlavour ? (
                          <>
                            <CanSprite flavourId={slotFlavour.id} heightPx={72} />
                            <span className="mt-1 text-[10px] font-semibold text-neutral-800">
                              {slotFlavour.tabLabel}
                            </span>
                          </>
                        ) : (
                          <span className="text-[11px] font-medium text-neutral-400">
                            Slot {i + 1}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 text-xs text-neutral-600">{boxSummary.description}</p>
              </div>

              <div className="mt-6 space-y-3 border-t border-neutral-300/70 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-neutral-700">Custom 6-Pack Total</span>
                  <span className="text-xl font-bold text-neutral-950 tabular-nums">
                    {formatINR(CUSTOM_BOX_PRICE)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!boxSummary.isComplete}
                    onClick={() => onAddToCart(buildCustomBoxItem())}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-neutral-900 bg-white px-3 text-xs font-semibold text-neutral-950 whitespace-nowrap transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    disabled={!boxSummary.isComplete}
                    onClick={() => onBuyNow(buildCustomBoxItem())}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Buy Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
