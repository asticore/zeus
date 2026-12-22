export function salesReport(db) {
  const bySku = {};
  let totalCents = 0;
  let orders = 0;
  for (const order of db.orders.values()) {
    if (order.status === 'cancelled') continue;
    orders += 1;
    totalCents += order.totalCents;
    for (const { sku, qty, priceCents } of order.lines) {
      bySku[sku] ||= { qty: 0, grossCents: 0 };
      bySku[sku].qty += qty;
      bySku[sku].grossCents += qty * priceCents;
    }
  }
  return { orders, totalCents, bySku };
}
