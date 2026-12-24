import '@fontsource/baloo-2/vietnamese-600.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/vietnamese-800.css';
import '@fontsource/baloo-2/latin-800.css';
import '@fontsource/nunito/vietnamese-600.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/vietnamese-800.css';
import '@fontsource/nunito/latin-800.css';
import { mountMenu } from './menu/index.js';

// 1) Menu (HTML/CSS/Canvas) hiện ngay, 2) động cơ game (Phaser) nạp sau, báo 'san-sang' qua GameBridge.
mountMenu(document.getElementById('ui'));
import('./game/boot.js').then((m) => { window.__game = m.bootGame(document.getElementById('game')); });

// PWA: lưu toàn bộ game vào bộ nhớ máy để chơi khi tắt mạng (chỉ chạy trên http/https, bỏ qua nếu không hỗ trợ).
if (import.meta.env.PROD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
