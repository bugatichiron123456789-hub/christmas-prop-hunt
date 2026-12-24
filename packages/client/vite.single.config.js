// Bản một tệp HTML: không dùng module ngoài, mã gộp thành một tệp thường, phông chữ nhúng dạng data:. Xem tools/build-single.mjs.
import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    target: 'es2019', outDir: 'dist-single', emptyOutDir: true, chunkSizeWarningLimit: 5000,
    assetsInlineLimit: 10_000_000, cssCodeSplit: false, modulePreload: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } },
  },
});
