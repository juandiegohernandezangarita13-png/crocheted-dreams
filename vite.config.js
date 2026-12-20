import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        generator: resolve(import.meta.dirname, 'generator.html'),
        privacy: resolve(import.meta.dirname, 'privacy.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
});
