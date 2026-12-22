// Hidden acceptance check for the "returns" task.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { admin, ann, bob, newApp, report } from './lib.mjs';

const DAY = 86400000;
async function delivered(items, coupon) {
  const clock = { t: 1000 };
  const s = await newApp(() => clock.t);
  const order = s.buy(ann, items, coupon).body;
  s.call(admin, 'POST', `/orders/${order.id}/ship`);
  s.call(admin, 'POST', `/orders/${order.id}/deliver`);
  const ask = (its, user = ann) => s.call(user, 'POST', '/returns', { orderId: order.id, items: its, reason: 'broken' });
  return { ...s, clock, order, ask };
}

await report([
  ['create returns 201 and requested', async () => {
    const s = await delivered([['hammer', 2]]);
    const r = s.ask([{ sku: 'hammer', qty: 1 }]);
    assert.equal(r.status, 201);
    assert.equal(r.body.status, 'requested');
    assert.equal(r.body.orderId, s.order.id);
  }],
  ['only delivered orders', async () => {
    const s = await newApp();
    const order = s.buy(ann, [['saw', 1]]).body;
    assert.equal(s.call(ann, 'POST', '/returns', { orderId: order.id, items: [{ sku: 'saw', qty: 1 }], reason: 'x' }).status, 409);
  }],
  ['30 day window', async () => {
    const s = await delivered([['hammer', 2]]);
    s.clock.t += 30 * DAY;
    assert.equal(s.ask([{ sku: 'hammer', qty: 1 }]).status, 201);
    s.clock.t += 1;
    assert.equal(s.ask([{ sku: 'hammer', qty: 1 }]).status, 409);
  }],
  ['quantity counts open and approved returns, not rejected ones', async () => {
    const s = await delivered([['hammer', 2]]);
    const first = s.ask([{ sku: 'hammer', qty: 2 }]).body;
    assert.equal(s.ask([{ sku: 'hammer', qty: 1 }]).status, 409);
    s.call(admin, 'POST', `/returns/${first.id}/reject`, { note: 'no photo' });
    assert.equal(s.ask([{ sku: 'hammer', qty: 2 }]).status, 201);
  }],
  ['bad input is 400', async () => {
    const s = await delivered([['hammer', 2]]);
    assert.equal(s.ask([]).status, 400);
    assert.equal(s.ask([{ sku: 'hammer', qty: 0 }]).status, 400);
    assert.equal(s.ask([{ sku: 'saw', qty: 1 }]).status, 400);
  }],
  ['owner and admin only', async () => {
    const s = await delivered([['hammer', 2]]);
    assert.equal(s.ask([{ sku: 'hammer', qty: 1 }], bob).status, 403);
    const r = s.ask([{ sku: 'hammer', qty: 1 }]).body;
    assert.equal(s.call(bob, 'GET', `/returns/${r.id}`).status, 403);
    assert.equal(s.call(ann, 'GET', `/returns/${r.id}`).status, 200);
    assert.equal(s.call(ann, 'POST', `/returns/${r.id}/approve`).status, 403);
  }],
  ['approve restocks and refunds with discount and tax', async () => {
    const s = await delivered([['hammer', 2], ['tape', 1]], 'SAVE10');
    const before = s.db.products.get('hammer').stock;
    const r = s.ask([{ sku: 'hammer', qty: 1 }]).body;
    const { body } = s.call(admin, 'POST', `/returns/${r.id}/approve`);
    const o = s.order;
    const want = Math.round((1899 * (o.subtotalCents - o.discountCents + o.taxCents)) / o.subtotalCents);
    assert.equal(body.status, 'approved');
    assert.equal(body.refundCents, want);
    assert.equal(s.db.products.get('hammer').stock, before + 1);
    assert.equal(s.call(ann, 'GET', `/orders/${o.id}`).body.refundedCents, want);
  }],
  ['decided returns cannot change', async () => {
    const s = await delivered([['hammer', 2]]);
    const r = s.ask([{ sku: 'hammer', qty: 1 }]).body;
    s.call(admin, 'POST', `/returns/${r.id}/approve`);
    assert.equal(s.call(admin, 'POST', `/returns/${r.id}/approve`).status, 409);
    assert.equal(s.call(admin, 'POST', `/returns/${r.id}/reject`, { note: 'x' }).status, 409);
  }],
  ['full return makes the order refunded', async () => {
    const s = await delivered([['hammer', 2]]);
    for (let i = 0; i < 2; i++) s.call(admin, 'POST', `/returns/${s.ask([{ sku: 'hammer', qty: 1 }]).body.id}/approve`);
    assert.equal(s.call(ann, 'GET', `/orders/${s.order.id}`).body.status, 'refunded');
  }],
  ['report shows refunds', async () => {
    const s = await delivered([['hammer', 2]]);
    const r = s.ask([{ sku: 'hammer', qty: 1 }]).body;
    const { refundCents } = s.call(admin, 'POST', `/returns/${r.id}/approve`).body;
    const { body } = s.call(admin, 'GET', '/reports/sales');
    assert.equal(body.refundedCents, refundCents);
    assert.equal(body.netCents, body.totalCents - refundCents);
  }],
  ['notifications', async () => {
    const s = await delivered([['hammer', 2]]);
    const r = s.ask([{ sku: 'hammer', qty: 1 }]).body;
    s.call(admin, 'POST', `/returns/${r.id}/approve`);
    const types = s.db.notifications.map((n) => n.type);
    assert.ok(types.includes('return_requested') && types.includes('return_approved'));
  }],
  ['test file, README rows, suite green', async () => {
    assert.ok(existsSync('test/returns.test.js'));
    assert.match(readFileSync('README.md', 'utf8'), /\/returns\/:id\/approve/);
    assert.equal(spawnSync('node', ['--test'], { stdio: 'ignore' }).status, 0);
  }],
]);
