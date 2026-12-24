// Tuyết rơi nhiều lớp trên một Canvas: xa (nhỏ, chậm), giữa, gần (to, mờ, nhanh). Dừng khi tab ẩn.
import { quality } from './quality.js';

const LAYERS = [
  { size: [1.1, 2.0], speed: [16, 30], alpha: 0.55, sway: 8, n: [70, 28] },
  { size: [2.2, 3.6], speed: [34, 56], alpha: 0.75, sway: 16, n: [42, 16] },
  { size: [5, 9], speed: [80, 125], alpha: 0.32, sway: 28, n: [14, 4] },
];
function sprite(r) {
  const s = Math.ceil(r * 2 + 4), c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.45, 'rgba(255,255,255,.85)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, s, s); return c;
}
export function createSnow(canvas) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0, running = false, wind = 0;
  const sprites = new Map();
  const spr = (r) => { const k = Math.round(r * 2); if (!sprites.has(k)) sprites.set(k, sprite(k / 2)); return sprites.get(k); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  function build() {
    const lv = quality.level === 'low' ? 1 : 0, area = Math.min(1.4, Math.max(0.6, (W * H) / (1280 * 720)));
    flakes = [];
    LAYERS.forEach((L, li) => {
      const n = Math.round(L.n[lv] * area);
      for (let i = 0; i < n; i++) flakes.push({ li, x: Math.random() * W, y: Math.random() * H, r: rnd(L.size[0], L.size[1]), v: rnd(L.speed[0], L.speed[1]), ph: Math.random() * 6.28, sw: rnd(0.4, 1) * L.sway, a: L.alpha * rnd(0.7, 1) });
    });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, quality.level === 'low' ? 1 : 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); build();
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    quality.sample(dt);
    wind = Math.sin(now / 5200) * 10 + Math.sin(now / 1900) * 4;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.y += f.v * dt; f.ph += dt * 0.9;
      f.x += (Math.sin(f.ph) * f.sw + wind * (0.4 + f.li * 0.35)) * dt;
      if (f.y > H + 12) { f.y = -12; f.x = Math.random() * W; }
      if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
      const s = spr(f.r); const d = f.r * 2 + 4;
      ctx.globalAlpha = f.a; ctx.drawImage(s, f.x - d / 2, f.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }
  const onVis = () => { document.hidden ? stop() : start(); };
  function start() { if (running || document.hidden || quality.reduceMotion && false) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (api.enabled) start(); });
  const api = {
    enabled: false,
    on() { this.enabled = true; resize(); start(); }, off() { this.enabled = false; stop(); ctx.clearRect(0, 0, W, H); },
    resize, rebuild() { resize(); },
  };
  return api;
}
