import { badRequest } from './errors.js';

export function requireString(value, name) {
  if (typeof value !== 'string' || value.trim() === '') throw badRequest(`${name} must be a non-empty string`);
  return value.trim();
}

export function requirePositiveInt(value, name) {
  if (!Number.isInteger(value) || value < 1) throw badRequest(`${name} must be a positive integer`);
  return value;
}

export function requireCents(value, name) {
  if (!Number.isInteger(value) || value < 0) throw badRequest(`${name} must be an amount in cents`);
  return value;
}
