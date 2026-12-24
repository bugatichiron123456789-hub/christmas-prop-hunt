// Dựng "SanDoVat.html": một tệp duy nhất, mở bằng nhấp đúp (file://) và chơi offline. Chạy: node tools/build-single.mjs
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const client = path.resolve(import.meta.dirname, '../packages/client');
execSync('npx vite build -c vite.single.config.js', { cwd: client, stdio: 'inherit' });
const out = path.join(client, 'dist-single');
let js = fs.readFileSync(path.join(out, 'app.js'), 'utf8');
const css = fs.existsSync(path.join(out, 'app.css')) ? fs.readFileSync(path.join(out, 'app.css'), 'utf8') : '';
let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
// tài nguyên cần nhúng: ảnh, nhạc (chỉ mp3), json
const pub = path.join(client, 'public');
const E = {};
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name), rel = path.relative(pub, p).split(path.sep).join('/');
  if (e.isDirectory()) return walk(p);
  if (!rel.startsWith('assets/')) return;
  if (/\.(m4a|txt)$/.test(rel)) return;
  E[rel] = fs.readFileSync(p).toString('base64');
});
walk(pub);
const safe = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
html = html.replace(/<script[^>]*type="module"[^>]*><\/script>\s*/g, '').replace(/<link[^>]*rel="(stylesheet|modulepreload)"[^>]*>\s*/g, '');
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '');
html = html.replace('</head>', () => `<style>${css}</style>\n</head>`);
html = html.replace('</body>', () => `<script>window.__EMBED=${JSON.stringify(E)};</script>\n<script>${safe(js)}</script>\n</body>`);
const dest = path.join(client, 'dist-single', 'SanDoVat.html');
fs.writeFileSync(dest, html);
console.log('SanDoVat.html', (fs.statSync(dest).size / 1048576).toFixed(1), 'MB,', Object.keys(E).length, 'tài nguyên nhúng');
