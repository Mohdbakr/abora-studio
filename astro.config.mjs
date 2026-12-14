// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Production lives at the ROOT of a custom domain, so `base` stays '/'.
// Do not set base to '/abora-studio/': the site is not served from the
// github.io project-page sub-path.
export default defineConfig({
  site: 'https://aborastudio.com',
  base: '/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      // The root page only routes visitors to /ar/; it is not indexable content.
      filter: (page) =>
        page !== 'https://aborastudio.com/' && !page.includes('/test-fixtures/'),
      i18n: {
        defaultLocale: 'ar',
        locales: { ar: 'ar', en: 'en' },
      },
    }),
  ],
});
