// Đồ họa Xưởng đồ chơi của Santa. Hộp 2.5D: sprite cao = chiều sâu chân + chiều cao khối.
import { C, makeTex, shadow, lg, rg, rr, fillStroke, glow, snowBlob, star5, bow, speckle } from './kit.js';

export const WALL_H = 3.4;

// ---------- Sàn gỗ lặp (6 x 6 ô) ----------
export function genFloor(scene, k) {
  makeTex(scene, 'floor_wood', 6, 6, k, (c, w, h) => {
    let a = 5; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const pw = 0.5;
    for (let row = 0; row < 12; row++) {
      const y = row * pw; let x = -rnd() * 2;
      while (x < w) {
        const len = 1.2 + rnd() * 2.2, tone = rnd();
        c.fillStyle = lg(c, 0, y, 0, y + pw, [[0, `hsl(28,${42 + tone * 8}%,${44 + tone * 9}%)`], [1, `hsl(26,${40 + tone * 8}%,${36 + tone * 8}%)`]]);
        c.fillRect(x, y, len, pw);
        c.strokeStyle = 'rgba(40,20,8,0.45)'; c.lineWidth = 0.025; c.strokeRect(x, y, len, pw);
        c.strokeStyle = 'rgba(255,230,190,0.10)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x + 0.05, y + 0.1); c.lineTo(x + len * 0.7, y + 0.1); c.stroke();
        for (let g = 0; g < 3; g++) { c.strokeStyle = 'rgba(60,30,10,0.12)'; c.beginPath(); c.moveTo(x + rnd() * len, y + 0.05 + rnd() * 0.4); c.lineTo(x + rnd() * len, y + 0.1 + rnd() * 0.35); c.stroke(); }
        x += len;
      }
    }
    // làm liền mạch: các thớ nối lại đã dùng nền cùng bảng màu
  });
}

