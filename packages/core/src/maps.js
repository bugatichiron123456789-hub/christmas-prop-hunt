import { buildMap1 } from './map1.js';
import { buildMap2 } from './map2.js';
export const MAPS = { lang: buildMap1, xuong: buildMap2 };
export function buildMap(id, seed) { return (MAPS[id] || buildMap1)(seed); }
