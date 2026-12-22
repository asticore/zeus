import { badRequest } from './errors.js';

// Percent coupons take a share of the subtotal. Fixed coupons take an amount in cents.
export const COUPONS = {
  SAVE10: { type: 'percent', value: 10 },
  HALF: { type: 'percent', value: 50 },
  TAKE500: { type: 'fixed', value: 500 },
};

export function discountFor(subtotalCents, code) {
  if (!code) return 0;
  const coupon = COUPONS[code];
  if (!coupon) throw badRequest('Unknown coupon');
  if (coupon.type === 'percent') return Math.round((subtotalCents * coupon.value) / 100);
  return Math.min(coupon.value, subtotalCents);
}

export function shippingFor(discountedCents, config) {
  return discountedCents > config.freeShippingCents ? 0 : config.flatShippingCents;
}

export function priceOrder(lines, code, config) {
  const subtotalCents = lines.reduce((sum, l) => sum + l.priceCents * l.qty, 0);
  const discountCents = discountFor(subtotalCents, code);
  const goodsCents = subtotalCents - discountCents;
  const shippingCents = shippingFor(goodsCents, config);
  const taxCents = Math.round((goodsCents * config.taxPercent) / 100);
  return { subtotalCents, discountCents, shippingCents, taxCents, totalCents: goodsCents + shippingCents + taxCents };
}
