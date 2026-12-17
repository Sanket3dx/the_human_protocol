import { defineConfig } from 'astro/config';
export default defineConfig({
  output: 'static',
  site: 'https://humanprotocol.net',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
