// Tạo toàn bộ texture khi bắt đầu game theo chất lượng thiết bị. Nếu có ảnh thật trong public/assets/art
// (do luồng làm hình ảnh giao), ảnh thật sẽ thay thế hình tự dựng cùng khóa (xem overrides.js).
import { PROP_TYPES } from '@cph/core';
import { generateProps } from './props.js';
import { generateSanta } from './santa.js';
import { genGround, genHouse, genPine, genBigTree, genFencePost, genLamp, genBench, genMailbox, genGiftPile, genSleighDeco, genSnowmanBig } from './village.js';
import { genFloor, genWallFace, genShelf, genCrate, genWorkbench, genToybox, genMachine, genGear, genConveyor, genHangLampGlow } from './workshop.js';
import { genFx } from './fx.js';
import { makeTex, lg, rg, rr, glow } from './kit.js';

export function pickQuality(pref) {
  if (pref === 'high' || pref === 'low') return pref;
  const mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  return (mem <= 2 || cores <= 2 || (mobile && mem <= 3 && cores <= 4)) ? 'low' : 'high';
}

const S = { high: { env: 88, prop: 112, ui: 96 }, low: { env: 56, prop: 72, ui: 64 } };

export function generateCore(scene, quality) {
  const s = S[quality];
  generateProps(scene, s.prop, PROP_TYPES);
  generateSanta(scene, s.prop * 0.9);
  genFx(scene, s.ui);
  genUi(scene, s.ui);
  return s;
}

// Hình theo bản đồ (tạo khi chọn bản đồ, giải phóng khi rời)
export function generateMapArt(scene, map, quality) {
  const k = S[quality].env;
  const meta = { houses: new Map() };
  if (map.theme === 'village') {
    genGround(scene, k);
    genFencePost(scene, k); genLamp(scene, k); genBench(scene, k); genMailbox(scene, k); genSleighDeco(scene, k); genSnowmanBig(scene, k);
    [0, 1, 2].forEach((v) => genPine(scene, `pine_${v}`, v, k));
    [0, 1, 2].forEach((v) => genGiftPile(scene, `giftpile_${v}`, v, k));
    meta.bigtree = genBigTree(scene, 'bigtree', 1, k);
    for (const o of map.objects) {
      if (o.kind !== 'house') continue;
      const key = `house_${o.w}_${o.h}_${o.variant}`;
      if (!meta.houses.has(key)) meta.houses.set(key, genHouse(scene, key, o.w, o.h, o.variant, k));
    }
  } else {
    genFloor(scene, k); genWallFace(scene, k); genGear(scene, k); genConveyor(scene, k); genToybox(scene, k); genMachine(scene, k); genHangLampGlow(scene, k);
    genGiftPileShared(scene, k);
    meta.bigtree = genBigTree(scene, 'xtree', 0.68, k);
    genBigTreeFloorGlow(scene, k);
    for (const o of map.objects) {
      if (o.kind === 'shelf') genShelf(scene, `shelf_${o.w}_${o.h}_${o.variant}`, o.w, o.h, o.variant, k);
      else if (o.kind === 'crate') genCrate(scene, `crate_${o.w}_${o.h}_${o.variant}`, o.w, o.h, o.variant, k);
      else if (o.kind === 'workbench') genWorkbench(scene, `bench_${o.w}_${o.h}`, o.w, o.h, k);
    }
  }
  return meta;
}

function genGiftPileShared(scene, k) { [0, 1, 2].forEach((v) => genGiftPile(scene, `giftpile_${v}`, v, k)); }
function genBigTreeFloorGlow() {}

// ---- Giao diện trong trận: nút tròn, viên thuốc, khung ----
function genUi(scene, k) {
  const btn = (key, c1, c2, c3) => makeTex(scene, key, 2, 2, k, (c) => {
    c.beginPath(); c.arc(1, 1.06, 0.92, 0, 7); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fill();
    c.beginPath(); c.arc(1, 1, 0.92, 0, 7); c.fillStyle = lg(c, 0, 0, 0, 2, [[0, '#ffe9a8'], [1, '#b9791a']]); c.fill();
    c.beginPath(); c.arc(1, 1, 0.82, 0, 7); c.fillStyle = rg(c, 0.75, 0.55, 0.05, 1.1, [[0, c1], [0.55, c2], [1, c3]]); c.fill();
    c.beginPath(); c.ellipse(1, 0.55, 0.55, 0.3, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,0.26)'; c.fill();
    c.lineWidth = 0.04; c.strokeStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(1, 1, 0.82, 0, 7); c.stroke();
  });
  btn('ui_btn_red', '#ff7b84', '#d8283b', '#7a1020');
  btn('ui_btn_green', '#7be39a', '#2f9150', '#124a2a');
  btn('ui_btn_blue', '#8fc0ff', '#2e6fd6', '#143a80');
  btn('ui_btn_gold', '#fff0a8', '#e0a020', '#8a5a08');
  makeTex(scene, 'ui_pill', 4, 1, k, (c) => {
    rr(c, 0.04, 0.08, 3.92, 0.84, 0.42); c.fillStyle = 'rgba(10,18,50,0.72)'; c.fill();
    c.lineWidth = 0.05; c.strokeStyle = lg(c, 0, 0, 0, 1, [[0, '#ffe9a8'], [1, '#b9791a']]); c.stroke();
    rr(c, 0.14, 0.14, 3.72, 0.3, 0.15); c.fillStyle = 'rgba(255,255,255,0.1)'; c.fill();
  });
  makeTex(scene, 'ui_vignette', 4, 4, Math.max(16, k / 6), (c, w, h) => {
    c.fillStyle = rg(c, w / 2, h / 2, w * 0.3, w * 0.75, [[0, 'rgba(5,8,30,0)'], [1, 'rgba(5,8,30,0.55)']]); c.fillRect(0, 0, w, h);
  });
}
