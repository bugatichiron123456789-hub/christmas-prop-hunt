// Hình học 2D: va chạm hình tròn với hình chữ nhật, tia nhìn.
export function resolveCircle(pos, r, rects, bounds) {
  let { x, y } = pos;
  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      const hx = b.w / 2, hy = b.h / 2;
      const cx = Math.max(b.x - hx, Math.min(x, b.x + hx));
      const cy = Math.max(b.y - hy, Math.min(y, b.y + hy));
      let dx = x - cx, dy = y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 < r * r) {
        if (d2 > 1e-9) {
          const d = Math.sqrt(d2);
          x += (dx / d) * (r - d);
          y += (dy / d) * (r - d);
        } else {
          // tâm nằm trong hình chữ nhật: đẩy ra cạnh gần nhất
          const ox = hx - Math.abs(x - b.x), oy = hy - Math.abs(y - b.y);
          if (ox < oy) x += (x >= b.x ? 1 : -1) * (ox + r);
          else y += (y >= b.y ? 1 : -1) * (oy + r);
        }
      }
    }
  }
  x = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  y = Math.max(bounds.minY, Math.min(bounds.maxY, y));
  return { x, y };
}

export function circleHitsRects(x, y, r, rects) {
  for (let i = 0; i < rects.length; i++) {
    const b = rects[i];
    const cx = Math.max(b.x - b.w / 2, Math.min(x, b.x + b.w / 2));
    const cy = Math.max(b.y - b.h / 2, Math.min(y, b.y + b.h / 2));
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

// Đoạn thẳng (x1,y1)-(x2,y2) có cắt hình chữ nhật không (phương pháp slab).
export function segmentHitsRect(x1, y1, x2, y2, b) {
  const minX = b.x - b.w / 2, maxX = b.x + b.w / 2;
  const minY = b.y - b.h / 2, maxY = b.y + b.h / 2;
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - minX, maxX - x1, y1 - minY, maxY - y1];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-12) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return true;
}

export function lineOfSight(x1, y1, x2, y2, sightRects) {
  for (let i = 0; i < sightRects.length; i++) {
    if (segmentHitsRect(x1, y1, x2, y2, sightRects[i])) return false;
  }
  return true;
}

export const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
