// Màn "CHẠM ĐỂ BẮT ĐẦU": trình duyệt chỉ cho phát tiếng sau một thao tác thật của người chơi, nên khi âm thanh bị chặn,
// game hiện màn chào này; người chơi chạm một lần là vào thẳng menu và nhạc vang lên ngay. Nơi nào cho tự phát (APK, trình mở trong ZIP, ứng dụng đã cài) thì không hiện.
import { audio } from '../audio/audio.js';
import { menuMusic } from './music.js';
import { settings } from '../settings.js';
import { IMG } from './config.js';
import { h } from './screens.js';
import { FOUNDER_LINE, GAME_TITLE_VI } from '../i18n/vi.js';

export function mountSplash(root) {
  if (!settings.get().musicOn) return; // người chơi đã tắt nhạc: không cần chặn
  let el = null;
  const show = () => {
    if (el || audio.ctx?.state === 'running') return;
    el = h('div', { class: 'm-splash', role: 'button', tabindex: '0', 'aria-label': 'Chạm để bắt đầu', style: `--plate:url(${IMG.plate})` },
      h('img', { class: 'santa', src: IMG.santa, alt: '', draggable: 'false' }),
      h('img', { src: IMG.logo, alt: '', draggable: 'false' }),
      h('div', { class: 'vn' }, GAME_TITLE_VI),
      h('div', { class: 'tap' }, 'CHẠM ĐỂ BẮT ĐẦU'),
      h('div', { class: 'sub' }, '♫ Bật âm thanh để nghe nhạc Giáng sinh'),
      h('div', { class: 'who' }, FOUNDER_LINE));
    root.append(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const go = () => {
      ['click', 'touchend', 'keydown'].forEach((t) => window.removeEventListener(t, go, true));
      audio.unlock(); audio.ctx?.resume?.().catch(() => {}); menuMusic.play();
      el.classList.remove('on'); el.classList.add('out'); setTimeout(() => el.remove(), 450);
    };
    ['click', 'touchend', 'keydown'].forEach((t) => window.addEventListener(t, go, true));
  };
  // Thử phát ngay; chỉ khi thật sự bị chặn mới hiện màn chạm.
  try { audio.unlock(); audio.ctx?.resume?.().catch(() => {}); } catch { /* không có âm thanh */ }
  const check = () => { if (audio.ctx?.state !== 'running') show(); };
  setTimeout(check, 700);
}
