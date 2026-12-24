// AI cho chế độ OFFLINE. AI dùng cùng điều khiển và cùng luật như người chơi:
// Santa-AI chỉ phản ứng với thứ nó nhìn thấy, nghe thấy hoặc thấy bất thường; không đọc vị trí thật.
import { DIFFICULTY } from './config.js';
import { findPath } from './nav.js';
import { lineOfSight, dist } from './geometry.js';
import { createRng } from './rng.js';
import { PHASE } from './sim.js';

class Mover {
  constructor() { this.path = null; this.i = 0; this.stuck = 0; this.lx = 0; this.ly = 0; this.lt = 0; }
  setGoal(state, p, x, y) {
    this.path = findPath(state.map.nav, p.x, p.y, x, y);
    this.i = 0; this.stuck = 0; this.lt = 0; this.lx = p.x; this.ly = p.y;
    return !!this.path;
  }
  clear() { this.path = null; }
  get active() { return !!this.path; }
  update(p, dt) {
    if (!this.path) return null;
    while (this.i < this.path.length && dist(p.x, p.y, this.path[this.i].x, this.path[this.i].y) < 0.45) this.i++;
    if (this.i >= this.path.length) { this.clear(); return null; }
    this.lt += dt;
    if (this.lt >= 1) {
      this.stuck = dist(p.x, p.y, this.lx, this.ly) < 0.25 ? this.stuck + 1 : 0;
      this.lx = p.x; this.ly = p.y; this.lt = 0;
      if (this.stuck >= 2) { this.clear(); return null; }
    }
    const w = this.path[this.i];
    const d = dist(p.x, p.y, w.x, w.y) || 1;
    return { dx: (w.x - p.x) / d, dy: (w.y - p.y) / d };
  }
}

const NONE = () => ({ dx: 0, dy: 0, sprint: false, capture: false, interact: false, skill1: false, skill2: false });

export function createBot(state, player, difficulty = 'normal', seed = 1) {
  const diff = DIFFICULTY[difficulty] || DIFFICULTY.normal;
  const rng = createRng(seed * 7919 + (typeof player.id === 'number' ? player.id : player.name.length) * 104729);
  return player.role === 'santa' ? santaBrain(state, player, diff, rng) : propBrain(state, player, diff, rng);
}

// Vật đứng yên có "đúng chỗ" không: có vật mồi cùng loại ngay gần?
function blendsIn(state, q) {
  for (const d of state.map.decoys) if (d.type === q.type && dist(q.x, q.y, d.x, d.y) < 3.2) return true;
  return false;
}

