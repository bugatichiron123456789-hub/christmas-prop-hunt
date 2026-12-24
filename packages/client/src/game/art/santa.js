// Santa Claus: ba hướng (trước, sau, phải; hướng trái là lật ngang). Khung 1.9 x 2.5 ô, neo (0.95, 2.3).
import { C, shadow, lg, rg, rr, fillStroke, glow, makeTex } from './kit.js';

export const SANTA_W = 1.9, SANTA_H = 2.5, SANTA_AX = 0.95, SANTA_AY = 2.3;
const O = 0.045;
const redGrad = (c, x0, y0, x1, y1) => lg(c, x0, y0, x1, y1, [[0, '#ff4a58'], [0.55, C.red], [1, C.redDark]]);
const fur = (c, x, y, w, h, r = 0.1) => { rr(c, x, y, w, h, r); fillStroke(c, lg(c, 0, y, 0, y + h, [[0, '#ffffff'], [1, '#d6e0f5']]), 0.035); };

function hat(c, cx, cy, s, tilt = 0) {
  c.save(); c.translate(cx, cy); c.rotate(tilt);
  c.beginPath(); c.moveTo(-0.46 * s, 0); c.quadraticCurveTo(-0.46 * s, -0.62 * s, 0.05 * s, -0.72 * s); c.quadraticCurveTo(0.5 * s, -0.78 * s, 0.7 * s, -0.4 * s);
  c.quadraticCurveTo(0.55 * s, -0.25 * s, 0.46 * s, 0); c.closePath();
  fillStroke(c, redGrad(c, -0.5 * s, -0.7 * s, 0.5 * s, 0), O);
  c.beginPath(); c.arc(0.72 * s, -0.38 * s, 0.17 * s, 0, 7); fillStroke(c, rg(c, 0.68 * s, -0.42 * s, 0.01, 0.2 * s, [[0, '#fff'], [1, '#cfdaf2']]), 0.035);
  fur(c, -0.54 * s, -0.12 * s, 1.08 * s, 0.24 * s, 0.12 * s);
  c.restore();
}

function legsAndBoots(c, spread = 0.2) {
  [-1, 1].forEach((s) => {
    const x = 0.95 + s * spread;
    rr(c, x - 0.2, 1.55, 0.4, 0.5, 0.08); fillStroke(c, redGrad(c, x - 0.2, 1.5, x + 0.2, 2.0), O);
    c.beginPath(); c.moveTo(x - 0.24, 2.0); c.lineTo(x + 0.24, 2.0); c.quadraticCurveTo(x + 0.34, 2.3, x + 0.12, 2.3); c.lineTo(x - 0.24, 2.3); c.closePath();
    fillStroke(c, lg(c, 0, 2.0, 0, 2.3, [[0, '#5a3a24'], [1, '#2b1a10']]), O);
    fur(c, x - 0.26, 1.92, 0.52, 0.14, 0.06);
  });
}

function coat(c, wide = 0.74) {
  c.beginPath(); c.moveTo(0.95 - wide * 0.7, 0.86); c.quadraticCurveTo(0.95 - wide, 1.3, 0.95 - wide * 0.92, 1.78); c.lineTo(0.95 + wide * 0.92, 1.78); c.quadraticCurveTo(0.95 + wide, 1.3, 0.95 + wide * 0.7, 0.86); c.closePath();
  fillStroke(c, redGrad(c, 0.2, 0.8, 1.7, 1.8), O);
  fur(c, 0.95 - wide * 0.95, 1.7, wide * 1.9, 0.18, 0.08);
}

function belt(c) {
  c.fillStyle = '#26160c'; c.fillRect(0.95 - 0.7, 1.28, 1.4, 0.16);
  rr(c, 0.95 - 0.14, 1.25, 0.28, 0.22, 0.04); fillStroke(c, lg(c, 0, 1.25, 0, 1.47, [[0, C.goldLight], [1, C.goldDark]]), 0.03);
  c.fillStyle = '#26160c'; rr(c, 0.95 - 0.07, 1.31, 0.14, 0.1, 0.02); c.fill();
}

function sack(c, x, y, w, h) {
  c.beginPath(); c.moveTo(x + w * 0.3, y); c.quadraticCurveTo(x - w * 0.1, y + h * 0.4, x + w * 0.05, y + h * 0.85); c.quadraticCurveTo(x + w * 0.5, y + h * 1.05, x + w * 0.95, y + h * 0.85); c.quadraticCurveTo(x + w * 1.1, y + h * 0.4, x + w * 0.7, y); c.closePath();
  fillStroke(c, lg(c, x, y, x + w, y + h, [[0, '#ff5662'], [0.6, '#c6202f'], [1, '#7c1020']]), O);
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(x + w * 0.3, y + h * 0.5, w * 0.07, h * 0.28, 0.3, 0, 7); c.fill();
  rr(c, x + w * 0.2, y - 0.02, w * 0.6, h * 0.12, 0.04); fillStroke(c, lg(c, 0, y, 0, y + 0.15, [[0, C.goldLight], [1, C.gold]]), 0.03);
}

function arm(c, x, y, ang, len = 0.55) {
  c.save(); c.translate(x, y); c.rotate(ang);
  rr(c, -0.15, 0, 0.3, len, 0.14); fillStroke(c, redGrad(c, -0.15, 0, 0.15, len), O);
  fur(c, -0.18, len - 0.1, 0.36, 0.14, 0.07);
  c.beginPath(); c.arc(0, len + 0.12, 0.15, 0, 7); fillStroke(c, lg(c, 0, len, 0, len + 0.3, [[0, '#7a4c2b'], [1, '#3b2112']]), O);
  c.restore();
}

