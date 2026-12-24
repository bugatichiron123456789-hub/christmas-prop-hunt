// Đồ họa bản đồ Làng Giáng sinh (đơn vị: ô). Mọi vật thể neo ở giữa đáy chân vật (chân = vùng va chạm).
import { C, makeTex, shadow, lg, rg, rr, fillStroke, glow, snowBlob, star5, bow, speckle } from './kit.js';

const O = 0.04;

// ---------- Nền tuyết lặp liền mạch (6 x 6 ô) ----------
export function genGround(scene, k) {
  makeTex(scene, 'ground_snow', 6, 6, k, (c, w, h) => {
    c.fillStyle = lg(c, 0, 0, w, h, [[0, '#dfe9fb'], [0.5, '#eaf1fd'], [1, '#d5e2f8']]);
    c.fillRect(0, 0, w, h);
    let a = 11; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    const wrap = (fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.save(); c.translate(dx, dy); fn(); c.restore(); } };
    for (let i = 0; i < 16; i++) { // gò tuyết mềm với bóng xanh
      const x = rnd() * w, y = rnd() * h, rx = 0.5 + rnd() * 1.3, ry = rx * (0.3 + rnd() * 0.2);
      wrap(() => {
        c.fillStyle = 'rgba(150,175,225,0.20)'; c.beginPath(); c.ellipse(x + 0.1, y + ry * 0.25, rx, ry, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.65)'; c.beginPath(); c.ellipse(x - 0.05, y - ry * 0.15, rx * 0.9, ry * 0.7, 0, 0, 7); c.fill();
      });
    }
    wrap(() => speckle(c, w, h, 90, ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.6)', 'rgba(170,195,240,0.35)'], 0.008, 0.022, 5));
  });
  // lấp lánh nhỏ (vẽ riêng, nhấp nháy bằng hiệu ứng)
}

// ---------- Nhà gỗ ----------
const HOUSE_STYLES = [
  { wall: ['#c98b52', '#9d6636'], roof: ['#b73440', '#7a1d2b'], trim: '#f4e4c8' },
  { wall: ['#b8936a', '#8a6a46'], roof: ['#3f6aa8', '#25417a'], trim: '#f1e8d6' },
  { wall: ['#d9b27a', '#a98250'], roof: ['#7b3e8a', '#512564'], trim: '#fff0d6' },
  { wall: ['#a9754a', '#7a4d2c'], roof: ['#2f7d55', '#1b4d35'], trim: '#f0e0c0' },
];