function santaBrain(state, me, diff, rng) {
  const mover = new Mover();
  const brain = { mode: 'patrol' }; // patrol | inspect | suspect | chase | search | investigate
  let queue = [];
  let wait = 0, senseT = 0, replanT = 0, lostT = 0, pulseWait = rng.range(8, 16);
  let cand = null, candT = 0, target = null, lastKnown = null;
  const heard = new Set();

  const sense = () => {
    let best = null, bd = Infinity;
    for (const q of state.players) {
      if (q.role !== 'prop' || !q.alive) continue;
      const d = dist(me.x, me.y, q.x, q.y);
      let seen = false;
      if (q.moving && d <= 3.0) seen = true; // nghe tiếng bước chân gần
      else {
        const ex = (q.x - me.x) / (d || 1), ey = (q.y - me.y) / (d || 1);
        const inCone = d < 2.2 || ex * me.fx + ey * me.fy > Math.cos((75 * Math.PI) / 180);
        if (inCone && lineOfSight(me.x, me.y, q.x, q.y, state.map.sightRects)) {
          if (q.moving && d <= diff.vision) seen = true;
          else if (!q.moving) {
            const match = blendsIn(state, q);
            // đồ vật không khớp môi trường (lạc quẻ) bị nghi ngờ từ xa hơn
            if (!match && d <= diff.mismatchRange) seen = true;
            else if (d <= diff.inspect * (match ? 0.6 : 1)) seen = true;
            else if (q.beacon && d <= diff.vision * 0.8) seen = true;
          }
        }
      }
      if (seen && d < bd) { bd = d; best = q; }
    }
    return best;
  };

  const nextSpot = () => {
    if (!queue.length) queue = state.map.spots.slice();
    // đi tới điểm gần nhất (có ngẫu nhiên) để tuần tra hiệu quả
    let bi = 0, bs = Infinity;
    for (let i = 0; i < queue.length; i++) {
      const s = dist(me.x, me.y, queue[i].x, queue[i].y) + rng.range(0, 14);
      if (s < bs) { bs = s; bi = i; }
    }
    return queue.splice(bi, 1)[0];
  };

  return {
    brain,
    think(dt) {
      const out = NONE();
      if (state.phase !== PHASE.SEARCH || me.stun > 0) return out;
      senseT -= dt; replanT -= dt; wait = Math.max(0, wait - dt); pulseWait -= dt;
      const mode = () => brain.mode;
      if (senseT <= 0) {
        senseT = 0.15;
        const s = sense();
        if (s) {
          if (cand && cand.id === s.id) candT += 0.15; else { cand = s; candT = 0; }
          if (candT >= diff.react || mode() === 'chase') {
            target = s; lastKnown = { x: s.x, y: s.y }; lostT = 0;
            if (mode() !== 'chase') { brain.mode = 'chase'; mover.clear(); replanT = 0; }
          }
        } else { cand = null; candT = 0; if (mode() === 'chase') lostT += 0.15; }

        // tiếng động giả (Mồi chuông) hoặc tiếng lạ: đi kiểm tra
        if (mode() === 'patrol' || mode() === 'inspect') {
          for (const n of state.noises) {
            const key = `${n.t}|${n.x}`;
            if (heard.has(key)) continue;
            heard.add(key);
            if (dist(me.x, me.y, n.x, n.y) < 22 && rng.chance(diff.noiseReact)) {
              brain.mode = 'investigate'; mover.setGoal(state, me, n.x, n.y); break;
            }
          }
        }
      }

      if (mode() === 'chase') {
        if (!target || !target.alive || lostT > 2.5) {
          brain.mode = lastKnown && target && target.alive ? 'search' : 'patrol';
          mover.clear();
          if (brain.mode === 'search') mover.setGoal(state, me, lastKnown.x, lastKnown.y);
          return out;
        }
        const tx = lostT > 0 ? lastKnown.x : target.x, ty = lostT > 0 ? lastKnown.y : target.y;
        const d = dist(me.x, me.y, tx, ty);
        if (replanT <= 0 || !mover.active) { mover.setGoal(state, me, tx, ty); replanT = 0.35; }
        const dir = mover.update(me, dt);
        if (dir) { out.dx = dir.dx; out.dy = dir.dy; }
        if (d < 2.5 && lostT === 0) { out.dx = (tx - me.x) / (d || 1); out.dy = (ty - me.y) / (d || 1); }
        out.sprint = d < 8 && me.stamina > 25;
        if (d < state.cfg.captureRange - 0.1 && lostT === 0) out.capture = true;
        return out;
      }

      if (mode() === 'search' || mode() === 'investigate') {
        const dir = mover.update(me, dt);
        if (dir) { out.dx = dir.dx; out.dy = dir.dy; out.sprint = mode() === 'search' && me.stamina > 60; }
        else { brain.mode = 'inspect'; wait = rng.range(0.8, 1.6); }
        return out;
      }

      if (mode() === 'inspect') {
        if (wait <= 0) {
          if (rng.chance(0.4 * diff.mistake / 0.25) && state.map.decoys.some((d) => dist(me.x, me.y, d.x, d.y) < state.cfg.captureRange - 0.1)) out.capture = true;
          brain.mode = 'patrol';
        }
        return out;
      }

      // patrol: thỉnh thoảng rung Chuông dò khi đang rảnh
      if (diff.pulse && me.skillCd1 <= 0 && pulseWait <= 0) {
        pulseWait = rng.range(10, 20);
        out.skill1 = true;
        const pr = state.cfg.pulseRadius;
        // kết quả xung nằm trong sự kiện của lượt này; AI đọc ở lượt sau qua cầu nối đơn giản:
        brain.pendingPulse = { x: me.x, y: me.y, r: pr, t: state.time };
      }
      if (brain.pings?.length) {
        const pg = brain.pings.splice(0).sort((a, b) => dist(me.x, me.y, a.x, a.y) - dist(me.x, me.y, b.x, b.y))[0];
        brain.mode = 'investigate'; mover.setGoal(state, me, pg.x, pg.y);
        return out;
      }
      if (!mover.active) {
        const sp = nextSpot();
        if (!sp || !mover.setGoal(state, me, sp.x, sp.y)) return out;
      }
      const dir = mover.update(me, dt);
      if (dir) { out.dx = dir.dx; out.dy = dir.dy; }
      else { brain.mode = 'inspect'; wait = rng.range(0.6, 1.4); }
      return out;
    },
    // game gọi khi nhận sự kiện pulse của chính Santa này
    onEvent(ev) { if (ev.t === 'pulse' && ev.by === me.id) brain.pings = ev.pings.slice(); },
  };
}

