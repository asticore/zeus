import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCart, addItem, total } from '../src/cart.js';

test('total multiplies price by quantity', () => {
  const cart = createCart();
  addItem(cart, 'apple', 50, 3);
  addItem(cart, 'pear', 120);
  assert.equal(total(cart), 270);
});
