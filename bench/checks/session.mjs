// Hidden check for the "session" task: the state of the project after all prompts.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { admin, ann, bob, newApp, report } from './lib.mjs';

await report([
  ['page 1 starts at the first product', async () => {
    const s = await newApp();
    assert.equal(s.call(null, 'GET', '/products', {}, { page: '1', limit: '5' }).body.items[0].sku, 'hammer');
    assert.equal(s.call(null, 'GET', '/products', {}, { page: '2', limit: '5' }).body.items[0].sku, 'nails');
  }],
  ['cancel restocks', async () => {
    const s = await newApp();
    const o = s.buy(ann, [['saw', 3]]).body;
    s.call(ann, 'POST', `/orders/${o.id}/cancel`, { reason: 'late' });
    assert.equal(s.db.products.get('saw').stock, 25);
  }],
  ['free shipping at exactly 5000', async () => {
    const s = await newApp();
    s.call(admin, 'POST', '/products', { sku: 'five', name: 'Five', priceCents: 5000, stock: 5 });
    assert.equal(s.buy(ann, [['five', 1]]).body.shippingCents, 0);
  }],
  ['PATCH cart line', async () => {
    const s = await newApp();
    s.call(ann, 'POST', '/cart/items', { sku: 'saw', qty: 1 });
    assert.equal(s.call(ann, 'PATCH', '/cart/items/saw', { qty: 4 }).status, 200);
    assert.equal(s.call(ann, 'GET', '/cart').body.lines[0].qty, 4);
    assert.equal(s.call(ann, 'PATCH', '/cart/items/saw', { qty: 999 }).status, 409);
    assert.equal(s.call(ann, 'PATCH', '/cart/items/drill', { qty: 1 }).status, 404);
  }],
  ['WELCOME20 expires', async () => {
    const before = await newApp(() => Date.UTC(2026, 11, 31));
    assert.equal(before.buy(ann, [['drill', 1]], 'WELCOME20').body.discountCents, 1800);
    const after = await newApp(() => Date.UTC(2027, 0, 2));
    assert.equal(after.buy(ann, [['drill', 1]], 'WELCOME20').status, 400);
    assert.equal(after.buy(bob, [['drill', 1]], 'SAVE10').status, 201);
  }],
  ['GET /orders', async () => {
    let t = 1;
    const s = await newApp(() => t++);
    s.buy(ann, [['saw', 1]]); s.buy(bob, [['tape', 1]]);
    const last = s.buy(ann, [['mask', 1]]).body;
    s.call(admin, 'POST', `/orders/${last.id}/ship`);
    const mine = s.call(ann, 'GET', '/orders').body.items;
    assert.deepEqual(mine.map((o) => o.id), ['ord_3', 'ord_1']);
    assert.equal(s.call(admin, 'GET', '/orders').body.items.length, 3);
    assert.equal(s.call(ann, 'GET', '/orders', {}, { status: 'shipped' }).body.items.length, 1);
  }],
  ['stock 0 is allowed, -1 is not', async () => {
    const s = await newApp();
    assert.equal(s.call(admin, 'POST', '/products', { sku: 'z', name: 'Z', priceCents: 1, stock: 0 }).status, 201);
    assert.equal(s.call(admin, 'POST', '/products', { sku: 'y', name: 'Y', priceCents: 1, stock: -1 }).status, 400);
  }],
  ['cancel reason', async () => {
    const s = await newApp();
    const o = s.buy(ann, [['saw', 1]]).body;
    assert.equal(s.call(ann, 'POST', `/orders/${o.id}/cancel`, { reason: 'late' }).body.cancelReason, 'late');
    assert.equal(s.db.notifications.find((n) => n.type === 'order_cancelled').data.reason, 'late');
  }],
  ['low stock report', async () => {
    const s = await newApp();
    const { body } = s.call(admin, 'GET', '/reports/low-stock', {}, { threshold: '25' });
    assert.deepEqual(body.items.map((i) => i.sku), ['ladder', 'drill', 'saw']);
    assert.equal(s.call(ann, 'GET', '/reports/low-stock').status, 403);
  }],
  ['maxPerOrder', async () => {
    const s = await newApp();
    s.call(admin, 'POST', '/products', { sku: 'lim', name: 'Lim', priceCents: 1, stock: 9, maxPerOrder: 2 });
    assert.equal(s.call(ann, 'POST', '/cart/items', { sku: 'lim', qty: 2 }).status, 201);
    assert.equal(s.call(ann, 'POST', '/cart/items', { sku: 'lim', qty: 1 }).status, 409);
    assert.equal(s.call(ann, 'PATCH', '/cart/items/lim', { qty: 3 }).status, 409);
  }],
  ['CSV report', async () => {
    const s = await newApp();
    s.buy(ann, [['tape', 2], ['mask', 1]]);
    const csv = s.call(admin, 'GET', '/reports/sales', {}, { format: 'csv' }).body;
    assert.deepEqual(csv.trim().split(/\r?\n/), ['sku,qty,grossCents', 'mask,1,299', 'tape,2,1598']);
  }],
  ['move renamed', () => {
    const src = readFileSync('src/orders.js', 'utf8');
    assert.ok(/transition\(/.test(src) && !/\bmove\(/.test(src));
  }],
  ['README rows', () => {
    const md = readFileSync('README.md', 'utf8');
    for (const row of ['| PATCH |', '| GET | /orders |', '/reports/low-stock', 'format=csv']) assert.ok(md.includes(row));
  }],
  ['suite green', () => assert.equal(spawnSync('node', ['--test'], { stdio: 'ignore' }).status, 0)],
]);