export function genHouse(scene, key, fw, fh, variant, k) {
  const st = HOUSE_STYLES[variant % 4];
  const hs = 2.3, W = fw + 1.0, H = fh + hs + 0.9; // W,H theo ô
  const meta = { windows: [], lights: [], chimney: { x: 0, y: 0 }, W, H };
  makeTex(scene, key, W, H, k, (c) => {
    const x0 = 0.5, x1 = W - 0.5, yb = H, ywt = H - hs; // đáy tường, đỉnh tường (mép dưới mái)
    shadow(c, W / 2, yb - 0.1, fw * 0.55, 0.45, 0.35);
    // tường
    c.fillStyle = lg(c, 0, ywt, 0, yb, [[0, st.wall[0]], [1, st.wall[1]]]); c.fillRect(x0, ywt, x1 - x0, hs);
    c.strokeStyle = 'rgba(60,30,10,0.35)'; c.lineWidth = 0.03;
    for (let y = ywt + 0.28; y < yb - 0.3; y += 0.28) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.fillStyle = 'rgba(255,230,190,0.12)'; for (let y = ywt + 0.14; y < yb - 0.3; y += 0.56) c.fillRect(x0, y, x1 - x0, 0.06);
    c.fillStyle = '#7d8aa3'; c.fillRect(x0, yb - 0.32, x1 - x0, 0.32); // chân đá
    speckle(c, W, H, 0, [], 0, 0);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(x0, yb - 0.32); c.lineTo(x1, yb - 0.32); c.stroke();
    // cửa sổ phát sáng + cửa chính
    const nWin = fw >= 7 ? 3 : 2;
    const doorX = W / 2;
    const winXs = nWin === 3 ? [W * 0.2, W * 0.8, W * 0.35] : [W * 0.22, W * 0.78];
    const xs = nWin === 3 ? [W * 0.2, W * 0.8] : winXs;
    xs.forEach((wx) => {
      const wy = ywt + 0.5, ww = 0.95, wh = 1.0;
      glow(c, wx, wy + wh / 2, 1.6, '255,190,90', 0.35);
      rr(c, wx - ww / 2 - 0.07, wy - 0.07, ww + 0.14, wh + 0.14, 0.05); fillStroke(c, st.trim, 0.03);
      rr(c, wx - ww / 2, wy, ww, wh, 0.03); fillStroke(c, rg(c, wx, wy + wh * 0.6, 0.05, 0.9, [[0, '#fff3b0'], [0.6, '#ffc766'], [1, '#e98a2c']]), 0.02);
      c.strokeStyle = st.trim; c.lineWidth = 0.05; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + wh); c.moveTo(wx - ww / 2, wy + wh / 2); c.lineTo(wx + ww / 2, wy + wh / 2); c.stroke();
      c.fillStyle = 'rgba(120,50,20,0.35)'; c.beginPath(); c.ellipse(wx - 0.2, wy + 0.7, 0.14, 0.26, 0, 0, 7); c.fill(); // bóng người trong nhà
      rr(c, wx - ww / 2 - 0.1, wy + wh + 0.02, ww + 0.2, 0.18, 0.04); fillStroke(c, C.woodDark, 0.02);
      c.fillStyle = C.green; [-0.25, 0, 0.25].forEach((dx) => { c.beginPath(); c.arc(wx + dx, wy + wh + 0.02, 0.08, 0, 7); c.fill(); });
      c.fillStyle = C.red; c.beginPath(); c.arc(wx - 0.1, wy + wh, 0.035, 0, 7); c.arc(wx + 0.2, wy + wh + 0.01, 0.035, 0, 7); c.fill();
      snowBlob(c, wx - ww / 2 - 0.1, wy + wh - 0.1, ww + 0.2, 0.14, 3);
      meta.windows.push({ x: wx, y: wy + wh / 2, r: 1.7 });
    });
    // cửa
    rr(c, doorX - 0.5, yb - 1.7, 1.0, 1.38, 0.35); fillStroke(c, lg(c, 0, yb - 1.7, 0, yb, [[0, '#7a3f22'], [1, '#4d2614']]), 0.04);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(doorX, yb - 1.6); c.lineTo(doorX, yb - 0.32); c.stroke();
    c.beginPath(); c.arc(doorX + 0.28, yb - 0.95, 0.05, 0, 7); c.fillStyle = C.gold; c.fill();
    // vòng nguyệt quế trên cửa
    c.beginPath(); c.arc(doorX, yb - 1.2, 0.3, 0, 7); c.lineWidth = 0.14; c.strokeStyle = C.greenDark; c.stroke(); c.lineWidth = 0.08; c.strokeStyle = C.green; c.stroke();
    bow(c, doorX, yb - 0.9, 0.16, C.red, C.redDark);
    glow(c, doorX, yb - 0.2, 1.4, '255,190,90', 0.28);
    // mái
    const rt = ywt - 0.05, ov = 0.5, peak = 0.9, rb = ywt + 0.1;
    c.beginPath(); c.moveTo(x0 - ov, rb); c.lineTo(x0 + 0.7, rt - fh * 0.62 - peak); c.lineTo(x1 - 0.7, rt - fh * 0.62 - peak); c.lineTo(x1 + ov, rb); c.closePath();
    fillStroke(c, lg(c, 0, rt - fh * 0.62 - peak, 0, rb, [[0, st.roof[0]], [1, st.roof[1]]]), 0.05);
    c.save(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.22)'; c.lineWidth = 0.035;
    for (let y = rt - fh * 0.62 - peak; y < rb; y += 0.3) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (let r = 0; r < 16; r++) for (let x = (r % 2) * 0.3; x < W; x += 0.6) { c.beginPath(); c.moveTo(x, rt - fh * 0.62 - peak + r * 0.3); c.lineTo(x, rt - fh * 0.62 - peak + r * 0.3 + 0.3); c.stroke(); }
    c.restore();
    // tuyết phủ mái (dày, gợn)
    c.beginPath(); c.moveTo(x0 - ov - 0.05, rb + 0.05); c.lineTo(x0 + 0.65, rt - fh * 0.62 - peak - 0.1); c.lineTo(x1 - 0.65, rt - fh * 0.62 - peak - 0.1); c.lineTo(x1 + ov + 0.05, rb + 0.05);
    const sn = 12; for (let i = sn; i >= 0; i--) { const t = i / sn, px = x0 - ov + (x1 - x0 + 2 * ov) * t; c.quadraticCurveTo(px + 0.25, rb - 0.15 - (i % 2) * 0.38 - 0.25, px, rb - 0.2 - ((i + 1) % 2) * 0.3 - 0.15); }
    c.closePath(); c.fillStyle = lg(c, 0, rt - fh * 0.62 - peak, 0, rb, [[0, '#ffffff'], [1, '#c9d7f3']]); c.fill();
    c.lineWidth = 0.03; c.strokeStyle = 'rgba(110,130,185,0.4)'; c.stroke();
    // băng treo mép mái
    c.fillStyle = 'rgba(210,235,255,0.85)';
    for (let x = x0 - ov + 0.2; x < x1 + ov - 0.1; x += 0.45) { const l = 0.14 + ((x * 7) % 1) * 0.22; c.beginPath(); c.moveTo(x - 0.06, rb + 0.0); c.lineTo(x + 0.06, rb); c.lineTo(x, rb + l); c.closePath(); c.fill(); }
    // dây đèn dọc mép mái
    const cols = ['#ff5a5a', '#ffd34a', '#6dd5ff', '#7dff9a', '#ff9be6'];
    for (let i = 0, x = x0 - ov + 0.25; x < x1 + ov - 0.1; i++, x += 0.52) {
      const y = rb + 0.18 + Math.sin(i * 1.3) * 0.05;
      glow(c, x, y, 0.2, '255,230,170', 0.5);
      c.beginPath(); c.arc(x, y, 0.06, 0, 7); c.fillStyle = cols[i % 5]; c.fill();
      meta.lights.push({ x, y, c: cols[i % 5] });
    }
    // ống khói
    const cx = x1 - 1.2, cy = rt - fh * 0.62 - peak + 0.5;
    rr(c, cx - 0.32, cy - 0.7, 0.64, 1.1, 0.04); fillStroke(c, lg(c, cx - 0.3, 0, cx + 0.3, 0, [[0, '#9a5a42'], [1, '#6a3a2c']]), 0.035);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 0.025; for (let y = cy - 0.5; y < cy + 0.4; y += 0.2) { c.beginPath(); c.moveTo(cx - 0.3, y); c.lineTo(cx + 0.3, y); c.stroke(); }
    snowBlob(c, cx - 0.4, cy - 0.95, 0.8, 0.3, 3);
    meta.chimney = { x: cx, y: cy - 0.95 };
  });
  return meta;
}

