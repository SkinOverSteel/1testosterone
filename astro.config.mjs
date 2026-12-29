import { copyFile, readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://1testosterone.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({ namespaces: { news: false, xhtml: false, image: false, video: false } }),
    {
      name: 'root-sitemap',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          // Keep Astro's existing URLs valid. Serve the list directly while it fits in one file.
          const index = new URL('sitemap-index.xml', dir);
          const xml = await readFile(index, 'utf8');
          const single = xml.match(/<sitemap>/g)?.length === 1 && xml.includes('/sitemap-0.xml</loc>');
          await copyFile(single ? new URL('sitemap-0.xml', dir) : index, new URL('sitemap.xml', dir));
        },
      },
    },
  ],
});
