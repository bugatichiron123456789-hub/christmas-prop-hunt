// Mô phỏng ván chơi (luật chơi thuần, không phụ thuộc giao diện).
// Mọi quyết định (di chuyển, bắt giữ, kỹ năng, thắng thua) được tính ở đây.
import { DEFAULT_CONFIG, PROP_TYPES } from './config.js';
import { resolveCircle, lineOfSight, dist, circleHitsRects } from './geometry.js';
import { createRng } from './rng.js';

export const PHASE = { PREP: 'prep', SEARCH: 'search', ENDED: 'ended' };

export function createGame({ map, players, santaId, config = {}, seed = 1 }) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const rng = createRng(seed);
  if (!players.length) throw new Error('Cần ít nhất 1 người chơi');
  const sid = santaId ?? rng.pick(players).id;
  const spawns = rng.shuffle(map.propSpawns);
  let si = 0;
  const list = players.map((p) => {
    const isSanta = p.id === sid;
    const sp = isSanta ? map.santaSpawn : spawns[si++ % spawns.length];
    return {
      id: p.id, name: p.name, isBot: !!p.isBot, human: !!p.human,
      role: isSanta ? 'santa' : 'prop',
      type: isSanta ? null : (p.type && PROP_TYPES.includes(p.type) ? p.type : rng.pick(PROP_TYPES)),
      x: sp.x, y: sp.y, fx: 0, fy: 1,
      alive: true, moving: false, sprinting: false, hidden: false, beacon: false,
      stamina: cfg.staminaMax, staminaIdle: 0, captureCd: 0, stun: 0, formCd: 0, idleT: 0, stillCellT: 0, cell: '',
      skillCd1: 0, skillCd2: 0, dashT: 0, lastMoveAt: -99,
      caughtAt: null, captures: 0, misses: 0, skillUses: 0, decoyHits: 0,
    };
  });
  return {
    cfg, map, rng, players: list,
    time: 0, phase: PHASE.PREP, phaseLeft: cfg.prepTime, searchLeft: cfg.searchTime,
    winner: null, events: [], endedAt: null, noises: [],
  };
}

const clamp1 = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);

export function sanitizeInput(inp) {
  if (!inp || typeof inp !== 'object') return { dx: 0, dy: 0, sprint: false, capture: false, interact: false, skill1: false, skill2: false };
  let dx = clamp1(inp.dx), dy = clamp1(inp.dy);
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  return { dx, dy, sprint: !!inp.sprint, capture: !!inp.capture, interact: !!inp.interact, skill1: !!inp.skill1, skill2: !!inp.skill2 };
}

export function step(state, inputs, dt) {
  state.events.length = 0;
  if (state.phase === PHASE.ENDED) return state;
  const cfg = state.cfg, map = state.map;
  state.time += dt;
  state.noises = state.noises.filter((n) => state.time - n.t < 6);

  if (state.phase === PHASE.PREP) {
    state.phaseLeft -= dt;
    if (state.phaseLeft <= 0) {
      state.phase = PHASE.SEARCH;
      state.phaseLeft = 0;
      state.events.push({ t: 'phase', phase: PHASE.SEARCH });
    }
  } else {
    state.searchLeft -= dt;
  }

  for (const p of state.players) {
    if (!p.alive) continue;
    const inp = sanitizeInput(inputs[p.id]);
    p.captureCd = Math.max(0, p.captureCd - dt);
    p.stun = Math.max(0, p.stun - dt);
    p.formCd = Math.max(0, p.formCd - dt);
    p.skillCd1 = Math.max(0, p.skillCd1 - dt);
    p.skillCd2 = Math.max(0, p.skillCd2 - dt);
    p.dashT = Math.max(0, p.dashT - dt);

    const frozen = p.role === 'santa' && state.phase === PHASE.PREP;
    const canMove = !frozen && p.stun <= 0;
    const mag = Math.hypot(inp.dx, inp.dy);
    let speed = p.role === 'santa' ? cfg.santaSpeed : cfg.propSpeed;
    p.sprinting = false;
    if (p.role === 'santa') {
      if (canMove && inp.sprint && mag > 0.1 && p.stamina > 1) {
        p.sprinting = true;
        speed = cfg.santaSprintSpeed;
        p.stamina = Math.max(0, p.stamina - cfg.staminaDrain * dt);
        p.staminaIdle = 0;
      } else {
        p.staminaIdle += dt;
        if (p.staminaIdle >= cfg.staminaRegenDelay) p.stamina = Math.min(cfg.staminaMax, p.stamina + cfg.staminaRegen * dt);
      }
    } else if (p.dashT > 0) {
      speed *= cfg.dashMult;
    }
    if (canMove && mag > 0.05) {
      const ox = p.x, oy = p.y;
      const r = p.role === 'santa' ? cfg.santaRadius : cfg.propRadius;
      const nx = p.x + inp.dx * speed * dt, ny = p.y + inp.dy * speed * dt;
      const res = resolveCircle({ x: nx, y: ny }, r, map.solids, map.bounds);
      p.x = res.x; p.y = res.y;
      p.moving = dist(ox, oy, p.x, p.y) > speed * dt * 0.2;
      if (mag > 0.2) { p.fx = inp.dx / mag; p.fy = inp.dy / mag; }
    } else {
      p.moving = false;
    }

    if (p.moving) { p.idleT = 0; p.hidden = false; p.beacon = false; p.lastMoveAt = state.time; } else p.idleT += dt;
    if (p.role === 'prop') {
      p.hidden = p.idleT >= cfg.hideAfter;
      const cell = `${Math.floor(p.x)},${Math.floor(p.y)}`;
      if (cell === p.cell) p.stillCellT += dt; else { p.cell = cell; p.stillCellT = 0; }
      p.beacon = p.stillCellT >= cfg.campWarnAfter;
      if (inp.interact) tryChangeForm(state, p);
      if (inp.skill1) tryDash(state, p);
      if (inp.skill2) tryLure(state, p);
    } else {
      if (inp.skill1) tryPulse(state, p);
    }
    if (p.role === 'santa' && inp.capture) tryCapture(state, p);
  }

  checkEnd(state);
  return state;
}

