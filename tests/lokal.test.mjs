import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { kurse, ortVon } from '../src/data/schule.ts';
import { DIST, exists, html } from './helpers.mjs';

const graph = (p) => [...html(p).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .flatMap((m) => JSON.parse(m[1])['@graph'] ?? [JSON.parse(m[1])]);
const text = (p) => html(p).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const SENIOREN = '/yoga-eckernfoerde/senioren/';

test('Seniorenseite für Eckernförde existiert und zielt auf die Suche', () => {
  assert.ok(exists(SENIOREN));
  const s = html(SENIOREN);
  assert.match(s.match(/<title>([^<]*)/)[1], /Senioren.*Eckernförde/);
  assert.match(s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1], /Älterwerden.*Eckernförde/);
  assert.ok(readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8').includes(`yoga-kappeln-eckernfoerde.de${SENIOREN}`));
});

test('Seniorenseite ist von Startseite, Eckernförde-Seite und Älterwerden verlinkt', () => {
  for (const p of ['/', '/yoga-eckernfoerde/', '/ueber-yoga/yoga-im-aelterwerden/']) assert.match(html(p), new RegExp(`href="${SENIOREN}"`), p);
});

test('Eckernförder Kurse stehen als Course mit wöchentlichem Termin in den strukturierten Daten', () => {
  const ecke = kurse.filter((k) => ortVon(k.ortId)?.stadt === 'Eckernförde');
  const instanzen = graph('/yoga-eckernfoerde/').filter((n) => n['@type'] === 'Course').flatMap((c) => c.hasCourseInstance);
  for (const k of ecke) {
    const i = instanzen.find((x) => x.courseSchedule.byDay.endsWith(k.tag === 'Dienstag' ? 'Tuesday' : k.tag === 'Mittwoch' ? 'Wednesday' : 'Friday') && x.courseSchedule.startTime === k.von);
    assert.ok(i, `${k.tag} ${k.von} fehlt`);
    assert.equal(i.courseSchedule.endTime, k.bis);
    assert.equal(i.courseSchedule.repeatFrequency, 'P1W');
    assert.equal(i.location.address.addressLocality, 'Eckernförde');
  }
});

test('Fragen und Antworten: strukturierte Daten stimmen mit dem sichtbaren Text überein', () => {
  for (const p of ['/yoga-eckernfoerde/', SENIOREN]) {
    const faq = graph(p).find((n) => n['@type'] === 'FAQPage');
    assert.ok(faq?.mainEntity.length >= 4, `${p}: zu wenige Fragen`);
    const t = text(p);
    for (const q of faq.mainEntity) {
      assert.ok(t.includes(q.name), `${p}: Frage nicht sichtbar: ${q.name}`);
      assert.ok(t.includes(q.acceptedAnswer.text), `${p}: Antwort nicht sichtbar: ${q.name}`);
    }
  }
});

test('Seniorenseite zeigt dienstags und freitags in Eckernförde und verweist auf den Dienstagabend in Rabel', () => {
  const t = text(SENIOREN);
  const ecke = kurse.filter((k) => k.senioren && k.ortId === 'eckernfoerde-tanzschule');
  assert.deepEqual(ecke.map((k) => k.tag).sort(), ['Dienstag', 'Freitag']);
  for (const k of ecke) {
    assert.match(t, new RegExp(`${k.tag} ${k.von}\\s*–\\s*${k.bis}`));
    assert.ok(t.includes(k.gruppe), `Hinweis zur Gruppe fehlt: ${k.gruppe}`);
  }
  const abend = kurse.find((k) => k.senioren && k.ortId === 'rabel');
  assert.equal(abend.tag, 'Dienstag');
  assert.match(t, /Sanftes Yoga zum Feierabend/);
  assert.match(html(SENIOREN), /href="\/yoga-kappeln\/"/);
  assert.equal(graph(SENIOREN).find((n) => n['@type'] === 'Course').hasCourseInstance.length, 2);
  assert.doesNotMatch(t, /Mittwoch \d/);
});

test('Mitbringen: Eckernförde eigene Matte, Rabel stellt Matten', () => {
  for (const p of ['/yoga-eckernfoerde/', SENIOREN]) {
    const faq = graph(p).find((n) => n['@type'] === 'FAQPage');
    const m = faq.mainEntity.find((q) => /mitbringen/.test(q.name));
    assert.ok(m, `${p}: Frage zum Mitbringen fehlt`);
    assert.match(m.acceptedAnswer.text, /Yogamatte.*bequeme Kleidung.*warme Socken/);
  }
  assert.match(text('/yoga-kappeln/'), /Matten (stelle ich|können gestellt)/);
});
