import { conflict } from './errors.js';
import { getProduct } from './products.js';

export function reserve(db, lines) {
  for (const { sku, qty } of lines) {
    if (getProduct(db, sku).stock < qty) throw conflict(`Not enough stock for ${sku}`);
  }
  for (const { sku, qty } of lines) getProduct(db, sku).stock -= qty;
}

export function restock(db, lines) {
  for (const { sku, qty } of lines) {
    const product = db.products.get(sku);
    if (product) product.stock += qty;
  }
}
