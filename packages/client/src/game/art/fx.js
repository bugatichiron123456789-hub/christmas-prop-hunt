// Hình hiệu ứng dùng chung: ánh sáng, tuyết, khói, lấp lánh, pháo giấy, vòng xung.
import { makeTex, glow, star5, rr, lg, rg } from './kit.js';

export function genFx(scene, k) {
  makeTex(scene, 'fx_glow', 2, 2, k, (c) => glow(c, 1, 1, 1, '255,214,140', 1));
  makeTex(scene, 'fx_glow_white', 2, 2, k, (c) => glow(c, 1, 1, 1, '255,255,255', 1));
  makeTex(scene, 'fx_glow_blue', 2, 2, k, (c) => glow(c, 1, 1, 1, '140,190,255', 1));
  makeTex(scene, 'fx_snow', 0.3, 0.3, k, (c) => { c.fillStyle = rg(c, 0.15, 0.15, 0, 0.15, [[0, 'rgba(255,255,255,1)'], [0.6, 'rgba(255,255,255,0.85)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.arc(0.15, 0.15, 0.15, 0, 7); c.fill(); });
  makeTex(scene, 'fx_smoke', 1, 1, k, (c) => { c.fillStyle = rg(c, 0.5, 0.5, 0, 0.5, [[0, 'rgba(235,240,255,0.75)'], [1, 'rgba(235,240,255,0)']]); c.beginPath(); c.arc(0.5, 0.5, 0.5, 0, 7); c.fill(); });
  makeTex(scene, 'fx_sparkle', 1, 1, k, (c) => {
    glow(c, 0.5, 0.5, 0.5, '255,240,170', 0.6);
    c.fillStyle = '#fffbe0'; c.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 0.07 : 0.45, a = (i * Math.PI) / 4; c.lineTo(0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r); } c.closePath(); c.fill();
  });
  makeTex(scene, 'fx_ring', 2, 2, k, (c) => { c.lineWidth = 0.06; c.strokeStyle = 'rgba(255,230,140,0.95)'; c.beginPath(); c.arc(1, 1, 0.94, 0, 7); c.stroke(); c.lineWidth = 0.18; c.strokeStyle = 'rgba(255,230,140,0.25)'; c.stroke(); });
  makeTex(scene, 'fx_conf', 0.2, 0.34, k, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 0.2, 0.34); });
  makeTex(scene, 'fx_dust', 0.6, 0.6, k, (c) => { c.fillStyle = rg(c, 0.3, 0.3, 0, 0.3, [[0, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.arc(0.3, 0.3, 0.3, 0, 7); c.fill(); });
  makeTex(scene, 'fx_shadow', 2, 1, k, (c) => { c.save(); c.translate(1, 0.5); c.scale(1, 0.5); c.fillStyle = rg(c, 0, 0, 0, 1, [[0, 'rgba(10,18,50,0.5)'], [0.6, 'rgba(10,18,50,0.28)'], [1, 'rgba(10,18,50,0)']]); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); });
  makeTex(scene, 'fx_arrow', 0.6, 0.5, k, (c) => { c.beginPath(); c.moveTo(0.05, 0.05); c.lineTo(0.55, 0.05); c.lineTo(0.3, 0.45); c.closePath(); c.fillStyle = '#ffd34a'; c.fill(); c.lineWidth = 0.05; c.strokeStyle = '#8a5a08'; c.stroke(); });
  makeTex(scene, 'fx_note', 0.7, 0.7, k, (c) => { c.fillStyle = '#ffe07a'; c.beginPath(); c.ellipse(0.25, 0.5, 0.15, 0.1, -0.4, 0, 7); c.fill(); c.fillRect(0.37, 0.12, 0.06, 0.4); c.fillRect(0.37, 0.12, 0.25, 0.08); });
}
