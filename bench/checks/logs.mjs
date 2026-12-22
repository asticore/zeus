// Hidden check for the "logs" task: compares triage.json with the generator's own answer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answer } from '../gen-log.mjs';
import { report } from './lib.mjs';

let got = {};
try { got = JSON.parse(readFileSync('triage.json', 'utf8')); } catch { /* every case fails */ }
await report([
  ...['root_cause_line', 'recovery_line', 'first_failed_checkout_line', 'failed_checkouts'].map((k) => [k, () => assert.equal(got[k], answer[k])]),
  ['services', () => assert.deepEqual([...got.services].sort(), answer.services)],
  ['cause names the pool', () => assert.match(readFileSync('triage.md', 'utf8'), /pool/i)],
]);
