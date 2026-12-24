// Âm thanh menu: tổng hợp bằng Web Audio (không cần tệp). Đăng ký vào bộ quản lý chung với tiền tố "menu.".
import { audio } from '../audio/audio.js';

function tone(ctx, dest, t, { f = 880, f2 = null, dur = 0.2, type = 'sine', gain = 0.3, attack = 0.004, partials = null }) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(dest);
  const list = partials || [[1, 1]];
  for (const [r, a] of list) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f * r, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2 * r, t + dur * 0.8);
    const pg = ctx.createGain(); pg.gain.value = a; o.connect(pg); pg.connect(g);
    o.start(t); o.stop(t + dur + 0.05);
  }
}
const BELL = [[1, 1], [2.76, 0.4], [5.4, 0.18]];
function noise(ctx, dest, t, { dur = 0.1, gain = 0.2, hp = 3000, lp = 9000 }) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur)); const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp;
  const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp;
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(h); h.connect(l); l.connect(g); g.connect(dest); s.start(t);
}
const N = { G5: 783.99, B5: 987.77, D6: 1174.66, G6: 1567.98, E5: 659.25, C5: 523.25, G4: 392, D5: 587.33, A4: 440, F5: 698.46 };

export function registerMenuSfx() {
  audio.registerSfx('menu.click', (c, d, t) => {
    noise(c, d, t, { dur: 0.04, gain: 0.25, hp: 1500, lp: 5000 });
    tone(c, d, t, { f: 760, f2: 1180, dur: 0.09, type: 'triangle', gain: 0.22 });
    tone(c, d, t + 0.015, { f: N.G6, dur: 0.22, gain: 0.07, partials: BELL });
  });
  audio.registerSfx('menu.hover', (c, d, t) => tone(c, d, t, { f: 1320, dur: 0.07, gain: 0.05, type: 'sine' }));
  audio.registerSfx('menu.open', (c, d, t) => {
    [N.G5, N.B5, N.D6].forEach((f, i) => tone(c, d, t + i * 0.06, { f, dur: 0.6, gain: 0.12, partials: BELL }));
  });
  audio.registerSfx('menu.back', (c, d, t) => {
    tone(c, d, t, { f: N.D6, f2: N.B5, dur: 0.14, gain: 0.14, type: 'triangle' });
    tone(c, d, t + 0.07, { f: N.B5, f2: N.G5, dur: 0.2, gain: 0.12, type: 'triangle' });
  });
  audio.registerSfx('menu.select', (c, d, t) => {
    tone(c, d, t, { f: N.G5, dur: 0.4, gain: 0.16, partials: BELL });
    tone(c, d, t + 0.07, { f: N.D6, dur: 0.5, gain: 0.14, partials: BELL });
    noise(c, d, t, { dur: 0.12, gain: 0.08 });
  });
  audio.registerSfx('menu.start', (c, d, t) => {
    for (let i = 0; i < 6; i++) noise(c, d, t + i * 0.055, { dur: 0.08, gain: 0.14 });
    [N.G5, N.B5, N.D6, N.G6].forEach((f, i) => tone(c, d, t + 0.05 + i * 0.09, { f, dur: 0.8, gain: 0.15, partials: BELL }));
  });
  audio.registerSfx('menu.win', (c, d, t) => {
    [[N.G4, 0], [N.C5, 0.12], [N.E5, 0.24], [N.G5, 0.36]].forEach(([f, o]) => tone(c, d, t + o, { f, dur: 0.5, gain: 0.16, type: 'triangle' }));
    [N.G5, N.B5, N.D6, N.G6].forEach((f, i) => tone(c, d, t + 0.5 + i * 0.08, { f, dur: 1.4, gain: 0.13, partials: BELL }));
    for (let i = 0; i < 10; i++) noise(c, d, t + 0.5 + i * 0.07, { dur: 0.08, gain: 0.1 });
  });
  audio.registerSfx('menu.lose', (c, d, t) => {
    [[N.E5, 0], [N.D5, 0.22], [N.C5, 0.44]].forEach(([f, o]) => tone(c, d, t + o, { f, f2: f * 0.97, dur: 0.5, gain: 0.16, type: 'triangle' }));
    tone(c, d, t + 0.8, { f: N.G4, dur: 1.2, gain: 0.1, partials: BELL });
  });
  audio.registerSfx('menu.tick', (c, d, t) => tone(c, d, t, { f: 1500, dur: 0.05, gain: 0.08 }));
}
export const sfx = (name) => audio.sfx(name);
