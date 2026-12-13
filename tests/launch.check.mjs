// Run before go-live: pnpm build && pnpm test:launch
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allPages, html } from './helpers.mjs';

test('keine Platzhalter auf der Live-Seite', () => {
  for (const p of allPages()) assert.doesNotMatch(html(p), /EINTRAGEN|TODO|TBD|Lorem/, p);
});
