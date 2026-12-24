// Bản đồ 2: Xưởng đồ chơi của Santa (56 x 40 ô): 3 khu (đóng gói, băng chuyền, kho quà) nối bằng cửa.
import { finalizeMap } from './mapkit.js';

const W = 56, H = 40;

export function buildMap2(seed = 1) {
  const objects = [];
  const add = (kind, x, y, w, h, o = {}) => { objects.push({ kind, x, y, w, h, sight: false, variant: 0, ...o }); };
  const wall = (x, y, w, h) => add('wall', x, y, w, h, { sight: true });

  // Tường ngoài và tường ngăn (có cửa)
  wall(W / 2, 1, W, 2); wall(W / 2, H - 1, W, 2); wall(1, H / 2, 2, H); wall(W - 1, H / 2, 2, H);
  wall(19, 8.5, 0.8, 13); wall(19, 31, 0.8, 16);   // cửa trái-giữa: y 15..23
  wall(37, 9.5, 0.8, 15); wall(37, 31.5, 0.8, 15); // cửa giữa-phải: y 17..24

  // Khu trái: đóng gói và bàn làm việc
  [[5.8, 6, 5, 1.3], [12.8, 6, 5, 1.3], [5.8, 11, 5, 1.3], [12.8, 11, 5, 1.3]].forEach(([x, y, w, h], i) => add('shelf', x, y, w, h, { sight: true, variant: i % 3 }));
  [[6, 26, 5, 1.6], [13, 26, 5, 1.6]].forEach(([x, y, w, h]) => add('workbench', x, y, w, h));
  [[4.2, 34, 2.2, 2.2], [7.2, 34.6, 2, 2], [15, 34, 2.6, 2], [15, 19, 2, 2]].forEach(([x, y, w, h], i) => add('crate', x, y, w, h, { sight: true, variant: i % 2 }));
  add('giftpile', 10, 31, 1.7, 1.2, { variant: 1 });
  add('toybox', 10, 17.5, 1.8, 1.2);

  // Khu giữa: băng chuyền, máy móc, cây thông
  add('conveyor', 28, 9.5, 12, 1.6); add('conveyor', 28, 30.5, 12, 1.6);
  [[21.6, 9.5], [34.4, 9.5], [21.6, 30.5], [34.4, 30.5]].forEach(([x, y]) => add('machine', x, y, 2.2, 2.4, { sight: true }));
  add('xtree', 28, 20, 2.6, 2.6, { sight: true });
  [[23, 16.5, 1.8, 1.8], [33, 24, 1.8, 1.8], [24, 25.5, 1.6, 1.6], [32.5, 15.5, 1.6, 1.6]].forEach(([x, y, w, h]) => add('crate', x, y, w, h, { sight: true, variant: 1 }));
  [[26, 14.5], [30, 26]].forEach(([x, y]) => add('giftpile', x, y, 1.7, 1.2, { variant: 2 }));

  // Khu phải: kho quà
  [[42.5, 6, 5, 1.3], [49.5, 6, 5, 1.3], [42.5, 11, 5, 1.3], [49.5, 11, 5, 1.3]].forEach(([x, y, w, h], i) => add('shelf', x, y, w, h, { sight: true, variant: (i + 1) % 3 }));
  [[42, 28, 1.7, 1.2], [49, 28, 1.7, 1.2], [46, 33, 1.7, 1.2], [52, 22, 1.7, 1.2]].forEach(([x, y, w, h], i) => add('giftpile', x, y, w, h, { variant: i % 3 }));
  [[52, 34.5, 2.4, 2.2], [41, 35, 2.2, 2.2], [47, 19.5, 2, 2]].forEach(([x, y, w, h], i) => add('crate', x, y, w, h, { sight: true, variant: i % 2 }));
  add('workbench', 47, 24, 5, 1.6);
  add('machine', 53, 17, 2.2, 2.4, { sight: true });
  [[14, 3.6], [28, 3.6], [42, 3.6]].forEach(([x, y]) => add('hanglamp', x, y, 0.1, 0.1, { solid: false }));

  return finalizeMap({
    id: 'xuong', name: 'Xưởng đồ chơi của Santa', theme: 'workshop', w: W, h: H,
    bounds: { minX: 2.6, maxX: W - 2.6, minY: 3.1, maxY: H - 2.6 },
    objects, santaSpawn: { x: 28, y: 24.4 },
    anchorKinds: ['shelf', 'workbench', 'crate', 'giftpile', 'machine', 'conveyor', 'xtree', 'toybox'],
    typesByKind: {
      shelf: ['bear', 'sleigh', 'gift_blue', 'star', 'bauble'],
      workbench: ['candle', 'bell', 'bear', 'sock'],
      crate: ['gift_gold', 'sack', 'gift_red', 'wreath'],
      giftpile: ['gift_red', 'gift_blue', 'gift_gold', 'sack'],
      machine: ['bell', 'bauble', 'star'],
      conveyor: ['gift_blue', 'gift_red', 'bear', 'sleigh'],
      xtree: ['bauble', 'star', 'tree'],
      default: ['gift_red', 'bear', 'bell', 'candle'],
    },
    spawnArea: { x0: 5, x1: 51, y0: 6, y1: 35 },
  }, seed);
}
