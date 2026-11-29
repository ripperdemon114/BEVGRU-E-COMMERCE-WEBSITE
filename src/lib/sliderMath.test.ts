import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySwipe,
  computeCoverage,
  computeIncomingOffsetPx,
  computeIncomingProgress,
  computeOutgoingOffsetPx,
  computeSpriteCrop,
  computeStepNavigation,
  computeTabNavigation,
  computeViewportScale,
  computeWordLayout,
  isMobileViewport,
} from './sliderMath';

test('coverage curve matches measured boundary and key midpoint milestones', () => {
  assert.equal(computeCoverage(0), 0);
  assert.equal(computeCoverage(-0.2), 0);
  assert.equal(computeCoverage(1), 1);
  assert.equal(computeCoverage(1.5), 1);

  // Slow start: at t=0.485 coverage is still only ~0.158
  assert.ok(Math.abs(computeCoverage(0.485) - 0.158) < 1e-6);
  // Rush through middle: t=0.583 -> 0.55, t=0.62 -> 0.825
  assert.ok(Math.abs(computeCoverage(0.583) - 0.55) < 1e-6);
  assert.ok(Math.abs(computeCoverage(0.62) - 0.825) < 1e-6);
  // Monotonically non-decreasing across 100 samples
  let prev = 0;
  for (let i = 1; i <= 100; i++) {
    const val = computeCoverage(i / 100);
    assert.ok(val >= prev - 1e-9, `Expected monotonic coverage at i=${i}`);
    prev = val;
  }
});

test('incoming parallax progress starts at t=0.5 and settles at t=0.92', () => {
  assert.equal(computeIncomingProgress(0), 0);
  assert.equal(computeIncomingProgress(0.5), 0);
  assert.ok(computeIncomingProgress(0.71) > 0.7 && computeIncomingProgress(0.71) < 0.8);
  assert.equal(computeIncomingProgress(0.92), 1);
  assert.equal(computeIncomingProgress(1.1), 1);
});

test('parallax offsets move fruit and corner farther than bottle and word', () => {
  const frameW = 1440;
  const k = 0;
  const bottleOffset = computeIncomingOffsetPx(1, k, 'bottle', frameW);
  const wordOffset = computeIncomingOffsetPx(1, k, 'word', frameW);
  const fruitOffset = computeIncomingOffsetPx(1, k, 'fruit', frameW);
  const cornerOffset = computeIncomingOffsetPx(1, k, 'corner', frameW);

  assert.equal(bottleOffset, 0.15 * frameW);
  assert.equal(wordOffset, 0.4 * frameW);
  assert.equal(fruitOffset, 0.55 * frameW);
  assert.equal(cornerOffset, 0.75 * frameW);
  assert.ok(cornerOffset > fruitOffset && fruitOffset > wordOffset && wordOffset > bottleOffset);

  // Backward direction flips sign
  assert.equal(computeIncomingOffsetPx(-1, 0, 'fruit', frameW), -0.55 * frameW);
  // Outgoing slide drifts opposite to travel direction
  assert.equal(computeOutgoingOffsetPx(1, 1, frameW), -0.14 * frameW);
  assert.equal(computeOutgoingOffsetPx(-1, 1, frameW), 0.14 * frameW);
});

test('viewport scaling handles desktop, portrait phone, and short landscape phone', () => {
  const desktop = computeViewportScale(1440, 900);
  assert.equal(desktop.isMobile, false);
  assert.equal(desktop.u, 1);
  assert.equal(desktop.n, 1);
  assert.equal(desktop.frameOffsetY, 0);

  const phone = computeViewportScale(390, 844);
  assert.equal(phone.isMobile, true);
  assert.equal(phone.n, 1);
  assert.equal(phone.frameOffsetY, 8);
  assert.ok(Math.abs(phone.u - 390 / 640) < 1e-6);

  // Short landscape phone (844x390) keeps desktop layout with --n floored at 0.5
  const landscapePhone = computeViewportScale(844, 390);
  assert.equal(isMobileViewport(844, 390), false);
  assert.equal(landscapePhone.isMobile, false);
  assert.equal(landscapePhone.n, 0.5);
  assert.equal(landscapePhone.frameOffsetY, 0);
});

test('word sizing keeps short words at 445px and scales long words with tight tracking', () => {
  // Short word like "Grape" (~280px ink width at 100px font -> 1246px at 445px <= 1330px)
  const shortWord = computeWordLayout(280, 265, 1440, 1, false);
  assert.equal(shortWord.fontSizeDesignPx, 445);
  assert.equal(shortWord.letterSpacingEm, 0.005);
  assert.ok(Math.abs(shortWord.topDesignPx - (403.5 + (0.698 * 445) / 2 - 0.85 * 445)) < 1e-6);

  // Long word like "Passion" (~390px ink width at 100px -> 1735px > 1330px)
  const longWord = computeWordLayout(390, 370, 1440, 1, false);
  assert.equal(longWord.letterSpacingEm, -0.035);
  assert.ok(Math.abs(longWord.fontSizeDesignPx - (1400 * 100) / 370) < 1e-6);

  // Mobile fits 92% of visible frame width
  const phoneScale = computeViewportScale(390, 844);
  const mobileWord = computeWordLayout(280, 265, 390, phoneScale.u, true);
  assert.equal(mobileWord.letterSpacingEm, -0.035);
  const visibleW = Math.min(1440, 390 / phoneScale.u) * 0.92;
  assert.ok(Math.abs((mobileWord.fontSizeDesignPx * 265) / 100 - visibleW) < 1e-5);
});

test('sprite crop math scales 2048px sheet coordinates accurately', () => {
  const crop = computeSpriteCrop({ x: 200, y: 100, w: 500, h: 800 }, 250);
  assert.equal(crop.widthDesignPx, 250);
  assert.equal(crop.heightDesignPx, 400);
  assert.equal(crop.bgSizeDesignPx, 1024);
  assert.equal(crop.bgPosXDesignPx, -100);
  assert.equal(crop.bgPosYDesignPx, -50);
});

test('navigation wraps forward/backward and classifies horizontal swipes cleanly', () => {
  assert.deepEqual(computeStepNavigation(3, 1, 4), { targetIndex: 0, direction: 1 });
  assert.deepEqual(computeStepNavigation(0, -1, 4), { targetIndex: 3, direction: -1 });
  assert.deepEqual(computeTabNavigation(0, 2), { targetIndex: 2, direction: 1 });
  assert.deepEqual(computeTabNavigation(3, 1), { targetIndex: 1, direction: -1 });
  assert.equal(computeTabNavigation(2, 2), null);

  assert.equal(classifySwipe(-60, 10), 1);
  assert.equal(classifySwipe(60, -20), -1);
  assert.equal(classifySwipe(-30, 5), 0);
  assert.equal(classifySwipe(-60, 80), 0);
});
