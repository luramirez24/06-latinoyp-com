// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://latinoyp.com',
  output: 'server',
  adapter: cloudflare({ imageService: 'compile' }),
  session: false,
  devToolbar: { enabled: false },
  build: {
    inlineStylesheets: 'auto',
  },
});
