// Bộ công cụ vẽ (đơn vị: ô). Mọi hình được vẽ độc lập độ phân giải: hàm vẽ làm việc theo đơn vị ô,
// còn hệ số k (điểm ảnh/ô) quyết định độ nét theo chất lượng thiết bị.
export const C = {
  snow: '#f6f9ff', snowShade: '#cdd9f3', snowDeep: '#9db1dd', snowBlue: '#7f95c9',
  red: '#d8283b', redLight: '#ff6b73', redDark: '#8e1424',
  gold: '#ffc94a', goldLight: '#fff0a8', goldDark: '#c98912',
  green: '#2f9150', greenLight: '#58c27a', greenDark: '#14502f',
  blue: '#2e6fd6', blueLight: '#74a8ff', blueDark: '#17408c',
  wood: '#8a5a34', woodLight: '#bb814a', woodDark: '#563520',
  night: '#0b1636', warm: '#ffcf7a', warmDeep: '#ff9a3c',
  skin: '#f3c3a0', skinDark: '#d9987a', cream: '#fff6e0',
  outline: 'rgba(20,12,40,0.42)',
};

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h));
  return c;
}

// Tạo texture Phaser từ hàm vẽ theo đơn vị ô.
export function makeTex(scene, key, wTiles, hTiles, k, draw) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const cv = makeCanvas(wTiles * k, hTiles * k);
  const ctx = cv.getContext('2d');
  ctx.scale(cv.width / wTiles, cv.height / hTiles);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  draw(ctx, wTiles, hTiles);
  scene.textures.addCanvas(key, cv);
  return { key, w: wTiles, h: hTiles };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
export function rg(ctx, x, y, r0, r1, stops, x1 = x, y1 = y) {
  const g = ctx.createRadialGradient(x, y, r0, x1, y1, r1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

export function fillStroke(ctx, fill, lw = 0.04, stroke = C.outline) {
  ctx.fillStyle = fill; ctx.fill();
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

export function shadow(ctx, cx, cy, rx, ry, a = 0.35) {
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1, ry / rx);
  ctx.fillStyle = rg(ctx, 0, 0, 0, rx, [[0, `rgba(10,18,50,${a})`], [0.7, `rgba(10,18,50,${a * 0.6})`], [1, 'rgba(10,18,50,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function glow(ctx, x, y, r, color = '255,207,122', a = 0.9) {
  ctx.fillStyle = rg(ctx, x, y, 0, r, [[0, `rgba(${color},${a})`], [0.35, `rgba(${color},${a * 0.45})`], [1, `rgba(${color},0)`]]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// Lớp tuyết phủ mềm trên một đường cong (blob trắng-xanh)
export function snowBlob(ctx, x, y, w, h, bumps = 4) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  const step = w / bumps;
  for (let i = 0; i < bumps; i++) {
    const bx = x + i * step;
    const hh = h * (0.75 + 0.25 * Math.sin(i * 2.3 + 1));
    ctx.quadraticCurveTo(bx + step * 0.1, y + h - hh * 1.5, bx + step * 0.5, y + h - hh);
    ctx.quadraticCurveTo(bx + step * 0.9, y + h - hh * 0.4, bx + step, y + h);
  }
  ctx.closePath();
  ctx.fillStyle = lg(ctx, 0, y, 0, y + h, [[0, '#ffffff'], [1, C.snowShade]]);
  ctx.fill();
}

export function star5(ctx, cx, cy, ro, ri, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? ri : ro, a = rot + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

export function bow(ctx, cx, cy, s, color = C.red, dark = C.redDark) {
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sx, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.bezierCurveTo(s * 0.9, -s * 0.9, s * 1.3, s * 0.1, s * 0.2, s * 0.25); ctx.closePath();
    ctx.fillStyle = lg(ctx, 0, -s, s, s * 0.3, [[0, color], [1, dark]]); ctx.fill();
    ctx.lineWidth = 0.025; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(cx, cy + s * 0.05, s * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 0.025; ctx.strokeStyle = C.outline; ctx.stroke();
}

// Hạt nhiễu nhẹ để bề mặt bớt phẳng (dùng cho tường, sàn, tuyết)
export function speckle(ctx, w, h, n, colors, rmin, rmax, seed = 1) {
  let a = seed;
  const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, rmin + rnd() * (rmax - rmin), 0, Math.PI * 2); ctx.fill();
  }
}
