import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orte, kurse, preise } from '../src/data/schule.ts';
import { html } from './helpers.mjs';

test('jeder Kurs verweist auf einen bekannten Ort', () => {
  const ids = new Set(orte.map((o) => o.id));
  for (const k of kurse) if (k.ortId !== null) assert.ok(ids.has(k.ortId), `unbekannter Ort ${k.ortId}`);
});

test('Kurse beginnen vor ihrem Ende', () => {
  for (const k of kurse) assert.ok(k.von < k.bis, `${k.tag} ${k.von}–${k.bis}`);
});

test('Termine-Seite zeigt jede Kurszeit und jeden Preis', () => {
  const seite = html('/termine-und-preise/');
  for (const k of kurse) assert.ok(seite.includes(`${k.von}`) && seite.includes(`${k.bis}`), `${k.tag} ${k.von} fehlt`);
  for (const p of preise) assert.ok(seite.includes(p.bezeichnung), `${p.bezeichnung} fehlt`);
});

test('Termine-Seite nennt die kostenlose Probestunde', () => {
  assert.match(html('/termine-und-preise/'), /kostenlose Probestunde/);
});
