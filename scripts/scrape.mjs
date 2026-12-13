// One-off: pulls the old WordPress pages into scratch/ (markdown + images).
import TurndownService from 'turndown';
import domino from '@mixmark-io/domino';
import { writeFileSync, mkdirSync } from 'node:fs';
import { LEGACY_PATHS } from '../tests/helpers.mjs';

const ORIGIN = 'https://yoga-kappeln-eckernfoerde.de';
const OUT = new URL('../scratch/', import.meta.url).pathname;
mkdirSync(OUT + 'img', { recursive: true });
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
const images = new Set();

for (const p of LEGACY_PATHS) {
  const res = await fetch(ORIGIN + p, { headers: { 'user-agent': 'site-migration' } });
  const doc = domino.createWindow(await res.text()).document;
  const get = (sel, attr) => doc.querySelector(sel)?.getAttribute(attr) ?? '';
  const content = doc.querySelector('.entry-content') ?? doc.querySelector('main');
  Array.from(content.getElementsByTagName('img')).forEach((img) => {
    const src = (img.getAttribute('src') || '').split('?')[0];
    if (src) images.add(src);
  });
  const slug = p === '/' ? 'index' : p.replace(/^\/|\/$/g, '').replaceAll('/', '__');
  const meta = { path: p, title: doc.title, description: get('meta[name=description]', 'content'), h1: doc.querySelector('h1')?.textContent.trim() };
  writeFileSync(OUT + slug + '.md', '<!-- ' + JSON.stringify(meta) + ' -->\n\n' + td.turndown(content.innerHTML));
  console.log(res.status, p);
}
for (const src of images) {
  const url = new URL(src, ORIGIN);
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  writeFileSync(OUT + 'img/' + url.pathname.split('/').pop(), buf);
}
console.log(images.size, 'images');
