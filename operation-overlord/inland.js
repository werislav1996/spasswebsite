import { angle, bearing, clamp, dist, pt } from './campaign.js';
import { ready } from './beach.js';
import { eye } from './weapons.js';
import { enemy } from './squad.js';

// A job belongs to the current objective, not the chapter. Save its worker and
// accumulated work, but never an actor reference (checkpoints are JSON).
const jobs = {
  generator: [['cole', 'owen', 'davis'], 'load', 2.5, 'Antrieb abschalten'],
  lift: [['mason', 'baker', 'owen'], 'load', 2.8, 'Winde blockieren'],
  sabotage: [['baker', 'mason', 'davis'], 'aid', 3.5, 'Geschütz blockieren'],
  phone: [['cole', 'owen', 'linde'], 'radio', 3.2, 'Anschluss herstellen'],
  barn: [['cole', 'owen', 'davis'], 'radio', 2.7, 'Shermans anfunken'],
  breach: [['baker', 'mason', 'davis'], 'aid', 3.4, 'Riegel lösen'],
};
const hostile = (a) => a.side === 'axis' && a.hp > 0 && !a.retreat;
const vehicle = (s, id) => s.vehicles.find((v) => v.id === id);
const playerName = (id) => id[0].toUpperCase() + id.slice(1);
const sites = {
  west: { x: -19, z: -426, id: 'battery-19' },
  east: { x: 24, z: -431, id: 'battery24' },
};
function battery(s, second) {
  const eastFirst = s.choices?.battery === 'other';
  return eastFirst !== second ? sites.east : sites.west;
}

function location(s, q) {
  if (q.field === 'sabotage') {
    const gun = battery(s, true);
    return { ...q, ...gun, text: 'Decke den Trupp am ' + (gun.x < 0 ? 'Westgeschütz' : 'Ostgeschütz') };
  }
  return q;
}

function section(g, group, positions) {
  const s = g.s;
  if (s.flags[group]) return;
  s.flags[group] = true;
  const first = s.serial;
  for (const [i, [x, z, tx, tz]] of positions.entries()) {
    const a = enemy(s, x, z, i, group, i === 0 ? 'mg34' : i % 2 ? 'mp40' : 'g43');
    if (tx != null) a.approach = pt(tx, tz);
    a.rush = i > 0;
    a.alert = false;
  }
  g.ai.place(first);
}

export function prepareField(g, q) {
  const s = g.s;
  if (q.field === 'sabotage') {
    const x = battery(s, true).x;
    section(g, 'batteryGuard', [
      [x, -460, x, -440],
      [x - 6, -467, x - 4, -432],
      [x + 5, -465, x + 3, -431],
      [0, -458, x, -428],
    ]);
  }
  if (q.mode === 'escort') {
    section(g, 'marketGuard', [
      [-8, -1014, -7, -991],
      [4, -1018, 3, -990],
      [14, -1014, 8, -987],
    ]);
  }
  if (q.field === 'bridgehead') {
    section(g, 'southBank', [
      [9, -1058],
      [2, -1051],
      [-5, -1048],
    ]);
  }
  if (q.field === 'courtyard') {
    section(g, 'lastGuard', [
      [-19, -1260, -6, -1245],
      [21, -1260, 9, -1241],
      [-7, -1267, -5, -1248],
      [6, -1264, 6, -1237],
    ]);
  }
}

// Nearby enemies behind an intact building cannot stall a worker indefinitely.
// Count a defender only when he can cover the work site or engage Martin.
function danger(g, q) {
  if (!q.clear) return;
  const s = g.s,
    site = { x: q.x, y: g.world.floor(q.x, q.z) + 1.35, z: q.z };
  return s.actors.find(
    (a) =>
      hostile(a) && dist(a, q) < q.clear && (g.world.sight(eye(a), site) || g.world.sight(eye(a), eye(s.p)))
  );
}
function watch(g, target, yaw, pitch, id) {
  const p = g.s.p;
  const distance = dist(p, target);
  const elevation = Math.atan2(target.y - eye(p).y, distance);
  return (
    Math.abs(angle(bearing(p, target) - p.yaw)) <= yaw &&
    Math.abs(p.pitch - elevation) <= pitch &&
    g.world.sight(eye(p), target, id)
  );
}

