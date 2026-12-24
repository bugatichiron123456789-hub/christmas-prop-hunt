// Lưới tìm đường A* cho AI (độ phân giải 0,5 ô).
import { circleHitsRects } from './geometry.js';

export function buildNav(map, radius = 0.5, cell = 0.5) {
  const cols = Math.ceil(map.w / cell), rows = Math.ceil(map.h / cell);
  const blocked = new Uint8Array(cols * rows);
  const b = map.bounds;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
      if (x < b.minX || x > b.maxX || y < b.minY || y > b.maxY || circleHitsRects(x, y, radius, map.solids)) {
        blocked[j * cols + i] = 1;
      }
    }
  }
  return { cols, rows, cell, blocked };
}

const idx = (nav, i, j) => j * nav.cols + i;
const toCell = (nav, v) => Math.floor(v / nav.cell);

function nearestFree(nav, i, j) {
  if (i >= 0 && j >= 0 && i < nav.cols && j < nav.rows && !nav.blocked[idx(nav, i, j)]) return [i, j];
  for (let r = 1; r < 12; r++) {
    for (let dj = -r; dj <= r; dj++) {
      for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= nav.cols || nj >= nav.rows) continue;
        if (!nav.blocked[idx(nav, ni, nj)]) return [ni, nj];
      }
    }
  }
  return null;
}

export function findPath(nav, sx, sy, gx, gy) {
  const s = nearestFree(nav, toCell(nav, sx), toCell(nav, sy));
  const g = nearestFree(nav, toCell(nav, gx), toCell(nav, gy));
  if (!s || !g) return null;
  const N = nav.cols * nav.rows;
  const gScore = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const open = []; // đống nhị phân [f, index]
  const push = (f, k) => {
    open.push([f, k]);
    let c = open.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (open[p][0] <= open[c][0]) break;
      [open[p], open[c]] = [open[c], open[p]];
      c = p;
    }
  };
  const pop = () => {
    const top = open[0], last = open.pop();
    if (open.length) {
      open[0] = last;
      let c = 0;
      for (;;) {
        const l = 2 * c + 1, r = l + 1;
        let m = c;
        if (l < open.length && open[l][0] < open[m][0]) m = l;
        if (r < open.length && open[r][0] < open[m][0]) m = r;
        if (m === c) break;
        [open[m], open[c]] = [open[c], open[m]];
        c = m;
      }
    }
    return top;
  };
  const sk = idx(nav, s[0], s[1]), gk = idx(nav, g[0], g[1]);
  gScore[sk] = 0;
  push(0, sk);
  const h = (i, j) => Math.hypot(i - g[0], j - g[1]);
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  while (open.length) {
    const [, k] = pop();
    if (closed[k]) continue;
    closed[k] = 1;
    if (k === gk) break;
    const ci = k % nav.cols, cj = (k / nav.cols) | 0;
    for (const [di, dj, c] of dirs) {
      const ni = ci + di, nj = cj + dj;
      if (ni < 0 || nj < 0 || ni >= nav.cols || nj >= nav.rows) continue;
      const nk = idx(nav, ni, nj);
      if (nav.blocked[nk] || closed[nk]) continue;
      if (di && dj && (nav.blocked[idx(nav, ci + di, cj)] || nav.blocked[idx(nav, ci, cj + dj)])) continue;
      const ng = gScore[k] + c;
      if (ng < gScore[nk]) {
        gScore[nk] = ng;
        came[nk] = k;
        push(ng + h(ni, nj), nk);
      }
    }
  }
  if (came[gk] === -1 && gk !== sk) return null;
  const pts = [];
  for (let k = gk; k !== -1; k = came[k]) {
    pts.push({ x: ((k % nav.cols) + 0.5) * nav.cell, y: (((k / nav.cols) | 0) + 0.5) * nav.cell });
  }
  pts.reverse();
  return smooth(nav, pts);
}

// Rút gọn đường đi: bỏ điểm trung gian nếu đi thẳng được.
function smooth(nav, pts) {
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  let a = 0;
  while (a < pts.length - 1) {
    let b = pts.length - 1;
    while (b > a + 1 && !straightFree(nav, pts[a], pts[b])) b--;
    out.push(pts[b]);
    a = b;
  }
  return out;
}

function straightFree(nav, p, q) {
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  const steps = Math.ceil(d / (nav.cell * 0.5));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const i = toCell(nav, p.x + (q.x - p.x) * t), j = toCell(nav, p.y + (q.y - p.y) * t);
    if (nav.blocked[idx(nav, i, j)]) return false;
  }
  return true;
}
