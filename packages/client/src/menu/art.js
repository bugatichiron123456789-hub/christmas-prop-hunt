// Hình minh họa cho thẻ chọn chế độ / bản đồ / độ khó / kết quả.
// Ưu tiên ảnh do luồng đồ họa giao (OPTIONAL). Nếu chưa có tệp thì dựng tạm từ ảnh nền làng (xem ghi chú trong báo cáo).
import { PW, PH, IMG, OPTIONAL, SPR } from './config.js';

const mk = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };

// Cắt một vùng của nền làng: rect = [x, y, w, h] trong tọa độ tấm nền; sprites = ['santa'] ...
function crop(rect, sprites = []) {
  const [cx, cy, cw, ch] = rect;
  const box = mk('div', 'm-illus'); box.style.aspectRatio = `${cw} / ${ch}`;
  const inner = mk('div', 'm-illus-in', box);
  Object.assign(inner.style, { width: `${(PW / cw) * 100}%`, left: `${(-cx / cw) * 100}%`, top: `${(-cy / ch) * 100}%`, aspectRatio: `${PW} / ${PH}` });
  const p = mk('img', 'p', inner); p.src = IMG.plate; p.alt = ''; p.draggable = false;
  const place = (src, b) => { const i = mk('img', 's', inner); i.src = src; i.alt = ''; i.draggable = false; Object.assign(i.style, { left: `${(b.x / PW) * 100}%`, top: `${(b.y / PH) * 100}%`, width: `${(b.w / PW) * 100}%` }); };
  sprites.forEach((s) => { if (s === 'santa') place(IMG.santa, SPR.santa); if (s === 'snow') { place(IMG.snowHead, SPR.snowHead); place(IMG.snowBody, SPR.snowBody); } });
  return box;
}
// Nếu có tệp ảnh do luồng đồ họa giao thì thay vào.
function withOptional(box, url, fit = 'cover') {
  const probe = new Image();
  probe.onload = () => { box.innerHTML = ''; box.style.aspectRatio = `${probe.naturalWidth} / ${probe.naturalHeight}`; const i = mk('img', 'full', box); i.src = url; i.alt = ''; i.draggable = false; i.style.objectFit = fit; };
  probe.src = url; return box;
}
export const art = {
  modeSanta: () => withOptional(crop([0, 170, 640, 771], ['santa']), OPTIONAL.modeSanta),
  modeProp: () => withOptional(crop([1190, 375, 480, 566], []), OPTIONAL.modeProp),
  mapVillage: () => withOptional(crop([300, 200, 1020, 640], []), OPTIONAL.mapVillage),
  mapWorkshop: () => withOptional(workshopInterim(), OPTIONAL.mapWorkshop),
  resultSanta: () => OPTIONAL.resultSanta, resultProp: () => OPTIONAL.resultProp,
};

