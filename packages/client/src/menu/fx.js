// Ánh sáng và khói trên nền làng: cửa sổ/đèn đường nhấp nháy nhẹ, đèn dây lung linh, khói ống khói bay chậm.
// Vẽ trên một Canvas nửa độ phân giải, trộn cộng; cập nhật ~24 khung hình/giây.
import { PW, PH, GLOW_URL } from './config.js';
import { quality } from './quality.js';

const SCALE = 0.5;
const MOON = { x: 1225, y: 138, r: 105 };
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,214,120,1)'); grd.addColorStop(0.3, 'rgba(255,170,60,.55)'); grd.addColorStop(1, 'rgba(255,140,30,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return c;
}
function puffTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(225,228,248,.9)'); grd.addColorStop(0.6, 'rgba(200,205,235,.35)'); grd.addColorStop(1, 'rgba(190,195,230,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return c;
}
export async function createFx(canvas) {
  canvas.width = Math.round(PW * SCALE); canvas.height = Math.round(PH * SCALE);
  const ctx = canvas.getContext('2d'); ctx.scale(SCALE, SCALE);
  let data = { windows: [], lights: [] };
  try { data = await (await fetch(GLOW_URL)).json(); } catch (e) { console.warn('Không đọc được glow.json', e); }
  const ok = (x, y) => y < 640 && Math.hypot(x - MOON.x, y - MOON.y) > MOON.r;
  const wins = data.windows.filter(([x, y, w, h]) => ok(x + w / 2, y + h / 2)).map(([x, y, w, h]) => ({ cx: x + w / 2, cy: y + h / 2, s: Math.max(w, h) * 2.4, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.1, big: Math.max(w, h) > 38 }));
  const lights = data.lights.filter(([x, y]) => ok(x, y)).map(([x, y]) => ({ x, y, ph: Math.random() * 6.28, sp: 1.2 + Math.random() * 2.4 }));
  const tex = glowTex(), puff = puffTex();
  const emit = [{ x: 156, y: 112 }, { x: 1553, y: 142 }];
  let puffs = [], raf = 0, last = 0, acc = 0, running = false, spawnT = [0, 0.8];
  function draw(now, dt) {
    const t = now / 1000, lowQ = quality.level === 'low';
    ctx.clearRect(0, 0, PW, PH);
    ctx.globalCompositeOperation = 'lighter';
    for (const w of wins) {
      const f = 0.5 + 0.5 * Math.sin(t * w.sp + w.ph) * 0.6 + 0.12 * Math.sin(t * w.sp * 3.1 + w.ph * 2);
      ctx.globalAlpha = Math.max(0, (w.big ? 0.5 : 0.28) * f); ctx.drawImage(tex, w.cx - w.s / 2, w.cy - w.s / 2, w.s, w.s);
    }
    const step = lowQ ? 2 : 1;
    for (let i = 0; i < lights.length; i += step) {
      const l = lights[i], f = 0.5 + 0.5 * Math.sin(t * l.sp + l.ph);
      ctx.globalAlpha = 0.12 + 0.5 * f * f; const s = 12 + 6 * f; ctx.drawImage(tex, l.x - s / 2, l.y - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over';
    // khói
    emit.forEach((e, i) => { spawnT[i] -= dt; if (spawnT[i] <= 0 && puffs.length < (lowQ ? 8 : 18)) { spawnT[i] = 1.1 + Math.random() * 0.6; puffs.push({ x: e.x, y: e.y, r: 10, life: 0, max: 7 + Math.random() * 2, vx: 6 + Math.random() * 5, ph: Math.random() * 6 }); } });
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.life += dt; if (p.life >= p.max) { puffs.splice(i, 1); continue; }
      const k = p.life / p.max; p.y -= (22 - 8 * k) * dt; p.x += (p.vx + Math.sin(p.life * 0.9 + p.ph) * 9) * dt; const r = p.r + 52 * k;
      ctx.globalAlpha = 0.26 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - k); ctx.drawImage(puff, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0.04); acc += dt;
    const interval = quality.level === 'low' ? 1 / 12 : 1 / 24;
    if (acc < interval) return; const d = acc; acc = 0; last = now; draw(now, d);
  }
  const api = {
    start() { if (running || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) api.stop(); else if (api.enabled) api.start(); });
  api.enabled = false;
  api.on = () => { api.enabled = true; api.start(); }; api.off = () => { api.enabled = false; api.stop(); };
  draw(performance.now(), 0.016);
  return api;
}
