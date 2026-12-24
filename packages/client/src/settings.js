// Cài đặt và dữ liệu lưu cục bộ (localStorage, có xử lý lỗi khi bị chặn).
const KEY = 'cph.settings.v1';
const STATS_KEY = 'cph.stats.v1';

export const DEFAULTS = {
  musicOn: true, sfxOn: true, musicVol: 0.6, sfxVol: 0.8,
  quality: 'auto', // auto | high | low
  mode: 'santa', // santa | prop
  mapId: 'village', // village | workshop
  difficulty: 'normal', // easy | normal | hard
  bots: 5, duration: 240,
  seenHelp: false,
};

let cache = null;
const listeners = new Set();

function read(key) {
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : null; } catch { return null; }
}
function write(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* bộ nhớ bị chặn: bỏ qua */ } }

export const settings = {
  get() { return (cache ||= { ...DEFAULTS, ...(read(KEY) || {}) }); },
  set(patch) {
    cache = { ...this.get(), ...patch };
    write(KEY, cache);
    listeners.forEach((fn) => fn(cache, patch));
  },
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

const EMPTY_STATS = { games: 0, wins: 0, santaGames: 0, santaWins: 0, propGames: 0, propWins: 0, captures: 0, bestScore: 0, totalScore: 0 };
export const stats = {
  get() { return { ...EMPTY_STATS, ...(read(STATS_KEY) || {}) }; },
  record(r) {
    const s = this.get();
    s.games++; s.captures += r.captures || 0; s.totalScore += r.score || 0;
    s.bestScore = Math.max(s.bestScore, r.score || 0);
    if (r.role === 'santa') { s.santaGames++; if (r.won) s.santaWins++; } else { s.propGames++; if (r.won) s.propWins++; }
    if (r.won) s.wins++;
    write(STATS_KEY, s);
    return s;
  },
};
