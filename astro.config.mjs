import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://1testosterone.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