// ---------- Cây thông ----------
export function genPine(scene, key, variant, k) {
  const W = 1.9, H = 3.3;
  makeTex(scene, key, W, H, k, (c) => {
    const cx = W / 2;
    shadow(c, cx, H - 0.1, 0.75, 0.22, 0.32);
    rr(c, cx - 0.14, H - 0.55, 0.28, 0.5, 0.04); fillStroke(c, lg(c, cx - 0.14, 0, cx + 0.14, 0, [[0, '#7a4a2a'], [1, '#4a2c18']]), 0.03);
    const tiers = 4 + (variant % 2);
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1), y = 0.35 + t * (H - 1.4), hw = 0.42 + t * 0.55, h = 0.95;
      c.beginPath(); c.moveTo(cx, y - 0.1); c.quadraticCurveTo(cx + hw * 0.5, y + h * 0.4, cx + hw, y + h); c.lineTo(cx - hw, y + h); c.quadraticCurveTo(cx - hw * 0.5, y + h * 0.4, cx, y - 0.1); c.closePath();
      fillStroke(c, lg(c, cx - hw, y, cx + hw, y + h, [[0, '#2d8a52'], [0.55, '#1b6038'], [1, '#0f3f26']]), 0.03);
      // tuyết đọng trên cành
      c.beginPath(); c.moveTo(cx, y - 0.12); c.quadraticCurveTo(cx + hw * 0.5, y + h * 0.32, cx + hw * 0.95, y + h * 0.95);
      for (let j = 6; j >= 0; j--) { const px = cx - hw * 0.95 + (hw * 1.9) * (j / 6); c.quadraticCurveTo(px + 0.12, y + h * 0.65 + (j % 2) * 0.08, px, y + h * 0.9 - (j % 2) * 0.06); }
      c.quadraticCurveTo(cx - hw * 0.5, y + h * 0.32, cx, y - 0.12); c.closePath();
      c.fillStyle = lg(c, 0, y, 0, y + h, [[0, '#ffffff'], [1, '#c6d5f0']]); c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
    }
    if (variant === 2) { // thông có đèn nhỏ
      ['#ffd34a', '#ff6b6b', '#6dd5ff'].forEach((col, i) => { c.beginPath(); c.arc(cx + (i - 1) * 0.35, 1.4 + i * 0.5, 0.05, 0, 7); c.fillStyle = col; c.fill(); glow(c, cx + (i - 1) * 0.35, 1.4 + i * 0.5, 0.18, '255,220,150', 0.5); });
    }
  });
  return { W, H };
}

