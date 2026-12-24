import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Sinh sw.js sau khi build: liệt kê MỌI tệp trong dist để lưu sẵn (precache), đổi tên bộ nhớ theo nội dung để tự cập nhật.
function offlineSw() {
  let outDir;
  return {
    name: 'cph-offline-sw',
    apply: 'build',
    configResolved(c) { outDir = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const files = [];
      const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p); else if (e.name !== 'sw.js') files.push(path.relative(outDir, p).split(path.sep).join('/'));
      });
      walk(outDir);
      const sig = files.map((f) => f + fs.statSync(path.join(outDir, f)).size).join('|');
      let h = 0; for (const ch of sig) h = (h * 31 + ch.charCodeAt(0)) | 0;
      const sw = `const CACHE = 'cph-${(h >>> 0).toString(36)}';
const FILES = ${JSON.stringify(['./', ...files])};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(e.request).catch(() => caches.match('./'))));
});
`;
      fs.writeFileSync(path.join(outDir, 'sw.js'), sw);
    },
  };
}

// base './' để bản dựng mở được từ mọi thư mục (APK, EXE, PWA, GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [offlineSw()],
  build: { target: 'es2020', chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 },
  server: { host: true },
});
