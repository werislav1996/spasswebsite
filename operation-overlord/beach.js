import { dist, bearing, pt, clamp } from './campaign.js';
import { approaches, coastalPosts } from './coast.js';
import { eye, weapons } from './weapons.js';

// The two routes are alternatives, not sequential visits. A post is tied to its
// gunner throughout his life. Reserves are present behind the rise from the outset.
export function defenders(s, enemy) {
  if (s.ch > 2) return;
  for (const [i, x] of coastalPosts.entries()) {
    // Chapter selection and migrated saves start behind a secured beach.
    // A continuous landing keeps its surviving defenders and never repopulates.
    if (s.ch === 2 && (i >> 1) === s.beach.route) continue;
    const gunner = enemy(s, x, -112, 2, 'casemate', 'mg42');
    Object.assign(gunner, { station: true, post: i, yaw: Math.PI, pitch: -.075, burst: 0 });
    for (const offset of [-2.1, 2.1])
      Object.assign(enemy(s, x + offset, -112, 0, 'casemate', offset < 0 ? 'k98' : 'g43'), { post: i });
  }
  const lines = [
    [[-42,-54],[-25,-57],[-15,-69],[5,-71],[18,-62],[32,-48],[47,-69]],
    [[-38,-79],[-23,-86],[-6,-83],[8,-82],[22,-88],[34,-83],[51,-82]],
    [[-25,-121],[-16,-123],[-5,-121],[3,-127],[12,-123],[24,-121],[40,-122]],
  ];
  lines.forEach((line, depth) => line.forEach(([x,z], i) => {
    if (s.ch === 2 && depth < 2) return;
    const a = enemy(s, x, z, i, 'shore', ['k98','g43','mg34','k98','g43','k98','mp40'][i]);
    a.line = depth;
    if (depth === 2) a.assault = pt(clamp(x * .37, -9, 15), -99 - i % 3);
  }));
}
export const ready = (a, s) => a && a.hp > 0 && !(a.down > s.t) && !a.wounded && !a.carried;
export const dormant = (a, s) => (a.group === 'shore' && a.line > 0 && s.ch < 2 &&
    (a.line === 1 ? !s.beach.firstCoverReached && s.p.z > -30 : !s.beach.sectorSecured && s.p.z > -67)) ||
  (a.group === 'sector3' && s.ch < 3 && (!s.broken.breach || a.z < -155));

export function initLanding(ch) {
  const state = { route: 0, chores: {}, landingStarted: ch >= 1, landed: ch >= 2 };
  if (ch >= 2) Object.assign(state, { firstCoverReached: true, beachEngaged: true,
    squadAdvanced: true, sectorSecured: true, shingleReached: true });
  if (ch >= 3) Object.assign(state, { approachSecured: true, breachOpened: true, passedWire: true, signal: true });
  return state;
}

function guide(s) {
  const { route } = s.beach;
  return s.step < 2 ? (s.p.x > 0 ? 1 : 0) : route;
}
export function frontLine(s) {
  const lane = guide(s);
  return s.actors.filter(a => a.station && a.hp > 0 && !a.disabled && (a.post >> 1) === lane);
}
export function landmark(s, q) {
  if (s.ch !== 1 || !s.step) return q;
  const route = approaches[guide(s)];
  const [x,z] = route[[0,0,1,3,4][s.step]];
  if (s.step === 3) {
    const threat = frontLine(s).sort((a,b) => dist(a,s.p) - dist(b,s.p))[0];
    if (threat) return { ...q, x: threat.x, z: threat.z, text: 'Decke den Trupp · MG ' + (threat.x < 0 ? 'links' : 'rechts') + ' auf der Höhe' };
    return { ...q, x, z, text: 'Rücke mit dem Trupp über das Wrackfeld vor' };
  }
  return { ...q, x, z };
}

export function beachOrders(s, a, index) {
  const job = s.beach.chores[a.id];
  if (job) return job;
  if (!a.core && !a.landing) return a.advance;
  const ted = a.id === 'ted';
  if (s.ch === 2) {
    if (s.broken.breach) return pt(4 + (index % 3 - 1) * .7, -119 + index % 4);
    if (a.id === 'baker') return pt(5.5,-88.6);
    return pt(ted ? 2.3 : -4 + index * 1.75, ted ? -99 : -94 - index % 3);
  }
  const route = approaches[a.landing ? +(a.x > 0) : guide(s)];
  const rank = s.step <= 1 ? 0 : s.step === 2 ? 1 :
    s.step === 3 ? (s.p.z < -45 || !frontLine(s).length ? 3 : 2) : 4;
  const [x,z] = route[rank];
  if (a.landing) {
    const boatX = a.boatX ?? a.x, flank = Math.sign(boatX);
    return pt(flank * (Math.abs(boatX) * .72 + (index % 4) * 2.5), z - 12 - index % 7);
  }
  if (ted) {
    a.intent = dist(a, {x,z}) < 3 ? 'watch' : 'lead';
    return pt(x + (rank === 0 ? 1 : .4), z + .2);
  }
  return pt(x + (index % 2 ? -1 : 1) * (.65 + (index % 3) * .95), z + 1 + index % 3);
}