function propBrain(state, me, diff, rng) {
  const mover = new Mover();
  const brain = { mode: 'seek' }; // seek | move | hide | watch | suspect | flee | relocate
  let spot = null, settled = false, senseT = 0, restT = rng.range(6, 14), fixedForm = false, thinkWait = rng.range(0, 1.5);
  let lastD = 99, calmT = 0;
  const claims = (state.aiClaims ||= new Map());
  const santa = () => state.players.find((p) => p.role === 'santa');

  const chooseSpot = (avoid) => {
    const s = santa();
    let best = null, bs = -Infinity;
    for (const sp of state.map.spots) {
      if ([...claims.entries()].some(([id, v]) => id !== me.id && v === sp.id)) continue;
      const dm = dist(me.x, me.y, sp.x, sp.y);
      if (dm > 40) continue;
      let sc = rng.next() * 3 - dm * 0.04;
      if (s) {
        const ds = dist(s.x, s.y, sp.x, sp.y);
        sc += Math.min(ds, 25) * (avoid ? 0.25 : 0.05);
        if (avoid && ds < 8) sc -= 20;
      }
      if (sc > bs) { bs = sc; best = sp; }
    }
    return best;
  };
  const goTo = (sp, mode) => {
    spot = sp; settled = false; fixedForm = false;
    claims.set(me.id, sp.id);
    mover.setGoal(state, me, sp.x, sp.y);
    brain.mode = mode;
  };

  return {
    brain,
    think(dt) {
      const out = NONE();
      if (!me.alive || state.phase === PHASE.ENDED) return out;
      thinkWait -= dt;
      if (thinkWait > 0) return out;
      if (!spot) { const sp = chooseSpot(false); if (sp) goTo(sp, 'seek'); return out; }

      if (!settled) {
        const dir = mover.update(me, dt);
        if (dir) {
          out.dx = dir.dx; out.dy = dir.dy;
          // đang bỏ chạy: tăng tốc khi Santa đã sát gót
          if (brain.mode === 'flee' && me.skillCd1 <= 0 && rng.chance(diff.propDash * dt * 4)) {
            const s = santa(); if (s && dist(me.x, me.y, s.x, s.y) < 5) out.skill1 = true;
          }
          return out;
        }
        settled = true; brain.mode = 'hide';
      }

      // tới điểm ẩn: đổi dạng cho khớp vật mồi gần đó
      if (!fixedForm && me.formCd <= 0) {
        fixedForm = true;
        const near = state.map.decoys.find((d) => dist(me.x, me.y, d.x, d.y) < state.cfg.formRange - 0.1 && d.type !== me.type);
        if (near && rng.chance(diff.propMatch)) out.interact = true;
      }

      senseT -= dt; restT -= dt;
      if (state.phase !== PHASE.SEARCH) return out;
      const s = santa();
      if (!s || !s.alive) return out;
      const d = dist(me.x, me.y, s.x, s.y);
      if (senseT <= 0) {
        senseT = 0.25;
        const los = d < 10 && lineOfSight(me.x, me.y, s.x, s.y, state.map.sightRects);
        const sees = d < 5 || los;
        // Santa đang nhìn về phía mình?
        const facing = los && ((me.x - s.x) * s.fx + (me.y - s.y) * s.fy) / (d || 1) > 0.7;
        const approaching = d < lastD - 0.15;
        lastD = d;
        brain.mode = facing && d < 9 ? 'watch' : (approaching && d < 6 ? 'suspect' : 'hide');
        if (!facing && d > 7) calmT += 0.25; else calmT = 0;

        // Đánh lạc hướng: tiếng chuông giả khi Santa ở gần mà chưa phát hiện
        if (d < 9 && me.skillCd2 <= 0 && rng.chance(diff.propLure * 0.25)) out.skill2 = true;

        if (sees && d < 3.6 && rng.chance(diff.propFlee * 0.45)) {
          const sp = chooseSpot(true);
          if (sp) goTo(sp, 'flee');
        } else if (restT <= 0) {
          restT = rng.range(8, 18);
          if (d > 15 && calmT > 2 && rng.chance(diff.propRestless * 2)) { const sp = chooseSpot(false); if (sp) goTo(sp, 'relocate'); }
        }
      }
      return out;
    },
  };
}
