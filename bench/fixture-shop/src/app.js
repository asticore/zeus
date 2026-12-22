import { requireAdmin, requireOwner, requireUser } from './auth.js';
import { addToCart, getCart, removeFromCart } from './cart.js';
import { loadConfig } from './config.js';
import { createDb } from './db.js';
import { AppError } from './errors.js';
import { cancelOrder, deliverOrder, getOrder, placeOrder, shipOrder } from './orders.js';
import { addProduct, getProduct, listProducts } from './products.js';
import { salesReport } from './reports.js';
import { createRouter } from './router.js';

export function createApp({ db = createDb(), config = loadConfig() } = {}) {
  const router = createRouter();

  router.add('GET', '/products', ({ query }) => listProducts(db, config, query));
  router.add('GET', '/products/:sku', ({ params }) => getProduct(db, params.sku));
  router.add('POST', '/products', ({ user, body }) => {
    requireAdmin(user);
    return addProduct(db, body);
  }, 201);

  router.add('GET', '/cart', ({ user }) => getCart(db, requireUser(user).id));
  router.add('POST', '/cart/items', ({ user, body }) => addToCart(db, requireUser(user).id, body), 201);
  router.add('DELETE', '/cart/items/:sku', ({ user, params }) => removeFromCart(db, requireUser(user).id, params.sku));

  router.add('POST', '/orders', ({ user, body }) => placeOrder(db, config, requireUser(user).id, body), 201);
  router.add('GET', '/orders/:id', ({ user, params }) => {
    const order = getOrder(db, params.id);
    requireOwner(user, order.userId);
    return order;
  });
  router.add('POST', '/orders/:id/ship', ({ user, params }) => {
    requireAdmin(user);
    return shipOrder(db, params.id);
  });
  router.add('POST', '/orders/:id/deliver', ({ user, params }) => {
    requireAdmin(user);
    return deliverOrder(db, params.id);
  });
  router.add('POST', '/orders/:id/cancel', ({ user, params }) => {
    requireOwner(user, getOrder(db, params.id).userId);
    return cancelOrder(db, params.id);
  });

  router.add('GET', '/reports/sales', ({ user }) => {
    requireAdmin(user);
    return salesReport(db);
  });

  function handle({ method, path, query = {}, body = {}, user = null }) {
    try {
      const found = router.match(method, path);
      if (!found) throw new AppError(404, 'not_found', 'No such route');
      return { status: found.status, body: found.handler({ params: found.params, query, body, user }) };
    } catch (error) {
      if (error instanceof AppError) return { status: error.status, body: { error: error.code, message: error.message } };
      return { status: 500, body: { error: 'internal', message: 'Something went wrong' } };
    }
  }

  return { db, config, handle };
}
