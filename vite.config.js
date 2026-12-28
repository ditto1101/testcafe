import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // GitHub Pages (/testcafe/) va o'z serverimiz (/) uchun bir xil yig'ma
  build: { target: 'es2022', assetsInlineLimit: 2048, rollupOptions: { input: ['index.html', 'menu.html'] } },
  server: { proxy: { '/api': 'http://127.0.0.1:8131' } },
});
