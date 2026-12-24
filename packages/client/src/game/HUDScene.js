// Lớp giao diện trong trận: đồng hồ, vai trò, nút điều khiển cảm ứng, bàn phím, thông báo, tuyết, ánh sáng đêm.
import Phaser from 'phaser';
import { PHASE } from '@cph/core';
import { vi } from '../i18n/vi.js';
import { audio } from '../audio/audio.js';
import { settings } from '../settings.js';

const FONT = '"Baloo 2", "Nunito", sans-serif';

export class HUDScene extends Phaser.Scene {
  constructor() { super('HUD'); }

  init(data) {
    this.game2 = data.game;
    this.ctrl = { dx: 0, dy: 0, sprint: false, capture: false, interact: false, skill1: false, skill2: false };
    this.joy = { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 };
    this.btnHold = { sprint: false };
    this.toasts = []; this.slowFrames = 0; this.cut = false;
  }

  create() {
    this.game2.hud = this;
    const g2 = this.game2;
    this.dpr = this.game.registry.get('dpr') || 1;
    // --- lớp màu đêm, ánh sáng viền, tuyết ---
    this.tint = this.add.rectangle(0, 0, 10, 10, g2.world.nightTint).setOrigin(0).setDepth(0).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.vig = this.add.image(0, 0, 'ui_vignette').setOrigin(0).setDepth(1);
    this.makeSnow();
    // --- thành phần giao diện ---
    this.timerPill = this.add.image(0, 0, 'ui_pill').setDepth(10);
    this.timerText = this.add.text(0, 0, '4:00', { fontFamily: FONT, fontStyle: '800', color: '#fff7d6' }).setOrigin(0.5).setDepth(11);
    this.timerLabel = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '600', color: '#ffd36b' }).setOrigin(0.5).setDepth(11);
    this.rolePill = this.add.image(0, 0, 'ui_pill').setDepth(10).setOrigin(0, 0.5);
    this.roleText = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', color: '#fff' }).setOrigin(0, 0.5).setDepth(11);
    this.countPill = this.add.image(0, 0, 'ui_pill').setDepth(10).setOrigin(1, 0.5);
    this.countIcon = this.add.image(0, 0, 'prop_gift_red').setDepth(11);
    this.countText = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', color: '#fff7d6' }).setOrigin(0, 0.5).setDepth(11);
    this.pauseBtn = this.add.image(0, 0, this.textures.exists('ui_icon_pause') ? 'ui_icon_pause' : 'ui_btn_gold').setDepth(12).setInteractive({ useHandCursor: true });
    this.pauseIcon = this.add.graphics().setDepth(13);
    this.pauseBtn.on('pointerdown', () => { audio.sfx('click'); g2.pauseMatch(true); });
    this.prepShade = this.add.rectangle(0, 0, 10, 10, 0x050a24, 0.55).setOrigin(0).setDepth(20).setVisible(false);
    this.prepBig = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', color: '#ffe9a8', stroke: '#6a2a10', align: 'center' }).setOrigin(0.5).setDepth(21);
    this.prepSub = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '600', color: '#fff', align: 'center', stroke: '#101a40' }).setOrigin(0.5).setDepth(21);
    this.hintText = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '600', color: '#fff', stroke: '#101a40', align: 'center' }).setOrigin(0.5).setDepth(11);
    this.bannerText = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', color: '#fff2b0', stroke: '#7a1d10', align: 'center' }).setOrigin(0.5).setDepth(30).setAlpha(0);
    this.specText = this.add.text(0, 0, vi['game.spectate'], { fontFamily: FONT, fontStyle: '600', color: '#ffd36b', stroke: '#101a40' }).setOrigin(0.5, 0).setDepth(11).setVisible(false);
    this.stam = this.add.graphics().setDepth(12);
    this.zoomG = this.add.graphics().setDepth(12);
    const zb = (txt, dir) => { const t = this.add.text(0, 0, txt, { fontFamily: FONT, fontStyle: '800', color: '#fff7d6' }).setOrigin(0.5).setDepth(14).setInteractive({ useHandCursor: true }); t.on('pointerdown', () => { audio.unlock(); this.ctrl.zoom = dir; }); return t; };
    this.zoomIn = zb('+', 1); this.zoomOut = zb('−', -1);
    this.zoomLabel = this.add.text(0, 0, vi['game.zoom.label'], { fontFamily: FONT, fontStyle: '800', color: '#ffe9a8', stroke: '#101a40' }).setOrigin(0.5).setDepth(14);
    this.joyG = this.add.graphics().setDepth(12);
    this.makeButtons();
    this.setupInput();
    this.layout();
    this.scale.on('resize', () => this.layout());
    this.hintTimer = 8;
    this.events.once('shutdown', () => { this.scale.off('resize'); this.input.keyboard?.removeAllKeys(true); });
  }

  // ----- tuyết rơi nhiều lớp -----
  makeSnow() {
    this.snow?.forEach((e) => e.destroy());
    const w = this.scale.width, h = this.scale.height, U = this.U || this.dpr;
    const low = this.game2.quality === 'low';
    const layers = low ? [[0.9, 60, 90, 280]] : [[0.55, 40, 70, 150], [0.95, 70, 110, 240], [1.7, 110, 170, 520]];
    this.snow = layers.map(([sc, v0, v1, freq], i) => this.add.particles(0, 0, 'fx_snow', {
      x: { min: -40, max: w + 40 }, y: -10, lifespan: ((h + 40) / v0) * 1000 * 1.15,
      speedY: { min: v0 * U / this.dpr, max: v1 * U / this.dpr }, speedX: { min: -25 * U / this.dpr, max: 25 * U / this.dpr },
      scale: { min: sc * 0.12 * this.dpr, max: sc * 0.26 * this.dpr }, alpha: { min: 0.45 + i * 0.12, max: 0.9 }, frequency: freq * (w < 900 ? 1.2 : 1), quantity: 1,
      advance: 6000,
    }).setDepth(2 + i * 0.1));
  }

  // ----- nút điều khiển -----
  makeButtons() {
    const role = this.game2.me.role;
    const defs = role === 'santa'
      ? [{ id: 'capture', tex: 'ui_btn_red', icon: 'capture', label: vi['game.btn.capture'], size: 1, key: 'capture' },
         { id: 'sprint', tex: 'ui_btn_green', icon: 'sprint', label: vi['game.btn.sprint'], size: 0.74, hold: true },
         { id: 'skill1', tex: 'ui_btn_gold', icon: 'pulse', label: vi['game.btn.pulse'], size: 0.74, key: 'skill1' }]
      : [{ id: 'interact', tex: 'ui_btn_green', icon: 'scan', label: vi['game.btn.form'], size: 1, key: 'interact' },
         { id: 'skill1', tex: 'ui_btn_blue', icon: 'dash', label: vi['game.btn.dash'], size: 0.74, key: 'skill1' },
         { id: 'skill2', tex: 'ui_btn_gold', icon: 'lure', label: vi['game.btn.lure'], size: 0.74, key: 'skill2' }];
    this.buttons = defs.map((d, i) => {
      const img = this.add.image(0, 0, d.icon && this.textures.exists(`ui_icon_${d.icon}`) ? `ui_icon_${d.icon}` : d.tex).setDepth(12).setInteractive({ useHandCursor: true });
      const label = this.add.text(0, 0, d.label, { fontFamily: FONT, fontStyle: '800', color: '#fff', stroke: '#3a0a10', align: 'center' }).setOrigin(0.5).setDepth(13);
      const cd = this.add.graphics().setDepth(14);
      const cdText = this.add.text(0, 0, '', { fontFamily: FONT, fontStyle: '800', color: '#fff', stroke: '#101a40' }).setOrigin(0.5).setDepth(15);
      img.on('pointerdown', (p) => { audio.unlock(); this.press(d, true); this.tweens.add({ targets: img, scale: img.scale * 0.92, duration: 60, yoyo: true }); });
      img.on('pointerup', () => this.press(d, false)); img.on('pointerout', () => this.press(d, false));
      return { d, img, label, cd, cdText, idx: i };
    });
  }

  press(d, down) {
    if (d.hold) { this.btnHold[d.id] = down; return; }
    if (down) this.ctrl[d.key] = true;
  }

  setupInput() {
    const kb = this.input.keyboard;
    this.keys = kb.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D', up2: 'UP', down2: 'DOWN', left2: 'LEFT', right2: 'RIGHT',
      sprint: 'SHIFT', cap1: 'SPACE', cap2: 'F', cap3: 'J', int1: 'E', int2: 'K', s11: 'Q', s12: 'L', s21: 'R', s22: 'Z', esc: 'ESC', pause: 'P',
    }, true);
    kb.addCapture('UP,DOWN,LEFT,RIGHT,SPACE,SHIFT');
    this.input.addPointer(3);
    this.input.on('pointerdown', (p, over) => {
      if (over.length || this.joy.active) return;
      if (p.x > this.scale.width * 0.55) return;
      audio.unlock();
      this.joy = { active: true, id: p.id, ox: p.x, oy: p.y, x: p.x, y: p.y };
    });
    this.input.on('pointermove', (p) => { if (this.joy.active && p.id === this.joy.id) { this.joy.x = p.x; this.joy.y = p.y; } });
    const end = (p) => { if (this.joy.active && p.id === this.joy.id) this.joy.active = false; };
    this.input.on('pointerup', end); this.input.on('pointerupoutside', end);
    this.input.keyboard.on('keydown', () => audio.unlock());
  }

  layout() {
    const w = this.scale.width, h = this.scale.height, dpr = this.dpr;
    const cssMin = Math.min(w, h) / dpr;
    const U = dpr * Math.max(0.85, Math.min(1.35, cssMin / 420));
    this.U = U;
    const probe = this.safe();
    const sl = probe.l * dpr, sr = probe.r * dpr, st = probe.t * dpr, sb = probe.b * dpr;
    this.sa = { l: sl, r: sr, t: st, b: sb };
    this.tint.setSize(w, h); this.vig.setDisplaySize(w, h);
    this.prepShade.setSize(w, h);
    const fs = (n) => `${Math.round(n * U)}px`;
    const narrow = w / dpr < 560; this.narrow = narrow;
    const rowY = st + 30 * U, pr = 24 * U;
    const tw = narrow ? 118 : 170, rw = narrow ? 112 : 158, cw = narrow ? 104 : 140;
    this.timerPill.setPosition(w / 2, rowY).setDisplaySize(tw * U, 44 * U);
    this.timerText.setPosition(w / 2, rowY).setFontSize(fs(narrow ? 26 : 30)); this.timerLabel.setPosition(w / 2, rowY + 34 * U).setFontSize(fs(12));
    this.rolePill.setPosition(sl + 10 * U, rowY).setDisplaySize(rw * U, 40 * U);
    this.roleText.setPosition(sl + 26 * U, rowY).setFontSize(fs(narrow ? 16 : 20)).setText(this.game2.me.role === 'santa' ? vi['game.role.santa'] : vi['game.role.prop']);
    this.roleText.setColor(this.game2.me.role === 'santa' ? '#ff9aa2' : '#9bf0b4');
    this.pauseBtn.setPosition(w - sr - 10 * U - pr, rowY).setDisplaySize(pr * 2, pr * 2);
    if (this.pauseBtn.texture.key === 'ui_icon_pause') this.pauseIcon.clear(); else this.pauseIcon.clear().fillStyle(0xffffff, 1).fillRoundedRect(this.pauseBtn.x - 8 * U, this.pauseBtn.y - 9 * U, 5.5 * U, 18 * U, 2 * U).fillRoundedRect(this.pauseBtn.x + 2.5 * U, this.pauseBtn.y - 9 * U, 5.5 * U, 18 * U, 2 * U);
    const cx = narrow ? w - sr - 10 * U : this.pauseBtn.x - pr - 10 * U, cy = narrow ? rowY + 52 * U : rowY;
    this.countPill.setPosition(cx, cy).setDisplaySize(cw * U, 38 * U);
    this.countIcon.setPosition(cx - (cw - 24) * U, cy).setDisplaySize(30 * U, 34 * U);
    this.countText.setPosition(cx - (cw - 46) * U, cy).setFontSize(fs(narrow ? 19 : 22));
    // nút bên phải dưới
    const px = w - sr - 98 * U, py = h - sb - 108 * U;
    const pos = [[px, py, 56], [px - 112 * U, py + 22 * U, 42], [px + 6 * U, py - 112 * U, 42]];
    this.buttons.forEach((b, i) => {
      const [x, y, r] = pos[i]; const R = r * U;
      b.img.setPosition(x, y).setDisplaySize(R * 2, R * 2); b.img.setData('r', R);
      const ic = b.img.texture.key.startsWith('ui_icon'); b.label.setPosition(x, y + (ic ? R + 9 * U : 0)).setFontSize(fs(ic ? 13 : (r > 50 ? 20 : 12.5))).setWordWrapWidth(ic ? R * 3 : R * 1.7).setStroke('#101a40', ic ? 4 * U : 3 * U);
      b.cdText.setPosition(x, y).setFontSize(fs(r > 50 ? 26 : 20));
      b.cx = x; b.cy = y; b.R = R;
    });
    // nút thu phóng (giữa cạnh phải)
    const zx = w - sr - 24 * U, zy = h * 0.4;
    this.zoomPos = { x: zx, y: zy, r: 21 * U };
    this.zoomIn.setPosition(zx, zy - 40 * U).setFontSize(fs(34)).setStroke('#101a40', 4 * U).setPadding(10 * U);
    this.zoomOut.setPosition(zx, zy + 40 * U).setFontSize(fs(34)).setStroke('#101a40', 4 * U).setPadding(10 * U);
    this.zoomLabel.setOrigin(1, 0.5).setPosition(w - sr - 6 * U, zy - 74 * U).setFontSize(fs(10)).setStroke('#101a40', 3 * U);
    // joystick mặc định
    this.joyHome = { x: sl + 120 * U, y: h - sb - 112 * U };
    this.prepBig.setPosition(w / 2, h * 0.38).setFontSize(fs(84)).setStroke('#6a2a10', 8 * U);
    this.prepSub.setPosition(w / 2, h * 0.38 + 80 * U).setFontSize(fs(22)).setWordWrapWidth(w * 0.8).setStroke('#101a40', 5 * U);
    this.hintText.setPosition(w / 2, st + (narrow ? 125 : 104) * U).setFontSize(fs(18)).setWordWrapWidth(w * 0.7).setStroke('#101a40', 5 * U);
    this.bannerText.setPosition(w / 2, h * 0.4).setFontSize(fs(70)).setStroke('#7a1d10', 8 * U);
    this.specText.setPosition(w / 2, st + (narrow ? 150 : 84) * U).setFontSize(fs(18)).setStroke('#101a40', 4 * U);
    this.makeSnow();
  }

  safe() {
    if (!this.probeEl) {
      const el = document.createElement('div');
      el.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
      document.body.appendChild(el); this.probeEl = el;
      this.events.once('shutdown', () => el.remove());
    }
    const cs = getComputedStyle(this.probeEl);
    return { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
  }

  // ----- thông báo -----
  toast(text, kind = 'info') {
    const U = this.U, w = this.scale.width;
    const color = { good: '#c9ffd6', bad: '#ffc4c4', info: '#fff7d6' }[kind];
    const t = this.add.text(0, 0, text, { fontFamily: FONT, fontStyle: '800', color, stroke: '#101a40', align: 'center' }).setOrigin(0.5).setFontSize(`${Math.round(20 * U)}px`).setStroke('#101a40', 5 * U).setDepth(25);
    const o = { t, life: 2.6 };
    t.setPosition(w / 2, this.sa.t + (this.narrow ? 190 : 150) * U); t.setAlpha(0).setScale(0.8);
    this.tweens.add({ targets: t, alpha: 1, scale: 1, duration: 160, ease: 'Back.easeOut' });
    this.toasts.unshift(o);
    while (this.toasts.length > 3) { const old = this.toasts.pop(); old.t.destroy(); }
  }

  banner(text) {
    this.bannerText.setText(text).setAlpha(0).setScale(0.6);
    this.tweens.add({ targets: this.bannerText, alpha: 1, scale: 1, duration: 260, ease: 'Back.easeOut', yoyo: false });
    this.tweens.add({ targets: this.bannerText, alpha: 0, delay: 1400, duration: 500 });
  }

  setSpectate(v) { this.specText.setVisible(v); }

  // ----- vòng lặp -----
  update(time, delta) {
    const g = this.game2, st = g.hudState();
    if (!st) return;
    const dt = delta / 1000, U = this.U;
    // đồng hồ
    const left = st.phase === PHASE.PREP ? st.prepLeft : st.searchLeft;
    const mm = Math.floor(Math.max(0, left) / 60), ss = Math.floor(Math.max(0, left) % 60);
    this.timerText.setText(`${mm}:${String(ss).padStart(2, '0')}`);
    this.timerText.setColor(st.phase === PHASE.SEARCH && left <= 10 ? (Math.floor(time / 250) % 2 ? '#ff6b6b' : '#fff7d6') : '#fff7d6');
    this.timerLabel.setText(st.phase === PHASE.PREP ? vi['game.prep.count'] : '');
    this.countText.setText(`${st.alive}/${st.props}`);

    // chuẩn bị
    const prep = st.phase === PHASE.PREP;
    const santaWait = prep && st.role === 'santa';
    this.prepShade.setVisible(santaWait);
    this.prepBig.setVisible(prep && (santaWait || st.prepLeft < 6)).setText(String(Math.ceil(st.prepLeft)));
    this.prepSub.setVisible(prep).setText(st.role === 'santa' ? vi['game.prep.santa'] : vi['game.prep.prop']);
    this.prepSub.setPosition(this.scale.width / 2, santaWait ? this.scale.height * 0.38 + 80 * U : this.sa.t + (this.narrow ? 125 : 104) * U);
    if (!santaWait && prep) this.prepBig.setPosition(this.scale.width / 2, this.scale.height * 0.4).setAlpha(0.8);
    else this.prepBig.setAlpha(1).setPosition(this.scale.width / 2, this.scale.height * 0.38);
    // gợi ý đầu trận
    if (st.phase === PHASE.SEARCH && this.hintTimer > 0) { this.hintTimer -= dt; this.hintText.setVisible(true).setText(st.role === 'santa' ? vi['game.hint.santa'] : vi['game.hint.prop']).setAlpha(Math.min(1, this.hintTimer)); } else this.hintText.setVisible(false);

    this.drawZoom();
    this.readControls(st);
    this.drawButtons(st);
    this.drawJoystick();
    this.tickToasts(dt);
    // giảm hiệu ứng nếu máy yếu
    if (!this.cut && g.fps && g.fps < 34 && st.phase !== PHASE.ENDED) { this.slowFrames += dt; if (this.slowFrames > 4) { this.cut = true; this.snow?.slice(0, -1).forEach((e) => e.stop()); } } else if (g.fps >= 34) this.slowFrames = 0;
  }

  readControls(st) {
    const k = this.keys, c = this.ctrl;
    let dx = 0, dy = 0;
    if (k.left.isDown || k.left2.isDown) dx -= 1; if (k.right.isDown || k.right2.isDown) dx += 1;
    if (k.up.isDown || k.up2.isDown) dy -= 1; if (k.down.isDown || k.down2.isDown) dy += 1;
    if (this.joy.active) {
      const R = 58 * this.U; let jx = (this.joy.x - this.joy.ox), jy = (this.joy.y - this.joy.oy);
      const m = Math.hypot(jx, jy);
      if (m > R) { // joystick động: kéo gốc theo ngón tay
        this.joy.ox += (jx / m) * (m - R); this.joy.oy += (jy / m) * (m - R); jx = (this.joy.x - this.joy.ox); jy = (this.joy.y - this.joy.oy);
      }
      const mm = Math.min(1, Math.hypot(jx, jy) / R);
      if (mm > 0.12) { const a = Math.atan2(jy, jx); dx = Math.cos(a) * mm; dy = Math.sin(a) * mm; }
    }
    const mag = Math.hypot(dx, dy); if (mag > 1) { dx /= mag; dy /= mag; }
    c.dx = dx; c.dy = dy;
    c.sprint = k.sprint.isDown || this.btnHold.sprint;
    const J = Phaser.Input.Keyboard.JustDown;
    if (J(k.cap1) || J(k.cap2) || J(k.cap3)) { if (st.role === 'santa') c.capture = true; else c.interact = true; }
    if (J(k.int1) || J(k.int2)) c.interact = true;
    if (J(k.s11) || J(k.s12)) c.skill1 = true;
    if (J(k.s21) || J(k.s22)) c.skill2 = true;
    if (J(k.esc) || J(k.pause)) this.game2.pauseMatch(true);
  }

  drawButtons(st) {
    const me = st.me, cfg = this.game2.state.cfg;
    for (const b of this.buttons) {
      let frac = 0, secs = 0;
      const id = b.d.id;
      if (id === 'skill1') { const cd = me.role === 'santa' ? me.skillCd1 : me.skillCd1; const max = me.role === 'santa' ? cfg.pulseCooldown : cfg.dashCooldown; frac = cd / max; secs = cd; }
      else if (id === 'skill2') { frac = me.skillCd2 / cfg.lureCooldown; secs = me.skillCd2; }
      else if (id === 'interact') { frac = me.formCd / cfg.formCooldown; secs = me.formCd; }
      else if (id === 'capture') { frac = me.stun > 0 ? 1 : me.captureCd / cfg.captureCooldown; secs = me.stun; }
      const dead = !me.alive || (id === 'capture' && st.phase === PHASE.PREP);
      b.cd.clear();
      if (frac > 0.001 || dead) {
        b.cd.fillStyle(0x050a24, dead ? 0.6 : 0.55).slice(b.cx, b.cy, b.R * 0.9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (dead ? 1 : Math.min(1, frac)), false).fillPath();
      }
      b.cdText.setText(!dead && secs > 0.95 ? String(Math.ceil(secs)) : '');
      const hold = id === 'sprint' && this.btnHold.sprint;
      b.img.setAlpha(dead ? 0.55 : hold ? 0.8 : 1);
      if (id === 'sprint') { // thanh thể lực
        const w = b.R * 2, x = b.cx - w / 2, y = b.cy + b.R + 22 * this.U;
        this.stam.clear().fillStyle(0x050a24, 0.7).fillRoundedRect(x, y, w, 9 * this.U, 4 * this.U).fillStyle(me.stamina > 25 ? 0x7be39a : 0xff8a5a, 1).fillRoundedRect(x + 1, y + 1, Math.max(0, (w - 2) * me.stamina / cfg.staminaMax), 9 * this.U - 2, 3 * this.U);
      }
    }
    if (me.role !== 'santa') this.stam.clear();
  }

  drawZoom() {
    const z = this.game2.zm, g = this.zoomG, U = this.U, P = this.zoomPos; if (!z || !P) return; g.clear();
    const ready = z.active || z.cd <= 0;
    [-40, 40].forEach((o) => g.fillStyle(0x101a40, ready ? 0.65 : 0.4).fillCircle(P.x, P.y + o * U, P.r).lineStyle(2.5 * U, ready ? 0xffd36b : 0x7a7f99, 1).strokeCircle(P.x, P.y + o * U, P.r));
    const bw = 8 * U, bh = 56 * U, bx = P.x - bw / 2, by = P.y - bh / 2;
    g.fillStyle(0x050a24, 0.7).fillRoundedRect(bx, by, bw, bh, 3 * U);
    const f = z.active ? z.left / 6 : 1 - z.cd / 16;
    g.fillStyle(z.active ? 0x7be39a : (z.cd > 0 ? 0xff8a5a : 0x7be39a), 1).fillRoundedRect(bx, by + bh * (1 - Math.max(0, Math.min(1, f))), bw, bh * Math.max(0, Math.min(1, f)), 3 * U);
    this.zoomIn.setAlpha(ready ? 1 : 0.5); this.zoomOut.setAlpha(ready ? 1 : 0.5);
  }

  drawJoystick() {
    const g = this.joyG, U = this.U; g.clear();
    const R = 58 * U;
    if (this.joy.active) {
      g.fillStyle(0xffffff, 0.12).fillCircle(this.joy.ox, this.joy.oy, R).lineStyle(3 * U, 0xffe9a8, 0.5).strokeCircle(this.joy.ox, this.joy.oy, R);
      const dx = this.joy.x - this.joy.ox, dy = this.joy.y - this.joy.oy, m = Math.min(R, Math.hypot(dx, dy)), a = Math.atan2(dy, dx);
      g.fillStyle(0xfff0b8, 0.65).fillCircle(this.joy.ox + Math.cos(a) * m, this.joy.oy + Math.sin(a) * m, 26 * U);
    } else if (this.scale.width < 1200 || 'ontouchstart' in window) {
      g.fillStyle(0xffffff, 0.07).fillCircle(this.joyHome.x, this.joyHome.y, R).lineStyle(2 * U, 0xffe9a8, 0.25).strokeCircle(this.joyHome.x, this.joyHome.y, R);
      g.fillStyle(0xfff0b8, 0.25).fillCircle(this.joyHome.x, this.joyHome.y, 24 * U);
    }
  }

  tickToasts(dt) {
    const U = this.U, base = this.sa.t + (this.narrow ? 190 : 150) * U;
    this.toasts.forEach((o, i) => {
      o.life -= dt;
      o.t.y += (base + i * 30 * U - o.t.y) * Math.min(1, dt * 12);
      if (o.life < 0.4) o.t.setAlpha(Math.max(0, o.life / 0.4));
    });
    this.toasts = this.toasts.filter((o) => { if (o.life <= 0) { o.t.destroy(); return false; } return true; });
  }
}