// TẠM THỜI: hình xưởng đồ chơi vẽ bằng SVG cho tới khi có ảnh "map-toy-workshop.webp" từ luồng đồ họa.
function workshopInterim() {
  const box = mk('div', 'm-illus'); box.style.aspectRatio = '1020 / 640';
  box.innerHTML = `<svg viewBox="0 0 1020 640" preserveAspectRatio="xMidYMid slice" class="full">
  <defs><linearGradient id="wk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2f14"/><stop offset="1" stop-color="#2c1408"/></linearGradient>
  <radialGradient id="wg" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1020" height="640" fill="url(#wk)"/><rect y="430" width="1020" height="210" fill="#7b4a22"/>
  <g stroke="#3a1c0a" stroke-width="3" opacity=".5">${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${440 + i * 24} H1020"/>`).join('')}</g>
  <g fill="#8a5a2c" stroke="#3a1c0a" stroke-width="5"><rect x="40" y="90" width="260" height="290" rx="6"/><rect x="720" y="90" width="260" height="290" rx="6"/></g>
  <g fill="#c98a45" stroke="#3a1c0a" stroke-width="4"><rect x="40" y="150" width="260" height="14"/><rect x="40" y="240" width="260" height="14"/><rect x="40" y="330" width="260" height="14"/><rect x="720" y="150" width="260" height="14"/><rect x="720" y="240" width="260" height="14"/><rect x="720" y="330" width="260" height="14"/></g>
  <g stroke="#3a1c0a" stroke-width="3"><rect x="60" y="100" width="46" height="50" fill="#d6303a"/><rect x="118" y="112" width="40" height="38" fill="#2f8a3b"/><rect x="172" y="96" width="54" height="54" fill="#f0b73a"/><rect x="238" y="110" width="42" height="40" fill="#3a63c4"/><rect x="62" y="190" width="54" height="50" fill="#2f8a3b"/><rect x="130" y="196" width="44" height="44" fill="#d6303a"/><rect x="190" y="184" width="50" height="56" fill="#f0b73a"/><rect x="742" y="102" width="50" height="48" fill="#f0b73a"/><rect x="806" y="108" width="46" height="42" fill="#d6303a"/><rect x="868" y="96" width="56" height="54" fill="#2f8a3b"/><rect x="742" y="196" width="44" height="44" fill="#3a63c4"/><rect x="800" y="186" width="52" height="54" fill="#d6303a"/></g>
  <g><rect x="330" y="420" width="360" height="58" rx="10" fill="#3b3f4a" stroke="#14161b" stroke-width="5"/><g fill="#555a66">${Array.from({ length: 12 }, (_, i) => `<circle cx="${352 + i * 30}" cy="449" r="9"/>`).join('')}</g>
  <rect x="372" y="372" width="56" height="48" fill="#d6303a" stroke="#3a1c0a" stroke-width="4"/><rect x="470" y="380" width="46" height="40" fill="#2f8a3b" stroke="#3a1c0a" stroke-width="4"/><rect x="566" y="368" width="58" height="52" fill="#f0b73a" stroke="#3a1c0a" stroke-width="4"/></g>
  <rect x="440" y="120" width="140" height="190" rx="12" fill="#6e7380" stroke="#14161b" stroke-width="6"/><circle cx="510" cy="190" r="34" fill="#f0b73a" stroke="#14161b" stroke-width="5"/><rect x="470" y="250" width="80" height="30" fill="#d6303a" stroke="#14161b" stroke-width="4"/>
  <ellipse cx="510" cy="330" rx="520" ry="260" fill="url(#wg)"/>
  <g stroke="#2a1306" stroke-width="3"><rect x="380" y="530" width="260" height="22" rx="6" fill="#9a6230"/><rect x="396" y="552" width="14" height="58" fill="#7b4a22"/><rect x="610" y="552" width="14" height="58" fill="#7b4a22"/></g>
  <g fill="#ffd36b"><circle cx="150" cy="40" r="7"/><circle cx="260" cy="30" r="7"/><circle cx="380" cy="44" r="7"/><circle cx="500" cy="30" r="7"/><circle cx="620" cy="44" r="7"/><circle cx="740" cy="30" r="7"/><circle cx="860" cy="44" r="7"/></g></svg>`;
  return box;
}
// Huy hiệu độ khó: nếu có tệp "difficulty-badges.png" (3 huy hiệu xếp ngang) thì cắt dùng; không thì vẽ tạm bằng SVG.
export function badge(level) {
  const box = mk('div', 'm-badge');
  const faces = {
    easy: '<path d="M20 36 Q26 40 32 36 M40 36 Q46 40 52 36" stroke="#4a2a14" stroke-width="3" fill="none" stroke-linecap="round"/><text x="52" y="22" font-size="11" fill="#cfe3ff" font-family="Baloo 2">z</text>',
    normal: '<circle cx="26" cy="35" r="3.2" fill="#2a1608"/><circle cx="46" cy="35" r="3.2" fill="#2a1608"/><path d="M26 47 Q36 56 46 47" stroke="#8a2b2b" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
    hard: '<circle cx="26" cy="35" r="3.2" fill="#2a1608"/><circle cx="46" cy="35" r="3.2" fill="#2a1608"/><path d="M22 29 L31 32 M50 29 L41 32" stroke="#4a2a14" stroke-width="3" stroke-linecap="round"/><path d="M28 48 Q38 52 46 46" stroke="#8a2b2b" stroke-width="3" fill="none" stroke-linecap="round"/><g><circle cx="52" cy="40" r="9" fill="rgba(180,220,255,.5)" stroke="#d9a62b" stroke-width="3"/><path d="M58 47 L66 56" stroke="#d9a62b" stroke-width="4" stroke-linecap="round"/></g>',
  };
  const ring = { easy: '#6db3ff', normal: '#ffd24a', hard: '#ff6b5e' }[level];
  box.innerHTML = `<svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="33" fill="${ring}"/><circle cx="36" cy="36" r="28" fill="#12206b"/>
  <path d="M10 30 Q36 -6 62 30 L56 34 Q36 20 16 34Z" fill="#d82430"/><circle cx="12" cy="30" r="6" fill="#fff"/><path d="M12 30 Q36 18 60 30 L60 36 Q36 26 12 36Z" fill="#fff"/>
  <ellipse cx="36" cy="40" rx="17" ry="15" fill="#f6c4a0"/><path d="M19 42 Q36 78 53 42 Q50 62 36 64 Q22 62 19 42Z" fill="#fff"/><ellipse cx="36" cy="43" rx="5" ry="3.4" fill="#ee8a76"/>${faces[level]}</svg>`;
  const probe = new Image();
  probe.onload = () => {
    const idx = { easy: 0, normal: 1, hard: 2 }[level];
    box.innerHTML = ''; box.classList.add('sheet');
    box.style.backgroundImage = `url(${OPTIONAL.badges})`; box.style.backgroundSize = '300% 100%'; box.style.backgroundPosition = `${idx * 50}% 0`;
  };
  probe.src = OPTIONAL.badges; return box;
}
