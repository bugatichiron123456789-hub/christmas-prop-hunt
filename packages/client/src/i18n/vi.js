// Chuỗi tiếng Việt. Mỗi luồng giữ phần của mình để không đè lên nhau:
//   game.vi.js  – luồng game (HUD, hướng dẫn trong trận, thông báo)
//   menu.vi.js  – luồng menu (khóa menu.*)
import { gameVi } from './game.vi.js';
import { menuVi } from './menu.vi.js';
export const vi = { ...gameVi, ...menuVi };
export const FOUNDER_LINE = 'NHÀ SÁNG LẬP: NGUYỄN QUANG MINH';
export const GAME_TITLE = 'CHRISTMAS PROP HUNT';
export const GAME_TITLE_VI = 'GIÁNG SINH – CUỘC SĂN ĐỒ VẬT';
