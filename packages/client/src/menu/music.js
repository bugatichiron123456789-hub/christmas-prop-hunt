// Trình phát nhạc nền menu: vòng lặp liền mạch bằng chồng mờ hai lượt phát (không phụ thuộc độ trễ của bộ mã hóa MP3/AAC).
import { audio } from '../audio/audio.js';
import { settings } from '../settings.js';
import { MUSIC } from './config.js';
import { isEmbedded } from '../embed.js';

const XFADE = 2.0;
class MenuMusic {
  constructor() { this.buffer = null; this.loading = null; this.voices = new Set(); this.nextAt = 0; this.timer = 0; this.playing = false; this.listeners = new Set(); this.failed = false; }
  onState(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _emit() { this.listeners.forEach((f) => f(this.playing)); }
  async _load() {
    if (this.buffer || this.failed) return this.buffer;
    if (!this.loading) {
      this.loading = (async () => {
        const probe = document.createElement('audio');
        const order = !isEmbedded() && probe.canPlayType('audio/mp4; codecs="mp4a.40.2"') ? [MUSIC.m4a, MUSIC.mp3] : [MUSIC.mp3, MUSIC.m4a];
        for (const url of order) {
          try {
            const res = await fetch(url); if (!res.ok) continue;
            this.buffer = await audio.ctx.decodeAudioData(await res.arrayBuffer()); return this.buffer;
          } catch (e) { console.warn('Nhạc menu: không giải mã được', url, e); }
        }
        this.failed = true; return null;
      })();
    }
    return this.loading;
  }
  async play() {
    if (this.playing) return;
    if (!audio.unlocked || !settings.get().musicOn) return;
    const buf = await this._load(); if (!buf || this.playing || !audio.unlocked) return;
    this.playing = true; this._emit();
    this._spawn(audio.ctx.currentTime + 0.05, true);
    clearInterval(this.timer);
    this.timer = setInterval(() => this._tick(), 250);
  }
  _spawn(at, first) {
    const ctx = audio.ctx, buf = this.buffer;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); src.connect(g); g.connect(audio.musicGain);
    const fi = first ? 0.8 : XFADE;
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(1, at + fi);
    const end = at + buf.duration;
    g.gain.setValueAtTime(1, end - XFADE); g.gain.linearRampToValueAtTime(0.0001, end);
    src.start(at); src.stop(end + 0.1);
    const v = { src, g }; this.voices.add(v); src.onended = () => { this.voices.delete(v); try { g.disconnect(); } catch { /* đã ngắt */ } };
    this.nextAt = end - XFADE;
  }
  _tick() { if (!this.playing) return; if (audio.ctx.currentTime + 1.5 >= this.nextAt) this._spawn(this.nextAt, false); }
  stop(fade = 0.5) {
    if (!this.playing && !this.voices.size) return;
    clearInterval(this.timer); this.playing = false; this._emit();
    const ctx = audio.ctx; if (!ctx) return;
    const t = ctx.currentTime;
    for (const v of this.voices) {
      try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(Math.max(v.g.gain.value, 0.0001), t); v.g.gain.linearRampToValueAtTime(0.0001, t + fade); v.src.stop(t + fade + 0.05); } catch { /* đã dừng */ }
    }
  }
}
export const menuMusic = new MenuMusic();
