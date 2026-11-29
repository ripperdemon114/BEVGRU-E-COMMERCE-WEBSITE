import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getIndexDirection,
  getLoaderFlavourIndex,
  getSpecTabDirection,
  getTabDirection,
  getTabIndex,
} from './navigation';

test('tab direction computes forward, backward, and neutral movement accurately', () => {
  assert.equal(getTabIndex('hero'), 0);
  assert.equal(getTabIndex('cart'), 3);
  assert.equal(getTabDirection('hero', 'shop'), 1);
  assert.equal(getTabDirection('shop', 'drink'), 1);
  assert.equal(getTabDirection('drink', 'cart'), 1);
  assert.equal(getTabDirection('cart', 'hero'), -1);
  assert.equal(getTabDirection('drink', 'shop'), -1);
  assert.equal(getTabDirection('shop', 'shop'), 0);
});

test('per-drink spec tab and flavour index directions compute accurately', () => {
  assert.equal(getSpecTabDirection('vitamins', 'ingredients'), 1);
  assert.equal(getSpecTabDirection('vitamins', 'tasting'), 1);
  assert.equal(getSpecTabDirection('tasting', 'ingredients'), -1);
  assert.equal(getSpecTabDirection('tasting', 'vitamins'), -1);
  assert.equal(getSpecTabDirection('ingredients', 'ingredients'), 0);
  assert.equal(getIndexDirection(0, 3), 1);
  assert.equal(getIndexDirection(2, 1), -1);
  assert.equal(getIndexDirection(2, 2), 0);
});

test('loader flavour index steps cleanly across all four BEVGRU flavours', () => {
  assert.equal(getLoaderFlavourIndex(-10), 0);
  assert.equal(getLoaderFlavourIndex(0), 0);
  assert.equal(getLoaderFlavourIndex(24), 0);
  assert.equal(getLoaderFlavourIndex(25), 1);
  assert.equal(getLoaderFlavourIndex(55), 2);
  assert.equal(getLoaderFlavourIndex(80), 3);
  assert.equal(getLoaderFlavourIndex(100), 3);
  assert.equal(getLoaderFlavourIndex(150), 3);
});
