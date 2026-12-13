import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEGACY_PATHS, exists } from './helpers.mjs';

test('alle Legacy-Pfade existieren', () => {
  const missing = LEGACY_PATHS.filter((p) => !exists(p));
  assert.deepEqual(missing, []);
});

import { html, allPages } from './helpers.mjs';

const h1s = (s) => [...s.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());

test('jede Seite hat genau eine h1', () => {
  for (const p of allPages()) {
    if (p.includes('/yoga-online/')) continue; // redirect stub
    assert.equal(h1s(html(p)).length, 1, `${p}: ${h1s(html(p)).length} h1`);
  }
});

test('Startseiten-h1 nennt Kappeln und Eckernförde', () => {
  const [h] = h1s(html('/'));
  assert.match(h, /Kappeln/);
  assert.match(h, /Eckernförde/);
});

test('Ortsseiten haben passende h1 und Adresse', () => {
  assert.match(h1s(html('/yoga-kappeln/'))[0], /^Yoga in Kappeln/);
  assert.match(html('/yoga-kappeln/'), /Dorfstraße 4/);
  assert.match(h1s(html('/yoga-eckernfoerde/'))[0], /^Yoga in Eckernförde/);
  assert.match(html('/yoga-eckernfoerde/'), /Gasstraße 5/);
  assert.match(html('/yoga-eckernfoerde/'), /Marienthaler Straße 7/);
});

const PRESSE = 'https://www.shz.de/lokales/eckernfoerde/artikel/yoga-in-eckernfoerde-darum-sind-senioren-auch-noch-im-alter-fit-49424678';
test('Presse-Link mit Datum auf Start, Eckernförde und Älterwerden', () => {
  for (const p of ['/', '/yoga-eckernfoerde/', '/ueber-yoga/yoga-im-aelterwerden/']) {
    const s = html(p);
    assert.ok(s.includes(PRESSE), `${p}: Presse-Link fehlt`);
    assert.ok(s.includes('datetime="2025-10-22"'), `${p}: Datum fehlt`);
  }
});
