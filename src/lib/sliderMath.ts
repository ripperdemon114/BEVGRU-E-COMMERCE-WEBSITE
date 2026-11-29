/**
 * Pure deterministic layout, scaling, typography, crop, and transition easing
 * calculations for the BEVGRU full-viewport flavour slider hero.
 */

export const DESIGN_WIDTH = 1440;
export const DESIGN_HEIGHT = 900;
export const SHEET_SIZE = 2048;

export const TRANSITION_DURATION_MS = 970;
export const AUTOPLAY_INTERVAL_MS = 2600;
export const USER_PAUSE_MS = 6000;
export const SWIPE_THRESHOLD_PX = 45;

export const LAYER_PARALLAX_FACTORS = {
  word: 0.4,
  shadow: 0.3,
  bottle: 0.15,
  fruit: 0.55,
  corner: 0.75,
} as const;

export type LayerName = keyof typeof LAYER_PARALLAX_FACTORS;

export const OLD_SLIDE_DRIFT_FACTOR = 0.14;

/**
 * Measured coverage table (t -> c) from the specification.
 * Slow start (~half duration for first quarter), rush through middle, long soft settle.
 */
export const COVERAGE_TABLE: ReadonlyArray<readonly [number, number]> = [
  [0, 0],
  [0.031, 0.006],
  [0.134, 0.012],
  [0.206, 0.023],
  [0.278, 0.047],
  [0.34, 0.07],
  [0.412, 0.105],
  [0.485, 0.158],
  [0.546, 0.246],
  [0.583, 0.55],
  [0.62, 0.825],
  [0.69, 0.9],
  [0.79, 0.94],
  [0.85, 0.956],
  [0.93, 0.975],
  [1, 1],
];

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function smoothstep(k: number): number {
  const t = clamp(k, 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutQuad(k: number): number {
  const t = clamp(k, 0, 1);
  return 1 - (1 - t) * (1 - t);
}

/**
 * Computes slide coverage c in [0, 1] for normalized time fraction t in [0, 1]
 * using smoothstep interpolation between neighbouring measured points.
 */
export function computeCoverage(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  for (let i = 0; i < COVERAGE_TABLE.length - 1; i++) {
    const [t0, c0] = COVERAGE_TABLE[i];
    const [t1, c1] = COVERAGE_TABLE[i + 1];
    if (t >= t0 && t <= t1) {
      const k = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
      return c0 + (c1 - c0) * smoothstep(k);
    }
  }
  return 1;
}

/**
 * Computes incoming slide progress k in [0, 1] for elapsed fraction t = elapsed / 970.
 * Incoming layers begin moving at t = 0.5 and finish at t = 0.92.
 */
export function computeIncomingProgress(t: number): number {
  const raw = clamp((t - 0.5) / 0.42, 0, 1);
  return easeOutQuad(raw);
}

/**
 * Computes X translation in px for an outgoing slide layer.
 */
export function computeOutgoingOffsetPx(
  direction: 1 | -1,
  coverage: number,
  frameWidthPx: number,
): number {
  return -direction * coverage * OLD_SLIDE_DRIFT_FACTOR * frameWidthPx;
}

/**
 * Computes X translation in px for an incoming slide layer with parallax.
 */
export function computeIncomingOffsetPx(
  direction: 1 | -1,
  incomingK: number,
  layer: LayerName,
  frameWidthPx: number,
): number {
  return direction * (1 - incomingK) * LAYER_PARALLAX_FACTORS[layer] * frameWidthPx;
}

/**
 * Determines whether mobile layout applies: viewport width <= 820 or portrait orientation.
 */
export function isMobileViewport(width: number, height: number): boolean {
  return width <= 820 || height > width;
}

export interface ViewportScale {
  u: number;
  n: number;
  isMobile: boolean;
  frameOffsetY: number;
  frameWidthPx: number;
  frameHeightPx: number;
}

/**
 * Computes root scaling units --u, --n, and frame vertical nudge fy.
 */
export function computeViewportScale(width: number, height: number): ViewportScale {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const mobile = isMobileViewport(safeW, safeH);

  const u = mobile
    ? Math.max(0.1, Math.min(safeW / 640, Math.max(120, safeH - 200) / 620))
    : Math.min(safeW / DESIGN_WIDTH, safeH / DESIGN_HEIGHT);

  const n = mobile ? 1 : clamp(Math.min(safeW / DESIGN_WIDTH, safeH / DESIGN_HEIGHT), 0.5, 1.3);
  const frameOffsetY = mobile ? 8 : 0;

  return {
    u,
    n,
    isMobile: mobile,
    frameOffsetY,
    frameWidthPx: DESIGN_WIDTH * u,
    frameHeightPx: DESIGN_HEIGHT * u,
  };
}

export interface WordLayout {
  fontSizeDesignPx: number;
  letterSpacingEm: number;
  topDesignPx: number;
}

/**
 * Computes giant flavour word font size, letter spacing, and vertical top offset
 * keeping every word centred on the exact cap line y = 403.5 in design coordinates.
 *
 * @param unitInkWidthAt100Px Normal-tracking ink width measured at 100px Poppins 700
 * @param tightInkWidthAt100Px Tight (-0.035em) ink width measured at 100px Poppins 700
 * @param viewportWidth Viewport width in CSS px
 * @param u Current --u scale factor in px
 * @param isMobile Whether mobile layout is active
 */
export function computeWordLayout(
  unitInkWidthAt100Px: number,
  tightInkWidthAt100Px: number,
  viewportWidth: number,
  u: number,
  isMobile: boolean,
): WordLayout {
  const DEFAULT_SIZE = 445;
  const CAP_RATIO = 0.698;
  const BASELINE_OFFSET = 0.85;
  const CAP_CENTER_Y = 403.5;

  const safeNormal = Math.max(1, unitInkWidthAt100Px);
  const safeTight = Math.max(1, tightInkWidthAt100Px);

  let fontSize = DEFAULT_SIZE;
  let letterSpacingEm = 0.005;

  if (isMobile) {
    const visibleDesignWidth = Math.min(DESIGN_WIDTH, viewportWidth / Math.max(0.01, u));
    const maxAllowed = visibleDesignWidth * 0.92;
    const widthAtDefault = (safeNormal / 100) * DEFAULT_SIZE;
    if (widthAtDefault > maxAllowed) {
      letterSpacingEm = -0.035;
      fontSize = Math.min(DEFAULT_SIZE, (maxAllowed * 100) / safeTight);
    }
  } else {
    const widthAtDefault = (safeNormal / 100) * DEFAULT_SIZE;
    if (widthAtDefault > 1330) {
      letterSpacingEm = -0.035;
      fontSize = Math.min(DEFAULT_SIZE, (1400 * 100) / safeTight);
    }
  }

  const baseline = CAP_CENTER_Y + (CAP_RATIO * fontSize) / 2;
  const topDesignPx = baseline - BASELINE_OFFSET * fontSize;

  return {
    fontSizeDesignPx: fontSize,
    letterSpacingEm,
    topDesignPx,
  };
}

export interface SpriteBox {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface SpriteCropStyle {
  widthDesignPx: number;
  heightDesignPx: number;
  bgSizeDesignPx: number;
  bgPosXDesignPx: number;
  bgPosYDesignPx: number;
}

/**
 * Computes exact CSS background crop geometry for a 2048x2048 sprite sheet item
 * displayed at a target width W in design px.
 */
export function computeSpriteCrop(box: SpriteBox, targetWidthDesignPx: number): SpriteCropStyle {
  const scale = targetWidthDesignPx / box.w;
  return {
    widthDesignPx: targetWidthDesignPx,
    heightDesignPx: box.h * scale,
    bgSizeDesignPx: SHEET_SIZE * scale,
    bgPosXDesignPx: -box.x * scale,
    bgPosYDesignPx: -box.y * scale,
  };
}

/**
 * Determines transition direction and wrapped next index.
 */
export function computeStepNavigation(
  currentIndex: number,
  delta: 1 | -1,
  count: number,
): { targetIndex: number; direction: 1 | -1 } {
  const targetIndex = (currentIndex + delta + count) % count;
  return { targetIndex, direction: delta };
}

export function computeTabNavigation(
  currentIndex: number,
  targetIndex: number,
): { targetIndex: number; direction: 1 | -1 } | null {
  if (targetIndex === currentIndex) return null;
  return {
    targetIndex,
    direction: targetIndex > currentIndex ? 1 : -1,
  };
}

/**
 * Classifies a pointer drag into a forward (+1), backward (-1), or ignored (0) swipe.
 */
export function classifySwipe(dx: number, dy: number): 1 | -1 | 0 {
  if (Math.abs(dx) > SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
    return dx < 0 ? 1 : -1;
  }
  return 0;
}