function tryChangeForm(state, p) {
  const cfg = state.cfg;
  if (p.formCd > 0 || state.phase === PHASE.ENDED) return false;
  let best = null, bd = cfg.formRange;
  for (const d of state.map.decoys) {
    const dd = dist(p.x, p.y, d.x, d.y);
    if (dd < bd && d.type !== p.type) { bd = dd; best = d; }
  }
  if (!best) return false;
  p.type = best.type;
  p.formCd = cfg.formCooldown;
  p.idleT = 0;
  state.events.push({ t: 'form', id: p.id, type: p.type, x: p.x, y: p.y });
  return true;
}

// Kỹ năng đồ vật 1: tăng tốc ngắn (đang chạy nên dễ bị thấy)
function tryDash(state, p) {
  const cfg = state.cfg;
  if (p.skillCd1 > 0 || state.phase === PHASE.ENDED) return false;
  p.skillCd1 = cfg.dashCooldown; p.dashT = cfg.dashDuration; p.skillUses++;
  state.events.push({ t: 'dash', id: p.id, x: p.x, y: p.y });
  return true;
}

// Kỹ năng đồ vật 2: Mồi chuông, tạo tiếng chuông giả ở nơi khác để đánh lạc hướng Santa
function tryLure(state, p) {
  const cfg = state.cfg;
  if (p.skillCd2 > 0 || state.phase === PHASE.ENDED) return false;
  const m = state.map;
  for (let k = 0; k < 16; k++) {
    const a = state.rng.range(0, Math.PI * 2), d = state.rng.range(cfg.lureMinDist, cfg.lureMaxDist);
    const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
    if (x < m.bounds.minX || x > m.bounds.maxX || y < m.bounds.minY || y > m.bounds.maxY) continue;
    if (circleHitsRects(x, y, 0.5, m.solids)) continue;
    p.skillCd2 = cfg.lureCooldown; p.skillUses++;
    state.noises.push({ x, y, t: state.time, by: p.id });
    state.events.push({ t: 'noise', x, y, by: p.id });
    return true;
  }
  return false;
}

// Kỹ năng Santa: Chuông dò. Chỉ gợi ý khu vực có chuyển động gần đây, không chỉ đích danh.
function tryPulse(state, santa) {
  const cfg = state.cfg;
  if (santa.skillCd1 > 0 || state.phase !== PHASE.SEARCH || santa.stun > 0) return false;
  santa.skillCd1 = cfg.pulseCooldown; santa.skillUses++;
  const pings = [];
  for (const q of state.players) {
    if (q.role !== 'prop' || !q.alive) continue;
    if (dist(santa.x, santa.y, q.x, q.y) > cfg.pulseRadius) continue;
    if (state.time - q.lastMoveAt > cfg.pulseMemory) continue;
    pings.push({ x: q.x + state.rng.range(-1.6, 1.6), y: q.y + state.rng.range(-1.6, 1.6) });
  }
  state.events.push({ t: 'pulse', by: santa.id, x: santa.x, y: santa.y, r: cfg.pulseRadius, pings });
  return true;
}