// ---------- Cây thông Noel lớn ----------
export function genBigTree(scene, key, scale, k) {
  const W = 6.4 * scale, H = 8.6 * scale; const lights = [];
  makeTex(scene, key, W, H, k, (c) => {
    c.scale(scale, scale);
    const w = 6.4, h = 8.6, cx = w / 2;
    shadow(c, cx, h - 0.35, 2.4, 0.7, 0.35);
    rr(c, cx - 0.4, h - 1.2, 0.8, 1.0, 0.08); fillStroke(c, lg(c, cx - 0.4, 0, cx + 0.4, 0, [[0, '#7a4a2a'], [1, '#4a2c18']]), 0.05);
    const tiers = 6;
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1), y = 0.9 + t * 5.3, hw = 0.9 + t * 2.1, th = 1.9;
      c.beginPath(); c.moveTo(cx, y - 0.2); c.quadraticCurveTo(cx + hw * 0.6, y + th * 0.4, cx + hw, y + th);
      for (let j = 6; j >= 0; j--) { const px = cx - hw + (hw * 2) * (j / 6); c.quadraticCurveTo(px + hw * 0.1, y + th + 0.25, px, y + th - 0.05); }
      c.quadraticCurveTo(cx - hw * 0.6, y + th * 0.4, cx, y - 0.2); c.closePath();
      fillStroke(c, lg(c, cx - hw, y, cx + hw, y + th, [[0, '#35a05f'], [0.5, '#1d6e40'], [1, '#0e4027']]), 0.05);
      c.save(); c.clip();
      c.strokeStyle = 'rgba(10,60,30,0.35)'; c.lineWidth = 0.05;
      for (let q = 0; q < 14; q++) { c.beginPath(); c.moveTo(cx + (q - 7) * hw * 0.16, y); c.lineTo(cx + (q - 7) * hw * 0.2, y + th); c.stroke(); }
      c.restore();
      // tuyết trên mép cành
      c.beginPath(); c.moveTo(cx - hw * 0.98, y + th - 0.1);
      for (let j = 0; j <= 8; j++) { const px = cx - hw * 0.98 + (hw * 1.96) * (j / 8); c.quadraticCurveTo(px + hw * 0.1, y + th - 0.55 + (j % 2) * 0.2, px + hw * 0.24, y + th - 0.1 - (j % 2) * 0.1); }
      c.lineTo(cx + hw * 0.98, y + th - 0.1); c.quadraticCurveTo(cx + hw * 0.5, y + th * 0.45, cx, y + 0.05); c.quadraticCurveTo(cx - hw * 0.5, y + th * 0.45, cx - hw * 0.98, y + th - 0.1); c.closePath();
      c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
    }
    // dây kim tuyến xoắn
    c.lineWidth = 0.12; c.lineCap = 'round';
    ['#ffd34a', '#ff5a6e'].forEach((col, n) => {
      c.strokeStyle = col; c.beginPath();
      for (let i = 0; i <= 60; i++) { const t = i / 60, y = 1.3 + t * 5.0, hw = 0.5 + t * 2.4, x = cx + Math.sin(t * 16 + n * 3) * hw; i ? c.lineTo(x, y + Math.cos(t * 16 + n * 3) * 0.18) : c.moveTo(x, y); }
      c.stroke();
    });
    // đèn và quả châu
    const bc = ['#ff4d5e', '#ffd34a', '#5fb0ff', '#ff9be6', '#7dff9a'];
    let a = 3; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 46; i++) {
      const t = 0.08 + rnd() * 0.88, y = 1.0 + t * 5.6, hw = 0.4 + t * 2.3, x = cx + (rnd() * 2 - 1) * hw * 0.85;
      const col = bc[i % 5];
      if (i % 3) { glow(c, x, y, 0.32, '255,225,150', 0.55); c.beginPath(); c.arc(x, y, 0.08, 0, 7); c.fillStyle = '#fff6c8'; c.fill(); lights.push({ x: x * scale, y: y * scale, c: col }); }
      else { c.beginPath(); c.arc(x, y, 0.19, 0, 7); fillStroke(c, rg(c, x - 0.06, y - 0.07, 0.01, 0.24, [[0, '#fff'], [0.3, col], [1, 'rgba(0,0,0,0.55)']]), 0.025); }
    }
    // ngôi sao đỉnh cây
    glow(c, cx, 0.55, 1.2, '255,224,120', 0.7);
    star5(c, cx, 0.5, 0.55, 0.24); fillStroke(c, rg(c, cx - 0.1, 0.4, 0.03, 0.6, [[0, '#fff8c8'], [0.5, C.gold], [1, C.goldDark]]), 0.05, '#9a6408');
    // quà dưới gốc
    const gifts = [[1.5, h - 0.7, 0.9, 0.75, '#d8283b', '#ffc94a'], [4.4, h - 0.65, 0.85, 0.7, '#2e6fd6', '#f6f9ff'], [2.4, h - 0.5, 0.75, 0.6, '#2f9150', '#ffd34a'], [3.7, h - 0.45, 0.7, 0.55, '#a44bd6', '#ffd34a']];
    gifts.forEach(([x, y, gw, gh, col, rib]) => {
      rr(c, x, y, gw, gh, 0.05); fillStroke(c, lg(c, x, y, x + gw, y + gh, [[0, col], [1, 'rgba(0,0,0,0.5)']]), 0.04);
      c.fillStyle = rib; c.fillRect(x + gw / 2 - 0.05, y, 0.1, gh); c.fillRect(x, y + gh / 2 - 0.05, gw, 0.1);
      bow(c, x + gw / 2, y, 0.2, rib, '#c98912');
    });
  });
  return { W, H, lights };
}

