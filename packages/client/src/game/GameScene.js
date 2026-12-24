import Phaser from 'phaser';
import {
  buildMap, createGame, step, createBot, summarize, scoreOf, PHASE, PROP_NAMES_VI, PROP_MOTION, DEFAULT_CONFIG, createRng, dist,
} from '@cph/core';
import { GameBridge } from '../bridge.js';
import { settings, stats } from '../settings.js';
import { audio } from '../audio/audio.js';
import { registerGameSfx } from '../audio/sfx.js';
import { vi } from '../i18n/vi.js';
import { embed } from '../embed.js';
import { generateCore, generateMapArt, pickQuality } from './art/index.js';
import { buildWorld, updateWorld, T } from './world.js';
import { Actor, Decoy } from './actors.js';

const STEP = 1 / 30;
const BOT_NAMES = ['Kẹo Ngọt', 'Gấu Bông', 'Chuông Vàng', 'Tuyết Nhỏ', 'Sao Sáng', 'Nến Lung Linh', 'Quả Châu', 'Hộp Quà', 'Tất Đỏ', 'Thông Con', 'Vòng Lá'];
const MAP_IDS = { lang: 'lang', xuong: 'xuong', village: 'lang', workshop: 'xuong' };
const DIFF_IDS = { de: 'easy', thuong: 'normal', kho: 'hard', easy: 'easy', normal: 'normal', hard: 'hard' };

