import { clearCart, getCart } from './cart.js';
import { nextId } from './db.js';
import { badRequest, conflict, notFound } from './errors.js';
import { reserve } from './inventory.js';
import { notify } from './notify.js';
import { priceOrder } from './pricing.js';
import { getProduct } from './products.js';

// Status flow: paid, shipped, delivered. A paid order can also become cancelled.

export function placeOrder(db, config, userId, { coupon } = {}) {
  const cart = getCart(db, userId);
  if (cart.lines.length === 0) throw badRequest('Cart is empty');
  const lines = cart.lines.map(({ sku, qty }) => ({ sku, qty, priceCents: getProduct(db, sku).priceCents }));
  const price = priceOrder(lines, coupon, config);
  reserve(db, lines);
  const order = {
    id: nextId(db, 'ord'),
    userId,
    lines,
    coupon: coupon || null,
    ...price,
    status: 'paid',
    createdAt: db.now(),
  };
  db.orders.set(order.id, order);
  clearCart(db, userId);
  notify(db, userId, 'order_placed', { orderId: order.id });
  return order;
}

export function getOrder(db, id) {
  const order = db.orders.get(id);
  if (!order) throw notFound('Order');
  return order;
}

function move(db, id, from, to) {
  const order = getOrder(db, id);
  if (order.status !== from) throw conflict(`Order is ${order.status}, not ${from}`);
  order.status = to;
  order[`${to}At`] = db.now();
  notify(db, order.userId, `order_${to}`, { orderId: id });
  return order;
}

export const shipOrder = (db, id) => move(db, id, 'paid', 'shipped');
export const deliverOrder = (db, id) => move(db, id, 'shipped', 'delivered');
export const cancelOrder = (db, id) => move(db, id, 'paid', 'cancelled');
