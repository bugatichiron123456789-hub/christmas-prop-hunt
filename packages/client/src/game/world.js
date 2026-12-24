// Dựng cảnh bản đồ (nền, vật thể, ánh sáng, khói) từ dữ liệu bản đồ của core.
import Phaser from 'phaser';
import { VILLAGE_ROADS } from './art/village.js';
import { WALL_H } from './art/workshop.js';

export const T = 96; // pixel thế giới trên mỗi ô

export function buildWorld(scene, map, meta, quality) {
  const w = { objs: [], lights: [], emitters: [], belts: [], gears: [], anim: [] };
  const low = quality === 'low';
  const add = (o) => { w.objs.push(o); return o; };
  const img = (key, x, y, ox = 0.5, oy = 1) => add(scene.add.image(x * T, y * T, key).setOrigin(ox, oy));
  const size = (o, wt, ht) => o.setDisplaySize(wt * T, ht * T);
  const light = (x, y, scale, alpha, color = 0xffd08a, flick = 1, key = 'fx_glow') => {
    const g = add(scene.add.image(x * T, y * T, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(90000 + y).setTint(color));
    g.setDisplaySize(scale * T, scale * T); g.setAlpha(alpha);
    w.lights.push({ g, base: alpha, flick, ph: Math.random() * 6.28, sp: 1.5 + Math.random() * 2.5 });
    return g;
  };

  if (map.theme === 'village') village(scene, map, meta, w, { img, size, light, add, low });
  else workshop(scene, map, meta, w, { img, size, light, add, low });
  w.nightTint = map.theme === 'village' ? 0xc4cffa : 0xf6e6d2;
  return w;
}

function village(scene, map, meta, w, { img, size, light, add, low }) {
  const gt = add(scene.add.tileSprite(-6 * T, -6 * T, (map.w + 12) * T, (map.h + 12) * T, 'ground_snow').setOrigin(0, 0).setDepth(-10000));
  const tex = scene.textures.get('ground_snow').getSourceImage();
  gt.setTileScale((6 * T) / tex.width, (6 * T) / tex.height);
  // đường tuyết nén
  const g = add(scene.add.graphics().setDepth(-9000));
  for (const line of VILLAGE_ROADS) {
    const pts = line.map(([x, y]) => new Phaser.Math.Vector2(x * T, y * T));
    const curve = new Phaser.Curves.Spline(pts);
    for (const [lw, col, al] of [[3.6, 0x9db1dd, 0.28], [3.0, 0xb9c8ea, 0.4], [2.2, 0xdde7fa, 0.55]]) {
      g.lineStyle(lw * T * 0.5, col, al); curve.draw(g, 64);
    }
  }
  // quảng trường tròn quanh cây thông lớn
  g.fillStyle(0x9db1dd, 0.28); g.fillCircle(32 * T, 20.5 * T, 8.2 * T);
  g.fillStyle(0xdde7fa, 0.45); g.fillCircle(32 * T, 20.5 * T, 7.4 * T);
  g.lineStyle(T * 0.12, 0xffffff, 0.35); g.strokeCircle(32 * T, 20.5 * T, 7.4 * T);

  const sh = (x, y, wt, ht, a = 1) => { const s = add(scene.add.image(x * T, y * T, 'fx_shadow').setDepth(-8000 + y)); s.setDisplaySize(wt * T, ht * T); s.setAlpha(a); return s; };

  for (const o of map.objects) {
    const y1 = o.y + o.h / 2;
    switch (o.kind) {
      case 'house': {
        const key = `house_${o.w}_${o.h}_${o.variant}`, m = meta.houses.get(key);
        const s = img(key, o.x, y1 + 0.05).setDepth(y1 * T); size(s, m.W, m.H);
        const ox = o.x - m.W / 2, oy = y1 + 0.05 - m.H;
        m.windows.forEach((wd) => light(ox + wd.x, oy + wd.y, wd.r * 2.2, 0.5, 0xffc766, 0.18));
        if (!low) m.lights.forEach((l, i) => { if (i % 2 === 0) light(ox + l.x, oy + l.y, 0.9, 0.55, Phaser.Display.Color.HexStringToColor(l.c).color, 0.6, 'fx_glow_white'); });
        if (!low && scene.add.particles) {
          const em = add(scene.add.particles(0, 0, 'fx_smoke', {
            x: (ox + m.chimney.x) * T, y: (oy + m.chimney.y) * T, lifespan: 4200, frequency: 650, quantity: 1,
            speedY: { min: -28, max: -18 }, speedX: { min: 4, max: 16 }, scale: { start: 0.35 * T / 96, end: 1.5 * T / 96 }, alpha: { start: 0.5, end: 0 }, rotate: { min: 0, max: 360 },
          }).setDepth(y1 * T + 5));
          w.emitters.push(em);
        }
        break;
      }
      case 'pine': {
        const v = o.variant, s = img(`pine_${v}`, o.x, o.forest ? o.y + 0.3 : y1 + 0.1);
        const sc = o.scale || 1; size(s, 1.9 * sc, 3.3 * sc);
        s.setDepth((o.forest ? o.y + 0.3 : y1) * T);
        if (o.forest) s.setTint(0xcdd8ff);
        break;
      }
      case 'bigtree': {
        const s = img('bigtree', o.x, y1 + 0.55).setDepth(y1 * T); size(s, meta.bigtree.W, meta.bigtree.H);
        const ox = o.x - meta.bigtree.W / 2, oy = y1 + 0.55 - meta.bigtree.H;
        light(o.x, y1 - 2.8, 11, 0.38, 0xffd27a, 0.1);
        const n = low ? 10 : 34;
        meta.bigtree.lights.slice(0, n).forEach((l, i) => light(ox + l.x, oy + l.y, 0.8, 0.8, Phaser.Display.Color.HexStringToColor(l.c).color, 0.8, 'fx_glow_white'));
        break;
      }
      case 'fence': {
        const horiz = o.w >= o.h, len = horiz ? o.w : o.h;
        const n = Math.max(2, Math.round(len / 1.3) + 1);
        if (horiz) { const r = add(scene.add.tileSprite(o.x * T, (o.y + 0.5) * T, o.w * T, 0.5 * T, 'fence_rail').setOrigin(0.5, 1).setDepth((o.y + 0.2) * T)); r.setTileScale(T / scene.textures.get('fence_rail').getSourceImage().width, T / scene.textures.get('fence_rail').getSourceImage().width); }
        for (let i = 0; i < n; i++) {
          const t = n === 1 ? 0.5 : i / (n - 1);
          const px = horiz ? o.x - o.w / 2 + t * o.w : o.x, py = horiz ? o.y + 0.5 : o.y - o.h / 2 + t * o.h + 0.5;
          const s = img('fence_post', px, py + 0.1).setDepth(py * T); size(s, 0.62, 1.5);
          if (!horiz && i < n - 1) { const my = py + (o.h / (n - 1)) / 2; const r2 = img('fence_rail', px, my + 0.1).setDepth(my * T - 1); size(r2, 0.14, o.h / (n - 1)).setAngle(0); r2.setCrop(); }
        }
        break;
      }
      case 'lamp': {
        const s = img('lamp', o.x, y1 + 0.12).setDepth(y1 * T); size(s, 1.4, 3.8);
        light(o.x, y1 + 0.12 - 3.05, 5.2, 0.55, 0xffc766, 0.1);
        light(o.x, y1 + 0.2, 7.5, 0.22, 0xffc766, 0.05).setDepth(-7000);
        break;
      }
      case 'bench': { const s = img('bench', o.x, y1 + 0.15).setDepth(y1 * T); size(s, 2.6, 1.7); break; }
      case 'mailbox': { const s = img('mailbox', o.x, y1 + 0.1).setDepth(y1 * T); size(s, 1.0, 1.6); break; }
      case 'snowman': { const s = img('snowman_big', o.x, y1 + 0.2).setDepth(y1 * T); size(s, 2.4, 3.2); break; }
      case 'giftpile': { const s = img(`giftpile_${o.variant}`, o.x, y1 + 0.2).setDepth(y1 * T); size(s, 2.8, 2.3); break; }
      case 'sleighdeco': { const s = img('sleighdeco', o.x, y1 + 0.3).setDepth(y1 * T); size(s, 4.4, 3.2); break; }
      default: break;
    }
  }
  // chim sẻ ánh sáng lấp lánh trên tuyết là hiệu ứng nhẹ: bỏ qua ở máy yếu
  void sh;
}

function workshop(scene, map, meta, w, { img, size, light, add, low }) {
  const ft = add(scene.add.tileSprite(0, 0, map.w * T, map.h * T, 'floor_wood').setOrigin(0, 0).setDepth(-10000));
  const tex = scene.textures.get('floor_wood').getSourceImage();
  ft.setTileScale((6 * T) / tex.width, (6 * T) / tex.height);
  // thảm đỏ giữa xưởng
  const g = add(scene.add.graphics().setDepth(-9000));
  g.fillStyle(0x7a1020, 0.85); g.fillRoundedRect(22 * T, 13.5 * T, 12 * T, 13 * T, 0.6 * T);
  g.lineStyle(0.12 * T, 0xffc94a, 0.9); g.strokeRoundedRect(22.4 * T, 13.9 * T, 11.2 * T, 12.2 * T, 0.4 * T);
  g.lineStyle(0.06 * T, 0xffc94a, 0.6); g.strokeRoundedRect(23 * T, 14.5 * T, 10 * T, 11 * T, 0.3 * T);
  // thảm cửa
  g.fillStyle(0x2a5a3a, 0.7); g.fillRoundedRect(16.5 * T, 15 * T, 5 * T, 8 * T, 0.3 * T); g.fillRoundedRect(34.5 * T, 17 * T, 5 * T, 7 * T, 0.3 * T);
  const shad = add(scene.add.graphics().setDepth(-8500));
  for (const o of map.objects) {
    const y1 = o.y + o.h / 2;
    switch (o.kind) {
      case 'wall': {
        const x0 = o.x - o.w / 2, yTop = o.y - o.h / 2;
        const bottomWall = o.y > map.h - 3 && o.w > 20;
        const hs = bottomWall ? 0.8 : WALL_H;
        const capY = yTop - hs, face = add(scene.add.tileSprite(x0 * T, y1 * T, o.w * T, hs * T, 'wall_face').setOrigin(0, 1).setDepth(y1 * T));
        const ft2 = scene.textures.get('wall_face').getSourceImage();
        face.setTileScale((4 * T) / ft2.width, (WALL_H * T) / ft2.height);
        if (bottomWall) face.setTilePosition(0, ft2.height - (hs * T) / ((WALL_H * T) / ft2.height));
        else if (o.w > o.h) face.setTilePosition(0, 0);
        const cap = add(scene.add.tileSprite(x0 * T, capY * T, o.w * T, o.h * T, 'wall_cap').setOrigin(0, 0).setDepth(y1 * T + 1));
        const ct = scene.textures.get('wall_cap').getSourceImage(); cap.setTileScale((2 * T) / ct.width, T / ct.height);
        break;
      }
      case 'shelf': { const s = img(`shelf_${o.w}_${o.h}_${o.variant}`, o.x, y1).setDepth(y1 * T); size(s, o.w, o.h + 2.4); break; }
      case 'crate': { const s = img(`crate_${o.w}_${o.h}_${o.variant}`, o.x, y1).setDepth(y1 * T); size(s, o.w, o.h + 1.5); break; }
      case 'workbench': { const s = img(`bench_${o.w}_${o.h}`, o.x, y1).setDepth(y1 * T); size(s, o.w, o.h + 1.0); break; }
      case 'toybox': { const s = img('toybox', o.x, y1).setDepth(y1 * T); size(s, 2.0, 2.3); break; }
      case 'machine': {
        const s = img('machine', o.x, y1).setDepth(y1 * T); size(s, 2.4, 2.4 + 2.6);
        const gear = add(scene.add.image(o.x * T, (y1 - 2.6 - o.h / 2) * T, 'gear').setDepth(y1 * T + 2)); gear.setDisplaySize(1.0 * T, 1.0 * T); w.gears.push({ g: gear, sp: 0.8 });
        light(o.x, y1 - 1.9, 2.8, 0.35, 0x7dff9a, 0.4);
        break;
      }
      case 'conveyor': {
        const x0 = o.x - o.w / 2, hs = 0.9;
        const face = add(scene.add.tileSprite(x0 * T, y1 * T, o.w * T, hs * T, 'conv_face').setOrigin(0, 1).setDepth(y1 * T));
        const ft3 = scene.textures.get('conv_face').getSourceImage(); face.setTileScale((2 * T) / ft3.width, (hs * T) / ft3.height);
        const top = add(scene.add.tileSprite(x0 * T, (o.y - o.h / 2 - hs) * T, o.w * T, o.h * T, 'belt_top').setOrigin(0, 0).setDepth(y1 * T + 1));
        const bt = scene.textures.get('belt_top').getSourceImage(); top.setTileScale((2 * T) / bt.width, (1.6 * T) / bt.height);
        w.belts.push({ t: top, sp: 0.55, px: (2 * T) / bt.width });
        // quà chạy trên băng chuyền
        const colors = [0xd8283b, 0x2e6fd6, 0x2f9150, 0xffc94a];
        for (let i = 0; i < 5; i++) {
          const key = `prop_${['gift_red', 'gift_blue', 'gift_gold', 'bear', 'sleigh'][i % 5]}`;
          const it = add(scene.add.image(0, 0, key).setOrigin(0.5, 0.9).setDepth(y1 * T + 2)); it.setDisplaySize(1.0 * T, 1.13 * T);
          w.anim.push({ it, x0: x0 + 0.4, len: o.w - 0.8, y: o.y - hs, off: i / 5, sp: 0.55 * 1.0, colors });
        }
        break;
      }
      case 'giftpile': { const s = img(`giftpile_${o.variant}`, o.x, y1 + 0.2).setDepth(y1 * T); size(s, 2.8, 2.3); break; }
      case 'xtree': {
        const s = img('xtree', o.x, y1 + 0.35).setDepth(y1 * T); size(s, meta.bigtree.W, meta.bigtree.H);
        const ox = o.x - meta.bigtree.W / 2, oy = y1 + 0.35 - meta.bigtree.H;
        light(o.x, y1 - 1.8, 8, 0.4, 0xffd27a, 0.1);
        meta.bigtree.lights.slice(0, low ? 8 : 24).forEach((l) => light(ox + l.x, oy + l.y, 0.7, 0.8, Phaser.Display.Color.HexStringToColor(l.c).color, 0.8, 'fx_glow_white'));
        break;
      }
      case 'hanglamp': light(o.x, o.y, 14, 0.28, 0xffc766, 0.08); light(o.x, o.y + 12, 16, 0.12, 0xffc766, 0.05).setDepth(-7000); break;
      default: break;
    }
  }
  [[14, 14], [28, 14], [42, 14], [14, 30], [28, 30], [42, 30], [10, 20], [46, 20]].forEach(([x, y]) => light(x, y, 12, 0.14, 0xffc766, 0.05).setDepth(-7000));
  // đèn sưởi bên tường phải
  void shad;
}

export function updateWorld(w, t, dt, quality) {
  for (const l of w.lights) {
    const f = 1 - l.flick * 0.5 + l.flick * 0.5 * Math.sin(t * l.sp + l.ph);
    l.g.setAlpha(l.base * (0.75 + 0.25 * f));
  }
  for (const b of w.belts) b.t.tilePositionX -= b.sp * dt * 96 * 0.0 + 0; // vị trí cập nhật bên dưới
  for (const b of w.belts) b.t.tilePositionX = (t * b.sp * 96) / b.px % (1e6);
  for (const g of w.gears) g.g.rotation += g.sp * dt;
  for (const a of w.anim) {
    const p = ((t * a.sp / a.len) + a.off) % 1;
    a.it.setPosition((a.x0 + p * a.len) * 96, a.y * 96 + 0.1 * 96);
    a.it.setScale(0.62 * (96 / 112) * 1.0);
  }
}
