// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // 上线后把这里换成你的正式域名，用于 canonical / sitemap / OG。
  site: 'https://jasper.pages.dev',
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
  compressHTML: true,
});