export function fieldTarget(g, base) {
  const s = g.s,
    q = location(s, base),
    p = s.p;
  if (q.mode === 'escort') {
    const threat = s.actors.find((a) => a.id === s.escortThreat && hostile(a));
    if (threat) return { ...threat, text: 'Sichere die Gasse für die Familie', enemy: true };
    const left = s.actors.find((a) => a.side === 'civil' && a.static && dist(a, q) > 4);
    if (left) return { ...q, x: left.x, z: left.z, text: 'Kehre zur Familie zurück' };
    return q;
  }
  if (q.field === 'lookout' && p.y > 12)
    return { ...q, text: 'Schau nach Norden zur Steinbrücke', hint: 'Blick durch die Turmöffnung · 012°' };
  if (q.field === 'spot') {
    const tank = vehicle(s, 'estatePanzer');
    return {
      ...q,
      text: 'Halte den Panzer im Visier oder triff ihn mit einer Rakete',
      hint:
        dist(p, tank) > 50
          ? 'Geh an der Scheune vorbei zum Feldrand'
          : 'Panzer · ' + ((Math.round((bearing(p, tank) * 180) / Math.PI) + 360) % 360) + '°',
    };
  }
  if (q.clear && dist(p, q) < Math.max(q.clear + 8, q.field === 'sabotage' ? 51 : 0)) {
    const foe = danger(g, q);
    if (foe) return { ...foe, enemy: true, text: 'Feindkontakt · ' + q.text };
  }
  const job = s.assignment,
    spec = jobs[q.field];
  if (!spec) return q;
  const name = job && playerName(job.id);
  const hint =
    job?.progress > 0 ? name + ' arbeitet · Deckung geben' : job ? name + ' ist unterwegs' : 'Stellung sichern';
  return { ...q, hint, action: s.elapsed >= 10 && !job?.progress ? spec[3] : '' };
}

function work(g, dt, q, spec) {
  const s = g.s,
    [roles, pose, duration] = spec;
  let job = s.assignment;
  let a = job && s.actors.find((a) => a.id === job.id);
  if (!ready(a, s) || job.field !== q.field || s.t > job.deadline) {
    const last = job?.id;
    s.assignment = null;
    const candidates = s.actors.filter((b) => (roles.includes(b.id) || b.core) && ready(b, s) && !b.static);
    const rank = (b) =>
      (b.id === last ? 1000 : 0) + (roles.includes(b.id) ? roles.indexOf(b.id) : 5) * 12 + dist(b, q);
    a = candidates.sort((a, b) => rank(a) - rank(b))[0];
    if (!a) return false;
    a.think = a.replan = 0;
    job = s.assignment = {
      id: a.id,
      x: q.x,
      z: q.z,
      pose,
      field: q.field,
      deadline: s.t + 12 + dist(a, q) / 2,
      progress: 0,
      duration,
    };
  }
  if (dist(a, q) > 1.85 || a.stun > s.t || !g.world.sight(eye(a), pt(q.x, q.z, 1.15))) return false;
  if (dist(s.p, q) > (q.field === 'sabotage' ? 51 : 18) || danger(g, q)) return false;
  a.pose = pose;
  a.yaw = bearing(a, q);
  a.target = null;
  job.progress += dt;
  return job.progress >= duration;
}

