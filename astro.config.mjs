import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://yoga-kappeln-eckernfoerde.de';

// Sitemap <lastmod>: the last commit that touched a page's own source (and, for pages that
// render course data, src/data/). Left out on a shallow clone, where git dates would be wrong.
function lastmodNachUrl() {
  const git = (args) => execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  try { if (git('rev-parse --is-shallow-repository') === 'true') return new Map(); } catch { return new Map(); }
  const quellen = new Map(); // url path -> source files
  const seiten = 'src/content/seiten';
  for (const n of readdirSync(seiten).filter((f) => f.endsWith('.md'))) {
    const md = readFileSync(join(seiten, n), 'utf8');
    const pfad = md.match(/^path:\s*(\S+)/m)?.[1];
    if (pfad) quellen.set(pfad, /^kurszeiten:/m.test(md) ? [join(seiten, n), 'src/data'] : [join(seiten, n)]);
  }
  (function astroSeiten(dir, url) {
    for (const n of readdirSync(dir, { withFileTypes: true })) {
      if (n.isDirectory() && !n.name.startsWith('[')) astroSeiten(join(dir, n.name), `${url}${n.name}/`);
      else if (n.name === 'index.astro') quellen.set(url, [join(dir, n.name), 'src/data']);
    }
  })('src/pages', '/');
  const out = new Map();
  for (const [url, dateien] of quellen) {
    const datum = git(`log -1 --format=%cI -- ${dateien.join(' ')}`);
    if (datum) out.set(SITE + url, datum);
  }
  return out;
}
const lastmod = lastmodNachUrl();

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  image: { layout: 'constrained' },
  build: { format: 'directory', inlineStylesheets: 'always' },
  redirects: {
    // near-duplicate of the Zoom page; 301 via public/_redirects on the host
    '/webinare-ueber-zoom-online/yoga-online/': '/webinare-ueber-zoom-online/',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/yoga-online/'),
      serialize: (item) => (lastmod.has(item.url) ? { ...item, lastmod: lastmod.get(item.url) } : item),
    }),
  ],
});
