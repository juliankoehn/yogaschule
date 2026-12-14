import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kurse } from '../src/data/schule.ts';
import { allPages, html, DIST } from './helpers.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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

test('Wochenplan der Startseite: jede Gruppe einmal, nach Tag, mit Ort; Rabel-Gruppen „auch online“', () => {
  const plan = html('/').match(/<ol class="plan"[\s\S]*?<\/ol>/)?.[0] ?? '';
  assert.ok(plan, 'Wochenplan fehlt');
  assert.doesNotMatch(html('/'), /class="wo__ort"/, 'alte Ortskarten noch da');
  const zeilen = [...plan.matchAll(/<li class="plan__kurs"[\s\S]*?<\/li>/g)].map((m) => m[0]);
  assert.equal(zeilen.length, kurse.length, 'jede Gruppe genau einmal');
  for (const k of kurse) {
    const z = zeilen.find((z) => new RegExp(`<time[^>]*>${k.von}</time>`).test(z) && z.includes(`data-tag="${k.tag}"`));
    assert.ok(z, `${k.tag} ${k.von} fehlt`);
    assert.equal(/auch online/.test(z), Boolean(k.online), `${k.tag} ${k.von}: auch-online-Hinweis`);
  }
  assert.match(sichtbar(plan), /Tanzschule/, 'Eckernförder Gruppen nennen ihren Raum');
  assert.match(sichtbar(plan), /ImPulse/);
});

test('die Abendgruppe in Rabel wird über ihr Tempo beschrieben, nicht über ein Alter', () => {
  const abend = kurse.find((k) => k.tag === 'Dienstag' && k.ortId === 'rabel');
  assert.equal(abend.titel, 'Sanftes Yoga zum Feierabend');
  for (const p of seiten) {
    const t = sichtbar(html(p));
    assert.doesNotMatch(t, /ab 45|Senioren am Abend/, p);
  }
});

// Contract terms are agreed on paper, not on the website (also not in the FAQ JSON-LD)
test('keine Kündigungsfrist auf der Website', () => {
  for (const p of allPages()) assert.doesNotMatch(html(p), /Kündigung|Quartalsende/, p);
});

test('kein Gender-Doppelpunkt bei Senioren', () => {
  for (const p of seiten) assert.doesNotMatch(sichtbar(html(p)), /Senior:in/, p);
});

test('Startseite: Probestunde nicht im Kleingedruckten, Monatsbeitrag genannt, Unfall 1983 erzählt', () => {
  const s = html('/');
  assert.match(s, /<p class="held__gratis"[^>]*>[^<]*erste Stunde ist kostenlos/);
  assert.doesNotMatch(s, /<p class="held__klein"[^>]*>[^<]*kostenlos/);
  assert.match(sichtbar(s), /60 € im Monat/);
  assert.match(sichtbar(s), /1983[\s\S]{0,80}Autounfall/);
});

