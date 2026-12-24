// Bản đồ 1: Làng Giáng sinh (64 x 44 ô). Bố cục cố định; vật mồi và điểm ẩn sinh theo hạt giống.
import { createRng } from './rng.js';
import { finalizeMap } from './mapkit.js';

const W = 64, H = 44;

export function buildMap1(seed = 1) {
  const L = createRng(7); // bố cục rừng cố định
  const objects = [];
  const add = (kind, x, y, w, h, o = {}) => { const obj = { kind, x, y, w, h, sight: false, variant: 0, ...o }; objects.push(obj); return obj; };

  [[9, 10, 7, 4], [23, 7, 6, 4], [41, 8, 7, 4], [55, 13, 6, 4], [10, 31, 7, 4], [52, 31, 7, 4], [30, 37, 6, 3.6]]
    .forEach(([x, y, w, h], i) => add('house', x, y, w, h, { sight: true, variant: i % 4 }));
  add('bigtree', 32, 20, 2.6, 2.6, { sight: true });
  [[20, 16.5, 6, 0.4], [44, 16.5, 6, 0.4], [20, 27.5, 6, 0.4], [44, 27.5, 6, 0.4],
   [16.5, 22, 0.4, 5], [47.5, 22, 0.4, 5], [32, 11.5, 5, 0.4], [32, 29.5, 5, 0.4]].forEach(([x, y, w, h]) => add('fence', x, y, w, h));
  [[27, 15], [37, 15], [27, 25], [37, 25], [19, 20], [45, 20], [14, 17], [50, 17], [14, 27], [50, 26], [32, 33]]
    .forEach(([x, y]) => add('lamp', x, y, 0.6, 0.6));
  [[30, 23.5, 2, 0.9], [34, 16.5, 2, 0.9], [22, 33, 2, 0.9], [42, 35, 2, 0.9]].forEach(([x, y, w, h]) => add('bench', x, y, w, h));
  [[17, 15.2], [47, 25.5], [24, 12.5]].forEach(([x, y]) => add('mailbox', x, y, 0.6, 0.6));
  [[45, 22.5], [21, 23], [6, 26], [58, 34]].forEach(([x, y]) => add('snowman', x, y, 1.0, 1.0));
  [[27, 12], [37, 12], [20, 34], [44, 36], [58, 22], [7, 20], [32, 28], [16, 25], [49, 12], [5, 6]]
    .forEach(([x, y], i) => add('giftpile', x, y, 1.7, 1.2, { variant: i % 3 }));
  [[38, 24.2, 3.4, 1.5], [12, 40, 3.4, 1.5]].forEach(([x, y, w, h]) => add('sleighdeco', x, y, w, h, { variant: 0 }));

  const cluster = (cx, cy, n, spread) => {
    for (let i = 0; i < n; i++) {
      const a = L.range(0, Math.PI * 2), d = L.range(0, spread);
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
      if (objects.some((o) => o.kind === 'pine' && o.solid !== false && Math.hypot(o.x - x, o.y - y) < 1.6)) continue;
      add('pine', x, y, 1.0, 1.0, { sight: true, variant: L.int(0, 2), scale: L.range(0.9, 1.25) });
    }
  };
  [[5, 14, 6, 3], [60, 20, 7, 3.2], [5, 38, 6, 3], [60, 39, 6, 3], [22, 40, 5, 2.5], [44, 41, 5, 2.5],
   [17, 5, 5, 2.4], [49, 5, 5, 2.4], [36, 31, 3, 1.6], [26, 31, 3, 1.4], [56, 25, 4, 2], [8, 36, 3, 1.5]]
    .forEach(([x, y, n, s]) => cluster(x, y, n, s));

  // Rừng thông viền ngoài (chỉ trang trí)
  const fp = (x, y) => add('pine', x, y, 1, 1, { solid: false, variant: L.int(0, 2), scale: L.range(1.1, 1.6), forest: true });
  for (let row = 0; row < 2; row++) {
    for (let x = -1; x < W + 1; x += 1.45) {
      fp(x + L.range(-0.4, 0.4), 0.6 + row * 1.4 + L.range(-0.16, 0.16));
      fp(x + L.range(-0.4, 0.4), H - 0.4 - row * 1.4 + L.range(-0.16, 0.16));
    }
    for (let y = 2; y < H - 1; y += 1.5) {
      fp(0.5 + row * 1.2 + L.range(-0.16, 0.16), y + L.range(-0.4, 0.4));
      fp(W - 0.5 - row * 1.2 + L.range(-0.16, 0.16), y + L.range(-0.4, 0.4));
    }
  }

  return finalizeMap({
    id: 'lang', name: 'Làng Giáng sinh', theme: 'village', w: W, h: H,
    bounds: { minX: 2.4, maxX: W - 2.4, minY: 3.0, maxY: H - 2.6 },
    objects, santaSpawn: { x: 32, y: 24.4 },
    anchorKinds: ['house', 'giftpile', 'bigtree', 'bench', 'snowman', 'fence', 'pine', 'sleighdeco'],
    typesByKind: {
      giftpile: ['gift_red', 'gift_blue', 'gift_gold', 'sack', 'bear'],
      pine: ['tree', 'cane', 'star', 'wreath'],
      house: ['sock', 'bell', 'cane', 'bauble', 'wreath', 'candle'],
      bigtree: ['bauble', 'star', 'gift_gold', 'candle'],
      snowman: ['snowman', 'cane', 'bell'],
      sleighdeco: ['sleigh', 'sack', 'gift_red'],
      default: ['gift_red', 'cane', 'bell', 'sock', 'bear', 'candle'],
    },
    spawnArea: { x0: 8, x1: 56, y0: 8, y1: 38 },
  }, seed);
}
