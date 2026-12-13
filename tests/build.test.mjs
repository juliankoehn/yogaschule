import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEGACY_PATHS, exists } from './helpers.mjs';

test('alle Legacy-Pfade existieren', () => {
  const missing = LEGACY_PATHS.filter((p) => !exists(p));
  assert.deepEqual(missing, []);
});