// ---------- Vật trang trí nhỏ ----------
export function genFencePost(scene, k) {
  makeTex(scene, 'fence_post', 0.62, 1.5, k, (c) => {
    shadow(c, 0.31, 1.42, 0.28, 0.08, 0.3);
    c.beginPath(); c.moveTo(0.1, 1.4); c.lineTo(0.1, 0.25); c.lineTo(0.31, 0.06); c.lineTo(0.52, 0.25); c.lineTo(0.52, 1.4); c.closePath();
    fillStroke(c, lg(c, 0.1, 0, 0.52, 0, [[0, C.woodLight], [1, C.woodDark]]), 0.035);
    snowBlob(c, 0.04, 0.0, 0.54, 0.26, 2);
  });
  makeTex(scene, 'fence_rail', 1.0, 0.5, k, (c) => {
    [0.12, 0.34].forEach((y) => { rr(c, 0, y, 1.0, 0.1, 0.03); fillStroke(c, lg(c, 0, y, 0, y + 0.1, [[0, C.woodLight], [1, C.woodDark]]), 0.025); });
    snowBlob(c, 0.0, 0.0, 1.0, 0.16, 2);
  });
}

export function genLamp(scene, k) {
  makeTex(scene, 'lamp', 1.4, 3.8, k, (c) => {
    shadow(c, 0.7, 3.65, 0.4, 0.12, 0.3);
    rr(c, 0.64, 1.0, 0.12, 2.65, 0.04); fillStroke(c, lg(c, 0.64, 0, 0.76, 0, [[0, '#4a4f66'], [1, '#232637']]), 0.03);
    rr(c, 0.52, 3.4, 0.36, 0.24, 0.05); fillStroke(c, '#32364a', 0.03);
    glow(c, 0.7, 0.75, 0.68, '255,205,120', 0.8);
    rr(c, 0.48, 0.5, 0.44, 0.58, 0.08); fillStroke(c, rg(c, 0.7, 0.8, 0.02, 0.4, [[0, '#fffbe0'], [0.5, '#ffd36b'], [1, '#e98a2c']]), 0.04, '#2b2d3d');
    c.beginPath(); c.moveTo(0.42, 0.52); c.lineTo(0.7, 0.28); c.lineTo(0.98, 0.52); c.closePath(); fillStroke(c, '#32364a', 0.03);
    snowBlob(c, 0.4, 0.14, 0.6, 0.24, 3);
    // vòng lá
    c.beginPath(); c.arc(0.7, 1.35, 0.17, 0, 7); c.lineWidth = 0.09; c.strokeStyle = C.green; c.stroke(); bow(c, 0.7, 1.5, 0.1, C.red, C.redDark);
    // sọc kẹo
    c.save(); rr(c, 0.64, 1.7, 0.12, 1.7, 0.03); c.clip(); c.strokeStyle = C.red; c.lineWidth = 0.07; for (let y = 1.6; y < 3.6; y += 0.2) { c.beginPath(); c.moveTo(0.6, y); c.lineTo(0.8, y - 0.14); c.stroke(); } c.restore();
  });
}

