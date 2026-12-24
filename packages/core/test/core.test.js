import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMap, buildMap1, createGame, step, tryCapture, PHASE, createBot, createRng, summarize,
  pickNextSanta, findPath, DEFAULT_CONFIG, resolveCircle,
} from '../src/index.js';

const players = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `P${i + 1}`, isBot: true }));

function makeGame(seed = 1, n = 6, extra = {}) {
  const map = buildMap1(seed);
  return createGame({ map, players: players(n), santaId: 1, seed, ...extra });
}

for (const mapId of ['lang', 'xuong']) test(`bản đồ ${mapId}: mọi điểm ẩn và điểm xuất phát đi tới được từ chỗ Santa`, () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    const map = buildMap(mapId, seed);
    assert.ok(map.spots.length >= 40, 'đủ điểm ẩn');
    for (const s of [...map.spots, ...map.propSpawns.slice(0, 20)]) {
      assert.ok(findPath(map.nav, map.santaSpawn.x, map.santaSpawn.y, s.x, s.y), `điểm ${s.x},${s.y} không tới được`);
    }
    for (const d of map.decoys) {
      assert.ok(!map.solids.some((o) => Math.abs(o.x - d.x) < o.w / 2 && Math.abs(o.y - d.y) < o.h / 2), 'vật mồi nằm trong vật cản');
    }
  }
});

test('va chạm: người chơi không đi xuyên tường nhà', () => {
  const map = buildMap1(1);
  const house = map.objects.find((o) => o.kind === 'house');
  const p = resolveCircle({ x: house.x, y: house.y }, 0.5, map.solids, map.bounds);
  const inside = Math.abs(p.x - house.x) < house.w / 2 && Math.abs(p.y - house.y) < house.h / 2;
  assert.ok(!inside, 'bị đẩy ra khỏi nhà');
});

test('Santa bị đóng băng trong pha chuẩn bị và tìm kiếm bắt đầu sau 20 giây', () => {
  const g = makeGame();
  const santa = g.players[0];
  const x0 = santa.x;
  for (let i = 0; i < 30; i++) step(g, { 1: { dx: 1, dy: 0 } }, 1 / 30);
  assert.equal(santa.x, x0);
  for (let i = 0; i < 30 * 21; i++) step(g, {}, 1 / 30);
  assert.equal(g.phase, PHASE.SEARCH);
});

test('không thể bắt trong pha chuẩn bị, và chỉ Santa mới bắt được', () => {
  const g = makeGame();
  const [santa, prop] = g.players;
  prop.x = santa.x + 0.8; prop.y = santa.y;
  assert.equal(tryCapture(g, santa), false);
  g.phase = PHASE.SEARCH;
  assert.equal(tryCapture(g, prop), false);
  assert.equal(prop.alive, true);
});

test('bắt giữ: hợp lệ trong tầm, trượt khi ngoài tầm, có khựng và hồi chiêu', () => {
  const g = makeGame();
  g.phase = PHASE.SEARCH;
  const [santa, p2, p3] = g.players;
  // đặt người trốn ở chỗ trống cách xa nhau
  p2.x = santa.x + 1.0; p2.y = santa.y; p3.x = 5; p3.y = 5;
  assert.equal(tryCapture(g, santa), true);
  assert.equal(p2.alive, false);
  assert.equal(santa.captures, 1);
  // hồi chiêu: bắt ngay lập tức bị từ chối
  assert.equal(tryCapture(g, santa), false);
  assert.equal(p3.alive, true);
  santa.captureCd = 0;
  p3.x = santa.x + 6; p3.y = santa.y;
  const before = g.players.filter((p) => p.alive).length;
  assert.equal(tryCapture(g, santa), false);
  assert.equal(g.players.filter((p) => p.alive).length, before);
  assert.ok(santa.stun >= g.cfg.missStun - 1e-9);
  assert.equal(santa.misses >= 1, true);
});

test('không bắt xuyên tường', () => {
  const g = makeGame();
  g.phase = PHASE.SEARCH;
  const [santa, p2] = g.players;
  const house = g.map.objects.find((o) => o.kind === 'house');
  santa.x = house.x - house.w / 2 - 0.55; santa.y = house.y;
  p2.x = house.x + house.w / 2 + 0.55; p2.y = house.y;
  assert.equal(tryCapture(g, santa), false);
  assert.equal(p2.alive, true);
});

test('dữ liệu điều khiển xấu bị làm sạch (NaN, vô hạn, tốc độ gian lận)', () => {
  const g = makeGame();
  g.phase = PHASE.SEARCH;
  const p = g.players[1];
  const x0 = p.x, y0 = p.y;
  step(g, { 2: { dx: NaN, dy: Infinity } }, 1 / 30);
  assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  p.x = x0; p.y = y0;
  step(g, { 2: { dx: 1000, dy: 1000 } }, 1);
  const moved = Math.hypot(p.x - x0, p.y - y0);
  assert.ok(moved <= g.cfg.propSpeed + 1e-6, `đi quá nhanh: ${moved}`);
});

