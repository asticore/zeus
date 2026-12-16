// A tiny shopping cart. Prices are in cents.

export function createCart() {
  return { items: [] };
}

export function addItem(cart, sku, priceCents, qty = 1) {
  const existing = cart.items.find((i) => i.sku === sku);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ sku, priceCents, qty });
  }
  return cart;
}

export function total(cart) {
  // Bug: ignores quantity.
  return cart.items.reduce((sum, i) => sum + i.priceCents, 0);
}
