import { useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { FLAVOURS, type FlavourSpec } from '../data/flavours';
import { formatINR, type BillableCartItem } from '../lib/billingMath';
import { CanSprite } from './CanSprite';

interface NutritionPanelProps {
  activeFlavour: FlavourSpec;
  onSelectFlavourIndex: (index: number) => void;
  onAddToCart: (item: Omit<BillableCartItem, 'quantity'>) => void;
  onBuyNow: (item: Omit<BillableCartItem, 'quantity'>) => void;
}

const B_VITAMINS = [
  { code: 'B1', name: 'Thiamine', rda: '100%', role: 'Cellular energy conversion' },
  { code: 'B2', name: 'Riboflavin', rda: '100%', role: 'Antioxidant & metabolic support' },
  { code: 'B3', name: 'Niacinamide', rda: '100%', role: 'Sustained mental alertness' },
  { code: 'B5', name: 'Pantothenic Acid', rda: '100%', role: 'Daily fatigue reduction' },
  { code: 'B6', name: 'Pyridoxine', rda: '100%', role: 'Neurotransmitter balance' },
  { code: 'B7', name: 'Biotin', rda: '100%', role: 'Metabolic efficiency' },
  { code: 'B9', name: 'Folic Acid', rda: '100%', role: 'Cellular renewal & vitality' },
  { code: 'B12', name: 'Cyanocobalamin', rda: '100%', role: 'Clean focus without caffeine' },
] as const;

const SENSORY_PROFILES: Record<
  FlavourSpec['id'],
  { sweetness: number; tartness: number; fizz: number; aroma: number; pairing: string }
> = {
  grape: {
    sweetness: 76,
    tartness: 48,
    fizz: 84,
    aroma: 88,
    pairing: 'Post-match hydration, late-afternoon deep work, chilled over ice.',
  },
  lemon: {
    sweetness: 52,
    tartness: 88,
    fizz: 92,
    aroma: 80,
    pairing: 'Midday reset, warm afternoons, and crisp meal-time refreshment.',
  },
  passion: {
    sweetness: 68,
    tartness: 74,
    fizz: 82,
    aroma: 94,
    pairing: 'Creative studio sessions, weekend brunches, and sunset courtside breaks.',
  },
  apple: {
    sweetness: 72,
    tartness: 66,
    fizz: 88,
    aroma: 82,
    pairing: 'Pre-commute lift, desk companion, and crisp evening wind-down.',
  },
};

export function NutritionPanel({
  activeFlavour,
  onSelectFlavourIndex,
  onAddToCart,
  onBuyNow,
}: NutritionPanelProps) {
  const [infoTab, setInfoTab] = useState<'vitamins' | 'ingredients' | 'clean'>('vitamins');
  const sensory = SENSORY_PROFILES[activeFlavour.id];

  const activePackItem: Omit<BillableCartItem, 'quantity'> = {
    id: `pack6-${activeFlavour.id}`,
    name: `${activeFlavour.fullName} (Pack of 6)`,
    subtitle: '6 × 320 ml cans · Zero Sugar · Free Shipping',
    price: activeFlavour.pricePack6,
    accentColor: activeFlavour.backdrop,
    flavourId: activeFlavour.id,
  };

  return (
    <section id="inside" className="border-t border-neutral-200 bg-white py-20 text-neutral-900 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-lg">
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase">
              What&apos;s Inside Every 320 ml Can
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl [text-wrap:balance]">
              Clean nutraceutical lift. Zero sugar, zero caffeine crash.
            </h2>
          </div>

          {/* Flavour Selector */}
          <div
            className="inline-flex shrink-0 flex-wrap rounded-lg border border-neutral-200 bg-[#FAF9F6] p-1 sm:flex-nowrap"
            role="tablist"
            aria-label="Inspect flavour nutrition"
          >
            {FLAVOURS.map((fl, idx) => (
              <button
                key={fl.id}
                type="button"
                role="tab"
                aria-selected={fl.id === activeFlavour.id}
                onClick={() => onSelectFlavourIndex(idx)}
                className={`rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  fl.id === activeFlavour.id
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                {fl.fullName}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Key Macro Metrics Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-[#FAF9F6] sm:grid-cols-4 sm:divide-y-0">
          {[
            { value: '0 g', label: 'Added Sugar', note: 'Naturally sweetened with stevia' },
            { value: '0 mg', label: 'Caffeine', note: 'No jitters or evening disruption' },
            { value: '100%', label: 'All 8 B-Vitamins', note: 'Full daily RDA per 320 ml can' },
            { value: '10 kcal', label: 'Per 320 ml Can', note: 'Zero preservatives or artificial dyes' },
          ].map((stat) => (
            <div key={stat.label} className="p-6">
              <p className="text-3xl font-bold tracking-tight text-neutral-950 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">{stat.label}</p>
              <p className="mt-1 text-xs text-neutral-500">{stat.note}</p>
            </div>
          ))}
        </div>

        {/* 2-Column Split: Actives Breakdown + Flavour Tasting Profile */}
        <div className="mt-10 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left: Interactive Actives & Ingredients */}
          <div className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-6 border-b border-neutral-200 pb-4">
                {[
                  { id: 'vitamins', label: '8 B-Vitamins (100% RDA)' },
                  { id: 'ingredients', label: 'Clean Ingredients' },
                  { id: 'clean', label: 'Why Zero Caffeine?' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setInfoTab(tab.id as typeof infoTab)}
                    className={`pb-1 text-sm font-semibold whitespace-nowrap transition-colors ${
                      infoTab === tab.id
                        ? 'border-b-2 border-neutral-950 text-neutral-950'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {infoTab === 'vitamins' && (
                <div className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {B_VITAMINS.map((vit) => (
                    <div
                      key={vit.code}
                      className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-neutral-950">
                          Vitamin {vit.code} · {vit.name}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-500">{vit.role}</p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-neutral-900 tabular-nums">
                        {vit.rda}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {infoTab === 'ingredients' && (
                <div className="mt-6 space-y-5 text-sm leading-relaxed text-neutral-700">
                  <p>
                    Carbonated purified water, natural {activeFlavour.tabLabel.toLowerCase()} flavour
                    extracts, acidity regulator (citric acid), B-vitamin premix (B1, B2, B3, B5, B6,
                    B7, B9, B12), and plant-derived steviol glycosides (stevia leaf extract).
                  </p>
                  <div className="grid grid-cols-2 gap-4 border-t border-neutral-100 pt-4 text-xs text-neutral-600">
                    <div>
                      <p className="font-semibold text-neutral-950">Free From</p>
                      <p className="mt-1">Refined sugar, aspartame, caffeine, taurine, synthetic dyes, Class II preservatives.</p>
                    </div>
                    <div>
                      <p className="font-semibold text-neutral-950">Format & Storage</p>
                      <p className="mt-1">320 ml recyclable aluminium can. Best served chilled at 4°C.</p>
                    </div>
                  </div>
                </div>
              )}

              {infoTab === 'clean' && (
                <div className="mt-6 space-y-4 text-sm leading-relaxed text-neutral-700">
                  <p>
                    Most functional drinks borrow energy from tomorrow using heavy caffeine and sugar
                    spikes. BEVGRU delivers all eight B-complex vitamins that support your body&apos;s
                    natural cellular energy pathways—so you feel sharp at 4 PM and still sleep deeply
                    at 11 PM.
                  </p>
                  <p className="text-xs text-neutral-500">
                    Formulated in India for adults looking for everyday performance without crash or
                    jitters.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-neutral-100 pt-5 text-xs text-neutral-500">
              <span>FSSAI Nutraceutical Compliant · Vegetarian</span>
              <span>Net Volume: 320 ml / can</span>
            </div>
          </div>

          {/* Right: Active Flavour Sensory Card */}
          <div
            className="flex flex-col justify-between rounded-2xl p-6 text-neutral-950 sm:p-8 lg:col-span-5"
            style={{ backgroundColor: `${activeFlavour.backdrop}45` }}
          >
            <div className="flex items-center gap-5">
              <div
                className="flex h-36 w-24 shrink-0 items-center justify-center rounded-xl"
                style={{ backgroundColor: activeFlavour.backdrop }}
              >
                <CanSprite flavourId={activeFlavour.id} heightPx={120} />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wide text-neutral-600 uppercase">
                  Tasting Profile
                </p>
                <h3 className="mt-1 text-2xl font-bold text-neutral-950">
                  {activeFlavour.fullName}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
                  {activeFlavour.tagline}
                </p>
              </div>
            </div>

            {/* Sensory Meter Bars */}
            <div className="mt-6 space-y-3.5">
              {[
                { label: 'Crisp Fizz', value: sensory.fizz },
                { label: 'Fruit Aroma', value: sensory.aroma },
                { label: 'Brightness & Tartness', value: sensory.tartness },
                { label: 'Natural Sweetness', value: sensory.sweetness },
              ].map((meter) => (
                <div key={meter.label}>
                  <div className="flex items-center justify-between text-xs font-medium text-neutral-800">
                    <span>{meter.label}</span>
                    <span className="tabular-nums">{meter.value}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full rounded-full bg-neutral-950 transition-all duration-300"
                      style={{ width: `${meter.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-black/10 pt-5">
              <p className="text-xs text-neutral-700">
                <span className="font-semibold text-neutral-950">Best enjoyed:</span>{' '}
                {sensory.pairing}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onAddToCart(activePackItem)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-neutral-900 bg-white px-3 text-xs font-semibold text-neutral-950 whitespace-nowrap transition-colors hover:bg-neutral-100"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Add 6-Pack · {formatINR(activeFlavour.pricePack6)}
                </button>
                <button
                  type="button"
                  onClick={() => onBuyNow(activePackItem)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-neutral-800"
                >
                  Buy Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