// ---------- Hộp tường ----------
export function genWallFace(scene, k) {
  makeTex(scene, 'wall_face', 4, WALL_H, k, (c, w, h) => {
    c.fillStyle = lg(c, 0, 0, 0, h, [[0, '#2f6b4a'], [1, '#245238']]); c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 0.05; for (let x = 0.25; x < w; x += 0.5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    // ốp gỗ chân tường
    c.fillStyle = lg(c, 0, h - 1.05, 0, h, [[0, '#8a5a34'], [1, '#5a3820']]); c.fillRect(0, h - 1.05, w, 1.05);
    c.strokeStyle = 'rgba(30,15,5,0.5)'; c.lineWidth = 0.04; c.strokeRect(0.1, h - 0.95, w - 0.2, 0.85); c.beginPath(); c.moveTo(w / 2, h - 0.95); c.lineTo(w / 2, h - 0.1); c.stroke();
    c.fillStyle = '#c28a52'; c.fillRect(0, h - 1.1, w, 0.1);
    // dây đèn và vòng hoa
    c.strokeStyle = '#13361f'; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0, 0.55); c.quadraticCurveTo(w * 0.25, 1.1, w * 0.5, 0.55); c.quadraticCurveTo(w * 0.75, 1.1, w, 0.55); c.stroke();
    c.strokeStyle = '#2f9150'; c.lineWidth = 0.06; c.stroke();
    ['#ff5a5a', '#ffd34a', '#6dd5ff', '#7dff9a'].forEach((col, i) => { const t = (i + 0.5) / 4; const x = w * t, y = 0.55 + Math.sin(((t * 2) % 1) * Math.PI) * 0.35; glow(c, x, y, 0.3, '255,225,150', 0.5); c.beginPath(); c.arc(x, y, 0.07, 0, 7); c.fillStyle = col; c.fill(); });
    bow(c, w * 0.5, 0.58, 0.2, C.red, C.redDark);
    // cửa sổ có tuyết
    rr(c, 1.3, 1.1, 1.4, 1.0, 0.06); fillStroke(c, '#f0e2c4', 0.04); rr(c, 1.4, 1.2, 1.2, 0.8, 0.03); fillStroke(c, lg(c, 0, 1.2, 0, 2.0, [[0, '#1d2f6b'], [1, '#3a5aa8']]), 0.02);
    c.strokeStyle = '#f0e2c4'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(2.0, 1.2); c.lineTo(2.0, 2.0); c.stroke();
    c.fillStyle = '#fff'; [[1.7, 1.5], [2.3, 1.7], [1.6, 1.8]].forEach(([x, y]) => { star5(c, x, y, 0.05, 0.02); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(1.4, 1.2); c.lineTo(1.9, 1.2); c.lineTo(1.5, 2.0); c.lineTo(1.4, 2.0); c.fill();
  });
  makeTex(scene, 'wall_cap', 2, 1, k, (c, w, h) => {
    c.fillStyle = lg(c, 0, 0, 0, h, [[0, '#a8703e'], [1, '#7a4a28']]); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, w, 0.1);
    c.strokeStyle = 'rgba(40,20,8,0.4)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  });
}

// ---------- Hộp tổng quát: mặt trên (cap) + mặt trước (face) ----------
function boxTex(scene, key, w, depth, hs, k, face, cap, extra) {
  makeTex(scene, key, w, depth + hs, k, (c) => {
    shadow(c, w / 2, depth + hs - 0.05, w * 0.58, 0.3, 0.32);
    c.save(); c.translate(0, depth); face(c, w, hs); c.restore();
    cap(c, w, depth, hs);
    extra?.(c, w, depth, hs);
  });
}

const woodFace = (c, w, h, a = '#a8703e', b = '#6b4024') => {
  c.fillStyle = lg(c, 0, 0, 0, h, [[0, a], [1, b]]); c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(40,20,8,0.35)'; c.lineWidth = 0.03; for (let y = 0.3; y < h; y += 0.3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
};

export function genShelf(scene, key, w, depth, variant, k) {
  const hs = 2.4;
  boxTex(scene, key, w, depth, hs, k,
    (c, w2, h2) => {
      woodFace(c, w2, h2, '#7a4d2c', '#4d2f1a');
      for (let s = 0; s < 3; s++) {
        const y0 = 0.06 + s * (h2 / 3);
        c.fillStyle = 'rgba(20,10,4,0.55)'; c.fillRect(0.1, y0, w2 - 0.2, h2 / 3 - 0.1);
        c.fillStyle = '#b57a47'; c.fillRect(0.05, y0 + h2 / 3 - 0.12, w2 - 0.1, 0.1);
        let x = 0.25;
        while (x < w2 - 0.7) {
          const kind = (Math.floor(x * 7) + s + variant) % 5, bw = 0.5 + ((x * 13) % 1) * 0.25, by = y0 + h2 / 3 - 0.12;
          if (kind === 0) { rr(c, x, by - 0.5, bw, 0.5, 0.04); fillStroke(c, lg(c, x, by - 0.5, x + bw, by, [[0, '#ff5a66'], [1, C.redDark]]), 0.025); c.fillStyle = C.gold; c.fillRect(x + bw / 2 - 0.03, by - 0.5, 0.06, 0.5); }
          else if (kind === 1) { c.beginPath(); c.arc(x + 0.27, by - 0.3, 0.26, 0, 7); fillStroke(c, '#b9824d', 0.025); c.beginPath(); c.arc(x + 0.27, by - 0.62, 0.17, 0, 7); fillStroke(c, '#b9824d', 0.025); c.fillStyle = '#222'; c.fillRect(x + 0.2, by - 0.65, 0.04, 0.04); c.fillRect(x + 0.3, by - 0.65, 0.04, 0.04); }
          else if (kind === 2) { rr(c, x, by - 0.4, bw + 0.2, 0.25, 0.05); fillStroke(c, '#3f78d6', 0.025); [0.1, bw + 0.05].forEach((dx) => { c.beginPath(); c.arc(x + dx, by - 0.12, 0.09, 0, 7); fillStroke(c, '#222', 0.02); }); rr(c, x + 0.05, by - 0.58, 0.28, 0.2, 0.04); fillStroke(c, '#ffc94a', 0.02); }
          else if (kind === 3) { rr(c, x, by - 0.45, bw, 0.45, 0.04); fillStroke(c, lg(c, x, by - 0.45, x + bw, by, [[0, '#6bd68c'], [1, '#17703a']]), 0.025); c.fillStyle = '#fff'; c.fillRect(x + bw / 2 - 0.03, by - 0.45, 0.06, 0.45); }
          else { c.beginPath(); c.moveTo(x, by); c.lineTo(x + 0.3, by - 0.55); c.lineTo(x + 0.6, by); c.closePath(); fillStroke(c, '#b44bd6', 0.025); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(x + 0.3, by - 0.6, 0.07, 0, 7); c.fill(); }
          x += bw + 0.2;
        }
      }
      c.strokeStyle = '#3a2214'; c.lineWidth = 0.1; c.strokeRect(0.02, 0.02, w2 - 0.04, h2 - 0.04);
    },
    (c, w2, d) => {
      c.fillStyle = lg(c, 0, 0, 0, d, [[0, '#c28a52'], [1, '#8d5a30']]); c.fillRect(0, 0, w2, d);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, w2, 0.06);
      // vài món đồ chơi trên nóc
      [[0.5, '#d8283b'], [w2 - 1.2, '#2e6fd6']].forEach(([x, col]) => { rr(c, x, d * 0.15, 0.55, d * 0.6, 0.04); fillStroke(c, col, 0.025); bow(c, x + 0.27, d * 0.15, 0.14, C.gold, C.goldDark); });
    });
}

export function genCrate(scene, key, w, depth, variant, k) {
  const hs = 1.5;
  boxTex(scene, key, w, depth, hs, k,
    (c, w2, h2) => {
      woodFace(c, w2, h2, '#c8914f', '#8a5a2c');
      c.strokeStyle = '#5a3820'; c.lineWidth = 0.09; c.strokeRect(0.04, 0.04, w2 - 0.08, h2 - 0.08);
      c.beginPath(); c.moveTo(0.1, 0.1); c.lineTo(w2 - 0.1, h2 - 0.1); c.moveTo(w2 - 0.1, 0.1); c.lineTo(0.1, h2 - 0.1); c.stroke();
      c.fillStyle = '#3a2214'; [[0.12, 0.12], [w2 - 0.12, 0.12], [0.12, h2 - 0.12], [w2 - 0.12, h2 - 0.12]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.035, 0, 7); c.fill(); });
      if (variant) { rr(c, w2 * 0.3, h2 * 0.3, w2 * 0.4, h2 * 0.35, 0.03); fillStroke(c, C.cream, 0.02); c.fillStyle = C.red; c.fillRect(w2 * 0.34, h2 * 0.42, w2 * 0.32, 0.07); }
    },
    (c, w2, d) => {
      c.fillStyle = lg(c, 0, 0, 0, d, [[0, '#dca35d'], [1, '#b07c40']]); c.fillRect(0, 0, w2, d);
      c.strokeStyle = 'rgba(60,30,10,0.5)'; c.lineWidth = 0.04; c.strokeRect(0.04, 0.04, w2 - 0.08, d - 0.08);
      for (let x = 0.4; x < w2; x += 0.4) { c.beginPath(); c.moveTo(x, 0.04); c.lineTo(x, d - 0.04); c.stroke(); }
      if (variant) { rr(c, w2 * 0.25, d * 0.25, w2 * 0.28, d * 0.4, 0.03); fillStroke(c, '#d8283b', 0.02); bow(c, w2 * 0.39, d * 0.25, 0.1, C.gold, C.goldDark); }
    });
}

