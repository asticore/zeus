import { forbidden } from './errors.js';

// `user` is { id, role } with role "customer" or "admin". The gateway in front of this API sets it.

export function requireUser(user) {
  if (!user || !user.id) throw forbidden('Sign in first');
  return user;
}

export function requireAdmin(user) {
  requireUser(user);
  if (user.role !== 'admin') throw forbidden('Admins only');
  return user;
}

export function requireOwner(user, ownerId) {
  requireUser(user);
  if (user.role !== 'admin' && user.id !== ownerId) throw forbidden();
  return user;
}
