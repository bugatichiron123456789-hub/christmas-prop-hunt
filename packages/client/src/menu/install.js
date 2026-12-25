// Nút "CÀI GAME" trên bản web máy tính: game cài thành ứng dụng (PWA) thì Chrome/Edge cho phép phát nhạc ngay khi mở, không cần bấm.
import { h } from './screens.js';

let deferred = null;
export function mountInstallButton(root) {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.matchMedia?.('(display-mode: fullscreen)').matches || window.navigator.standalone || window.Capacitor || window.__EMBED || !/^https?:$/.test(location.protocol);
  if (standalone) return;
  const btn = h('button', { class: 'm-install', type: 'button', hidden: '' }, '⬇ CÀI GAME', h('small', null, 'Cài xong, nhạc tự phát khi mở'));
  root.append(btn);
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; btn.hidden = false; });
  window.addEventListener('appinstalled', () => { deferred = null; btn.hidden = true; });
  btn.addEventListener('click', async () => {
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch { /* người chơi đóng hộp thoại */ }
    deferred = null; btn.hidden = true;
  });
}