export function genBench(scene, k) {
  makeTex(scene, 'bench', 2.6, 1.7, k, (c) => {
    shadow(c, 1.3, 1.55, 1.1, 0.2, 0.3);
    [0.35, 2.05].forEach((x) => { rr(c, x, 0.7, 0.2, 0.85, 0.03); fillStroke(c, '#3a3f58', 0.03); });
    rr(c, 0.2, 0.42, 2.2, 0.16, 0.04); fillStroke(c, lg(c, 0, 0.4, 0, 0.6, [[0, C.woodLight], [1, C.woodDark]]), 0.03);
    rr(c, 0.2, 0.66, 2.2, 0.18, 0.04); fillStroke(c, lg(c, 0, 0.66, 0, 0.84, [[0, C.woodLight], [1, C.woodDark]]), 0.03);
    rr(c, 0.15, 1.02, 2.3, 0.2, 0.04); fillStroke(c, lg(c, 0, 1.0, 0, 1.2, [[0, C.woodLight], [1, C.woodDark]]), 0.03);
    snowBlob(c, 0.2, 0.2, 2.2, 0.28, 5); snowBlob(c, 0.15, 0.84, 2.3, 0.22, 5);
  });
}

export function genMailbox(scene, k) {
  makeTex(scene, 'mailbox', 1.0, 1.6, k, (c) => {
    shadow(c, 0.5, 1.5, 0.3, 0.09, 0.3);
    rr(c, 0.44, 0.7, 0.12, 0.8, 0.03); fillStroke(c, C.woodDark, 0.03);
    rr(c, 0.14, 0.25, 0.72, 0.5, 0.18); fillStroke(c, lg(c, 0, 0.25, 0, 0.75, [[0, '#ff5a66'], [1, C.redDark]]), 0.04);
    rr(c, 0.55, 0.38, 0.22, 0.1, 0.02); fillStroke(c, C.cream, 0.02);
    snowBlob(c, 0.12, 0.08, 0.76, 0.26, 3);
    c.strokeStyle = C.gold; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.86, 0.45); c.lineTo(0.95, 0.2); c.stroke(); c.fillStyle = C.gold; c.fillRect(0.9, 0.12, 0.14, 0.1);
  });
}

