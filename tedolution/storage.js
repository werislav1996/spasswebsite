import { parseRecords } from './records.js';
import { chapters } from './mission.js';
export const defaults = {
  quality: -1,
  autoSprint: true,
  assist: true,
  autoReload: true,
  sensitivity: 1,
  shake: 0.7,
  opacity: 0.83,
  size: 1,
  offset: 0,
  left: false,
  markers: true,
  subtitles: true,
  damage: false,
  music: 0.47,
  volume: 0.68,
  voice: 0.92,
  effects: 1,
  gore: true,
};
const key = 'tedolution.v1';
export function profile(store) {
  let saved = {};
  try {
    store ??= localStorage;
    const data = JSON.parse(store.getItem(key));
    if (data?.version === 1) saved = data;
  } catch {}
  const opts = { ...defaults },
    gear = { primary: 0, side: 10, blade: 12, helmet: false };
  for (const k in opts) {
    const v = saved.options?.[k];
    if (typeof v === typeof opts[k] && (typeof v === 'boolean' || Number.isFinite(v))) opts[k] = v;
  }
  for (const [k, lo, hi] of [
    ['quality', -1, 3],
    ['music', 0, 1],
    ['volume', 0, 1],
    ['voice', 0, 1],
    ['sensitivity', 0.35, 2.4],
    ['shake', 0, 1],
    ['size', 0.78, 1.18],
    ['offset', -2, 7],
    ['opacity', 0.3, 1],
    ['effects', 0.2, 1.5],
  ]) {
    if (opts[k] < lo || opts[k] > hi || (k === 'quality' && !Number.isInteger(opts[k])))
      opts[k] = defaults[k];
  }
  for (const [k, lo, hi] of [
    ['primary', 0, 9],
    ['side', 10, 11],
    ['blade', 12, 17],
  ]) {
    const i = saved.gear?.[k];
    if (Number.isInteger(i) && i >= lo && i <= hi) gear[k] = i;
  }
  gear.helmet = saved.gear?.helmet === true;
  opts.positions = {};
  for (const [name, point] of Object.entries(saved.options?.positions || {})) {
    if (!/^(fire|melee|dodge|block|aim|grenade|special|cycle|reload|heal|interact)$/.test(name)) continue;
    if (
      Array.isArray(point) &&
      point.length === 2 &&
      point.every((n) => Number.isFinite(n) && n >= 0 && n <= 100)
    )
      opts.positions[name] = [...point];
  }
  const c = saved.checkpoint;
  const valid =
    c &&
    Number.isInteger(c.chapter) &&
    Number.isInteger(c.index) &&
    chapters[c.chapter]?.[c.index] &&
    Number.isInteger(c.difficulty) &&
    c.difficulty >= 0 &&
    c.difficulty <= 3 &&
    Array.isArray(c.state?.squad) &&
    c.state.squad[0]?.kind === 'ted' &&
    c.state.squad[0].hp > 0 &&
    Number.isFinite(c.seconds) &&
    c.seconds >= 0 &&
    Number.isFinite(c.state.squad[0].hp);
  if (valid && (!Number.isSafeInteger(c.runKills) || c.runKills < 0)) c.runKills = 0;
  const record = (k) => (Number.isFinite(saved[k]) && saved[k] > 0 ? saved[k] : 0);
  const data = {
    version: 1,
    options: opts,
    gear,
    checkpoint: valid ? c : null,
    wins: record('wins'),
    best: record('best'),
    horde: record('horde'),
    arenas: parseRecords(saved.arenas),
    kills: record('kills'),
  };
  return {
    data,
    save() {
      try {
        store.setItem(key, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    },
  };
}