// Bắt giữ: chỉ chạy trong lõi. Giao diện chỉ gửi "ý định bắt".
export function tryCapture(state, santa) {
  const cfg = state.cfg;
  if (state.phase !== PHASE.SEARCH || santa.role !== 'santa' || !santa.alive) return false;
  if (santa.captureCd > 0 || santa.stun > 0) return false;
  santa.captureCd = cfg.captureCooldown;
  const reach = cfg.captureRange + cfg.captureLagTolerance;
  let target = null, bd = reach;
  for (const q of state.players) {
    if (q.role !== 'prop' || !q.alive) continue;
    const d = dist(santa.x, santa.y, q.x, q.y);
    if (d < bd && lineOfSight(santa.x, santa.y, q.x, q.y, state.map.sightRects)) { bd = d; target = q; }
  }
  if (target) {
    target.alive = false;
    target.caughtAt = state.time;
    santa.captures++;
    state.events.push({ t: 'capture', by: santa.id, target: target.id, x: target.x, y: target.y, type: target.type });
    return true;
  }
  for (const d of state.map.decoys) {
    if (dist(santa.x, santa.y, d.x, d.y) < cfg.captureRange) {
      santa.stun = cfg.decoyStun;
      santa.misses++; santa.decoyHits++;
      state.events.push({ t: 'decoy', by: santa.id, x: d.x, y: d.y, type: d.type });
      return false;
    }
  }
  santa.stun = cfg.missStun;
  santa.misses++;
  state.events.push({ t: 'miss', by: santa.id, x: santa.x, y: santa.y });
  return false;
}

function checkEnd(state) {
  if (state.phase !== PHASE.SEARCH) return;
  const alive = state.players.filter((p) => p.role === 'prop' && p.alive).length;
  const props = state.players.filter((p) => p.role === 'prop').length;
  if (props > 0 && alive === 0) return end(state, 'santa');
  if (state.searchLeft <= 0) { state.searchLeft = 0; return end(state, 'props'); }
}

function end(state, winner) {
  state.phase = PHASE.ENDED;
  state.winner = winner;
  state.endedAt = state.time;
  state.events.push({ t: 'end', winner });
}

export function aliveProps(state) {
  return state.players.filter((p) => p.role === 'prop' && p.alive).length;
}

// Điểm số: Santa +100/lần bắt, thưởng thời gian còn lại nếu bắt hết, trừ nhẹ khi bắt nhầm mồi.
// Đồ vật +1/giây sống sót, +250 nếu sống đến hết giờ, +15/lần dùng kỹ năng (tối đa 5 lần).
export function scoreOf(state, p) {
  const total = state.cfg.searchTime, prep = state.cfg.prepTime;
  if (p.role === 'santa') {
    let s = p.captures * 100 - p.decoyHits * 10;
    if (state.winner === 'santa') s += Math.round(Math.max(0, state.searchLeft));
    return Math.max(0, s);
  }
  const survived = p.alive ? total : Math.max(0, Math.min(total, (p.caughtAt ?? prep) - prep));
  return Math.round(survived) + (p.alive && state.winner === 'props' ? 250 : 0) + Math.min(5, p.skillUses) * 15;
}

export function summarize(state) {
  const total = state.cfg.searchTime, prep = state.cfg.prepTime;
  return {
    winner: state.winner,
    elapsed: Math.max(0, (state.endedAt ?? state.time) - prep),
    players: state.players.map((p) => ({
      id: p.id, name: p.name, human: p.human, role: p.role, type: p.type, alive: p.alive,
      survived: p.role === 'prop' ? Math.min(total, p.alive ? total : Math.max(0, p.caughtAt - prep)) : null,
      captures: p.captures, misses: p.misses, score: scoreOf(state, p),
    })),
  };
}

// Chọn Santa cho ván tiếp theo: người ít làm Santa nhất, hòa thì ngẫu nhiên.
export function pickNextSanta(ids, history, rng) {
  const count = (id) => history.filter((h) => h === id).length;
  const min = Math.min(...ids.map(count));
  return rng.pick(ids.filter((id) => count(id) === min));
}
