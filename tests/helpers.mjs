import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const DIST = new URL('../dist/', import.meta.url).pathname;

export const LEGACY_PATHS = [
  '/', '/ueber-mich/', '/ueber-yoga/', '/ueber-yoga/yoga-im-aelterwerden/',
  '/sample-page/yoga-und-praevention/', '/termine-und-preise/', '/mein-unterricht/',
  '/ueber-fussreflexzonen/', '/webinare-ueber-zoom-online/',
  '/webinare-ueber-zoom-online/yoga-online/',
  '/webinare-ueber-zoom-online/online-yoga-auf-dem-stuhl-fuer-menschen-mit-handicap/',
  '/datenschutz/', '/impressum/',
];

export const fileFor = (p) => join(DIST, p, 'index.html');
export const html = (p) => readFileSync(fileFor(p), 'utf8');
export const exists = (p) => existsSync(fileFor(p));

export function allPages(dir = DIST, base = '/') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name.startsWith('_')) continue;
      out.push(...allPages(full, base + name + '/'));
    } else if (name === 'index.html') out.push(base);
  }
  return out;
}
