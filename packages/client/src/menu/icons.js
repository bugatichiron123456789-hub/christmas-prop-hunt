// Biểu tượng SVG dùng trong menu (vẽ bằng mã, nét dày, bóng đổ nhẹ).
const wrap = (inner, vb = '0 0 64 64') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
export const ICON = {
  play: wrap('<path d="M18 8 L18 56 L56 32 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>'),
  book: wrap('<path d="M8 12 Q22 8 32 14 Q42 8 56 12 V52 Q42 48 32 54 Q22 48 8 52 Z" fill="currentColor"/><path d="M32 14 V54" stroke="rgba(0,0,0,.35)" stroke-width="3"/><path d="M14 22 Q22 20 27 23 M14 30 Q22 28 27 31 M14 38 Q22 36 27 39 M37 23 Q42 20 50 22 M37 31 Q42 28 50 30 M37 39 Q42 36 50 38" stroke="rgba(0,0,0,.28)" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  gear: wrap('<path fill="currentColor" fill-rule="evenodd" d="M27 5h10l2 8 5 2 7-4 7 7-4 7 2 5 8 2v10l-8 2-2 5 4 7-7 7-7-4-5 2-2 8H27l-2-8-5-2-7 4-7-7 4-7-2-5-8-2V27l8-2 2-5-4-7 7-7 7 4 5-2zM32 22a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" transform="translate(2 2) scale(.9)"/>'),
  note: wrap('<path d="M24 10 L52 4 V40 a9 7 0 1 1-6-6.4 V16 L30 19.5 V48 a9 7 0 1 1-6-6.4Z" fill="currentColor"/>'),
  noteOff: wrap('<path d="M24 10 L52 4 V40 a9 7 0 1 1-6-6.4 V16 L30 19.5 V48 a9 7 0 1 1-6-6.4Z" fill="currentColor" opacity=".55"/><path d="M8 8 L56 58" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'),
  info: wrap('<circle cx="32" cy="32" r="26" fill="currentColor"/><circle cx="32" cy="18" r="4.2" fill="#3a1f0a"/><rect x="28" y="26" width="8" height="22" rx="3" fill="#3a1f0a"/>'),
  back: wrap('<path d="M40 8 L16 32 L40 56" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'),
  close: wrap('<path d="M12 12 L52 52 M52 12 L12 52" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>'),
  star: wrap('<path d="M32 4 L40 24 L62 25 L45 39 L51 60 L32 48 L13 60 L19 39 L2 25 L24 24 Z" fill="currentColor"/>'),
  clock: wrap('<circle cx="32" cy="34" r="24" fill="none" stroke="currentColor" stroke-width="7"/><path d="M32 20 V35 L42 41" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="26" y="4" width="12" height="7" rx="3" fill="currentColor"/>'),
  holly: wrap('<g fill="#2f8a3b" stroke="#17541f" stroke-width="2"><path d="M30 30 Q8 18 6 38 Q18 40 30 30Z"/><path d="M34 30 Q56 16 58 38 Q46 42 34 30Z"/></g><g fill="#d82430" stroke="#8a0f18" stroke-width="2"><circle cx="30" cy="34" r="6"/><circle cx="38" cy="34" r="6"/><circle cx="34" cy="42" r="6"/></g>'),
};
// Đường viền tuyết (làn sóng) dùng làm mũ tuyết cho nút/bảng; sinh một lần.
export function snowCapDataUri(width = 440, h = 36) {
  let d = `M0 ${h} L0 ${h * 0.55}`;
  let x = 0, i = 0;
  const seg = [46, 38, 54, 42, 60, 36, 48];
  while (x < width) {
    const w = Math.min(seg[i % seg.length], width - x), a = h * (0.2 + ((i * 37) % 5) * 0.07);
    d += ` Q ${x + w * 0.25} ${a - 6} ${x + w * 0.5} ${a} T ${x + w} ${h * 0.52}`;
    x += w; i++;
  }
  d += ` L${width} ${h} Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${h}" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd9f7"/></linearGradient></defs><path d="${d}" fill="url(#g)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
