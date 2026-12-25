// ĐIỂM VÀO CỦA MENU (luồng menu). Gắn vào #ui, nằm trên canvas game. Nối với trận đấu chỉ qua GameBridge.
import './menu.css';
import { GameBridge } from '../bridge.js';
import { audio } from '../audio/audio.js';
import { settings } from '../settings.js';
import { vi, FOUNDER_LINE, GAME_TITLE, GAME_TITLE_VI } from '../i18n/vi.js';
import { IMG, OPTIONAL, SPR, VERSION } from './config.js';
import { ICON, snowCapDataUri } from './icons.js';
import { createScene } from './scene.js';
import { createScreens, h, t, woodBtn, panel, settingsPanel } from './screens.js';
import { registerMenuSfx, sfx } from './sfx.js';
import { menuMusic } from './music.js';
import { quality } from './quality.js';
import { mountInstallButton } from './install.js';
import { mountSplash } from './splash.js';

const DIFF = { easy: 'de', normal: 'thuong', hard: 'kho' };

export function mountMenu(root) {
  root.classList.add('m-root');
  root.style.setProperty('--snowcap', snowCapDataUri());
  root.style.setProperty('--logo-mask', `url(${new URL(IMG.logo, document.baseURI).href})`);
  registerMenuSfx();
  const scene = createScene(root);
  const ui = scene.uiLayer;
  const overlay = h('div', { class: 'm-overlay' }); root.append(overlay);
  mountInstallButton(root);

  // ---------- tiêu đề ----------
  const logo = h('div', { class: 'm-logo', role: 'img', 'aria-label': `${GAME_TITLE} – ${GAME_TITLE_VI}` },
    h('img', { src: IMG.logo, alt: '', draggable: 'false' }), h('div', { class: 'shine' }),
    h('div', { class: 'tx', html: `<svg viewBox="0 0 880 395" aria-hidden="true"><defs>
      <linearGradient id="gSub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".55" stop-color="#ffd23c"/><stop offset="1" stop-color="#f5a414"/></linearGradient>
      <linearGradient id="gFou" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3dfb4"/></linearGradient>
      <path id="arc" d="M 222,324 Q 482,288 756,328"/></defs>
      <text class="sub" font-size="41"><textPath href="#arc" startOffset="50%" text-anchor="middle" textLength="520" lengthAdjust="spacingAndGlyphs">${GAME_TITLE_VI}</textPath></text>
      <text class="fou" x="470" y="371" text-anchor="middle" font-size="25" textLength="372" lengthAdjust="spacingAndGlyphs">${FOUNDER_LINE}</text></svg>` }),
    h('h1', { class: 'sr' }, `${GAME_TITLE} – ${GAME_TITLE_VI}`), h('p', { class: 'sr' }, FOUNDER_LINE));
  ui.append(logo);

  // ---------- nút chính ----------
  const screens = createScreens(overlay, { startMatch, onClosed: () => root.classList.remove('has-screen') });
  const mainBtn = (label, color, icon, onClick, cls = '') => {
    const b = woodBtn(label, color, onClick, { icon, cls: `main ${cls}` }); return b;
  };
  const menu = h('nav', { class: 'm-menu', 'aria-label': 'Menu chính' },
    mainBtn(t('menu.play'), 'red', 'play', () => { audio.unlock(); sfx('menu.open'); root.classList.add('has-screen'); screens.open('mode'); }, 'big'),
    mainBtn(t('menu.howto'), 'brown', 'book', () => { sfx('menu.open'); root.classList.add('has-screen'); screens.open('howto'); }),
    mainBtn(t('menu.settings'), 'purple', 'gear', () => { sfx('menu.open'); root.classList.add('has-screen'); screens.open('settings'); }));
  ui.append(menu);
  const info = h('button', { class: 'm-info', type: 'button', 'aria-label': t('menu.info'), html: ICON.info, onclick: () => { sfx('menu.open'); root.classList.add('has-screen'); screens.open('about'); } });
  ui.append(info);

  // ---------- bảng nhạc ----------
  const s0 = settings.get();
  const vol = h('input', { type: 'range', class: 'm-range', min: 0, max: 1, step: 0.05, value: s0.musicVol, 'aria-label': t('menu.music.volume') });
  const paintVol = () => vol.style.setProperty('--p', `${vol.value * 100}%`); paintVol();
  vol.addEventListener('input', () => { paintVol(); settings.set({ musicVol: +vol.value }); });
  const eq = h('span', { class: 'eq', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
  const noteBtn = h('button', { class: 'm-note', type: 'button', 'aria-pressed': String(!!s0.musicOn) });
  const hint = h('div', { class: 'm-musichint' }, t('menu.music.hint'));
  const paintNote = () => { const on = settings.get().musicOn; noteBtn.innerHTML = on ? ICON.note : ICON.noteOff; noteBtn.setAttribute('aria-pressed', String(on)); noteBtn.setAttribute('aria-label', on ? t('menu.music.off') : t('menu.music.on')); hint.hidden = !on || audio.ctx?.state === 'running'; };
  noteBtn.addEventListener('click', () => {
    audio.unlock(); const on = !settings.get().musicOn; settings.set({ musicOn: on }); sfx('menu.click');
    on ? menuMusic.play() : menuMusic.stop(0.3); paintNote();
  });
  const musicPanel = h('div', { class: 'm-music' }, noteBtn, h('div', { class: 'name' }, h('span', null, '♫ ', t('menu.music.name').toUpperCase()), eq), vol);
  ui.append(musicPanel, hint); paintNote();
  menuMusic.onState((p) => eq.classList.toggle('playing', p));
  settings.onChange((st, patch) => { if ('musicOn' in patch) { paintNote(); vol.value = st.musicVol; paintVol(); } if ('musicVol' in patch) { vol.value = st.musicVol; paintVol(); } });

  // Âm thanh chỉ mở sau thao tác đầu tiên của người chơi (quy định của trình duyệt).
  const unlockOnce = () => { audio.unlock(); paintNote(); if (menuActive) menuMusic.play(); root.removeEventListener('pointerdown', unlockOnce, true); window.removeEventListener('keydown', unlockOnce, true); };
  root.addEventListener('pointerdown', unlockOnce, true); window.addEventListener('keydown', unlockOnce, true);

  // ---------- trạng thái hiện/ẩn menu ----------
  let menuActive = true;
  function showMenu() { menuActive = true; root.classList.remove('m-hidden', 'leaving'); scene.on(); scene.refreshQuality(); if (audio.unlocked) menuMusic.play(); }
  function hideMenu() { menuActive = false; root.classList.add('m-hidden'); root.classList.remove('leaving'); scene.off(); menuMusic.stop(0.4); screens.closeAll(); }
  // Thử phát nhạc ngay khi mở menu (APK/EXE cho phép tự phát; trình duyệt chặn thì nhạc đã xếp lịch và tự vang lên ở lần chạm đầu tiên).
  try { audio.unlock(); menuMusic.play(); audio.ctx?.addEventListener('statechange', paintNote); } catch (e) { /* chờ người chơi chạm */ }
  mountSplash(root);
  scene.on(); scene.refreshQuality();
  quality.onChange(() => scene.refreshQuality());
  document.addEventListener('visibilitychange', () => { if (!menuActive) return; if (document.hidden) menuMusic.stop(0.2); else if (audio.unlocked) menuMusic.play(); });

  // ---------- vào trận ----------
  let waiting = null;
  function startMatch(sel) {
    audio.unlock(); sfx('menu.start');
    settings.set({ mode: sel.mode, mapId: sel.map, difficulty: sel.diff, bots: sel.bots, duration: sel.time });
    const opts = { vaiTro: sel.mode === 'santa' ? 'santa' : 'dovat', banDo: sel.map === 'village' ? 'lang' : 'xuong', doKho: DIFF[sel.diff], soBot: sel.bots, thoiGian: sel.time };
    root.classList.add('leaving');
    const go = () => { if (!GameBridge.batDau(opts)) { root.classList.remove('leaving'); } };
    if (GameBridge.sanSang) setTimeout(go, 280);
    else { overlay.append(h('div', { class: 'm-loading' }, t('menu.loading'))); waiting = GameBridge.on('san-sang', () => { waiting?.(); overlay.querySelector('.m-loading')?.remove(); go(); }); }
  }
  GameBridge.on('bat-dau', () => { hidePause(); hideResult(); hideMenu(); });
  GameBridge.on('ve-menu', () => { hidePause(); hideResult(); showMenu(); });

  // ---------- tạm dừng ----------
  const pauseRoot = h('div', { class: 'm-pause', hidden: true }); root.append(pauseRoot);
  const pauseScreens = createScreens(pauseRoot, {});
  function showPause() {
    if (pauseRoot.hidden === false && pauseScreens.isOpen) return;
    pauseRoot.hidden = false; audio.unlock();
    const p = panel(t('menu.pause.title'));
    const col = h('div', { class: 'pause-btns' },
      woodBtn(t('menu.pause.resume'), 'green', () => GameBridge.tiepTuc(), { icon: 'play', cls: 'big' }),
      woodBtn(t('menu.pause.restart'), 'blue', () => GameBridge.choiLai()),
      woodBtn(t('menu.pause.settings'), 'purple', () => { pauseScreens.show(settingsPanel(() => { pauseScreens.show(buildPause()); })); }, { icon: 'gear' }),
      woodBtn(t('menu.pause.quit'), 'red', () => GameBridge.veMenu()));
    p.body.append(col); pauseScreens.show(p.el);
    function buildPause() { const q = panel(t('menu.pause.title')); q.body.append(col); return q.el; }
    sfx('menu.open');
  }
  function hidePause() { pauseRoot.hidden = true; pauseRoot.querySelectorAll('.m-screen').forEach((n) => n.remove()); pauseRoot.classList.remove('open'); }
  GameBridge.on('tam-dung', showPause);
  GameBridge.on('tiep-tuc', hidePause);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!pauseRoot.hidden) { /* Esc đóng bảng cài đặt trong tạm dừng: để người chơi bấm nút */ } else if (screens.isOpen) screens.back(); } });

  // ---------- kết quả ----------
  const resultRoot = h('div', { class: 'm-result', hidden: true }); root.append(resultRoot);
  let confettiStop = null;
  function hideResult() { resultRoot.hidden = true; resultRoot.replaceChildren(); confettiStop?.(); confettiStop = null; }
  GameBridge.on('ket-thuc', (r) => showResult(r || {}));
  function showResult(r) {
    hideResult(); hidePause(); resultRoot.hidden = false; audio.unlock();
    const youWon = !!r.thang, winner = r.nguoiThang === 'santa' ? 'santa' : 'props';
    const mm = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.round((s || 0) % 60)).padStart(2, '0')}`;
    const bg = h('div', { class: `res-bg ${winner}` });
    const probe = new Image(); const url = winner === 'santa' ? OPTIONAL.resultSanta : OPTIONAL.resultProp;
    probe.onload = () => { bg.style.backgroundImage = `url(${url})`; bg.classList.add('art'); }; probe.src = url;
    bg.append(h('img', { class: 'rb-plate', src: IMG.plate, alt: '' }));
    if (winner === 'santa') bg.append(h('img', { class: 'rb-char santa', src: IMG.santa, alt: '' }));
    /* đồ vật thắng: người tuyết đã có sẵn trong ảnh nền, không vẽ thêm */
    const cvs = h('canvas', { class: 'res-confetti' });
    const stat = (label, val) => h('div', { class: 'rs' }, h('b', null, val), h('span', null, label));
    const card = h('div', { class: 'res-card' },
      h('div', { class: 'res-cap' }),
      h('h2', { class: `res-title ${winner}` }, t(winner === 'santa' ? 'menu.result.santaWins' : 'menu.result.propsWin')),
      h('p', { class: `res-sub ${youWon ? 'won' : 'lost'}` }, t(youWon ? 'menu.result.youWon' : 'menu.result.youLost')),
      h('div', { class: 'res-stats' }, stat(t('menu.result.time'), mm(r.thoiGian)), stat(t('menu.result.captures'), r.soLanBat ?? 0), stat(t('menu.result.survivors'), `${r.soSongSot ?? 0}/${r.tongDoVat ?? 0}`), stat(t('menu.result.score'), r.diem ?? 0)),
      (r.thanhTich && r.thanhTich.length) ? h('div', { class: 'res-ach' }, h('h4', null, t('menu.result.achievements')), h('ul', null, r.thanhTich.map((x) => h('li', null, x)))) : null,
      h('div', { class: 'res-btns' }, woodBtn(t('menu.result.again'), 'green', () => { hideResult(); GameBridge.choiLai(); }, { icon: 'play' }), woodBtn(t('menu.result.menu'), 'brown', () => { hideResult(); GameBridge.veMenu(); })));
    resultRoot.append(bg, cvs, card);
    sfx(youWon ? 'menu.win' : 'menu.lose');
    if (!quality.reduceMotion) confettiStop = confetti(cvs, winner === 'santa' ? ['#d82430', '#ffd23c', '#fff', '#2f8a3b'] : ['#ffd23c', '#4aa8ff', '#ff7ab0', '#7be07b', '#fff']);
  }
  // Pháo giấy nhẹ, tự dừng sau vài giây.
  function confetti(cv, colors) {
    const dpr = Math.min(devicePixelRatio || 1, 1.5); const ctx = cv.getContext('2d'); let W = 0, H = 0, raf = 0, stop = false;
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }; size();
    const n = quality.level === 'low' ? 40 : 90; const ps = Array.from({ length: n }, () => ({ x: Math.random() * W, y: -Math.random() * H, w: 6 + Math.random() * 8, h: 10 + Math.random() * 10, v: 90 + Math.random() * 120, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: colors[(Math.random() * colors.length) | 0], sw: Math.random() * 6 }));
    let last = performance.now(), t0 = last;
    const f = (now) => { if (stop) return; raf = requestAnimationFrame(f); const dt = Math.min(0.05, (now - last) / 1000); last = now; ctx.clearRect(0, 0, W, H); const fade = Math.max(0, 1 - Math.max(0, now - t0 - 5000) / 2500);
      if (fade <= 0) { stop = true; ctx.clearRect(0, 0, W, H); return; }
      for (const p of ps) { p.y += p.v * dt; p.x += Math.sin(p.sw += dt * 2) * 30 * dt; p.r += p.vr * dt; if (p.y > H + 20) p.y = -20; ctx.save(); ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); } };
    raf = requestAnimationFrame(f); return () => { stop = true; cancelAnimationFrame(raf); };
  }

  // Mở nhanh theo địa chỉ để kiểm thử (#man=mode|howto|settings|...). Không ảnh hưởng người chơi.
  const hash = location.hash.replace('#', '');
  if (hash.startsWith('man=')) setTimeout(() => { root.classList.add('has-screen'); screens.open(hash.slice(4)); }, 300);
  return { showMenu, hideMenu, scene, screens, showResult, showPause };
}