export function genWorkbench(scene, key, w, depth, k) {
  const hs = 1.0;
  boxTex(scene, key, w, depth, hs, k,
    (c, w2, h2) => {
      woodFace(c, w2, h2, '#8d5a30', '#5a3820');
      for (let i = 0; i < 3; i++) { const x = 0.2 + i * (w2 - 0.4) / 3; rr(c, x, 0.12, (w2 - 0.4) / 3 - 0.1, h2 - 0.25, 0.04); fillStroke(c, 'rgba(0,0,0,0.18)', 0.025); c.fillStyle = C.gold; c.fillRect(x + (w2 - 0.4) / 6 - 0.12, 0.38, 0.24, 0.05); }
    },
    (c, w2, d) => {
      c.fillStyle = lg(c, 0, 0, 0, d, [[0, '#d9a86a'], [1, '#b98348']]); c.fillRect(0, 0, w2, d);
      c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(0, 0, w2, 0.05);
    },
    (c, w2, d) => { // đồ làm dở trên bàn: robot gỗ, búa, hộp sơn
      rr(c, 0.4, -0.45, 0.5, 0.55, 0.06); fillStroke(c, lg(c, 0, -0.45, 0, 0.1, [[0, '#9fb4d6'], [1, '#5f7399']]), 0.03);
      rr(c, 0.5, -0.78, 0.3, 0.3, 0.05); fillStroke(c, '#b6c8e6', 0.03); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(0.6, -0.65, 0.04, 0, 7); c.arc(0.7, -0.65, 0.04, 0, 7); c.fill();
      c.strokeStyle = '#7a4d2c'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(w2 * 0.55, d * 0.55); c.lineTo(w2 * 0.7, d * 0.2); c.stroke(); rr(c, w2 * 0.68 - 0.12, d * 0.08, 0.3, 0.14, 0.03); fillStroke(c, '#555c70', 0.02);
      ['#d8283b', '#2e6fd6', '#ffc94a'].forEach((col, i) => { rr(c, w2 * 0.78 + i * 0.28, d * 0.3, 0.22, 0.26, 0.04); fillStroke(c, col, 0.02); });
    });
}

