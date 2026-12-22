import { readFileSync } from 'node:fs';

const defaults = JSON.parse(readFileSync(new URL('../config/default.json', import.meta.url), 'utf8'));

export function loadConfig(overrides = {}) {
  return { ...defaults, ...overrides };
}
