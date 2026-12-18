export const arenas = [1, 3, 6];
export const metrics = ['kills', 'bosses', 'finishers', 'parries', 'revives', 'pickups', 'shots', 'damage'];
const num = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
function row(s = {}) {
  const value = {};
  for (const k of [...metrics, 'seconds', 'wave', 'attempts', 'score']) value[k] = num(s?.[k]);
  value.difficulty = [0, 1, 2, 3].includes(s?.difficulty) ? s.difficulty : 1;
  return value;
}
export function parseRecords(input) {
  return Object.fromEntries(
    arenas.map((k) => {
      const data = input?.[k];
      return [k, { best: row(data?.best), last: row(data?.last), totals: row(data?.totals) }];
    })
  );
}
export function run(difficulty) {
  return row({ difficulty });
}
export function track(r, e, player) {
  if (e.type === 'death' && e.target === player) {
    r.kills++;
    if (e.unit.spec?.boss) r.bosses++;
  }
  if (e.type === 'hit' && e.target === player) r.damage += Math.round(e.damage);
  if (e.unit === player) {
    const metric = {
      revive: 'revives',
      finisher: 'finishers',
      pickup: 'pickups',
      parry: 'parries',
      shot: 'shots',
    }[e.type];
    if (metric) r[metric]++;
  }
}
export function record(data, arena, r, wave, seconds) {
  const area = data.arenas[arena];
  const current = row({ ...r, wave, seconds: Math.floor(seconds) });
  const old = area.last;
  const points =
    wave * 1000 +
    current.kills * 20 +
    current.bosses * 500 +
    current.finishers * 40 +
    current.parries * 15 +
    current.revives * 60;
  current.score = Math.round(points * [0.75, 1, 1.25, 1.5][r.difficulty]);
  for (const k of [...metrics, 'seconds', 'wave', 'score'])
    area.totals[k] += Math.max(0, current[k] - (r.started ? old[k] : 0));
  if (!r.started) area.totals.attempts++;
  r.started = true;
  area.last = current;
  if (current.score > area.best.score) area.best = { ...current };
  data.horde = Math.max(data.horde, wave);
  return current;
}
