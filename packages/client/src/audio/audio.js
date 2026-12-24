// Bộ quản lý âm thanh dùng chung. Hai kênh âm lượng riêng: nhạc nền và hiệu ứng.
// Trình duyệt chỉ cho phát sau thao tác đầu tiên của người chơi, nên mọi thứ chờ unlock().
import { settings } from '../settings.js';

class AudioManager {
  constructor() {
    this.ctx = null; this.master = null; this.musicGain = null; this.sfxGain = null;
    this.unlocked = false; this.tracks = new Map(); this.current = null; this.pendingMusic = null;
    this.synths = new Map();
    settings.onChange(() => this.applyVolumes());
  }
  // Gọi trong sự kiện chạm/bấm đầu tiên.
  unlock() {
    if (this.unlocked) { this.ctx?.state === 'suspended' && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.connect(this.master);
      this.unlocked = true;
      this.applyVolumes();
      this.ctx.resume();
      if (this.pendingMusic) { const id = this.pendingMusic; this.pendingMusic = null; this.playMusic(id); }
    } catch (e) { console.warn('Không khởi tạo được âm thanh', e); }
  }
  applyVolumes() {
    if (!this.ctx) return;
    const s = settings.get();
    const t = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(s.musicOn ? s.musicVol : 0, t, 0.05);
    this.sfxGain.gain.setTargetAtTime(s.sfxOn ? s.sfxVol : 0, t, 0.05);
  }
  // ---- Hiệu ứng: đăng ký hàm tổng hợp (ctx, dest, time) ----
  registerSfx(name, fn) { this.synths.set(name, fn); }
  sfx(name, opts) {
    if (!this.unlocked || !settings.get().sfxOn) return;
    const fn = this.synths.get(name);
    if (!fn) return;
    try { fn(this.ctx, this.sfxGain, this.ctx.currentTime, opts || {}); } catch (e) { console.warn('sfx', name, e); }
  }
  // ---- Nhạc nền: luồng menu cung cấp tệp qua registerMusic(id, url) ----
  registerMusic(id, url) { this.tracks.set(id, { url, buffer: null }); }
  async playMusic(id, { loop = true } = {}) {
    if (!this.unlocked) { this.pendingMusic = id; return; }
    const tr = this.tracks.get(id);
    if (!tr) return;
    if (this.current?.id === id) return;
    this.stopMusic();
    try {
      if (!tr.buffer) {
        const res = await fetch(tr.url);
        tr.buffer = await this.ctx.decodeAudioData(await res.arrayBuffer());
      }
      const src = this.ctx.createBufferSource();
      src.buffer = tr.buffer; src.loop = loop;
      src.connect(this.musicGain); src.start();
      this.current = { id, src };
    } catch (e) { console.warn('Không phát được nhạc', id, e); }
  }
  stopMusic() {
    if (this.current) { try { this.current.src.stop(); } catch { /* đã dừng */ } this.current = null; }
  }
}

export const audio = new AudioManager();