export const ZOOM = { dur: 6, cd: 16, cdMin: 4, min: 0.6, max: 1.5, step: 0.3 };

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); this.running = false; this.paused = false; this.world = null; this.ready = false; }

  preload() {
    // Ảnh thật do luồng hình ảnh giao (nếu có) nạp dưới khóa tạm 'img_*', sau đó thay hình tự dựng cùng tên (xem applyArtOverrides).
    this.load.setPath('');
    this.load.json('art_manifest', embed('assets/art/manifest.json'));
    this.load.on('filecomplete-json-art_manifest', (k, t, d) => { for (const n of (Array.isArray(d) ? d : [])) this.load.image(`img_${n}`, embed(`assets/art/${n}.png`)); });
    this.load.on('loaderror', () => {});
  }

  applyArtOverrides() {
    for (const n of this.cache.json.get('art_manifest') || []) {
      const src = this.textures.exists(`img_${n}`) ? this.textures.get(`img_${n}`).getSourceImage() : null;
      if (!src) continue;
      if (this.textures.exists(n)) this.textures.remove(n);
      this.textures.addImage(n, src);
    }
  }

  // Thay hình tự dựng của bản đồ bằng ảnh 3D (nếu có): ảnh được xếp vào đúng khung của hình cũ (đáy-giữa) nên không phải sửa bố cục.
  applyMapOverrides(map) {
    const T = this.textures;
    const fit = (key, art) => {
      if (!T.exists(key) || !T.exists(art)) return false;
      const old = T.get(key).getSourceImage(), src = T.get(art).getSourceImage();
      const fw = old.width, fh = old.height;
      const sx = fw / src.width, sy = fh / src.height, u = Math.min(sx, sy);
      const kx = u + (sx - u) * 0.6, ky = u + (sy - u) * 0.6;
      const w = Math.max(1, Math.round(src.width * Math.min(kx, sx))), h = Math.max(1, Math.round(src.height * Math.min(ky, sy)));
      const cv = document.createElement('canvas'); cv.width = fw; cv.height = fh;
      cv.getContext('2d').drawImage(src, Math.round((fw - w) / 2), fh - h, w, h);
      T.remove(key); T.addCanvas(key, cv);
      return true;
    };
    if (map.theme === 'village') {
      T.getTextureKeys().filter((k) => k.startsWith('house_')).forEach((k) => {
        const v = Number(k.split('_').pop()) % 4;
        if (fit(k, `art_house_${v}`)) { const m = this.mapMeta.houses.get(k); if (m) { m.windows = []; m.lights = []; m.chimney = { x: m.W * 0.68, y: m.H * 0.24 }; } }
      });
      [0, 1, 2].forEach((v) => { fit(`pine_${v}`, v === 2 ? 'art_tree_small' : 'art_tree_mid'); fit(`giftpile_${v}`, 'art_gifts'); });
      if (fit('bigtree', 'art_tree_big') && this.mapMeta.bigtree) this.mapMeta.bigtree.lights = [];
      fit('lamp', 'art_lamp'); fit('bench', 'art_bench'); fit('mailbox', 'art_mailbox'); fit('sleighdeco', 'art_sled');
    } else {
      T.getTextureKeys().forEach((k) => {
        if (k.startsWith('shelf_')) fit(k, k.endsWith('_1') ? 'art_w_giftshelf' : 'art_w_toyshelf');
        else if (k.startsWith('crate_')) fit(k, 'art_w_crate');
        else if (k.startsWith('bench_')) fit(k, 'art_w_bench');
      });
      [0, 1, 2].forEach((v) => fit(`giftpile_${v}`, 'art_w_gifts'));
      fit('machine', 'art_w_toymaker');
    }
  }

  create() {
    registerGameSfx();
    this.quality = pickQuality(settings.get().quality);
    this.cameras.main.setBackgroundColor('#0b1636');
    this.scale.on('resize', () => this.fitCamera());
    this.input.on('wheel', (p, o, dx, dy) => { if (dy) this.zoomStep(dy < 0 ? 1 : -1); });
    this.zoomKeys = this.input.keyboard.addKeys({ out: 'X', in: 'C' });
    this.input.keyboard.on('keydown-X', () => this.zoomStep(-1)); this.input.keyboard.on('keydown-C', () => this.zoomStep(1));
    this.events.on('shutdown', () => this.teardown());
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.running && !this.paused) this.pauseMatch(true); });
    GameBridge._attach(this);
  }

  // ---------- Giao diện nối với menu ----------
  beginMatch(opts = {}) {
    if (!this.ready) { generateCore(this, this.quality); this.applyArtOverrides(); this.ready = true; this.initEmitters(); }
    this.teardown();
    const s = settings.get();
    const o = {
      vaiTro: opts.vaiTro ?? (s.mode === 'prop' ? 'dovat' : 'santa'),
      banDo: MAP_IDS[opts.banDo ?? s.mapId] || 'lang',
      doKho: DIFF_IDS[opts.doKho ?? s.difficulty] || 'normal',
      soBot: Math.max(1, Math.min(11, opts.soBot ?? s.bots)),
      thoiGian: opts.thoiGian ?? s.duration ?? 240,
    };
    this.opts = o;
    settings.set({ mode: o.vaiTro === 'dovat' ? 'prop' : 'santa', mapId: o.banDo === 'xuong' ? 'workshop' : 'village', difficulty: { easy: 'easy', normal: 'normal', hard: 'hard' }[o.doKho], bots: o.soBot, duration: o.thoiGian });
    this.setupMatch(o);
    this.scene.launch('HUD', { game: this });
    this.hud = this.scene.get('HUD');
    GameBridge.emit('bat-dau', o);
  }

  setupMatch(o) {
    const seed = (Math.random() * 1e9) | 0;
    this.seed = seed;
    const rng = createRng(seed);
    const map = buildMap(o.banDo, seed);
    this.map = map;
    const before = new Set(this.textures.getTextureKeys());
    this.mapMeta = generateMapArt(this, map, this.quality);
    this.applyMapOverrides(map);
    this.mapKeys = this.textures.getTextureKeys().filter((k) => !before.has(k));
    this.world = buildWorld(this, map, this.mapMeta, this.quality);

    const players = [{ id: 1, name: 'Bạn', human: true }];
    const names = rng.shuffle(BOT_NAMES);
    for (let i = 0; i < o.soBot; i++) players.push({ id: i + 2, name: names[i % names.length], isBot: true });
    let role = o.vaiTro;
    if (role === 'ngau-nhien') role = rng.chance(0.5) ? 'santa' : 'dovat';
    const santaId = role === 'santa' ? 1 : 1 + rng.int(1, o.soBot);
    this.state = createGame({ map, players, santaId, seed, config: { searchTime: o.thoiGian, prepTime: 20 } });
    this.me = this.state.players[0];
    const auto = new URLSearchParams(location.search).get('auto');
    this.bots = this.state.players.map((p) => (p.human && !auto ? null : createBot(this.state, p, o.doKho, seed)));
    this.actors = new Map(this.state.players.map((p) => [p.id, new Actor(this, p, p.human)]));
    this.decoys = map.decoys.map((d) => new Decoy(this, d));
    this.zm = { mul: 1, target: 1, active: false, left: ZOOM.dur, cd: 0 };
    this.acc = 0; this.t = 0; this.timeScale = 1; this.lastSecond = -1; this.camTarget = this.me; this.stepsSinceFx = 0;
    this.pings = []; this.noiseMarks = [];
    this.fitCamera();
    const cam = this.cameras.main;
    cam.setBounds(-4 * T, -4 * T, (map.w + 8) * T, (map.h + 8) * T);
    cam.startFollow(this.actors.get(this.camTarget.id).sprite, true, 0.12, 0.12);
    cam.fadeIn(500, 8, 14, 40);
    this.running = true; this.paused = false;
    audio.unlock(); audio.sfx('open');
    this.hudEvents = [];
  }

  teardown() {
    this.running = false;
    this.actors?.forEach((a) => a.destroy()); this.actors = null;
    this.decoys?.forEach((d) => d.destroy()); this.decoys = null;
    this.world?.objs.forEach((o) => o.destroy?.()); this.world = null;
    this.mapKeys?.forEach((k) => { if (this.textures.exists(k)) this.textures.remove(k); }); this.mapKeys = null;
    this.cameras.main.stopFollow();
    if (this.scene.isActive('HUD')) this.scene.stop('HUD');
  }

  pauseMatch(fromGame) { if (!this.running || this.paused || this.state.phase === PHASE.ENDED) return; this.paused = true; if (fromGame) GameBridge.emit('tam-dung'); else GameBridge.emit('tam-dung'); }
  resumeMatch() { if (!this.running) return; this.paused = false; GameBridge.emit('tiep-tuc'); }
  restartMatch() { if (this.opts) { this.beginMatch(this.opts); } }
  leaveMatch() { this.teardown(); this.cameras.main.setBackgroundColor('#0b1636'); GameBridge.emit('ve-menu'); }

  // ---------- Camera ----------
  fitCamera() {
    const cam = this.cameras.main, w = this.scale.width, h = this.scale.height;
    const dpr = this.game.registry.get('dpr') || 1;
    const css = { w: w / dpr, h: h / dpr };
    const tilesV = css.h > css.w ? css.w / css.h * 15.2 : 12.2; // dọc: nhìn ~10 ô ngang; ngang: ~12 ô dọc
    const zoom = css.h > css.w ? w / (10.6 * T) : h / (tilesV * T);
    this.baseZoom = zoom;
    cam.setZoom(zoom * (this.zm?.mul || 1));
  }

  // ---------- Phóng to / thu nhỏ bản đồ: dùng được ZOOM.dur giây, sau đó phải chờ hồi ----------
  zoomStep(dir) {
    const z = this.zm; if (!z || !this.running || this.paused) return;
    if (!z.active) {
      if (z.cd > 0) { this.hud?.toast(vi['game.zoom.wait'].replace('{s}', Math.ceil(z.cd)), 'bad'); return; }
      z.active = true; z.left = ZOOM.dur;
    }
    z.target = Math.min(ZOOM.max, Math.max(ZOOM.min, Math.round((z.target + dir * ZOOM.step) * 100) / 100));
    audio.sfx('tick');
    if (Math.abs(z.target - 1) < 0.01) this.zoomEnd();
  }

  zoomEnd() {
    const z = this.zm; if (!z.active) return;
    z.cd = ZOOM.cdMin + (ZOOM.cd - ZOOM.cdMin) * Math.min(1, 1 - z.left / ZOOM.dur);
    z.active = false; z.target = 1; z.left = ZOOM.dur;
  }

  updateZoom(dt) {
    const z = this.zm; if (!z) return;
    if (z.active) { z.left -= dt; if (z.left <= 0) { this.zoomEnd(); this.hud?.toast(vi['game.zoom.over'], 'info'); } }
    else if (z.cd > 0) { z.cd = Math.max(0, z.cd - dt); if (z.cd === 0) this.hud?.toast(vi['game.zoom.ready'], 'good'); }
    z.mul += (z.target - z.mul) * Math.min(1, dt * 6);
    this.cameras.main.setZoom(this.baseZoom * z.mul);
  }

  initEmitters() {
    const top = 2e5;
    this.sparkEm = this.add.particles(0, 0, 'fx_sparkle', { emitting: false, lifespan: { min: 450, max: 900 }, speed: { min: 60, max: 260 }, scale: { start: 0.9 * T / 96 * 0.9, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD', gravityY: 90 }).setDepth(top);
    this.dustEm = this.add.particles(0, 0, 'fx_dust', { emitting: false, lifespan: { min: 300, max: 650 }, speed: { min: 20, max: 90 }, scale: { start: 0.6 * T / 96, end: 1.4 * T / 96 }, alpha: { start: 0.7, end: 0 } }).setDepth(top - 1);
    this.confEm = this.add.particles(0, 0, 'fx_conf', { emitting: false, lifespan: { min: 1400, max: 2600 }, speed: { min: 140, max: 520 }, angle: { min: 215, max: 325 }, gravityY: 520, scale: { start: 0.55 * T / 96 * 1.3, end: 0.4 }, rotate: { min: 0, max: 360 }, tint: [0xff5a5a, 0xffd34a, 0x6dd5ff, 0x7dff9a, 0xff9be6, 0xffffff], alpha: { start: 1, end: 0.2 } }).setDepth(top);
    this.noteEm = this.add.particles(0, 0, 'fx_note', { emitting: false, lifespan: 1300, speedY: { min: -60, max: -30 }, speedX: { min: -20, max: 20 }, scale: { start: 0.9 * T / 96, end: 0.2 }, alpha: { start: 1, end: 0 } }).setDepth(top);
  }

  ring(x, y, r, tint = 0xffe08a, dur = 900) {
    const g = this.add.image(x * T, y * T, 'fx_ring').setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setDepth(2e5).setAlpha(0.95);
    g.setDisplaySize(0.4 * T, 0.4 * T);
    this.tweens.add({ targets: g, displayWidth: r * 2 * T, displayHeight: r * 2 * T, alpha: 0, duration: dur, ease: 'Cubic.easeOut', onComplete: () => g.destroy() });
  }

  // ---------- Vòng lặp ----------
  update(time, delta) {
    if (!this.running || !this.state) return;
    const dt = Math.min(delta / 1000, 0.1);
    const alive = !this.paused;
    if (alive) {
      this.acc += dt * this.timeScale;
      let n = 0;
      while (this.acc >= STEP && n++ < 20) { this.tick(); this.acc -= STEP; }
    }
    if (alive) { this.updateZoom(dt); const c = this.hud?.ctrl; if (c?.zoom) { this.zoomStep(c.zoom); c.zoom = 0; } }
    this.t += alive ? dt : 0;
    const a = alive ? Math.min(1, this.acc / STEP) : 1;
    for (const p of this.state.players) this.actors.get(p.id).apply(p, a, this.t, dt);
    for (const d of this.decoys) d.update(this.t);
    updateWorld(this.world, this.t, dt, this.quality);
    this.fps = this.fps ? this.fps * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05 : 60;
  }

  humanInput() {
    const c = this.hud?.ctrl;
    if (!c) return {};
    const inp = { dx: c.dx, dy: c.dy, sprint: c.sprint, capture: c.capture, interact: c.interact, skill1: c.skill1, skill2: c.skill2 };
    c.capture = c.interact = c.skill1 = c.skill2 = false; // một lần bấm = một hành động
    return inp;
  }

  tick() {
    const s = this.state;
    const inputs = {};
    s.players.forEach((p, i) => {
      const bot = this.bots[i];
      if (bot) { inputs[p.id] = bot.think(STEP); this.recordBot(p, bot); }
      else inputs[p.id] = this.humanInput();
    });
    if (this.me.role === 'prop' && !this.me.alive) inputs[1] = {};
    for (const a of this.actors.values()) { const p = s.players[a.id - 1]; a.commit(p); }
    step(s, inputs, STEP);
    this.postStep();
    for (const ev of s.events) { this.bots.forEach((b) => b?.onEvent?.(ev)); this.handleEvent(ev); }
    if (s.phase !== PHASE.PREP) this.countdownTick();
  }

  recordBot() {}

  postStep() {
    const s = this.state;
    // âm thanh bước chân và bụi theo quãng đường
    const focus = this.camTarget;
    for (const p of s.players) {
      if (!p.alive) continue;
      const a = this.actors.get(p.id);
      if (p.moving) {
        a.stepAcc += dist(a.px, a.py, p.x, p.y);
        const every = p.role === 'santa' ? 0.85 : 0.75;
        if (a.stepAcc >= every) {
          a.stepAcc = 0;
          const d = dist(p.x, p.y, focus.x, focus.y);
          const range = p.role === 'santa' ? 18 : 9;
          const vol = Math.max(0, 1 - d / range) ** 1.3 * (p.role === 'santa' ? 1.2 : 0.9) * (p.id === focus.id ? 0.8 : 1);
          if (vol > 0.04) {
            audio.sfx(p.role === 'santa' ? 'step' : motionSfx(p.type), { vol });
            if (this.quality === 'high' && d < 14) this.dustEm.explode(1, p.x * T, (p.y + 0.35) * T);
          }
        }
      }
    }
    if (s.phase === PHASE.PREP) this.countdownTick();
  }

  countdownTick() {
    const s = this.state;
    const left = s.phase === PHASE.PREP ? Math.ceil(s.phaseLeft) : Math.ceil(s.searchLeft);
    if (left !== this.lastSecond) {
      this.lastSecond = left;
      if ((s.phase === PHASE.PREP && left <= 3 && left > 0) || (s.phase === PHASE.SEARCH && left <= 10 && left > 0)) audio.sfx('tick');
    }
  }

  handleEvent(ev) {
    const s = this.state, me = this.me, hud = this.hud;
    const near = (x, y, r = 16) => Math.max(0, 1 - dist(x, y, this.camTarget.x, this.camTarget.y) / r);
    switch (ev.t) {
      case 'phase':
        hud?.banner(vi['game.search.start']); audio.sfx('go');
        break;
      case 'capture': {
        const victim = s.players[ev.target - 1];
        this.sparkEm.explode(26, ev.x * T, (ev.y + 0.2) * T); this.dustEm.explode(14, ev.x * T, (ev.y + 0.35) * T);
        this.ring(ev.x, ev.y + 0.3, 2.4, 0xfff0a0, 700);
        this.actors.get(ev.target).dead = true; this.actors.get(ev.target).sprite.setVisible(false); this.actors.get(ev.target).shadow.setVisible(false);
        audio.sfx('capture', { vol: 1 });
        this.cameras.main.shake(180, 0.004);
        if (ev.target === me.id) { hud?.toast(vi['game.toast.youCaught'], 'bad'); this.camTarget = s.players.find((p) => p.role === 'santa'); this.cameras.main.startFollow(this.actors.get(this.camTarget.id).sprite, true, 0.12, 0.12); this.timeScale = 4; hud?.setSpectate(true); }
        else hud?.toast(vi['game.toast.captured'].replace('{n}', PROP_NAMES_VI[ev.type] || 'đồ vật'), 'good');
        break;
      }
      case 'miss': if (ev.by === me.id) { hud?.toast(vi['game.toast.miss'], 'bad'); audio.sfx('miss'); } break;
      case 'decoy': {
        this.dustEm.explode(10, ev.x * T, ev.y * T);
        if (ev.by === me.id) { hud?.toast(vi['game.toast.decoy'], 'bad'); } audio.sfx('decoy', { vol: near(ev.x, ev.y) });
        break;
      }
      case 'pulse': {
        this.ring(ev.x, ev.y, ev.r, 0xffe08a, 1100); audio.sfx('pulse', { vol: near(ev.x, ev.y, 20) });
        if (ev.by === me.id) {
          hud?.toast(vi['game.toast.pulse']);
          for (const pg of ev.pings) {
            const m = this.add.image(pg.x * T, pg.y * T, 'fx_glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffd34a).setDepth(2e5).setDisplaySize(3.2 * T, 3.2 * T);
            this.tweens.add({ targets: m, alpha: { from: 0.9, to: 0 }, displayWidth: 4.5 * T, displayHeight: 4.5 * T, duration: 1800, repeat: 0, onComplete: () => m.destroy() });
          }
        } else if (me.role === 'prop') hud?.toast(vi['game.toast.pulse']);
        break;
      }
      case 'dash': this.dustEm.explode(16, ev.x * T, (ev.y + 0.3) * T); audio.sfx('dash', { vol: near(ev.x, ev.y) }); if (ev.id === me.id) hud?.toast(vi['game.toast.dash']); break;
      case 'noise': {
        this.ring(ev.x, ev.y, 3, 0xffd34a, 1200); this.noteEm.explode(4, ev.x * T, ev.y * T);
        audio.sfx('lure', { vol: Math.max(0.35, near(ev.x, ev.y, 22)) });
        if (ev.by === me.id) hud?.toast(vi['game.toast.lure']); else if (me.role === 'santa') hud?.toast(vi['game.toast.noise']);
        break;
      }
      case 'form': {
        this.sparkEm.explode(14, ev.x * T, (ev.y + 0.1) * T); this.dustEm.explode(8, ev.x * T, (ev.y + 0.3) * T);
        audio.sfx('form', { vol: near(ev.x, ev.y, 12) });
        if (ev.id === me.id) hud?.toast(vi['game.toast.form'].replace('{n}', PROP_NAMES_VI[ev.type]));
        break;
      }
      case 'end': this.onEnd(ev); break;
      default: break;
    }
    if (ev.t === 'miss') this.dustEm.explode(6, ev.x * T, ev.y * T);
  }

  onEnd(ev) {
    const s = this.state, me = this.me;
    const sum = summarize(s);
    const sideWon = ev.winner === 'santa' ? me.role === 'santa' : me.role === 'prop';
    const alive = s.players.filter((p) => p.role === 'prop' && p.alive).length;
    const props = s.players.filter((p) => p.role === 'prop');
    const mine = sum.players.find((p) => p.id === me.id);
    const achv = [];
    if (ev.winner === 'santa') achv.push(vi['game.achv.allCaught']); else if (me.role === 'prop' && me.alive) achv.push(vi['game.achv.perfectSurvive']);
    if (me.role === 'santa' && me.misses === 0 && me.captures > 0) achv.push(vi['game.achv.noMiss']);
    if (me.role === 'prop' && me.skillUses > 0 && me.alive) achv.push(vi['game.achv.trickster']);
    if (ev.winner === 'santa' && s.endedAt - s.cfg.prepTime < s.cfg.searchTime * 0.5) achv.push(vi['game.achv.fast']);
    const result = {
      thang: sideWon, vaiTro: me.role === 'santa' ? 'santa' : 'dovat', nguoiThang: ev.winner === 'santa' ? 'santa' : 'dovat',
      thoiGian: Math.round(sum.elapsed), soLanBat: s.players.find((p) => p.role === 'santa').captures, soSongSot: alive, tongDoVat: props.length,
      diem: mine.score, thoiGianSong: me.role === 'prop' ? Math.round(mine.survived) : null, banSongSot: me.role === 'prop' ? me.alive : null,
      chiTiet: sum.players.map((p) => ({ ten: p.human ? 'Bạn' : p.name, vaiTro: p.role === 'santa' ? 'santa' : 'dovat', songSot: p.alive, thoiGianSong: p.survived === null ? null : Math.round(p.survived), soLanBat: p.captures, diem: p.score, la: p.human })),
      thanhTich: achv,
    };
    stats.record({ role: me.role, won: sideWon, captures: me.captures, score: mine.score });
    this.result = result;
    this.timeScale = 1; this.hud?.setSpectate(false);
    const winnerX = sideWon;
    audio.sfx(winnerX ? 'win' : 'lose'); if (winnerX) { audio.sfx('cheer'); }
    this.time.delayedCall(300, () => {
      const cam = this.cameras.main;
      if (winnerX) for (let i = 0; i < 4; i++) this.confEm.explode(40, (cam.worldView.centerX), cam.worldView.y + 80);
      GameBridge.emit('ket-thuc', result);
    });
  }

  hudState() {
    const s = this.state;
    if (!s) return null;
    const me = this.me;
    return {
      phase: s.phase, prepLeft: s.phaseLeft, searchLeft: s.searchLeft, role: me.role, alive: s.players.filter((p) => p.role === 'prop' && p.alive).length,
      props: s.players.filter((p) => p.role === 'prop').length, me, paused: this.paused, caught: !me.alive,
    };
  }
}

function motionSfx(type) {
  const m = PROP_MOTION[type];
  return { slide: 'slide', wobble: 'wobble', shake: 'shake', swing: 'soft', hop: 'hop', tinkle: 'tinkle', waddle: 'soft', roll: 'wobble', float: 'tinkle', sway: 'soft', drag: 'slide' }[m] || 'soft';
}
