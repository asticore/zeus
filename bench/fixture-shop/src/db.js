// In-memory store. `now` is a function so tests can move the clock.

const SEED = [
  { sku: 'hammer', name: 'Claw hammer', priceCents: 1899, stock: 40, tags: ['tools'] },
  { sku: 'saw', name: 'Hand saw', priceCents: 2499, stock: 25, tags: ['tools'] },
  { sku: 'drill', name: 'Cordless drill', priceCents: 8999, stock: 12, tags: ['tools', 'power'] },
  { sku: 'level', name: 'Spirit level', priceCents: 1299, stock: 30, tags: ['tools', 'measure'] },
  { sku: 'tape', name: 'Tape measure', priceCents: 799, stock: 100, tags: ['measure'] },
  { sku: 'nails', name: 'Box of nails', priceCents: 499, stock: 200, tags: ['fixings'] },
  { sku: 'screws', name: 'Box of screws', priceCents: 599, stock: 200, tags: ['fixings'] },
  { sku: 'glue', name: 'Wood glue', priceCents: 699, stock: 60, tags: ['fixings'] },
  { sku: 'gloves', name: 'Work gloves', priceCents: 1199, stock: 80, tags: ['safety'] },
  { sku: 'goggles', name: 'Safety goggles', priceCents: 1599, stock: 50, tags: ['safety'] },
  { sku: 'mask', name: 'Dust mask', priceCents: 299, stock: 300, tags: ['safety'] },
  { sku: 'ladder', name: 'Step ladder', priceCents: 6499, stock: 8, tags: ['access'] },
];

export function createDb({ now = () => Date.now(), seed = SEED } = {}) {
  return {
    now,
    products: new Map(seed.map((p) => [p.sku, { ...p, tags: [...p.tags] }])),
    carts: new Map(),
    orders: new Map(),
    notifications: [],
    counters: {},
  };
}

export function nextId(db, prefix) {
  db.counters[prefix] = (db.counters[prefix] || 0) + 1;
  return `${prefix}_${db.counters[prefix]}`;
}