// A working party holds a physical position and can be relieved when pinned down.
// Reassign only on casualty or failure to reach it. Nobody is moved by the script.
function assign(g, name, ids, point, pose, duration, dt) {
  const s = g.s, b = s.beach;
  if (b[name]) return;
  let worker = s.actors.find(a => b.chores[a.id]?.name === name);
  if (worker && (!ready(worker,s) || s.t > b.chores[worker.id].deadline)) {
    delete b.chores[worker.id];
    worker.think = 0;
    worker = undefined;
  }
  if (!worker) {
    const pool = s.actors.filter(a => ready(a,s) && ids.includes(a.id) && !b.chores[a.id]);
    pool.sort((a,c) => ids.indexOf(a.id) - ids.indexOf(c.id));
    worker = pool.find(a => dist(a,point) < 26) || pool[0];
    if (!worker) return;
    b.chores[worker.id] = { name, x:point.x, z:point.z, pose, deadline: s.t + 15 + dist(worker,point) / 2 };
    worker.think = worker.replan = 0;
  }
  const job = b.chores[worker.id];
  if (dist(worker,point) > 1.85 || worker.stun > s.t) return;
  job.progress = (job.progress || 0) + dt;
  worker.pose = pose;
  worker.yaw = bearing(worker, point);
  worker.target = null;
  if (job.progress < duration) return;
  delete b.chores[worker.id];
  b[name] = worker.id;
  worker.think = worker.replan = 0;
  if (name === 'signal') {
    g.audio.signal();
  } else if (name === 'cut') {
    s.broken.breach = true;
    g.audio.sample('clink', .67, .7, point);
    g.fx.burst(point, 'spark', 8);
  } else {
    const mate = s.actors.find(a => a.id === name);
    s.rescued[name] = true;
    Object.assign(mate, { wounded: false, riseAt: s.t, pose: 'watch', advance: pt(mate.x - 1, mate.z + 4) });
  }
}

export function landingTick(g, dt, q, next) {
  const s = g.s, p = s.p, b = s.beach;
  const allies = s.actors.filter(a => a.core && ready(a,s));
  const withTeam = z => allies.some(a => a.z < z);
  const localThreat = (x,z,r) => s.actors.some(a => a.side === 'axis' && ready(a,s) && !a.retreat &&
    !dormant(a,s) && dist(a,{x,z}) < r && Math.abs(a.y - g.world.floor(x,z)) < 4);
  if (s.ch <= 2) {
    for (const id of ['miller','reed']) {
      const mate = s.actors.find(a => a.id === id);
      if (mate?.wounded && (s.ch === 2 || p.z < mate.z + 33))
        assign(g, id, ['evans','davis','owen','mason'], mate, 'aid', 2.7, dt);
    }
    if (s.ch === 2) {
      assign(g, 'signal', ['cole','mason','owen','ted'], pt(-1,-91), 'radio', 2.4, dt);
      if (b.approachSecured && !s.broken.breach)
        assign(g, 'cut', ['baker','mason','davis','owen','ted','cole','evans'], pt(4,-102.45), 'aid', 3.8, dt);
    }
    // Use supplies once, only when the player actually needs them.
    if (dist(p,{x:-3,z:-89}) < 3 && !b.ammo &&
        p.gear.some(k => k.reserve < weapons[k.id].cap * 10)) {
      for (const k of p.gear) k.reserve += weapons[k.id].cap * 4;
      p.grenades = Math.max(3,p.grenades);
      b.ammo = true;
      g.notice('Owen · Munition erhalten');
    }
    if (!b.dressing && dist(p,{x:14,z:-88}) < 3 && p.hp < 90) {
      p.hp = Math.min(100,p.hp + 35);
      b.dressing = s.spareDressing = true;
      g.notice('Evans · Notverband erhalten');
    }
  }
  if (!q.combat) return false;
  let done = false;
  switch (q.combat) {
    case 'landingStarted':
      done = p.z < 10.5 && !p.deck;
      b.landed = done;
      break;
    case 'firstCoverReached':
      if (p.z < -10 && p.z > -101 && p.lift === 0) {
        const from = s.actors.filter(a => a.station && a.hp > 0);
        // No mandatory pose in a sufficiently deep crater or behind a wreck.
        const protectedFrom = from.filter(a => !g.world.sight(eye(a),eye(p))).length;
        done = !from.length || (protectedFrom >= Math.ceil(from.length / 2) &&
          (p.stance || protectedFrom === from.length) && p.moving < .65);
        if (done) b.route = +(p.x > 0);
      }
      break;
    case 'squadAdvanced':
      done = p.z < -30 && withTeam(-23) && b.beachEngaged;
      break;
    case 'sectorSecured':
      done = !frontLine(s).length && p.z < -58 && withTeam(-45);
      break;
    case 'shingleReached':
      done = p.z < -85 && Math.abs(p.x) < 24 && withTeam(-71);
      break;
    case 'approachSecured':
      done = p.z < -93 && Math.abs(p.x - 4) < 19 && !localThreat(4,-98,13) && withTeam(-85);
      break;
    case 'breachOpened':
      done = b.signal && s.broken.breach;
      break;
    case 'passedWire':
      done = s.broken.breach && p.z < -110 && withTeam(-105);
      break;
    case 'slopeSecured':
      done = p.z < -135 && Math.abs(p.x-4) < 13 && !localThreat(4,-139,6);
      break;
    case 'trenchSecured':
      done = p.z < -158 && !localThreat(4,-161,12) && withTeam(-139);
      break;
    case 'passage':
      done = p.z < -184 && b.trenchSecured;
      break;
    case 'chart':
      done = s.broken.door && dist(p,q) < 3 && !localThreat(q.x,q.z,7);
      break;
  }
  if (done) {
    b[q.combat] = true;
    if (q.combat === 'passedWire') b.chores = {};
    next();
  }
  return true;
}
