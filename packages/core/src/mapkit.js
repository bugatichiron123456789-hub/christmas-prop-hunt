// Bộ dựng bản đồ dùng chung: từ danh sách vật thể cố định, sinh điểm ẩn, vật mồi và điểm xuất phát.
import { createRng } from './rng.js';
import { PROP_TYPES } from './config.js';
import { circleHitsRects, dist } from './geometry.js';
import { buildNav, findPath } from './nav.js';

// def: { id, name, w, h, objects[], bounds, santaSpawn, anchorKinds[], typesByKind{}, spawnArea:{x0,x1,y0,y1} }
export function finalizeMap(def, seed = 1) {
  const rng = createRng(seed ^ 0x9e3779b9);
  const { w: W, h: H, bounds, objects } = def;
  objects.forEach((o, i) => { o.id = i + 1; if (o.solid === undefined) o.solid = true; });
  const solids = objects.filter((o) => o.solid);
  const sightRects = objects.filter((o) => o.solid && o.sight);
  const map = { id: def.id, name: def.name, theme: def.theme, w: W, h: H, bounds, objects, solids, sightRects, santaSpawn: def.santaSpawn };
  const nav = buildNav(map, 0.5);
  map.nav = nav;

  const free = (x, y, r = 0.7) =>
    x > bounds.minX && x < bounds.maxX && y > bounds.minY && y < bounds.maxY && !circleHitsRects(x, y, r, solids);
  const sp0 = def.santaSpawn;
  const reachable = (x, y) => !!findPath(nav, sp0.x, sp0.y, x, y);

  // --- Điểm ẩn quanh các vật thể lớn ---
  const candidates = [];
  for (const o of objects) {
    if (!o.solid || !def.anchorKinds.includes(o.kind)) continue;
    const ox = o.w / 2 + 1.0, oy = o.h / 2 + 1.0;
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      candidates.push({ x: o.x + sx * ox, y: o.y + sy * oy, kind: o.kind });
    }
  }
  const spots = [];
  for (const c of rng.shuffle(candidates)) {
    if (!free(c.x, c.y, 0.7)) continue;
    if (spots.some((s) => dist(s.x, s.y, c.x, c.y) < 3.0)) continue;
    if (dist(c.x, c.y, sp0.x, sp0.y) < 4) continue;
    if (!reachable(c.x, c.y)) continue;
    const types = def.typesByKind[c.kind] || def.typesByKind.default;
    spots.push({ id: spots.length, x: c.x, y: c.y, type: rng.pick(types) });
    if (spots.length >= 64) break;
  }

  // --- Vật mồi (cũng là mẫu để đổi dạng) ---
  const decoys = [];
  for (const s of spots) {
    if (!rng.chance(0.85)) continue;
    const n = rng.int(1, 2);
    for (let k = 0; k < n; k++) {
      const a = rng.range(0, Math.PI * 2), d = rng.range(1.1, 1.7);
      const x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d;
      if (!free(x, y, 0.5)) continue;
      decoys.push({ id: decoys.length + 1, x, y, type: k === 0 ? s.type : rng.pick(PROP_TYPES), phase: rng.next() });
    }
  }

  // --- Điểm xuất phát của đồ vật ---
  const a = def.spawnArea, spawnPts = [];
  for (let y = a.y0; y <= a.y1; y += 3.0) {
    for (let x = a.x0; x <= a.x1; x += 3.4) {
      const px = x + rng.range(-0.8, 0.8), py = y + rng.range(-0.8, 0.8);
      if (free(px, py, 0.8) && dist(px, py, sp0.x, sp0.y) > 6 && reachable(px, py)) spawnPts.push({ x: px, y: py });
    }
  }
  return { ...map, spots, decoys, propSpawns: rng.shuffle(spawnPts), seed };
}
