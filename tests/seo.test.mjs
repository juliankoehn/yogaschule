import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, LEGACY_PATHS, allPages, html } from './helpers.mjs';
import { execSync } from 'node:child_process';
import { kurseAn } from '../src/data/schule.ts';

const SITE = 'https://yoga-kappeln-eckernfoerde.de';
const REDIRECTS = ['/webinare-ueber-zoom-online/yoga-online/'];
const seiten = allPages().filter((p) => !REDIRECTS.includes(p));
const attr = (s, re) => s.match(re)?.[1];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

test('Title 30–60 Zeichen, Description 70–160 Zeichen', () => {
  for (const p of seiten) {
    const s = html(p);
    const t = decode(attr(s, /<title>([^<]*)<\/title>/) ?? '');
    const d = decode(attr(s, /<meta name="description" content="([^"]*)"/) ?? '');
    assert.ok(t.length >= 30 && t.length <= 60, `${p} title ${t.length}: ${t}`);
    assert.ok(d.length >= 70 && d.length <= 160, `${p} description ${d.length}`);
  }
});

test('Canonical zeigt auf die eigene URL', () => {
  for (const p of seiten) assert.equal(attr(html(p), /<link rel="canonical" href="([^"]*)"/), SITE + p, p);
});

test('Open-Graph-Titel, -Bild und -URL vorhanden', () => {
  for (const p of seiten) {
    const s = html(p);
    assert.match(s, /<meta property="og:title" content="[^"]+"/, p);
    assert.match(s, /<meta property="og:image" content="https:\/\/[^"]+"/, p);
    assert.match(s, /<meta property="og:url" content="[^"]+"/, p);
  }
});

test('jedes Bild hat einen sprechenden Alt-Text', () => {
  for (const p of seiten) {
    for (const [tag] of html(p).matchAll(/<img\b[^>]*>/g)) {
      const alt = attr(tag, /alt="([^"]*)"/);
      assert.ok(alt !== undefined, `${p}: img ohne alt`);
      assert.ok(alt.trim().length > 0, `${p}: leeres alt bei ${tag.slice(0, 80)}`);
      assert.doesNotMatch(alt, /\.(jpe?g|png|webp|avif)$|^(img|dsc|photo|bild)[-_ ]?\d/i, `${p}: alt ist Dateiname: ${alt}`);
    }
    assert.doesNotMatch(html(p), /<img\b(?![^>]*alt=)[^>]*>/, `${p}: img ohne alt-Attribut`);
  }
});

test('alle JSON-LD-Blöcke sind gültiges JSON', () => {
  for (const p of seiten) {
    for (const [, json] of html(p).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(json), p);
    }
  }
});