function faceFront(c) {
  c.beginPath(); c.arc(0.95, 0.58, 0.34, 0, 7); fillStroke(c, rg(c, 0.88, 0.5, 0.03, 0.4, [[0, '#ffe1c8'], [1, C.skinDark]]), O);
  c.fillStyle = 'rgba(255,110,130,0.45)'; [[0.76, 0.66], [1.14, 0.66]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 0.07, 0, 7); c.fill(); });
  c.fillStyle = '#2a1c18'; [[0.84, 0.54], [1.06, 0.54]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 0.028, 0.04, 0, 0, 7); c.fill(); });
  c.strokeStyle = '#fff'; c.lineWidth = 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.78, 0.46); c.quadraticCurveTo(0.84, 0.42, 0.9, 0.46); c.moveTo(1.0, 0.46); c.quadraticCurveTo(1.06, 0.42, 1.12, 0.46); c.stroke();
  // râu
  c.beginPath(); c.moveTo(0.62, 0.62); c.quadraticCurveTo(0.58, 1.05, 0.95, 1.18); c.quadraticCurveTo(1.32, 1.05, 1.28, 0.62); c.quadraticCurveTo(1.1, 0.78, 0.95, 0.7); c.quadraticCurveTo(0.8, 0.78, 0.62, 0.62); c.closePath();
  fillStroke(c, rg(c, 0.85, 0.8, 0.02, 0.5, [[0, '#ffffff'], [1, '#cdd8f0']]), 0.035);
  c.beginPath(); c.ellipse(0.95, 0.67, 0.2, 0.07, 0, 0, 7); fillStroke(c, '#fff', 0.03);
  c.beginPath(); c.ellipse(0.95, 0.6, 0.055, 0.05, 0, 0, 7); fillStroke(c, '#f0a58a', 0.025);
  c.strokeStyle = '#a24b4b'; c.lineWidth = 0.035; c.beginPath(); c.arc(0.95, 0.74, 0.07, 0.25, Math.PI - 0.25); c.stroke();
}

const DRAW = {
  front(c) {
    shadow(c, 0.95, 2.28, 0.78, 0.2);
    sack(c, 0.05, 0.85, 0.7, 0.95);
    legsAndBoots(c);
    coat(c); belt(c);
    fur(c, 0.95 - 0.09, 0.9, 0.18, 0.82, 0.06);
    arm(c, 0.42, 0.98, 0.28); arm(c, 1.48, 0.98, -0.28);
    faceFront(c);
    hat(c, 0.95, 0.32, 1.05, 0.06);
  },
  back(c) {
    shadow(c, 0.95, 2.28, 0.78, 0.2);
    legsAndBoots(c);
    coat(c); belt(c);
    arm(c, 0.4, 0.98, 0.18); arm(c, 1.5, 0.98, -0.18);
    sack(c, 0.4, 0.55, 1.1, 1.3);
    c.beginPath(); c.arc(0.95, 0.55, 0.34, 0, 7); fillStroke(c, lg(c, 0.6, 0.2, 1.3, 0.9, [[0, '#ffffff'], [1, '#c8d4ee']]), O); // gáy tóc trắng
    hat(c, 0.95, 0.34, 1.05, 0);
  },
  side(c) {
    shadow(c, 0.95, 2.28, 0.7, 0.19);
    sack(c, 0.05, 0.7, 0.8, 1.15);
    legsAndBoots(c, 0.13);
    c.beginPath(); c.moveTo(0.52, 0.88); c.quadraticCurveTo(0.42, 1.3, 0.52, 1.78); c.lineTo(1.4, 1.78); c.quadraticCurveTo(1.5, 1.3, 1.32, 0.88); c.closePath();
    fillStroke(c, redGrad(c, 0.4, 0.8, 1.5, 1.8), O);
    fur(c, 0.5, 1.7, 0.92, 0.18, 0.08);
    c.fillStyle = '#26160c'; c.fillRect(0.46, 1.28, 0.98, 0.16);
    arm(c, 0.95, 1.0, 0.45);
    // đầu nhìn nghiêng phải
    c.beginPath(); c.arc(1.0, 0.58, 0.34, 0, 7); fillStroke(c, rg(c, 0.95, 0.5, 0.03, 0.4, [[0, '#ffe1c8'], [1, C.skinDark]]), O);
    c.fillStyle = '#2a1c18'; c.beginPath(); c.ellipse(1.2, 0.53, 0.028, 0.04, 0, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(1.12, 0.45); c.quadraticCurveTo(1.2, 0.41, 1.27, 0.45); c.stroke();
    c.beginPath(); c.ellipse(1.36, 0.6, 0.07, 0.06, 0, 0, 7); fillStroke(c, '#f0a58a', 0.025);
    c.beginPath(); c.moveTo(0.78, 0.55); c.quadraticCurveTo(0.7, 1.05, 1.1, 1.18); c.quadraticCurveTo(1.45, 1.06, 1.4, 0.7); c.quadraticCurveTo(1.25, 0.8, 1.1, 0.72); c.quadraticCurveTo(0.95, 0.6, 0.78, 0.55); c.closePath();
    fillStroke(c, rg(c, 1.0, 0.85, 0.02, 0.5, [[0, '#fff'], [1, '#cdd8f0']]), 0.035);
    c.beginPath(); c.ellipse(1.3, 0.72, 0.17, 0.06, 0.1, 0, 7); fillStroke(c, '#fff', 0.03);
    hat(c, 0.98, 0.33, 1.0, 0.12);
  },
};

export function generateSanta(scene, k) {
  for (const d of Object.keys(DRAW)) makeTex(scene, `santa_${d}`, SANTA_W, SANTA_H, k, (c) => DRAW[d](c));
}