export function genToybox(scene, k) {
  boxTex(scene, 'toybox', 2.0, 1.2, 1.1, k,
    (c, w, h) => {
      c.fillStyle = lg(c, 0, 0, 0, h, [[0, '#d8283b'], [1, '#8e1424']]); c.fillRect(0, 0, w, h);
      c.fillStyle = C.gold; c.fillRect(0, 0.12, w, 0.1); c.fillRect(0, h - 0.2, w, 0.1);
      ['#ffd34a', '#6dd5ff', '#7dff9a'].forEach((col, i) => { star5(c, 0.4 + i * 0.6, 0.62, 0.17, 0.07); fillStroke(c, col, 0.02); });
    },
    (c, w, d) => {
      c.fillStyle = '#5a1a20'; c.fillRect(0, 0, w, d);
      [[0.3, '#2e6fd6'], [0.85, '#ffc94a'], [1.35, '#6bd68c']].forEach(([x, col]) => { c.beginPath(); c.arc(x + 0.15, d * 0.55, 0.28, 0, 7); fillStroke(c, col, 0.03); });
      c.fillStyle = '#b9824d'; c.beginPath(); c.arc(1.0, d * 0.4, 0.18, 0, 7); c.fill();
    });
}

export function genMachine(scene, k) {
  const w = 2.4, depth = 2.4, hs = 2.6;
  boxTex(scene, 'machine', w, depth, hs, k,
    (c, w2, h2) => {
      c.fillStyle = lg(c, 0, 0, w2, 0, [[0, '#d8283b'], [0.5, '#ff5a66'], [1, '#8e1424']]); c.fillRect(0, 0, w2, h2);
      c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 0.06; c.strokeRect(0.08, 0.08, w2 - 0.16, h2 - 0.16);
      rr(c, 0.3, 0.4, w2 - 0.6, 0.9, 0.08); fillStroke(c, '#1d2740', 0.04);
      ['#7dff9a', '#ffd34a', '#ff5a5a', '#6dd5ff'].forEach((col, i) => { c.beginPath(); c.arc(0.55 + i * 0.4, 0.85, 0.12, 0, 7); c.fillStyle = col; c.fill(); glow(c, 0.55 + i * 0.4, 0.85, 0.3, '255,255,255', 0.25); });
      rr(c, 0.4, 1.55, w2 - 0.8, 0.8, 0.06); fillStroke(c, '#1b1f33', 0.04); c.fillStyle = '#ffd34a'; c.fillRect(0.5, 2.0, w2 - 1.0, 0.1);
      c.fillStyle = C.gold; [[0.18, 0.18], [w2 - 0.18, 0.18], [0.18, h2 - 0.18], [w2 - 0.18, h2 - 0.18]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.05, 0, 7); c.fill(); });
    },
    (c, w2, d) => {
      c.fillStyle = lg(c, 0, 0, w2, d, [[0, '#ff7b84'], [1, '#c6202f']]); c.fillRect(0, 0, w2, d);
      c.beginPath(); c.ellipse(w2 / 2, d / 2, 0.8, 0.8, 0, 0, 7); fillStroke(c, rg(c, w2 / 2, d / 2, 0.1, 0.9, [[0, '#1b1f33'], [1, '#3a4366']]), 0.05);
      glow(c, w2 / 2, d / 2, 0.6, '255,210,120', 0.35);
    });
}

