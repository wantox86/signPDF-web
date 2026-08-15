import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://wantox86.github.io',
  base: '/signPDF-web',
  integrations: [tailwind(), sitemap()],
  output: 'static',
});
