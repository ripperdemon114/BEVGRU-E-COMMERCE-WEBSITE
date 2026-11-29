export type AppTab = 'hero' | 'shop' | 'drink' | 'cart';

export const APP_TAB_ORDER: readonly AppTab[] = ['hero', 'shop', 'drink', 'cart'];

export type DrinkSpecTab = 'vitamins' | 'ingredients' | 'tasting';

export const DRINK_SPEC_TAB_ORDER: readonly DrinkSpecTab[] = [
  'vitamins',
  'ingredients',
  'tasting',
];

export function getTabIndex(tab: AppTab): number {
  return APP_TAB_ORDER.indexOf(tab);
}

/**
 * Returns directional sign (+1 moving right, -1 moving left, 0 same index)
 * for any ordered index pair.
 */
export function getIndexDirection(fromIndex: number, toIndex: number): 1 | -1 | 0 {
  if (toIndex > fromIndex) return 1;
  if (toIndex < fromIndex) return -1;
  return 0;
}

/**
 * Returns directional sign (+1 moving right, -1 moving left, 0 same tab)
 * so tab transitions slide cohesively along the navigation axis.
 */
export function getTabDirection(from: AppTab, to: AppTab): 1 | -1 | 0 {
  return getIndexDirection(getTabIndex(from), getTabIndex(to));
}

/**
 * Returns directional sign for per-drink spec tabs (vitamins -> ingredients -> tasting).
 */
export function getSpecTabDirection(from: DrinkSpecTab, to: DrinkSpecTab): 1 | -1 | 0 {
  return getIndexDirection(DRINK_SPEC_TAB_ORDER.indexOf(from), DRINK_SPEC_TAB_ORDER.indexOf(to));
}

/**
 * Maps loader progress [0, 100] to one of the four BEVGRU flavour indices [0..3].
 */
export function getLoaderFlavourIndex(progress: number): number {
  const clamped = Math.max(0, Math.min(100, progress));
  if (clamped < 25) return 0;
  if (clamped < 50) return 1;
  if (clamped < 75) return 2;
  return 3;
}
