// Folded A4 flyer (roll fold to DIN long) for people who want gentle yoga, built from src/data/schule.ts.
// Writes flyer/sanftes-yoga.html and flyer/sanftes-yoga.pdf (2 pages, 303 x 216 mm incl. 3 mm bleed).
// Usage: node scripts/flyer.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import QRCode from 'qrcode';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { kontakt, kurseNachTag, ortVon, preise, presse, schule, tageAdverb } from '../src/data/schule.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'flyer');
const WEB = 'yoga-kappeln-eckernfoerde.de';
const datei = (p) => pathToFileURL(join(ROOT, p)).href;
const foto = (n) => datei(`src/assets/fotos/${n}`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const preis = (n) => preise.find((p) => p.bezeichnung.startsWith(n)).betrag;

// Static font files, one per weight: Chromium embeds variable fonts as Type 3, which print shops dislike.
const fs = (pkg, name) => (w) => datei(`node_modules/@fontsource/${pkg}/files/${name}-latin-${w}-normal.woff2`);
const baloo = fs('baloo-2', 'baloo-2');
const atkinson = fs('atkinson-hyperlegible-next', 'atkinson-hyperlegible-next');
const fontFaces = () => [
  ...[400, 700, 800].map((w) => `@font-face { font-family: 'Ziffern'; src: url('${baloo(w)}'); font-weight: ${w}; unicode-range: U+0030-0039; }`),
  ...[400, 700, 800].map((w) => `@font-face { font-family: 'Atkinson'; src: url('${atkinson(w)}'); font-weight: ${w}; }`),
  ...[400, 700, 800].map((w) => `@font-face { font-family: 'Baloo'; src: url('${baloo(w)}'); font-weight: ${w}; }`),
].join('\n');

// --- mosaic band, same recipe as src/components/Mosaik.astro ---
function mosaik(seed, hoehe = 22, breite = 600) {
  const F = ['#0d5a4b', '#3fa58e', '#f4ab3a', '#a8215a', '#f7c99e', '#c8361e', '#f6c6d6'];
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const j = () => (rnd() - 0.5) * 5;
  let x = 0, lo = j(), lu = j(), d = '';
  while (x < breite) {
    const w = 18 + rnd() * 34, ro = x + w + j(), ru = x + w + j(), m = hoehe * (0.35 + rnd() * 0.3), m1 = m + j(), m2 = m + j();
    d += `<path d="M${lo},0 L${ro},0 L${ro},${m2} L${lo},${m1} Z" fill="${F[Math.floor(rnd() * 7)]}"/>`;
    d += `<path d="M${lu},${m1} L${ru},${m2} L${ru},${hoehe} L${lu},${hoehe} Z" fill="${F[Math.floor(rnd() * 7)]}"/>`;
    lo = ro; lu = ru; x += w;
  }
  return `<svg class="mosaik" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="none" aria-hidden="true"><g stroke="#fffaf4" stroke-width="1.6">${d}</g></svg>`;
}

// --- course data ---
const alle = kurseNachTag();
const sanft = alle.filter((k) => k.senioren);
const weitere = alle.filter((k) => !k.senioren && k.ortId !== 'online' && k.ortId !== null);
const nachOrt = (ks) => [...new Set(ks.map((k) => k.ortId))].map((id) => ({ ort: ortVon(id), kurse: ks.filter((k) => k.ortId === id) }));
const kursliste = nachOrt(sanft).map(({ ort, kurse }) => `
  <div class="ort">
    <h3>${esc(ort.name)}</h3>
    <p class="adr">${esc(ort.strasse)}, ${esc(ort.plz)} ${esc(ort.ort)}</p>
    ${kurse.map((k) => `<div class="zeit"><p><b>${k.tag}</b> <span>${k.von}–${k.bis} Uhr</span></p>
      <p class="klein">${k.titel ? `<strong>${esc(k.titel)}.</strong> ` : ''}${esc(k.gruppe ?? '')}${k.online ? ' Auch online über Zoom.' : ''}</p></div>`).join('')}
  </div>`).join('');
const weitereSatz = nachOrt(weitere).map(({ ort, kurse }) => `${tageAdverb(kurse)} in ${ort.stadt === 'Rabel' ? 'Rabel' : `Eckernförde (${ort.name})`}`).join(', ');
const mitbringen = [...new Set(sanft.map((k) => k.ortId))].map((id) => ortVon(id))
  .map((o) => `<li><b>${o.stadt}:</b> ${esc(o.mitbringen)}</li>`).join('');
const shz = presse[0];
const qr = await QRCode.toString(`https://${WEB}/`, { type: 'svg', margin: 0, color: { dark: '#2b1a12', light: '#0000' } });

const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Flyer Yoga in deinem Tempo</title><style>
${fontFaces()}
@page { size: 303mm 216mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font: 400 11pt/1.42 'Ziffern', 'Atkinson', sans-serif; color: #2b1a12; background: #888; }
.seite { position: relative; width: 303mm; height: 216mm; overflow: hidden; background: #fffaf4; page-break-after: always; }
/* panel x positions include the 3 mm bleed on the outer edges */
.p { position: absolute; top: 0; height: 216mm; padding: 13mm 8mm 11mm; display: flex; flex-direction: column; }
h2 { font: 700 19pt/1.1 'Baloo', sans-serif; color: #0d5a4b; margin-bottom: 4mm; }
h3 { font: 700 12.5pt/1.15 'Baloo', sans-serif; }
p + p { margin-top: 2.6mm; }
ul, ol { list-style: none; } li { padding-left: 4.5mm; position: relative; margin-top: 2.2mm; }
li::before { content: ''; position: absolute; left: 0; top: 1.9mm; width: 2.1mm; height: 2.1mm; border-radius: 50%; background: #a8215a; }
.klein { font-size: 9.5pt; color: #5b4236; }
.mosaik { display: block; width: 100%; height: 5.5mm; }
/* outside: flap 97 | back 100 | front 100 */
.o1 { left: 0; width: 100mm; padding-left: 11mm; background: #0d5a4b; color: #fff; }
.o1 h2 { color: #f4ab3a; }
.o1 dt { font: 700 11.5pt/1.2 'Baloo', sans-serif; color: #f7c99e; margin-top: 3.4mm; }
.o1 dd { font-size: 9.8pt; }
.person { display: flex; gap: 4mm; align-items: center; margin-top: auto; }
.person img { width: 27mm; height: 27mm; border-radius: 50%; object-fit: cover; object-view-box: inset(0% 26% 36% 26%); border: 0.8mm solid #f4ab3a; }
.person p { font: 700 11pt/1.2 'Baloo', sans-serif; color: #f7c99e; }
.o1 .presse { margin-top: 5mm; border-top: 0.3mm solid #3fa58e; padding-top: 3mm; font-size: 9.3pt; }
.o1 .presse b { color: #f4ab3a; }
.o2 { left: 100mm; width: 100mm; }
.o3 { left: 200mm; width: 103mm; padding: 0; background: #f7c99e; }
.cover-bild { height: 128mm; background: url('${foto('monika-seitdehnung.jpg')}') center 30% / cover; }
.cover-text { padding: 6mm 11mm 0 8mm; display: flex; flex-direction: column; flex: 1; }
.marke { font: 700 10.5pt/1.1 'Baloo', sans-serif; color: #0d5a4b; letter-spacing: 0.02em; }
.cover-text h1 { font: 800 40pt/0.95 'Baloo', sans-serif; color: #2b1a12; margin-top: 2mm; }
.cover-text h1 em { font-style: normal; color: #a8215a; }
.cover-text .unter { font-size: 11pt; margin-top: 3mm; }
.cover-text .orte { margin-top: auto; padding-bottom: 11mm; font: 700 10.5pt 'Baloo', sans-serif; color: #0d5a4b; }
.probe { background: #a8215a; color: #fff; border-radius: 4mm; padding: 5mm; }
.probe h2 { color: #fff; font-size: 17pt; margin-bottom: 2mm; }
.tel { display: block; font: 800 21pt/1 'Ziffern', 'Baloo', sans-serif; margin-top: 3mm; color: #fff; }
.kontakt { margin-top: 5mm; }
.kontakt p + p { margin-top: 1.4mm; }
.web { display: flex; gap: 4mm; align-items: center; margin-top: 5mm; }
.web svg { width: 21mm; height: 21mm; flex: none; }
.web b { font: 700 11pt 'Baloo', sans-serif; color: #0d5a4b; }
.orte-liste { margin-top: 5mm; }
.orte-liste h3 { margin-bottom: 2mm; color: #0d5a4b; }
.orte-liste p + p { margin-top: 1.6mm; }
.impressum { margin-top: auto; font-size: 7.5pt; color: #5b4236; }
/* inside: 100 | 100 | flap 97 */
.i1 { left: 0; width: 103mm; padding-left: 11mm; }
.i1 .bild { height: 68mm; margin: auto -8mm -11mm -11mm; background: url('${foto('yogaraum-rabel-abendlicht.jpg')}') center / cover; }
.i2 { left: 103mm; width: 100mm; background: #f6c6d6; }
.i2 h2 { color: #a8215a; }
.ort { background: #fffaf4; border-radius: 3.5mm; padding: 3.6mm 4mm; margin-bottom: 3.5mm; }
.adr { font-size: 9pt; color: #5b4236; margin-bottom: 1mm; }
.zeit { border-top: 0.25mm solid #f6c6d6; padding-top: 1.8mm; margin-top: 1.8mm; }
.zeit p + p { margin-top: 0.6mm; }
.zeit strong { color: #2b1a12; }
.zeit b { font: 700 11.5pt 'Baloo', sans-serif; display: inline-block; width: 21mm; }
.zeit span { font: 700 11.5pt 'Ziffern', 'Baloo', sans-serif; }
.weitere { margin-top: auto; font-size: 9.5pt; }
.i3 { left: 203mm; width: 100mm; padding-right: 11mm; background: #fffaf4; }
.schritte { counter-reset: s; }
.schritte li { padding-left: 9mm; margin-top: 3.6mm; }
.schritte li::before { counter-increment: s; content: counter(s); width: 6.2mm; height: 6.2mm; top: -0.4mm; background: #f4ab3a; color: #2b1a12; font: 800 10pt/6.4mm 'Baloo', sans-serif; text-align: center; }
.preise { margin-top: auto; border-top: 0.3mm solid #f7c99e; padding-top: 3mm; }
.preise p { display: flex; justify-content: space-between; gap: 3mm; }
.preise p + p { margin-top: 1.2mm; }
.preise span:last-child { font-weight: 700; white-space: nowrap; }
.top-mosaik { position: absolute; left: 0; right: 0; top: 0; }
</style></head><body>

<section class="seite aussen">
  <div class="p o1">
    <h2>Was meinen Unterricht anders macht</h2>
    <p>1983 kam ich nach einem schweren Autounfall zum Yoga. Es hat mein Leben neu ausgerichtet – und mir gezeigt, wie viel ein behutsamer Umgang mit dem eigenen Körper ausmacht.</p>
    <dl>
      <dt>Klassischer Hatha-Yoga, Lehrerin seit 1988</dt><dd>Ausgebildet von Gerda Rahlff, einer Schülerin von Selvarajan Yesudian. Ruhig, mit dem Atem, ohne Leistungsdruck – über ${schule.seitJahren} Jahre Erfahrung, u. a. an Volkshochschulen und in der Rehaklinik Damp.</dd>
      <dt>Diplom-Gesundheitspädagogin</dt><dd>Ich erkläre, was im Körper passiert und warum eine Übung guttut – so kannst du vieles auch zu Hause allein weiterüben.</dd>
      <dt>Staatlich anerkannte Altenpflegerin</dt><dd>Ich kenne die Veränderungen im Älterwerden und passe jede Übung an – auch wenn Knie, Hüfte oder Rücken nicht mehr alles mitmachen.</dd>
    </dl>
    <div class="person"><img src="${foto('monika-portrait.jpg')}" alt=""><p>${esc(schule.lehrerin)}<br><span style="font-weight:400;color:#fff">Ich freue mich auf dich!</span></p></div>
    <p class="presse"><b>Aus der Presse:</b> Die Eckernförder Zeitung hat meine Gruppe „Yoga im Älterwerden“ besucht – „${esc(shz.titel)}“, shz.de, ${new Date(shz.datum + 'T12:00:00Z').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
  </div>

  <div class="p o2">
    <div class="probe">
      <h2>Die erste Stunde ist kostenlos</h2>
      <p>Ruf mich an – wir besprechen kurz, was dir guttut und welche Gruppe passt.</p>
      <span class="tel">${kontakt.telefonAnzeige}</span>
    </div>
    <div class="kontakt">
      <p><b>${esc(schule.lehrerin)}</b><br>${esc(schule.name)}</p>
      <p>${esc(kontakt.strasse)}, ${kontakt.plz} ${esc(kontakt.ort)} bei Kappeln</p>
      <p>${esc(kontakt.email)}</p>
    </div>
    <div class="web">${qr}<p>Alle Zeiten, Preise und Anfahrt:<br><b>${WEB}</b></p></div>
    <div class="orte-liste"><h3>Hier übe ich mit dir</h3>${[...new Set(alle.map((k) => k.ortId))].map(ortVon).filter((o) => o?.strasse).map((o) => `<p><b>${esc(o.name)}</b><br>${esc(o.strasse)}, ${o.plz} ${esc(o.ort)}</p>`).join('')}</div>
    <p class="impressum">Herausgeberin: ${esc(schule.lehrerin)}, ${esc(kontakt.strasse)}, ${kontakt.plz} ${esc(kontakt.ort)}. Die Übungen dienen der Entspannung und dem Wohlbefinden und ersetzen keine ärztliche Behandlung. Stand: ${new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</p>
  </div>

  <div class="p o3">
    <div class="cover-bild"></div>
    ${mosaik(11)}
    <div class="cover-text">
      <p class="marke">${esc(schule.kurzname)}</p>
      <h1>Yoga <em>in deinem Tempo</em></h1>
      <p class="unter">Sanft, achtsam und in kleinen Gruppen – mit ${esc(schule.lehrerin)}, Yogalehrerin seit 1988 und Diplom-Gesundheitspädagogin.</p>
      <p class="orte">Eckernförde · Rabel bei Kappeln · online</p>
    </div>
  </div>
</section>

<section class="seite innen">
  <div class="p i1">
    <h2>Beweglich und gelassen bleiben</h2>
    <p>Irgendwann merkst du, dass sich dein Körper verändert: Der Rücken meldet sich, die Gelenke werden steifer, das Gleichgewicht ist nicht mehr selbstverständlich.</p>
    <p>Im Yoga nehmen wir diese Veränderungen wahr und gehen freundlich mit ihnen um – gemeinsam mit anderen, denen es ähnlich geht.</p>
    <ul>
      <li>Wir üben liegend, sitzend oder stehend, so wie es für dich heute passt.</li>
      <li>Atem- und Entspannungsübungen gehören in jede Stunde.</li>
      <li>Kein Power-Yoga, keine Akrobatik: Es spielt keine Rolle, ob du dich unbeweglich fühlst. Du brauchst keine Vorkenntnisse.</li>
    </ul>
    <div class="bild"></div>
  </div>

  <div class="p i2">
    <h2>Gruppen für dich</h2>
    ${kursliste}
    <p class="weitere">Weitere Gruppen: ${esc(gross(weitereSatz))}. Alle Zeiten auf ${WEB}</p>
  </div>

  <div class="p i3">
    <h2>So fängst du an</h2>
    <ol class="schritte"><li>Ruf mich an unter <b>${kontakt.telefonAnzeige}</b> oder schreib mir eine E-Mail.</li>
      <li>Im kurzen Vorgespräch klären wir, was dir guttut. Bestehende Erkrankungen besprechen wir vorher.</li>
      <li>Komm zur kostenlosen Probestunde.</li></ol>
    <h3 style="margin-top:6mm">Das brauchst du</h3>
    <ul>${mitbringen}</ul>
    <div class="preise">
      <p><span>Probestunde</span><span>kostenlos</span></p>
      <p><span>Wochengruppe</span><span>${preis('Monatsbeitrag')} im Monat</span></p>
      <p><span>Einzelstunde in der Gruppe</span><span>${preis('Einzelstunde')}</span></p>
    </div>
  </div>
</section>
</body></html>`;

mkdirSync(OUT, { recursive: true });
const htmlPfad = join(OUT, 'sanftes-yoga.html');
writeFileSync(htmlPfad, html);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPfad).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: join(OUT, 'sanftes-yoga.pdf'), width: '303mm', height: '216mm', printBackground: true, preferCSSPageSize: true });
await browser.close();
// previews rendered from the PDF itself, so they show what the printer gets
execFileSync('pdftoppm', ['-png', '-r', '110', join(OUT, 'sanftes-yoga.pdf'), join(OUT, 'vorschau')]);
console.log(`flyer: ${join(OUT, 'sanftes-yoga.pdf')}`);
