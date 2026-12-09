import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://jonni-ai.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  compressHTML: true,
});
