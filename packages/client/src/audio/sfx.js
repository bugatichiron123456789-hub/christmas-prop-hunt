// Hiệu ứng âm thanh trong trận, tự tổng hợp bằng WebAudio (không cần tệp ngoài, chạy hoàn toàn offline).
import { audio } from './audio.js';

function noise(ctx, dur) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = buf; return s;
}
function env(g, t, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function nz(ctx, dest, t, { dur = 0.1, freq = 2000, q = 1, gain = 0.3, type = 'bandpass', a = 0.005, slide }) {
  const s = noise(ctx, dur + 0.05), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.setValueAtTime(freq, t); if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur); f.Q.value = q;
  env(g, t, a, gain, dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.05);
}
function tone(ctx, dest, t, { freq = 440, dur = 0.2, type = 'sine', gain = 0.3, slide, a = 0.005, detune = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  env(g, t, a, gain, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function bell(ctx, dest, t, freq, gain = 0.25, dur = 1.2) {
  [[1, 1], [2.756, 0.55], [5.404, 0.3], [8.933, 0.15]].forEach(([r, v], i) => tone(ctx, dest, t, { freq: freq * r, dur: dur / (1 + i * 0.6), gain: gain * v, a: 0.002 }));
}
const vol = (o) => (o?.vol ?? 1);
const R = () => 0.92 + Math.random() * 0.16;

export function registerGameSfx() {
  const reg = (n, f) => audio.registerSfx(n, f);
  reg('click', (c, d, t, o) => { tone(c, d, t, { freq: 880 * R(), dur: 0.08, type: 'triangle', gain: 0.25 * vol(o) }); bell(c, d, t, 1760, 0.08, 0.25); });
  reg('open', (c, d, t) => { bell(c, d, t, 988, 0.18, 0.9); bell(c, d, t + 0.1, 1319, 0.12, 0.9); });
  reg('step', (c, d, t, o) => nz(c, d, t, { dur: 0.07, freq: 2600 * R(), q: 0.7, gain: 0.22 * vol(o), type: 'highpass', slide: 1400 }));
  reg('slide', (c, d, t, o) => nz(c, d, t, { dur: 0.16, freq: 900 * R(), q: 0.5, gain: 0.16 * vol(o), type: 'bandpass', slide: 500 }));
  reg('wobble', (c, d, t, o) => { tone(c, d, t, { freq: 160 * R(), dur: 0.12, gain: 0.25 * vol(o), slide: 90, type: 'sine' }); nz(c, d, t, { dur: 0.05, freq: 1800, gain: 0.08 * vol(o) }); });
  reg('shake', (c, d, t, o) => nz(c, d, t, { dur: 0.1, freq: 4200 * R(), q: 2, gain: 0.15 * vol(o), type: 'bandpass' }));
  reg('hop', (c, d, t, o) => tone(c, d, t, { freq: 300 * R(), dur: 0.14, gain: 0.22 * vol(o), slide: 620, type: 'triangle' }));
  reg('tinkle', (c, d, t, o) => bell(c, d, t, (1600 + Math.random() * 500), 0.1 * vol(o), 0.5));
  reg('soft', (c, d, t, o) => nz(c, d, t, { dur: 0.09, freq: 700 * R(), q: 0.4, gain: 0.13 * vol(o), type: 'lowpass' }));
  reg('capture', (c, d, t) => { [784, 988, 1175, 1568].forEach((f, i) => bell(c, d, t + i * 0.07, f, 0.2, 1.0)); tone(c, d, t, { freq: 400, dur: 0.25, gain: 0.25, slide: 120, type: 'sawtooth' }); nz(c, d, t, { dur: 0.3, freq: 3000, gain: 0.18, slide: 600 }); });
  reg('miss', (c, d, t) => { tone(c, d, t, { freq: 220, dur: 0.3, gain: 0.3, slide: 90, type: 'triangle' }); nz(c, d, t, { dur: 0.2, freq: 600, gain: 0.15, type: 'lowpass' }); });
  reg('decoy', (c, d, t) => { tone(c, d, t, { freq: 180, dur: 0.45, gain: 0.32, slide: 700, type: 'square', a: 0.01 }); tone(c, d, t + 0.1, { freq: 700, dur: 0.3, gain: 0.15, slide: 200, type: 'sine' }); });
  reg('pulse', (c, d, t) => { bell(c, d, t, 1319, 0.3, 1.6); bell(c, d, t + 0.18, 1319 * 1.5, 0.2, 1.4); tone(c, d, t, { freq: 300, dur: 0.6, gain: 0.12, slide: 1200, type: 'sine' }); });
  reg('dash', (c, d, t) => { nz(c, d, t, { dur: 0.5, freq: 400, q: 1.2, gain: 0.3, slide: 3500 }); tone(c, d, t, { freq: 250, dur: 0.4, gain: 0.12, slide: 700, type: 'sawtooth' }); });
  reg('lure', (c, d, t, o) => { const g = 0.22 * (o?.vol ?? 1); [0, 0.12, 0.24].forEach((dt) => bell(c, d, t + dt, 2093 * R(), g, 0.7)); });
  reg('form', (c, d, t) => { tone(c, d, t, { freq: 300, dur: 0.18, gain: 0.3, slide: 900, type: 'sine' }); nz(c, d, t, { dur: 0.2, freq: 4000, gain: 0.12 }); bell(c, d, t + 0.1, 1568, 0.12, 0.5); });
  reg('noise', (c, d, t, o) => { [0, 0.14].forEach((dt) => bell(c, d, t + dt, 2093, 0.18 * vol(o), 0.7)); });
  reg('tick', (c, d, t) => tone(c, d, t, { freq: 1200, dur: 0.06, gain: 0.25, type: 'square' }));
  reg('go', (c, d, t) => { [523, 659, 784, 1047].forEach((f, i) => bell(c, d, t + i * 0.09, f, 0.22, 1.0)); });
  reg('spot', (c, d, t) => { tone(c, d, t, { freq: 740, dur: 0.12, gain: 0.25, type: 'triangle' }); tone(c, d, t + 0.1, { freq: 1100, dur: 0.2, gain: 0.25, type: 'triangle' }); });
  reg('win', (c, d, t) => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { bell(c, d, t + i * 0.12, f, 0.25, 1.4); tone(c, d, t + i * 0.12, { freq: f / 2, dur: 0.3, gain: 0.1, type: 'triangle' }); }); [0, 0.3, 0.6].forEach((dt) => nz(c, d, t + 0.7 + dt, { dur: 0.5, freq: 5000, gain: 0.12, type: 'highpass' })); });
  reg('lose', (c, d, t) => { [494, 440, 392, 330].forEach((f, i) => tone(c, d, t + i * 0.2, { freq: f, dur: 0.5, gain: 0.25, type: 'triangle' })); tone(c, d, t + 0.9, { freq: 165, dur: 0.9, gain: 0.25, slide: 110, type: 'sawtooth' }); });
  reg('cheer', (c, d, t) => { for (let i = 0; i < 5; i++) tone(c, d, t + i * 0.09, { freq: 500 + Math.random() * 500, dur: 0.18, gain: 0.12, slide: 1200 + Math.random() * 600, type: 'sine' }); nz(c, d, t, { dur: 0.7, freq: 2500, q: 0.4, gain: 0.12 }); });
}
