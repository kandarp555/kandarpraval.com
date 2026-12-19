// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Ek hi jagah domain badlo: src/site.config.ts mein bhi same rakhna.
const SITE_URL = 'https://kandarpraval.com';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: {
    format: 'file', // /about.html → served as /about (clean URLs on Cloudflare)
    inlineStylesheets: 'always', // CSS page ke andar: koi render-blocking request nahi
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: [
    sitemap({
      // noindex pages yahan bhi bahar rakho
      filter: (page) => !['/404'].some((p) => page.includes(p)),
      changefreq: 'weekly',
      lastmod: new Date(),
    }),
  ],
});