export function genGiftPile(scene, key, variant, k) {
  makeTex(scene, key, 2.8, 2.3, k, (c) => {
    shadow(c, 1.4, 2.1, 1.2, 0.26, 0.35);
    const boxes = [
      [[0.3, 1.2, 1.0, 0.85, '#d8283b', '#ffc94a'], [1.3, 1.35, 0.9, 0.7, '#2e6fd6', '#f6f9ff'], [0.75, 0.55, 0.85, 0.7, '#2f9150', '#ffd34a'], [1.7, 0.7, 0.7, 0.6, '#a44bd6', '#ffd34a']],
      [[0.2, 1.3, 0.9, 0.75, '#ffb21e', '#d8283b'], [1.15, 1.2, 1.1, 0.85, '#d8283b', '#f6f9ff'], [0.55, 0.45, 0.8, 0.8, '#2e6fd6', '#ffc94a'], [1.55, 0.35, 0.85, 0.75, '#2f9150', '#ff6b73']],
      [[0.35, 1.25, 1.1, 0.8, '#2f9150', '#ffd34a'], [1.4, 1.3, 0.95, 0.75, '#ff6fae', '#f6f9ff'], [0.9, 0.5, 0.9, 0.75, '#d8283b', '#ffc94a'], [0.2, 0.55, 0.6, 0.55, '#ffb21e', '#2e6fd6']],
    ][variant % 3];
    boxes.forEach(([x, y, w, h, col, rib]) => {
      rr(c, x, y, w, h, 0.06); fillStroke(c, lg(c, x, y, x + w, y + h, [[0, col], [1, 'rgba(0,0,0,0.5)']]), 0.04);
      c.fillStyle = rib; c.fillRect(x + w / 2 - 0.06, y, 0.12, h); c.fillRect(x, y + h * 0.45, w, 0.11);
      bow(c, x + w / 2, y + 0.01, 0.22, rib, '#c98912');
    });
    snowBlob(c, 0.0, 1.9, 2.8, 0.38, 6);
  });
}