function escort(g, q, next) {
  const s = g.s,
    family = s.actors.filter((a) => a.side === 'civil');
  // Both civilians need to pass through the pharmacy door before they turn
  // west. The rear guard covers the intersection while the family takes cover.
  const threat = s.actors.find(
    (a) =>
      hostile(a) &&
      a.group === 'marketGuard' &&
      family.some((b) => dist(a, b) < 27 && g.world.sight(eye(a), eye(b)))
  );
  if (threat && !s.escortThreat) g.say('Owen|Am Ende der Gasse! Bleibt an der Hauswand!');
  s.escortThreat = threat?.id;
  for (const a of family) {
    const hold = dist(a, q) > 4 && (threat || dist(a, s.p) > 19);
    if (hold) {
      a.path = [];
      a.replan = 0;
      a.duck = 1;
      a.pose = 'watch';
    } else if (a.static) a.think = 0;
    a.static = !!hold;
  }
  if (!threat && family.length && family.every((a) => dist(a, q) < 4) && dist(s.p, q) < 5) {
    s.rescued.family = true;
    next();
  }
}

export function fieldTick(g, dt, base, next) {
  const s = g.s,
    p = s.p,
    q = location(s, base);
  if (q.mode === 'escort') return escort(g, q, next);
  if (q.field === 'gate') {
    if (s.broken.gate && dist(p, q) < 12) next();
    return;
  }
  if (q.field === 'lookout') {
    const high = p.y > 12 && dist(p, q) < 3.4;
    const seen = high && watch(g, pt(0, -1060, 1.5), 0.35, 0.29);
    s.observation = clamp((s.observation || 0) + dt * (seen ? 1.6 : -2.5));
    if (s.observation >= 1) {
      s.flags.spottedBridge = true;
      next();
    }
    return;
  }
  if (q.field === 'spot') {
    const tank = vehicle(s, 'estatePanzer');
    const target = { ...tank, y: tank.y + 1.76 };
    const seen = dist(p, tank) < 55 && p.aim > 0.55 && watch(g, target, 0.12, 0.1, tank.id);
    s.observation = clamp((s.observation || 0) + dt * (seen ? 0.8 : -1.8));
    if (tank.disabled || tank.destroyed || s.observation >= 1) {
      s.flags.tankStop = tank.disabled || tank.destroyed ? 'direct' : 'spotter';
      next();
    }
    return;
  }
  if (q.field === 'breach') {
    if (s.strike) return;
    if (s.broken.estate && dist(p, q) < 12 && !danger(g, q)) {
      next();
      return;
    }
  }
  const spec = jobs[q.field];
  if (spec) {
    if (work(g, dt, q, spec)) next();
    return;
  }
  const range = q.field === 'orchard' ? 13 : q.field === 'courtyard' ? 16 : 5;
  if (dist(p, q) > range || danger(g, q)) return;
  if (q.field === 'linde' && !g.world.sight(eye(p), pt(q.x, q.z, 1.25))) return;
  next();
}

export function finishField(g, q) {
  const s = g.s;
  if (jobs[q.field]) {
    const job = s.assignment;
    s.flags[q.field + 'By'] = job && job.progress >= job.duration ? job.id : 'martin';
    s.assignment = null;
    g.audio.sample('clink', 0.7, 0.8);
  }
  if (q.field === 'lookout' || q.field === 'spot') s.observation = 0;
  if (s.ch === 5) {
    if (q.field === 'generator' || q.field === 'lift') s.broken[q.field] = true;
    if (s.step === 3 || s.step === 4) {
      const gun = vehicle(s, battery(s, s.step === 4).id);
      gun.disabled = true;
      g.fx.burst(gun, 'dust', 12);
      g.audio.sample('clunk', 0.7, 0.55, gun);
    }
  }
  if (q.field === 'linde') {
    const a = s.actors.find((a) => a.id === 'linde');
    if (a) Object.assign(a, { static: false, advance: pt(7, -946), think: 0, replan: 0 });
    s.flags.lindeFreed = true;
  }
  if (q.field === 'barn') g.audio.signal();
  if (q.field === 'orchard') g.fx.burst(pt(-25, -1136, 1), 'smoke', 8);
  if (q.field === 'breach') {
    g.fx.burst(pt(4, -1218, 1), 'dust', 13);
    g.audio.sample('crack');
  }
}
