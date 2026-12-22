import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const ann = { id: 'ann', role: 'customer' };
const bob = { id: 'bob', role: 'customer' };
const admin = { id: 'root', role: 'admin' };

function buy(app, user, items, coupon) {
  for (const [sku, qty] of items) app.handle({ method: 'POST', path: '/cart/items', user, body: { sku, qty } });
  return app.handle({ method: 'POST', path: '/orders', user, body: { coupon } });
}

test('checkout prices the order and takes stock', () => {
  const app = createApp();
  const { status, body } = buy(app, ann, [['hammer', 2], ['tape', 1]], 'SAVE10');
  assert.equal(status, 201);
  assert.equal(body.subtotalCents, 4597);
  assert.equal(body.discountCents, 460);
  assert.equal(body.shippingCents, 599);
  assert.equal(body.totalCents, 4137 + 599 + 331);
  assert.equal(app.db.products.get('hammer').stock, 38);
});

test('an order moves from paid to delivered', () => {
  const app = createApp();
  const { body } = buy(app, ann, [['saw', 1]]);
  assert.equal(app.handle({ method: 'POST', path: `/orders/${body.id}/ship`, user: admin }).body.status, 'shipped');
  assert.equal(app.handle({ method: 'POST', path: `/orders/${body.id}/deliver`, user: admin }).body.status, 'delivered');
});

test('customers cannot read each other\'s orders', () => {
  const app = createApp();
  const { body } = buy(app, ann, [['saw', 1]]);
  assert.equal(app.handle({ method: 'GET', path: `/orders/${body.id}`, user: bob }).status, 403);
});

test('the sales report counts sold items', () => {
  const app = createApp();
  buy(app, ann, [['nails', 3]]);
  buy(app, bob, [['nails', 2]]);
  const { body } = app.handle({ method: 'GET', path: '/reports/sales', user: admin });
  assert.equal(body.orders, 2);
  assert.equal(body.bySku.nails.qty, 5);
});
