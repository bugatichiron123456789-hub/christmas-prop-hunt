// Cấu hình tài nguyên và bố cục của menu. Đổi tệp ảnh ở đây (hoặc thả tệp mới cùng tên vào public/assets/menu/img).
import { embed } from '../embed.js';
export const BASE = import.meta.env.BASE_URL || './';
export const asset = (p) => embed(`${BASE}assets/menu/${p}`);
// Ảnh do luồng hình ảnh giao nằm ở assets/art/… (thả đúng tên tệp là tự được dùng, không cần sửa mã).
const artImg = (p) => embed(`${BASE}assets/art/${p}`);
export const VERSION = '0.1.0';

// Không gian "tấm nền" (ảnh nền ngang gốc).
export const PW = 1672, PH = 941;

export const IMG = {
  plate: asset('img/nen_lang.webp'),
  logo: asset('img/logo.webp'),
  santa: asset('img/santa.webp'),
  snowHead: asset('img/nguoituyet_dau.webp'),
  snowBody: asset('img/nguoituyet_than.webp'),
};
// Ảnh tùy chọn do luồng đồ họa giao sau; nếu tệp có thì dùng, không có thì dùng bản dựng từ nền.
export const OPTIONAL = {
  plateMobile: artImg('menu/menu-background-mobile.webp'),
  modeSanta: artImg('menu/mode-santa-hunt.webp'),
  modeProp: artImg('menu/mode-prop-escape.webp'),
  mapVillage: artImg('menu/map-christmas-village.webp'),
  mapWorkshop: artImg('menu/map-toy-workshop.webp'),
  badges: artImg('menu/difficulty-badges.png'),
  resultSanta: artImg('results/result-santa-victory.webp'),
  resultProp: artImg('results/result-prop-victory.webp'),
};
// Vị trí và kích thước các lớp trong không gian tấm nền.
export const SPR = {
  santa: { x: 69, y: 344, w: 481, h: 568 },
  snowHead: { x: 1325, y: 493, w: 116, h: 137 },
  snowBody: { x: 1301, y: 596, w: 151, h: 165 },
  logo: { w: 880, h: 395 },
};
export const MUSIC = { id: 'jingle-bells', m4a: asset('audio/jingle_bells.m4a'), mp3: asset('audio/jingle_bells.mp3') };
export const GLOW_URL = asset('glow.json');
