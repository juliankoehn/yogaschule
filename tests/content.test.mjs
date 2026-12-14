import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kurse } from '../src/data/schule.ts';
import { allPages, html } from './helpers.mjs';

const seiten = allPages().filter((p) => !p.includes('/yoga-online/'));
const sichtbar = (s) => s
  .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
  .replace(/<br\b[^>]*>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/[ \t]+/g, ' ');

// HWG: no healing promises or claims about named diseases next to paid courses
const HEILVERSPRECHEN = [
  /Arthrose/i, /\bImmun/i, /Herz[- ]Kreislauf/i, /Herz und Lunge/i, /Gehirnleistung/i,
  /übersäuer/i, /Giftstoff/i, /Entgift/i, /Krankheitsbilder/i, /Erkrankungen können/i,
  /Krankheit und Gesundung/i, /zu unterschiedlichen Erkrankungen führen/i,
];

test('keine Heilversprechen im sichtbaren Text', () => {
  for (const p of seiten) {
    const t = sichtbar(html(p));
    for (const re of HEILVERSPRECHEN) assert.doesNotMatch(t, re, `${p}: ${re}`);
  }
});

test('Uhrzeiten stehen nur in <time>-Elementen aus den Kursdaten', () => {
  for (const p of seiten) {
    const ohneTime = html(p).replace(/<time\b[^>]*>[^<]*<\/time>/g, '');
    const treffer = sichtbar(ohneTime).match(/\b\d{1,2}:\d{2}\b/g) ?? [];
    assert.deepEqual(treffer, [], `${p}: handgeschriebene Uhrzeit`);
  }
});

test('Online-Kachel der Startseite zeigt alle online möglichen Gruppen mit Namen', () => {
  const s = html('/');
  const karte = s.match(/<li class="wo__ort"[^>]*data-stadt="Online"[\s\S]*?<\/li>\s*<\/ul>\s*<\/li>/)?.[0] ?? '';
  for (const k of kurse.filter((k) => k.online || k.ortId === 'online')) {
    assert.match(karte, new RegExp(`${k.tag}</span>[\\s\\S]*?<time[^>]*>${k.von}</time>`), `${k.tag} ${k.von} fehlt in der Online-Kachel`);
  }
  assert.match(karte, /Stuhl/, 'Titel der Stuhl-Gruppe fehlt');
  assert.doesNotMatch(sichtbar(s), /Abendgruppen in Rabel kannst du auch online/);
});

test('Senior:innen-Gruppe ist in der Eckernförde-Kachel benannt', () => {
  const karte = html('/').match(/data-stadt="Eckernförde"[\s\S]*?<\/ul>/)?.[0] ?? '';
  assert.match(karte, /Senior:innen/);
});

test('Impressum: Name und Straße der verantwortlichen Person auf eigenen Zeilen', () => {
  assert.doesNotMatch(sichtbar(html('/impressum/')), /Monika Dia-Schübel[ ]+Dorfstraße/);
});

test('JSON-LD: keine fremden Adressen als eigene Filialen, Angeln ist keine Stadt', () => {
  const ld = JSON.parse(html('/').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const studio = ld['@graph'].find((n) => [].concat(n['@type']).includes('YogaStudio'));
  assert.equal(studio.department, undefined);
  assert.ok(studio.location?.length >= 3, 'Unterrichtsorte als location');
  assert.notEqual(studio.areaServed.find((a) => a.name === 'Angeln')?.['@type'], 'City');
});

test('Bilder im Fließtext sind responsiv (srcset)', () => {
  const imgs = [...html('/ueber-mich/').matchAll(/<img\b[^>]*>/g)].map((m) => m[0]).filter((t) => !/fetchpriority/.test(t));
  assert.ok(imgs.length > 0);
  for (const t of imgs) assert.match(t, /srcset=/, t.slice(0, 100));
});

test('Fußreflexzonen-Seite verspricht nichts Kostenloses und nennt den Massagepreis', () => {
  const t = sichtbar(html('/ueber-fussreflexzonen/'));
  assert.doesNotMatch(t, /Probestunde|kostenlos/i);
  assert.match(t, /Wellnessmassage[^.]*60 €/);
});

test('Titel überall Diplom-Gesundheitspädagogin, Zusatzstudium genannt', () => {
  for (const p of ['/', '/ueber-mich/', '/impressum/', '/yoga-eckernfoerde/senioren/']) assert.doesNotMatch(html(p), /Diplom-Pädagogin|Diplom in Gesundheitspädagogik/, p);
  assert.match(html('/impressum/'), /Diplom-Gesundheitspädagogin/);
  assert.match(html('/ueber-mich/'), /Zusatzstudium Gesundheitspädagogik/);
});

test('Gerda Rahlff steht als Ausbilderin vorn', () => {
  assert.match(html('/'), /Ausgebildet von Gerda Rahlff/);
  assert.match(html('/ueber-mich/'), /Yogaausbildung bei Gerda Rahlff/);
});
