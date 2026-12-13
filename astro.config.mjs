import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://yoga-kappeln-eckernfoerde.de',
  trailingSlash: 'always',
  image: { layout: 'constrained' },
  build: { format: 'directory', inlineStylesheets: 'always' },
  redirects: {
    // near-duplicate of the Zoom page; 301 via public/_redirects on the host
    '/webinare-ueber-zoom-online/yoga-online/': '/webinare-ueber-zoom-online/',
  },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/yoga-online/') }),
  ],
});