export function genGear(scene, k) {
  makeTex(scene, 'gear', 1.2, 1.2, k, (c) => {
    c.translate(0.6, 0.6);
    c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.4 : 0.55; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
    fillStroke(c, lg(c, -0.5, -0.5, 0.5, 0.5, [[0, '#ffe07a'], [1, C.goldDark]]), 0.04);
    c.beginPath(); c.arc(0, 0, 0.18, 0, 7); fillStroke(c, '#3a3f58', 0.04);
  });
}

// ---------- Băng chuyền ----------
export function genConveyor(scene, k) {
  const depth = 1.6, hs = 0.9;
  makeTex(scene, 'conv_face', 2, hs, k, (c, w, h) => {
    c.fillStyle = lg(c, 0, 0, 0, h, [[0, '#7c8aa8'], [1, '#3e475f']]); c.fillRect(0, 0, w, h);
    for (let x = 0.5; x < w + 0.5; x += 1) { c.beginPath(); c.arc(x, 0.35, 0.2, 0, 7); fillStroke(c, lg(c, 0, 0.15, 0, 0.55, [[0, '#cdd6ea'], [1, '#6b7592']]), 0.03); c.beginPath(); c.arc(x, 0.35, 0.06, 0, 7); c.fillStyle = '#2b3047'; c.fill(); }
    c.fillStyle = C.gold; c.fillRect(0, 0, w, 0.06); c.fillStyle = '#d8283b'; for (let x = 0; x < w; x += 0.5) c.fillRect(x, h - 0.15, 0.25, 0.15);
  });
  makeTex(scene, 'belt_top', 2, depth, k, (c, w, h) => {
    c.fillStyle = '#2a2f45'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3b4262'; c.fillRect(0, 0.18, w, h - 0.36);
    c.strokeStyle = 'rgba(255,200,80,0.8)'; c.lineWidth = 0.09; c.lineCap = 'butt';
    for (let x = 0.2; x < w; x += 0.5) { c.beginPath(); c.moveTo(x, h * 0.3); c.lineTo(x + 0.22, h * 0.5); c.lineTo(x, h * 0.7); c.stroke(); }
    c.fillStyle = '#b8c2dc'; c.fillRect(0, 0, w, 0.18); c.fillRect(0, h - 0.18, w, 0.18);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 0, w, 0.04);
  });
}

export function genHangLampGlow(scene, k) {
  makeTex(scene, 'hanglamp', 1.6, 1.6, k, (c) => { glow(c, 0.8, 0.8, 0.8, '255,205,120', 0.8); c.beginPath(); c.arc(0.8, 0.8, 0.12, 0, 7); c.fillStyle = '#fffbe0'; c.fill(); });
}
