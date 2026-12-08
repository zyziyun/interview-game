import { defineConfig } from 'vite';
import { CONFIG } from './src/config';
import { sitePlugin } from './scripts/site-plugin';

export default defineConfig({
  build: { target: 'es2020' },
  plugins: [sitePlugin(CONFIG.siteUrl)],
});
