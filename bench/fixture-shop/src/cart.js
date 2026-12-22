import { conflict, notFound } from './errors.js';
import { getProduct } from './products.js';
import { requirePositiveInt, requireString } from './validate.js';

export function getCart(db, userId) {
  if (!db.carts.has(userId)) db.carts.set(userId, { userId, lines: [] });
  return db.carts.get(userId);
}

export function addToCart(db, userId, { sku, qty = 1 }) {
  requireString(sku, 'sku');
  requirePositiveInt(qty, 'qty');
  const product = getProduct(db, sku);
  const cart = getCart(db, userId);
  const line = cart.lines.find((l) => l.sku === sku);
  const wanted = (line ? line.qty : 0) + qty;
  if (wanted > product.stock) throw conflict(`Not enough stock for ${sku}`);
  if (line) line.qty = wanted;
  else cart.lines.push({ sku, qty });
  return cart;
}

export function removeFromCart(db, userId, sku) {
  const cart = getCart(db, userId);
  const index = cart.lines.findIndex((l) => l.sku === sku);
  if (index < 0) throw notFound('Cart line');
  cart.lines.splice(index, 1);
  return cart;
}

export function clearCart(db, userId) {
  db.carts.delete(userId);
}
