// Cảnh nền của menu: ảnh làng + các lớp chuyển động (Santa, người tuyết, ánh sáng, khói, tuyết).
// Bố cục thích ứng thật: ngang (nền 16:9), dọc (cắt một dải nền, dựng lại tiêu đề/nút), ngang thấp (điện thoại xoay ngang).
import { PW, PH, IMG, OPTIONAL, SPR } from './config.js';
import { createSnow } from './snow.js';
import { createFx } from './fx.js';
import { quality } from './quality.js';

const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
const img = (src, cls, parent, alt = '') => { const i = new Image(); i.src = src; i.alt = alt; i.draggable = false; i.decoding = 'async'; if (cls) i.className = cls; if (parent) parent.appendChild(i); return i; };
const sprite = (cls, parent, src, box) => { const w = el('div', `m-spr ${cls}`, parent); Object.assign(w.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }); const i = img(src, '', w); return { w, i }; };

export const PORTRAIT_W = 540;      // bề rộng không gian dọc
export const PORTRAIT_X = 70;       // dải nền lấy từ x=70 (Santa nằm trọn)

export function createScene(root) {
  const stage = el('div', 'm-stage', root);
  const backdrop = el('div', 'm-backdrop', stage);
  const bdImg = img(IMG.plate, '', backdrop);
  const world = el('div', 'm-world', stage);
  const sky = el('div', 'm-sky', world);                  // chỉ hiện ở bố cục dọc
  const moon = el('div', 'm-moon', sky);
  const wrap = el('div', 'm-plate', world);               // mọi lớp theo tọa độ tấm nền
  const plate = img(IMG.plate, 'm-plate-img', wrap);
  const fxCanvas = el('canvas', 'm-fx', wrap);
  const sSantaBox = sprite('m-santa', wrap, IMG.santa, SPR.santa);
  const eyes = el('div', 'm-eyes', sSantaBox.w);
  const lid1 = el('i', 'm-lid l1', eyes); const lid2 = el('i', 'm-lid l2', eyes);
  const sHead = sprite('m-sn-head', wrap, IMG.snowHead, SPR.snowHead);
  const sBody = sprite('m-sn-body', wrap, IMG.snowBody, SPR.snowBody);
  // Sprite thứ tự: đầu nằm dưới thân (khăn che cổ).
  wrap.insertBefore(sHead.w, sBody.w);
  const uiLayer = el('div', 'm-ui', world);               // logo, nút, bảng nhạc... do menu thêm vào
  const snowCanvas = el('canvas', 'm-snowfall', stage);
  const snow = createSnow(snowCanvas);
  let fx = null; let layout = null; let enabled = false;
  createFx(fxCanvas).then((f) => { fx = f; if (enabled) fx.on(); });

  // Ảnh nền dọc/ngang tùy chọn do luồng đồ họa giao (nếu có tệp).
  const probe = new Image(); probe.onload = () => { layout?.mode === 'portrait' && applyMobilePlate(); }; probe.src = OPTIONAL.plateMobile;
  let mobilePlate = false; probe.addEventListener('load', () => { mobilePlate = true; });
  function applyMobilePlate() { /* hiện chưa dùng ảnh dọc riêng; giữ chỗ để thay khi có ảnh 02 */ }

  // Moon sprite (cắt tròn từ nền) dùng ở bố cục dọc
  moon.style.setProperty('--moon', `url(${IMG.plate})`);

  function computeLayout() {
    const vw = root.clientWidth || window.innerWidth, vh = root.clientHeight || window.innerHeight, ar = vw / vh;
    let mode, s, wx, wy, ww, wh;
    if (ar < 1.1) {
      mode = 'portrait'; s = vw / PORTRAIT_W; ww = PORTRAIT_W; wh = vh / s; wx = 0; wy = 0;
    } else {
      const cover = Math.max(vw / PW, vh / PH), contain = Math.min(vw / PW, vh / PH);
      const crop = 1 - contain / cover; // phần ảnh bị cắt nếu dùng cover
      s = crop <= 0.14 ? cover : contain; mode = (vh < 460 || (vw / vh) > 1.95) ? 'short' : 'land';
      ww = PW; wh = PH; wx = (vw - PW * s) / 2; wy = (vh - PH * s) / 2;
    }
    return { mode, s, wx, wy, ww, wh, vw, vh };
  }
  function relayout() {
    const L = computeLayout(); layout = L;
    root.dataset.layout = L.mode;
    world.style.width = `${L.ww}px`; world.style.height = `${L.wh}px`;
    world.style.transform = `translate(${L.wx}px,${L.wy}px) scale(${L.s})`;
    if (L.mode === 'portrait') { wrap.style.transform = `translate(${-PORTRAIT_X}px,${L.wh - PH}px)`; sky.style.height = `${L.wh - PH + 160}px`; }
    else { wrap.style.transform = 'none'; }
    root.style.setProperty('--s', L.s.toFixed(4));
    root.style.setProperty('--world-h', `${L.wh}px`);
    snowCanvas.style.width = '100%'; snowCanvas.style.height = '100%';
    if (enabled) snow.resize();
    uiLayer.dataset.layout = L.mode;
  }
  const ro = new ResizeObserver(relayout); ro.observe(root); relayout();

  // Chớp mắt Santa mỗi 3-6 giây.
  let blinkT = 0;
  function blinkLoop() {
    blinkT = setTimeout(() => {
      if (enabled && !quality.reduceMotion) { eyes.classList.add('blink'); setTimeout(() => eyes.classList.remove('blink'), 190); }
      blinkLoop();
    }, 3000 + Math.random() * 3200);
  }
  blinkLoop();

  return {
    stage, world, uiLayer, wrap, relayout,
    get layout() { return layout; },
    on() { enabled = true; stage.classList.remove('paused'); snow.on(); fx?.on(); },
    off() { enabled = false; stage.classList.add('paused'); snow.off(); fx?.off(); },
    refreshQuality() { snow.rebuild(); stage.classList.toggle('lowq', quality.level === 'low'); },
    snow,
  };
}
