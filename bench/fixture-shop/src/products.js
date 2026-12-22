import { conflict, notFound } from './errors.js';
import { requireCents, requirePositiveInt, requireString } from './validate.js';

export function listProducts(db, config, { page = 1, limit, tag } = {}) {
  const size = Math.min(Number(limit) || config.pageSize, config.maxPageSize);
  const all = [...db.products.values()].filter((p) => !tag || p.tags.includes(tag));
  const start = Number(page) * size;
  return { items: all.slice(start, start + size), page: Number(page), total: all.length };
}

export function getProduct(db, sku) {
  const product = db.products.get(sku);
  if (!product) throw notFound('Product');
  return product;
}

export function addProduct(db, { sku, name, priceCents, stock, tags = [] }) {
  requireString(sku, 'sku');
  if (db.products.has(sku)) throw conflict('SKU already exists');
  const product = {
    sku,
    name: requireString(name, 'name'),
    priceCents: requireCents(priceCents, 'priceCents'),
    stock: requirePositiveInt(stock, 'stock'),
    tags: [...tags],
  };
  db.products.set(sku, product);
  return product;
}
