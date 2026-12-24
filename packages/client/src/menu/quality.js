// Mức chất lượng hiệu ứng: 'high' | 'low'. "auto" tự đo số khung hình lúc đầu và giảm khi máy yếu.
import { settings } from '../settings.js';

const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
let autoLevel = null;
const listeners = new Set();

export const quality = {
  get level() {
    const q = settings.get().quality;
    if (q === 'high' || q === 'low') return q;
    if (autoLevel) return autoLevel;
    const weak = (navigator.hardwareConcurrency || 4) <= 3 || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    return weak || reduce.matches ? 'low' : 'high';
  },
  get reduceMotion() { return !!reduce.matches; },
  // Gọi mỗi khung hình trong vài giây đầu; tự hạ mức nếu FPS thấp.
  sample(dt) {
    if (settings.get().quality !== 'auto' || autoLevel === 'low') return;
    this._acc = (this._acc || 0) + dt; this._n = (this._n || 0) + 1;
    if (this._acc >= 2.5) {
      const fps = this._n / this._acc; this._acc = 0; this._n = 0; this._rounds = (this._rounds || 0) + 1;
      if (fps < 38) { autoLevel = 'low'; listeners.forEach((f) => f()); }
      if (this._rounds >= 2) this.sample = () => {};
    }
  },
  onChange(fn) { listeners.add(fn); settings.onChange((_s, patch) => { if ('quality' in patch) fn(); }); },
};