test('Bewegung nur bei prefers-reduced-motion: no-preference', () => {
  let css = [...html('/').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  // drop every no-preference block (balanced braces), then nothing animated may remain
  for (let i = css.search(/@media\s*\(prefers-reduced-motion:\s*no-preference\)/); i >= 0; i = css.search(/@media\s*\(prefers-reduced-motion:\s*no-preference\)/)) {
    let j = css.indexOf('{', i), tiefe = 0;
    for (; j < css.length; j++) { if (css[j] === '{') tiefe++; else if (css[j] === '}' && --tiefe === 0) break; }
    css = css.slice(0, i) + css.slice(j + 1);
  }
  assert.doesNotMatch(css, /animation-timeline|animation:\s*weg/);
  assert.match(html('/'), /animation-timeline/, 'Zeitleiste ist animiert');
});

test('Impressum: Name und Straße der verantwortlichen Person auf eigenen Zeilen', () => {
  assert.doesNotMatch(sichtbar(html('/impressum/')), /Monika Dia-Schübel[ ]+Dorfstraße/);
});

test('JSON-LD: keine fremden Adressen als eigene Filialen, Angeln ist keine Stadt', () => {
  const ld = JSON.parse(html('/').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const studio = ld['@graph'].find((n) => [].concat(n['@type']).includes('SportsActivityLocation'));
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
  assert.match(sichtbar(html('/')), /Ausbildung bei Gerda Rahlff/);
  assert.match(html('/ueber-mich/'), /Yogaausbildung bei Gerda Rahlff/);
});

test('Bildrahmen-Regeln treffen das img selbst (Picture setzt die Klasse aufs img)', () => {
  for (const p of seiten) {
    const css = [...html(p).matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
    for (const [, k] of html(p).matchAll(/<img\b[^>]*class="([^"]*__bild)"/g)) {
      assert.doesNotMatch(css, new RegExp(`\\.${k}(\\[[^\\]]*\\])* img`), `${p}: Rahmen für ${k} greift nie`);
      assert.match(css, new RegExp(`img\\.${k}`), `${p}: ${k} ohne Rahmen`);
    }
  }
});

test('Fotos im Fließtext haben denselben Rahmen wie die Startseite', () => {
  const css = [...html('/ueber-mich/').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
  assert.match(css, /\.prose img\{[^}]*border:[^}]*solid/);
  assert.match(css, /\.prose img\{[^}]*box-shadow/);
});

test('Flyer nennt kein Alter und heißt nach dem Tempo', async () => {
  const { readFileSync } = await import('node:fs');
  const f = readFileSync(new URL('../scripts/flyer.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(f, /ab 45|Zwischen 50 und 60/);
  assert.match(f, /<h1>Yoga <em>in deinem Tempo<\/em><\/h1>/);
});

// Monika's change request of 2026-12-14
const alle = allPages();
test('Gründungsjahr 2001, Rabel seit 2007; nirgends 2002', () => {
  for (const p of alle) assert.doesNotMatch(sichtbar(html(p)), /\b2002\b/, p);
  const start = sichtbar(html('/'));
  assert.match(start, /2001[\s\S]{0,200}Eckernförde/, 'Timeline: erste Schule 2001 in Eckernförde');
  assert.match(start, /2007[\s\S]{0,200}Rabel/, 'Timeline: Yogaraum Rabel seit 2007');
});

test('keine Gesundheitsangaben über Dritte', () => {
  for (const p of alle) assert.doesNotMatch(sichtbar(html(p)), /Erkrankung meines|meines jüngsten Sohnes/, p);
});

test('Online-Teilnahme heißt „wenn du nicht persönlich kommen kannst“, nicht Krankheitsfall', () => {
  for (const p of alle) assert.doesNotMatch(html(p), /Krankheitsfall|wenn ich krank bin|wenn du krank bist/, p);
  assert.match(sichtbar(html('/mein-unterricht/')), /wenn du nicht persönlich kommen kannst/i);
});

test('Kappeln: „mein Yogaraum in Rabel“ statt „kleiner, bunter Yogaraum“', () => {
  const t = sichtbar(html('/yoga-kappeln/'));
  assert.match(t, /Drei Kilometer von Kappeln entfernt liegt mein Yogaraum in Rabel/);
  assert.doesNotMatch(t, /bunter Yogaraum/);
});

test('„Yoga im Älterwerden“ statt „Yoga für aktive Senioren“', () => {
  for (const p of alle) assert.doesNotMatch(html(p), /aktive Senioren/, p);
  assert.match(sichtbar(html('/termine-und-preise/')), /Yoga im Älterwerden/);
});

test('Fußreflexzonen: einheitliche Begriffe, kein Spiegel-Versprechen, allgemeiner Hinweis', () => {
  for (const p of alle) {
    assert.doesNotMatch(html(p), /Fußreflexzonen-Massage|Fußreflexzonen-Behandlung/, p);
    assert.doesNotMatch(sichtbar(html(p)), /Spiegel des Körpers|spiegeln unseren ganzen Körper/, p);
  }
  for (const p of ['/termine-und-preise/', '/ueber-fussreflexzonen/']) {
    const t = sichtbar(html(p));
    assert.match(t, /Meine Angebote dienen der Gesundheitsbildung/, p);
    assert.match(t, /Es werden keine Heilversprechen gegeben\./, p);
  }
});

test('Über Yoga: Philosophie und gemeinsame Reflexion', () => {
  assert.match(sichtbar(html('/ueber-yoga/')), /philosophische Gespräche und gemeinsame Reflexion/);
});

// all CSS of a page: inline <style> plus linked stylesheets
const cssVon = (p) => {
  const h = html(p);
  const inline = [...h.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  const linked = [...h.matchAll(/<link[^>]+href="(\/[^"]+\.css)"/g)].map((m) => readFileSync(join(DIST, m[1]), 'utf8'));
  return [...inline, ...linked].join('\n');
};
const ohneNoPreference = (css) => {
  const re = /@media\s*\(prefers-reduced-motion:\s*no-preference\)/;
  for (let i = css.search(re); i >= 0; i = css.search(re)) {
    let j = css.indexOf('{', i), tiefe = 0;
    for (; j < css.length; j++) { if (css[j] === '{') tiefe++; else if (css[j] === '}' && --tiefe === 0) break; }
    css = css.slice(0, i) + css.slice(j + 1);
  }
  return css;
};

test('Seitenwechsel blenden über, aber nur ohne „Bewegung reduzieren“; der Kopf bleibt stehen', () => {
  for (const p of ['/', '/termine-und-preise/', '/ueber-mich/']) {
    const css = cssVon(p);
    assert.match(css, /@view-transition\s*\{\s*navigation:\s*auto/, `${p}: keine View Transition`);
    assert.doesNotMatch(ohneNoPreference(css), /@view-transition/, `${p}: View Transition auch bei reduce`);
    assert.match(css, /\.kopf\s*\{[^}]*view-transition-name:\s*kopf/, `${p}: Kopf nicht benannt`);
  }
});

test('Yoga auf dem Stuhl: Suchbegriff vorn, genug Inhalt', () => {
  const s = html('/webinare-ueber-zoom-online/online-yoga-auf-dem-stuhl-fuer-menschen-mit-handicap/');
  assert.match(s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1], /^\s*Yoga auf dem Stuhl/);
  assert.match(s.match(/<title>([^<]*)/)[1], /^Yoga auf dem Stuhl/);
  const prose = sichtbar(s.match(/<div class="prose"[^>]*>([\s\S]*?)<\/article>/)[1]);
  assert.match(prose.slice(0, 600), /Yoga auf dem Stuhl/, 'Suchbegriff fehlt am Anfang');
  assert.ok(prose.split(/\s+/).filter(Boolean).length >= 400, 'zu wenig Text');
});

test('Gruppen werden nach Tempo beschrieben, nie nach Alter', async () => {
  const quelle = readFileSync(new URL('../src/data/schule.ts', import.meta.url), 'utf8');
  const notizen = [...quelle.matchAll(/gruppe: '([^']*)'/g)].map((m) => m[1]);
  assert.ok(notizen.length >= 3);
  for (const n of notizen) assert.doesNotMatch(n, /älter|jünger|alt\b|jung/i, n);
});

test('Impressum nennt, wer die Website gebaut hat', () => {
  assert.match(html('/impressum/'), /href="https:\/\/julian\.pro\/?"/);
});

test('Keine Seite stuft Gruppen nach dem Alter ein', () => {
  for (const p of allPages()) assert.doesNotMatch(html(p), /ist die ältere|die ältere der|jünger als die Gruppe/, p);
});
