// 15 đồ vật Giáng sinh, mỗi loại một hình riêng. Khung vẽ 1.5 x 1.7 ô, gốc (neo) ở giữa đáy (0.75, 1.55).
import { C, shadow, lg, rg, rr, fillStroke, glow, star5, bow, makeTex } from './kit.js';

export const PROP_W = 1.5, PROP_H = 1.7, PROP_AX = 0.75, PROP_AY = 1.55;
const O = 0.04;

const DRAW = {
  gift_red(c) {
    shadow(c, 0.75, 1.5, 0.55, 0.16);
    rr(c, 0.25, 0.78, 1.0, 0.72, 0.06); fillStroke(c, lg(c, 0.25, 0.8, 1.25, 1.5, [[0, '#ff5a66'], [1, C.redDark]]), O);
    rr(c, 0.2, 0.62, 1.1, 0.26, 0.05); fillStroke(c, lg(c, 0.2, 0.6, 1.3, 0.9, [[0, '#ff7b84'], [1, C.red]]), O);
    c.fillStyle = lg(c, 0, 0, 0, 1, [[0, C.goldLight], [1, C.gold]]);
    c.fillRect(0.68, 0.62, 0.14, 0.88); c.fillRect(0.25, 1.05, 1.0, 0.13);
    bow(c, 0.75, 0.6, 0.38, C.gold, C.goldDark);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0.3, 0.9, 0.06, 0.5);
  },
  gift_blue(c) {
    shadow(c, 0.75, 1.5, 0.5, 0.15);
    rr(c, 0.34, 0.45, 0.82, 1.05, 0.07); fillStroke(c, lg(c, 0.34, 0.45, 1.16, 1.5, [[0, '#6ea3ff'], [1, C.blueDark]]), O);
    c.save(); rr(c, 0.34, 0.45, 0.82, 1.05, 0.07); c.clip();
    c.strokeStyle = 'rgba(230,240,255,0.7)'; c.lineWidth = 0.09;
    for (let i = -2; i < 6; i++) { c.beginPath(); c.moveTo(0.2 + i * 0.28, 1.6); c.lineTo(0.7 + i * 0.28, 0.4); c.stroke(); }
    c.restore();
    c.fillStyle = '#f3f7ff'; c.fillRect(0.34, 0.62, 0.82, 0.13); c.fillRect(0.68, 0.45, 0.14, 1.05);
    c.beginPath(); c.ellipse(0.52, 0.4, 0.22, 0.13, -0.5, 0, 7); c.ellipse(0.98, 0.4, 0.22, 0.13, 0.5, 0, 7);
    fillStroke(c, '#f3f7ff', 0.03); c.beginPath(); c.arc(0.75, 0.43, 0.09, 0, 7); fillStroke(c, '#c9d8ff', 0.03);
  },
  gift_gold(c) {
    shadow(c, 0.75, 1.5, 0.55, 0.16);
    c.beginPath(); c.moveTo(0.28, 0.75); c.lineTo(0.28, 1.35); c.ellipse(0.75, 1.35, 0.47, 0.16, 0, Math.PI, 0, true); c.lineTo(1.22, 0.75); c.closePath();
    fillStroke(c, lg(c, 0.28, 0, 1.22, 0, [[0, C.goldLight], [0.5, C.gold], [1, C.goldDark]]), O);
    c.fillStyle = C.red;
    [[0.5, 1.0], [0.9, 1.15], [1.05, 0.9], [0.65, 1.3], [0.42, 1.25]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.045, 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(0.75, 0.75, 0.5, 0.18, 0, 0, 7); fillStroke(c, lg(c, 0.3, 0.6, 1.2, 0.9, [[0, '#ffe07a'], [1, C.gold]]), O);
    c.fillStyle = C.red; c.fillRect(0.28, 0.98, 0.94, 0.1);
    bow(c, 0.75, 0.72, 0.34, C.red, C.redDark);
  },
  snowman(c) {
    shadow(c, 0.75, 1.5, 0.5, 0.14);
    c.beginPath(); c.arc(0.75, 1.1, 0.42, 0, 7); fillStroke(c, rg(c, 0.6, 0.9, 0.05, 0.5, [[0, '#fff'], [1, C.snowShade]]), O);
    c.beginPath(); c.arc(0.75, 0.62, 0.3, 0, 7); fillStroke(c, rg(c, 0.65, 0.5, 0.03, 0.35, [[0, '#fff'], [1, C.snowShade]]), O);
    c.fillStyle = '#1b1b28'; [[0.67, 0.58], [0.83, 0.58]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.028, 0, 7); c.fill(); });
    c.beginPath(); c.moveTo(0.75, 0.64); c.lineTo(0.98, 0.7); c.lineTo(0.75, 0.72); c.closePath(); fillStroke(c, '#ff8a1e', 0.02);
    c.fillStyle = 'rgba(255,120,140,0.5)'; [[0.6, 0.67], [0.9, 0.67]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.05, 0, 7); c.fill(); });
    rr(c, 0.52, 0.86, 0.46, 0.12, 0.05); fillStroke(c, C.red, 0.025);
    rr(c, 0.8, 0.9, 0.12, 0.3, 0.04); fillStroke(c, C.redDark, 0.025);
    c.fillStyle = '#23232f'; rr(c, 0.55, 0.33, 0.4, 0.07, 0.02); c.fill(); rr(c, 0.62, 0.12, 0.26, 0.24, 0.03); fillStroke(c, '#2b2b3a', 0.025);
    c.fillStyle = C.red; c.fillRect(0.62, 0.3, 0.26, 0.05);
    c.fillStyle = '#1b1b28'; [0.98, 1.1, 1.22].forEach((y) => { c.beginPath(); c.arc(0.75, y, 0.025, 0, 7); c.fill(); });
    c.strokeStyle = C.woodDark; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.38, 1.0); c.lineTo(0.18, 0.82); c.moveTo(1.12, 1.0); c.lineTo(1.32, 0.82); c.stroke();
  },
  tree(c) {
    shadow(c, 0.75, 1.5, 0.5, 0.14);
    rr(c, 0.64, 1.22, 0.22, 0.28, 0.03); fillStroke(c, C.woodDark, 0.03);
    [[0.78, 0.26, 0.5], [0.6, 0.4, 0.45], [0.4, 0.55, 0.3]].forEach(([y, hw, h], i) => {
      c.beginPath(); c.moveTo(0.75, y); c.lineTo(0.75 + hw + 0.12, y + h + 0.1); c.lineTo(0.75 - hw - 0.12, y + h + 0.1); c.closePath();
      fillStroke(c, lg(c, 0.4, y, 1.1, y + h, [[0, i % 2 ? C.greenLight : '#47b36b'], [1, C.greenDark]]), O);
    });
    [[0.62, 0.5, C.red], [0.88, 0.78, C.gold], [0.55, 0.98, C.blueLight], [0.95, 1.1, C.red], [0.75, 1.15, C.gold]].forEach(([x, y, col]) => {
      c.beginPath(); c.arc(x, y, 0.045, 0, 7); c.fillStyle = col; c.fill();
    });
    c.fillStyle = C.gold; star5(c, 0.75, 0.18, 0.14, 0.06); c.fill(); c.lineWidth = 0.02; c.strokeStyle = C.goldDark; c.stroke();
    glow(c, 0.75, 0.18, 0.28, '255,230,140', 0.55);
  },
  sock(c) {
    shadow(c, 0.78, 1.5, 0.5, 0.14);
    c.beginPath(); c.moveTo(0.55, 0.3); c.lineTo(0.98, 0.3); c.lineTo(0.98, 1.0); c.quadraticCurveTo(0.98, 1.18, 1.2, 1.2); c.quadraticCurveTo(1.42, 1.25, 1.38, 1.42);
    c.quadraticCurveTo(1.3, 1.52, 1.0, 1.5); c.lineTo(0.6, 1.5); c.quadraticCurveTo(0.45, 1.5, 0.48, 1.3); c.lineTo(0.55, 0.3); c.closePath();
    fillStroke(c, lg(c, 0.5, 0.3, 1.3, 1.5, [[0, '#ff5964'], [1, C.redDark]]), O);
    rr(c, 0.48, 0.15, 0.58, 0.28, 0.1); fillStroke(c, lg(c, 0, 0.15, 0, 0.45, [[0, '#fff'], [1, '#d9e3f7']]), O);
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(1.18, 1.38, 0.18, 0.1, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(0.6, 1.35, 0.12, 0.12, 0, 0, 7); c.fill();
    c.strokeStyle = C.green; c.lineWidth = 0.05; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(0.52, 0.6 + i * 0.12); c.lineTo(0.95, 0.66 + i * 0.12); } c.stroke();
    c.strokeStyle = C.gold; c.lineWidth = 0.035; c.beginPath(); c.arc(0.55, 0.12, 0.08, 0, 7); c.stroke();
  },
  cane(c) {
    shadow(c, 0.75, 1.5, 0.4, 0.12);
    c.lineWidth = 0.3; c.lineCap = 'round'; c.strokeStyle = C.outline;
    const path = () => { c.beginPath(); c.moveTo(0.58, 1.5); c.lineTo(0.58, 0.55); c.arc(0.82, 0.55, 0.24, Math.PI, 0); };
    path(); c.stroke();
    c.lineWidth = 0.25; c.strokeStyle = '#fff'; path(); c.stroke();
    c.save(); c.lineWidth = 0.25; path(); c.clip();
    c.strokeStyle = C.red; c.lineWidth = 0.11;
    for (let i = -2; i < 16; i++) { c.beginPath(); c.moveTo(0.3, 1.7 - i * 0.18); c.lineTo(1.2, 1.45 - i * 0.18); c.stroke(); }
    c.restore();
    c.lineWidth = 0.05; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.moveTo(0.5, 1.4); c.lineTo(0.5, 0.6); c.stroke();
    bow(c, 0.6, 1.2, 0.2, C.green, C.greenDark);
  },
  bell(c) {
    shadow(c, 0.75, 1.5, 0.45, 0.13);
    c.beginPath(); c.moveTo(0.4, 1.3); c.quadraticCurveTo(0.42, 0.9, 0.5, 0.65); c.quadraticCurveTo(0.75, 0.35, 1.0, 0.65); c.quadraticCurveTo(1.08, 0.9, 1.1, 1.3); c.quadraticCurveTo(0.75, 1.42, 0.4, 1.3);
    fillStroke(c, lg(c, 0.4, 0.4, 1.1, 1.3, [[0, C.goldLight], [0.45, C.gold], [1, C.goldDark]]), O);
    c.beginPath(); c.ellipse(0.75, 1.32, 0.36, 0.1, 0, 0, 7); fillStroke(c, '#7a4d08', 0.03);
    c.beginPath(); c.arc(0.75, 1.42, 0.09, 0, 7); fillStroke(c, C.gold, 0.03);
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(0.6, 0.85, 0.05, 0.22, 0.25, 0, 7); c.fill();
    c.beginPath(); c.arc(0.75, 0.42, 0.07, 0, 7); fillStroke(c, C.gold, 0.03);
    [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(0.75 + s * 0.1, 0.56, 0.12, 0.06, s * 0.5, 0, 7); fillStroke(c, C.green, 0.025); });
    c.fillStyle = C.red; [[0.7, 0.58], [0.8, 0.6]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.035, 0, 7); c.fill(); });
  },
  bear(c) {
    shadow(c, 0.75, 1.5, 0.5, 0.14);
    const fur = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); fillStroke(c, rg(c, x - r * 0.3, y - r * 0.3, r * 0.1, r * 1.1, [[0, '#d9a066'], [1, '#8d5a2e']]), O); };
    fur(0.4, 1.3, 0.16); fur(1.1, 1.3, 0.16); fur(0.75, 1.05, 0.38); fur(0.45, 0.95, 0.12); fur(1.05, 0.95, 0.12);
    fur(0.75, 0.5, 0.33); fur(0.5, 0.25, 0.12); fur(1.0, 0.25, 0.12);
    c.fillStyle = '#f2cf9c'; c.beginPath(); c.ellipse(0.75, 1.08, 0.2, 0.22, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0.75, 0.6, 0.15, 0.12, 0, 0, 7); c.fill();
    c.fillStyle = '#2a1a10'; [[0.64, 0.45], [0.86, 0.45]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.035, 0, 7); c.fill(); });
    c.beginPath(); c.ellipse(0.75, 0.56, 0.05, 0.035, 0, 0, 7); c.fill();
    c.strokeStyle = '#2a1a10'; c.lineWidth = 0.025; c.beginPath(); c.arc(0.75, 0.6, 0.06, 0.2, Math.PI - 0.2); c.stroke();
    c.beginPath(); c.moveTo(0.55, 0.77); c.lineTo(0.95, 0.77); c.lineTo(0.9, 0.88); c.lineTo(0.6, 0.88); c.closePath(); fillStroke(c, C.red, 0.025);
    bow(c, 0.75, 0.82, 0.16, C.red, C.redDark);
  },
  bauble(c) {
    shadow(c, 0.75, 1.5, 0.45, 0.13);
    c.strokeStyle = C.gold; c.lineWidth = 0.03; c.beginPath(); c.arc(0.75, 0.2, 0.07, 0, 7); c.stroke();
    rr(c, 0.65, 0.26, 0.2, 0.14, 0.03); fillStroke(c, lg(c, 0.65, 0.26, 0.85, 0.4, [[0, C.goldLight], [1, C.goldDark]]), 0.025);
    c.beginPath(); c.arc(0.75, 0.9, 0.52, 0, 7); fillStroke(c, rg(c, 0.58, 0.7, 0.04, 0.6, [[0, '#ff8f98'], [0.5, C.red], [1, C.redDark]]), O);
    c.save(); c.beginPath(); c.arc(0.75, 0.9, 0.52, 0, 7); c.clip();
    c.strokeStyle = C.gold; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0.2, 0.75); c.quadraticCurveTo(0.75, 1.05, 1.3, 0.75); c.moveTo(0.2, 1.0); c.quadraticCurveTo(0.75, 1.3, 1.3, 1.0); c.stroke();
    c.fillStyle = C.goldLight; [[0.6, 0.98], [0.82, 1.08], [0.98, 0.92]].forEach(([x, y]) => { star5(c, x, y, 0.045, 0.02); c.fill(); });
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(0.55, 0.68, 0.1, 0.17, 0.6, 0, 7); c.fill();
  },
  star(c) {
    glow(c, 0.75, 0.85, 0.75, '255,224,120', 0.6);
    shadow(c, 0.75, 1.5, 0.4, 0.11);
    star5(c, 0.75, 0.85, 0.62, 0.28); fillStroke(c, rg(c, 0.65, 0.7, 0.05, 0.7, [[0, '#fff7c2'], [0.5, C.gold], [1, C.goldDark]]), 0.045, '#9a6408');
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0.75, 0.85); c.lineTo(0.75, 0.38); c.moveTo(0.75, 0.85); c.lineTo(1.3, 0.7); c.stroke();
    c.fillStyle = '#fff'; [[0.28, 0.35], [1.25, 0.4], [1.3, 1.25]].forEach(([x, y]) => { star5(c, x, y, 0.07, 0.025); c.fill(); });
    c.beginPath(); c.arc(0.64, 0.8, 0.04, 0, 7); c.arc(0.88, 0.8, 0.04, 0, 7); c.fillStyle = '#5a3a08'; c.fill();
    c.strokeStyle = '#5a3a08'; c.lineWidth = 0.03; c.beginPath(); c.arc(0.75, 0.88, 0.08, 0.2, Math.PI - 0.2); c.stroke();
  },
  candle(c) {
    glow(c, 0.75, 0.62, 0.55, '255,190,90', 0.45);
    shadow(c, 0.75, 1.5, 0.45, 0.13);
    c.beginPath(); c.ellipse(0.75, 1.38, 0.42, 0.14, 0, 0, 7); fillStroke(c, lg(c, 0.3, 0, 1.2, 0, [[0, C.goldLight], [1, C.goldDark]]), O);
    rr(c, 0.58, 0.55, 0.34, 0.85, 0.08); fillStroke(c, lg(c, 0.58, 0, 0.92, 0, [[0, '#ff6670'], [0.5, C.red], [1, C.redDark]]), O);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0.58, 0.62); c.quadraticCurveTo(0.65, 0.85, 0.72, 0.66); c.quadraticCurveTo(0.8, 0.9, 0.86, 0.68); c.lineTo(0.92, 0.62); c.lineTo(0.92, 0.56); c.lineTo(0.58, 0.56); c.fill();
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0.75, 0.55); c.lineTo(0.75, 0.46); c.stroke();
    c.beginPath(); c.moveTo(0.75, 0.12); c.quadraticCurveTo(0.95, 0.34, 0.75, 0.48); c.quadraticCurveTo(0.55, 0.34, 0.75, 0.12);
    fillStroke(c, rg(c, 0.75, 0.38, 0.01, 0.2, [[0, '#fff8d0'], [0.5, '#ffc94a'], [1, '#ff7a1e']]), 0.015, '#ff7a1e');
    [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(0.75 + s * 0.2, 1.34, 0.14, 0.07, s * 0.4, 0, 7); fillStroke(c, C.green, 0.025); });
    c.fillStyle = C.red; [[0.7, 1.3], [0.8, 1.32]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.03, 0, 7); c.fill(); });
  },
  sack(c) {
    shadow(c, 0.75, 1.5, 0.55, 0.15);
    c.beginPath(); c.moveTo(0.52, 0.55); c.quadraticCurveTo(0.1, 0.95, 0.2, 1.35); c.quadraticCurveTo(0.35, 1.55, 0.75, 1.55); c.quadraticCurveTo(1.15, 1.55, 1.3, 1.35); c.quadraticCurveTo(1.4, 0.95, 0.98, 0.55); c.closePath();
    fillStroke(c, lg(c, 0.2, 0.5, 1.3, 1.5, [[0, '#ff5963'], [0.6, C.red], [1, C.redDark]]), O);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.ellipse(0.5, 1.0, 0.08, 0.3, 0.3, 0, 7); c.fill();
    c.beginPath(); c.moveTo(0.46, 0.58); c.quadraticCurveTo(0.75, 0.7, 1.04, 0.58); c.lineTo(1.0, 0.7); c.quadraticCurveTo(0.75, 0.82, 0.5, 0.7); c.closePath(); fillStroke(c, lg(c, 0, 0.6, 0, 0.8, [[0, C.goldLight], [1, C.gold]]), 0.03);
    c.beginPath(); c.moveTo(0.55, 0.58); c.quadraticCurveTo(0.45, 0.2, 0.62, 0.15); c.lineTo(0.9, 0.15); c.quadraticCurveTo(1.05, 0.2, 0.95, 0.58); c.closePath(); fillStroke(c, C.redDark, 0.03);
    c.fillStyle = C.blueLight; c.beginPath(); c.arc(0.62, 0.3, 0.1, 0, 7); c.fill();
    c.fillStyle = C.gold; rr(c, 0.78, 0.2, 0.14, 0.2, 0.03); c.fill();
    c.strokeStyle = C.green; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.7, 0.3); c.lineTo(0.7, 0.1); c.stroke();
  },
  wreath(c) {
    shadow(c, 0.75, 1.5, 0.52, 0.14);
    c.lineCap = 'round';
    c.beginPath(); c.arc(0.75, 0.88, 0.48, 0, 7); c.lineWidth = 0.4; c.strokeStyle = C.outline; c.stroke();
    c.lineWidth = 0.34; c.strokeStyle = C.greenDark; c.stroke();
    c.lineWidth = 0.26; c.strokeStyle = '#3d9e5c'; c.stroke();
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2, r = 0.48 + Math.sin(i * 3) * 0.1;
      c.fillStyle = i % 2 ? C.greenLight : C.green; c.beginPath(); c.ellipse(0.75 + Math.cos(a) * r, 0.88 + Math.sin(a) * r, 0.1, 0.05, a, 0, 7); c.fill();
    }
    c.fillStyle = C.red; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; c.beginPath(); c.arc(0.75 + Math.cos(a) * 0.46, 0.88 + Math.sin(a) * 0.46, 0.05, 0, 7); c.fill(); }
    bow(c, 0.75, 1.32, 0.3, C.red, C.redDark);
    c.fillStyle = C.gold; c.beginPath(); c.arc(0.55, 0.62, 0.04, 0, 7); c.arc(0.98, 0.5, 0.04, 0, 7); c.fill();
  },
  sleigh(c) {
    shadow(c, 0.75, 1.5, 0.62, 0.15);
    c.strokeStyle = C.goldDark; c.lineWidth = 0.07; c.beginPath(); c.moveTo(0.1, 1.36); c.lineTo(1.25, 1.36); c.quadraticCurveTo(1.42, 1.36, 1.4, 1.14); c.stroke();
    c.strokeStyle = C.gold; c.lineWidth = 0.04; c.stroke();
    c.lineWidth = 0.05; c.strokeStyle = C.goldDark; c.beginPath(); c.moveTo(0.35, 1.36); c.lineTo(0.38, 1.12); c.moveTo(1.0, 1.36); c.lineTo(1.0, 1.12); c.stroke();
    c.beginPath(); c.moveTo(0.2, 0.72); c.lineTo(1.2, 0.72); c.quadraticCurveTo(1.38, 0.9, 1.3, 1.16); c.lineTo(0.28, 1.2); c.quadraticCurveTo(0.12, 0.95, 0.2, 0.72);
    fillStroke(c, lg(c, 0.2, 0.7, 1.3, 1.2, [[0, '#ff5662'], [1, C.redDark]]), O);
    c.strokeStyle = C.gold; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.26, 0.95); c.quadraticCurveTo(0.75, 1.05, 1.28, 0.92); c.stroke();
    rr(c, 0.4, 0.42, 0.4, 0.34, 0.04); fillStroke(c, lg(c, 0.4, 0.42, 0.8, 0.76, [[0, '#74a8ff'], [1, C.blueDark]]), 0.03);
    c.fillStyle = C.goldLight; c.fillRect(0.58, 0.42, 0.05, 0.34);
    rr(c, 0.82, 0.5, 0.26, 0.26, 0.04); fillStroke(c, lg(c, 0, 0.5, 0, 0.76, [[0, '#6bd68c'], [1, C.greenDark]]), 0.03);
    c.fillStyle = C.red; c.fillRect(0.93, 0.5, 0.04, 0.26);
    c.strokeStyle = C.red; c.lineWidth = 0.035; c.beginPath(); c.moveTo(1.3, 0.8); c.lineTo(1.4, 0.52); c.stroke();
    c.fillStyle = C.gold; c.beginPath(); c.arc(1.4, 0.5, 0.05, 0, 7); c.fill();
  },
};

export function generateProps(scene, k, types) {
  for (const t of types) makeTex(scene, `prop_${t}`, PROP_W, PROP_H, k, (c) => DRAW[t](c));
}
export const PROP_DRAW_KEYS = Object.keys(DRAW);