test('Startseite beschreibt das Yogastudio als LocalBusiness', () => {
  const blocks = [...html('/').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const graph = blocks.flatMap((b) => b['@graph'] ?? [b]);
  const studio = graph.find((n) => [].concat(n['@type']).includes('SportsActivityLocation'));
  assert.ok(studio, 'SportsActivityLocation fehlt');
  assert.ok(!graph.some((n) => [].concat(n['@type']).includes('YogaStudio')), 'YogaStudio ist kein schema.org-Typ');
  assert.match(studio.hasMap ?? '', /^https:\/\//, 'hasMap fehlt');
  assert.equal(studio.telephone, '+49 4642 965668');
  assert.equal(studio.address.postalCode, '24376');
  assert.ok(studio.areaServed.some((a) => (a.name ?? a) === 'Eckernförde'));
});

test('Unterseiten haben BreadcrumbList', () => {
  for (const p of seiten.filter((x) => x !== '/')) assert.match(html(p), /"BreadcrumbList"/, p);
});

test('Telefonlinks international, E-Mail als mailto', () => {
  for (const p of seiten) {
    const s = html(p);
    for (const [, href] of s.matchAll(/href="(tel:[^"]*)"/g)) assert.match(href, /^tel:\+49\d+$/, p);
    assert.doesNotMatch(s, /href="schuebel\.monika@gmail\.com"/, `${p}: Mail ohne mailto`);
  }
});

test('Sitemap enthält alle Legacy-Pfade außer der Weiterleitung', () => {
  const xml = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
  for (const p of LEGACY_PATHS.filter((x) => !REDIRECTS.includes(x))) assert.ok(xml.includes(`<loc>${SITE}${p}</loc>`), p);
  assert.ok(!xml.includes('/yoga-online/'));
});

test('robots.txt verweist auf die Sitemap', () => {
  assert.match(readFileSync(join(DIST, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/yoga-kappeln-eckernfoerde\.de\/sitemap-index\.xml/);
});

test('_redirects leitet alte Sitemaps und yoga-online per 301 um', () => {
  const r = readFileSync(join(DIST, '_redirects'), 'utf8');
  assert.match(r, /^\/sitemap\.xml\s+\/sitemap-index\.xml\s+301$/m);
  assert.match(r, /^\/sitemap_index\.xml\s+\/sitemap-index\.xml\s+301$/m);
  assert.match(r, /^\/webinare-ueber-zoom-online\/yoga-online\/?\s+\/webinare-ueber-zoom-online\/\s+301!?$/m);
});

test('keine externen Ressourcen beim Laden', () => {
  for (const p of seiten) {
    const s = html(p);
    assert.doesNotMatch(s, /<(link|script|img)\b[^>]*(href|src)="https?:\/\/(?!yoga-kappeln-eckernfoerde\.de)[^"]*"[^>]*>/, `${p}: externe Ressource`);
  }
  assert.ok(existsSync(join(DIST, 'robots.txt')));
});

// Everything else the old WordPress sitemaps listed (post, category, author) and the old sub-sitemaps
const ALTE_WEITERLEITUNGEN = [
  ['/hello-world/', '/'],
  ['/author/spirulina/', '/ueber-mich/'],
  ['/https%3A/yoga-kappeln-eckernfoerde.de/%C3%BCberyoga/uncategorized/', '/ueber-yoga/'],
  ['/feed/', '/'],
  ['/post-sitemap.xml', '/sitemap-index.xml'],
  ['/category-sitemap.xml', '/sitemap-index.xml'],
  ['/author-sitemap.xml', '/sitemap-index.xml'],
];

test('übrige alte WordPress-Adressen leiten per 301 um', () => {
  const r = readFileSync(join(DIST, '_redirects'), 'utf8');
  for (const [von, nach] of ALTE_WEITERLEITUNGEN) {
    const zeile = r.split('\n').find((z) => z.split(/\s+/)[0] === von);
    assert.ok(zeile, `${von} fehlt`);
    assert.deepEqual(zeile.trim().split(/\s+/).slice(1), [nach, '301'], von);
    assert.ok(nach.endsWith('.xml') || existsSync(join(DIST, nach, 'index.html')), `Ziel ${nach} existiert nicht`);
  }
});

// Every other host Netlify serves the site on goes to the primary domain, path kept
const FREMDE_HOSTS = ['yogaschule.netlify.app', 'yoga-eckernfoerde-kappeln.de', 'www.yoga-eckernfoerde-kappeln.de'];
test('Netlify-Subdomain und Alias-Domains leiten per 301 auf die Hauptdomain', () => {
  const zeilen = readFileSync(join(DIST, '_redirects'), 'utf8').split('\n').map((z) => z.trim().split(/\s+/));
  const erste = zeilen.findIndex((z) => z[0]?.startsWith('/'));
  for (const host of FREMDE_HOSTS) {
    const i = zeilen.findIndex((z) => z[0] === `https://${host}/*`);
    assert.ok(i >= 0, `${host} fehlt`);
    assert.deepEqual(zeilen[i].slice(1), [`${SITE}/:splat`, '301!'], host);
    assert.ok(erste < 0 || i < erste, `${host} muss vor den Pfadregeln stehen`);
  }
});

const ldVon = (p) => [...html(p).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  .map((m) => JSON.parse(m[1])).flatMap((b) => b['@graph'] ?? [b]);
const kursVon = (p) => ldVon(p).find((n) => n['@type'] === 'Course');

test('Kappeln hat Kurs- und FAQ-Daten wie Eckernförde', () => {
  const kurs = kursVon('/yoga-kappeln/');
  assert.ok(kurs, 'Course fehlt');
  assert.equal(kurs.hasCourseInstance.length, kurseAn('rabel').length);
  const faq = ldVon('/yoga-kappeln/').find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage fehlt');
  assert.ok(faq.mainEntity.some((q) => /online/i.test(q.name)), 'Frage zum Online-Mitmachen fehlt');
});

test('Kursarten: Rabel-Gruppen blended, reine Online-Gruppe online mit VirtualLocation', () => {
  for (const i of kursVon('/yoga-kappeln/').hasCourseInstance) assert.equal(i.courseMode, 'blended');
  const stuhl = kursVon('/webinare-ueber-zoom-online/online-yoga-auf-dem-stuhl-fuer-menschen-mit-handicap/');
  assert.ok(stuhl, 'Stuhl-Seite ohne Course');
  assert.equal(stuhl.hasCourseInstance.length, 1);
  assert.equal(stuhl.hasCourseInstance[0].courseMode, 'online');
  assert.equal(stuhl.hasCourseInstance[0].location['@type'], 'VirtualLocation');
  const zoom = kursVon('/webinare-ueber-zoom-online/');
  assert.ok(zoom, 'Zoom-Seite ohne Course');
  assert.ok(zoom.hasCourseInstance.every((i) => i.courseMode !== 'onsite'), 'Zoom-Seite listet reine Präsenzkurse');
});

const flach = execSync('git rev-parse --is-shallow-repository', { encoding: 'utf8' }).trim() === 'true';
test('Sitemap: jede Seite mit Änderungsdatum aus git', { skip: flach && 'flacher Klon' }, () => {
  const xml = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
  const locs = xml.match(/<loc>/g).length;
  const mods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  assert.equal(mods.length, locs);
  for (const d of mods) assert.ok(!Number.isNaN(Date.parse(d)) && Date.parse(d) <= Date.now(), d);
});