export function genSleighDeco(scene, k) {
  makeTex(scene, 'sleighdeco', 4.4, 3.2, k, (c) => {
    shadow(c, 2.2, 2.95, 1.9, 0.3, 0.35);
    c.strokeStyle = C.goldDark; c.lineWidth = 0.14; c.beginPath(); c.moveTo(0.3, 2.7); c.lineTo(3.7, 2.7); c.quadraticCurveTo(4.2, 2.7, 4.1, 2.2); c.stroke();
    c.strokeStyle = C.gold; c.lineWidth = 0.08; c.stroke();
    c.lineWidth = 0.1; c.strokeStyle = C.goldDark; [1.0, 3.0].forEach((x) => { c.beginPath(); c.moveTo(x, 2.7); c.lineTo(x + 0.04, 2.25); c.stroke(); });
    c.beginPath(); c.moveTo(0.5, 1.25); c.lineTo(3.8, 1.25); c.quadraticCurveTo(4.3, 1.7, 4.0, 2.3); c.lineTo(0.75, 2.4); c.quadraticCurveTo(0.3, 1.85, 0.5, 1.25);
    fillStroke(c, lg(c, 0.5, 1.2, 3.9, 2.4, [[0, '#ff5662'], [1, C.redDark]]), 0.06);
    c.strokeStyle = C.gold; c.lineWidth = 0.1; c.beginPath(); c.moveTo(0.7, 1.75); c.quadraticCurveTo(2.2, 2.0, 4.0, 1.7); c.stroke();
    // quà trên xe
    [[1.0, 0.4, 0.95, 0.85, '#2e6fd6', '#f6f9ff'], [2.1, 0.55, 0.85, 0.7, '#2f9150', '#ffd34a'], [2.95, 0.3, 0.9, 0.95, '#a44bd6', '#ffd34a']].forEach(([x, y, w, h, col, rib]) => {
      rr(c, x, y, w, h, 0.05); fillStroke(c, lg(c, x, y, x + w, y + h, [[0, col], [1, 'rgba(0,0,0,0.5)']]), 0.04);
      c.fillStyle = rib; c.fillRect(x + w / 2 - 0.05, y, 0.1, h); bow(c, x + w / 2, y, 0.22, rib, '#c98912');
    });
    snowBlob(c, 0.3, 1.0, 3.6, 0.5, 8);
  });
}

export function genSnowmanBig(scene, k) {
  makeTex(scene, 'snowman_big', 2.4, 3.2, k, (c) => {
    c.scale(1.6, 1.6);
    const w = 1.5, h = 2.0;
    shadow(c, 0.75, 1.5, 0.5, 0.14);
    c.beginPath(); c.arc(0.75, 1.1, 0.42, 0, 7); fillStroke(c, rg(c, 0.6, 0.9, 0.05, 0.5, [[0, '#fff'], [1, C.snowShade]]), 0.03);
    c.beginPath(); c.arc(0.75, 0.62, 0.3, 0, 7); fillStroke(c, rg(c, 0.65, 0.5, 0.03, 0.35, [[0, '#fff'], [1, C.snowShade]]), 0.03);
    c.fillStyle = '#1b1b28'; [[0.67, 0.58], [0.83, 0.58]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.028, 0, 7); c.fill(); });
    c.beginPath(); c.moveTo(0.75, 0.64); c.lineTo(0.98, 0.7); c.lineTo(0.75, 0.72); c.closePath(); fillStroke(c, '#ff8a1e', 0.015);
    c.strokeStyle = '#1b1b28'; c.lineWidth = 0.02; c.beginPath(); c.arc(0.75, 0.7, 0.14, 0.4, Math.PI - 0.4); c.stroke();
    rr(c, 0.48, 0.86, 0.54, 0.13, 0.05); fillStroke(c, C.red, 0.02); rr(c, 0.8, 0.9, 0.14, 0.34, 0.04); fillStroke(c, C.redDark, 0.02);
    c.fillStyle = '#23232f'; rr(c, 0.5, 0.33, 0.5, 0.07, 0.02); c.fill(); rr(c, 0.58, 0.1, 0.34, 0.26, 0.03); fillStroke(c, '#2b2b3a', 0.02);
    c.fillStyle = C.red; c.fillRect(0.58, 0.3, 0.34, 0.05);
    c.strokeStyle = C.woodDark; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.36, 1.0); c.lineTo(0.12, 0.8); c.moveTo(1.14, 1.0); c.lineTo(1.4, 0.78); c.stroke();
  });
}

// ---------- Mặt đường (vẽ bằng Graphics trong scene) ----------
export const VILLAGE_ROADS = [
  // [[x,y]...] điểm đường mòn nén tuyết
  [[32, 38], [32, 31], [32, 24]], [[32, 24], [32, 15], [32, 8]], [[3, 22], [14, 22], [32, 22], [50, 22], [61, 22]],
  [[9, 14], [9, 17], [14, 22]], [[23, 11], [23, 14], [30, 18]], [[41, 12], [41, 15], [36, 19]], [[55, 17], [55, 22]],
  [[10, 35], [10, 28], [18, 23]], [[52, 35], [52, 27], [46, 22]],
];
