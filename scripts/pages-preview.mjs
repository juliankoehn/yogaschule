// Turns dist/ into a preview for GitHub Pages under /<repo>/:
// prefixes root-relative URLs, adds noindex (the canonical keeps pointing at the
// real domain), and disables Jekyll so the _astro folder is served.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.argv[2] ?? '/yogaschule';
const DIST = 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

for (const file of walk(DIST).filter((f) => /\.(html|css)$/.test(f))) {
  let s = readFileSync(file, 'utf8');
  s = s.replace(/(?<![\w.\/])\/_astro\//g, `${BASE}/_astro/`);
  s = s.replace(new RegExp(`(href|src)="/(?!/|${BASE.slice(1)}/)`, 'g'), `$1="${BASE}/`);
  s = s.replace(/url=\/(?!\/)/g, `url=${BASE}/`);
  if (file.endsWith('.html')) s = s.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">');
  writeFileSync(file, s);
}
writeFileSync(join(DIST, '.nojekyll'), '');
writeFileSync(join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('pages preview ready for', BASE);