test('thắng thua: hết người trốn thì Santa thắng; hết giờ thì đồ vật thắng', () => {
  let g = makeGame();
  g.phase = PHASE.SEARCH;
  g.players.slice(1).forEach((p) => { p.alive = false; p.caughtAt = 30; });
  step(g, {}, 1 / 30);
  assert.equal(g.phase, PHASE.ENDED);
  assert.equal(g.winner, 'santa');
  g = makeGame();
  g.phase = PHASE.SEARCH; g.searchLeft = 0.01;
  step(g, {}, 1 / 30);
  assert.equal(g.winner, 'props');
});

test('đổi dạng: cần ở gần vật mẫu và có thời gian hồi', () => {
  const g = makeGame();
  const p = g.players[1];
  const d = g.map.decoys.find((x) => x.type !== p.type) || g.map.decoys[0];
  p.x = d.x + 0.5; p.y = d.y;
  p.type = d.type === 'gift_red' ? 'bell' : 'gift_red';
  step(g, { 2: { interact: true } }, 1 / 30);
  assert.equal(p.type, d.type);
  assert.ok(p.formCd > 10);
  const t = p.type;
  const other = g.map.decoys.find((x) => x.type !== t);
  p.x = other.x; p.y = other.y;
  step(g, { 2: { interact: true } }, 1 / 30);
  assert.equal(p.type, t, 'còn hồi chiêu nên không đổi được');
});

test('kỹ năng đồ vật: tăng tốc có hồi chiêu, mồi chuông tạo tiếng động ở nơi khác', () => {
  const g = makeGame();
  g.phase = PHASE.SEARCH;
  const p = g.players[1];
  step(g, { 2: { skill1: true } }, 1 / 30);
  assert.ok(p.dashT > 1 && p.skillCd1 > 15);
  p.dashT = 0;
  step(g, { 2: { skill1: true } }, 1 / 30);
  assert.ok(p.dashT === 0, 'còn hồi chiêu nên không tăng tốc lại');
  step(g, { 2: { skill2: true } }, 1 / 30);
  assert.equal(g.noises.length, 1);
  const n = g.noises[0];
  const d = Math.hypot(n.x - p.x, n.y - p.y);
  assert.ok(d >= g.cfg.lureMinDist - 1e-6 && d <= g.cfg.lureMaxDist + 1e-6);
});

test('Chuông dò của Santa chỉ gợi ý vật vừa chuyển động, có hồi chiêu', () => {
  const g = makeGame();
  g.phase = PHASE.SEARCH; g.time = 100;
  const [santa, a, b] = g.players;
  a.x = santa.x + 3; a.y = santa.y; a.lastMoveAt = 99;   // vừa di chuyển
  b.x = santa.x - 3; b.y = santa.y; b.lastMoveAt = 50;   // đứng yên lâu
  step(g, { 1: { skill1: true } }, 1 / 30);
  const ev = g.events.find((e) => e.t === 'pulse');
  assert.ok(ev);
  assert.equal(ev.pings.length, 1);
  assert.ok(Math.hypot(ev.pings[0].x - a.x, ev.pings[0].y - a.y) < 2.3, 'chỉ gần đúng, không chính xác');
  assert.ok(santa.skillCd1 > 20);
});

test('luân phiên Santa: người ít làm Santa nhất được chọn', () => {
  const rng = createRng(5);
  assert.equal(pickNextSanta([1, 2, 3], [1, 2, 1, 2], rng), 3);
  const next = pickNextSanta([1, 2, 3], [1, 2, 3], rng);
  assert.ok([1, 2, 3].includes(next));
});

// --- Mô phỏng nguyên ván với AI: ván phải kết thúc đúng luật, không treo, không kẹt ---
for (const difficulty of ['easy', 'normal', 'hard']) {
  test(`ván AI hoàn chỉnh (${difficulty}) kết thúc đúng luật trên nhiều hạt giống`, () => {
    const results = { santa: 0, props: 0 };
    for (const seed of [11, 12, 13, 14, 15, 16]) {
      const map = buildMap(seed % 2 ? 'lang' : 'xuong', seed);
      const g = createGame({ map, players: players(6), santaId: 1, seed, config: { searchTime: 240 } });
      const bots = g.players.map((p) => createBot(g, p, difficulty, seed));
      const dt = 1 / 30;
      let guard = 0;
      while (g.phase !== PHASE.ENDED && guard++ < 30 * 400) {
        const inputs = {};
        g.players.forEach((p, i) => { inputs[p.id] = bots[i].think(dt); });
        step(g, inputs, dt);
        for (const ev of g.events) bots.forEach((b) => b.onEvent?.(ev));
        for (const p of g.players) {
          assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), 'vị trí hợp lệ');
          assert.ok(p.x >= g.map.bounds.minX - 1e-6 && p.x <= g.map.bounds.maxX + 1e-6, 'trong biên');
        }
      }
      assert.equal(g.phase, PHASE.ENDED, `ván không kết thúc (seed ${seed})`);
      results[g.winner]++;
      const s = summarize(g);
      assert.equal(s.players.filter((p) => p.role === 'santa').length, 1);
    }
    console.log(`  ${difficulty}: Santa thắng ${results.santa}, đồ vật thắng ${results.props}`);
  });
}
