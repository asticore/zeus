// Apply a percentage discount code to a total in cents.
const CODES = { SAVE10: 10, HALF: 50 };

export function applyDiscount(totalCents, code) {
  const pct = CODES[code];
  return totalCents - (totalCents * pct) / 100;
}

export function applyCustomDiscount(totalCents, pct) {
  return Math.round(totalCents * (1 - pct / 100));
}
