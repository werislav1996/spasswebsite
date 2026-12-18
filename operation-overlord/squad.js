import { dist, bearing, clamp, angle, selectedGoal, chapters, person, pt, ground, seeded } from './campaign.js';
import { navigation } from './navigation.js';
import { beachOrders, defenders, dormant, ready } from './beach.js';
import { eye, weapons, stationFrame, mountFrame } from './weapons.js';
const roles = [
  'Schütze',
  'MP-Schütze',
  'MG-Schütze',
  'Helfer',
  'Scharfschütze',
  'Funker',
  'Gruppenführer',
  'Besatzung',
  'Kanonier',
  'Pionier',
];
const guns = ['k98', 'mp40', 'mg34', 'k98', 'k98', 'p38', 'mp40', 'p38', 'k98', 'g43'];
export function enemy(s, x, z, i, group = '', gun) {
  const id = 'e' + s.serial++,
    a = person(id, 'axis', x, z, roles[i % 10], gun || guns[i % 10]);
  Object.assign(a, { group, home: { x, z }, think: s.t + (i % 6) * 0.05, clip: weapons[a.gun].cap });
  s.actors.push(a);
  return a;
}
export function populate(s) {
  const rand = seeded(19440606);
  const onBoat = s.ch < 2;
  const team = [
    ['ted', 'General', 'thompson', 0.28, -3.85],
    ['mason', 'Schütze', 'garand', -0.98, -2.1],
    ['davis', 'BAR-Schütze', 'bar', 1, -1.66],
    ['cole', 'Funker', 'carbine', -1, 0.08],
    ['evans', 'Sanitäter', 'carbine', 0.92, 0.65],
    ['owen', 'Helfer', 'garand', -0.9, 2],
  ];
  for (const [id, role, gun, x, z] of team) {
    const [originX, originZ] = chapters[s.ch].spawn;
    const a = person(id, 'us', originX + x, originZ + z, role, gun);
    a.core = true;
    if (onBoat) {
      a.deck = { x, z };
      a.y = 0.38;
      a.yaw = id === 'ted' ? Math.PI : x > 0 ? -1.2 : 1.2;
    }
    if (s.ch === 4) {
      a.x = [-3, -7, 7, 5, -9, 2][s.actors.length];
      a.z = -214;
      a.y = 13;
    }
    s.actors.push(a);
  }
  if (s.ch >= 3 && s.rescued.baker) {
    const [x, z] = chapters[s.ch].spawn;
    s.actors.push({ ...person('baker', 'us', x + 2, z + 2, 'Pionier', 'garand'), core: true });
  }
  if (s.ch < 3) {
    for (const [id, x, z] of [
      ['miller', -11, -51],
      ['reed', 7, -91],
      ['baker', 14, -88],
    ]) {
      const a = person(id, 'us', x, z, 'Pionier', 'garand');
      a.wounded = true;
      a.pose = 'prone';
      s.actors.push(a);
    }
    for (let i = 0; i < 14; i++) {
      const x = [-23, 22, -52, 54][i % 4] + rand() * 1.9 - 0.95,
        a = person('beach' + i, 'us', x, 18 + (i % 3), 'Schütze', 'garand');
      a.advance = pt(x * .9, -85 - rand() * 10);
      a.landing = true;
      a.boatX = [-23, 22, -52, 54][i % 4];
      s.actors.push(a);
    }
    const medic = person('medic', 'us', 14.9, -88, 'Sanitäter', 'carbine');
    medic.static = true;
    medic.pose = 'aid';
    s.actors.push(medic);
  }
  for (const [id, x, z, role] of [
    ['linde', -20, -934, 'Funker'],
    ['officer', 7, -1018, 'Offizier'],
    ['family1', 11, -976, 'civil'],
    ['family2', 13, -976, 'civil'],
  ]) {
    const a = person(id, role === 'civil' ? 'civil' : 'us', x, z, role, 'carbine');
    a.static = true;
    s.actors.push(a);
  }
  defenders(s, enemy);
  for (const [ch, z, n, x, spread] of [

    [3, -141, 6, 0, 30],
    [3, -170, 5, 0, 22],
    [3, -203, 5, 0, 10],
    [3, -214, 3, 0, 8],
    [5, -374, 6, -21, 22],
    [5, -398, 7, -2, 34],
    [5, -428, 6, 4, 31],
    [6, -596, 4, 0, 18],
    [6, -727, 6, 0, 18],
    [6, -826, 6, 0, 19],
    [7, -929, 7, 1, 27],
    [7, -970, 6, 6, 31],
    [7, -1001, 5, -8, 33],
    [8, -1093, 6, 0, 28],
    [9, -1144, 9, 0, 38],
    [9, -1190, 9, 0, 38],
    [9, -1245, 12, 0, 22],
  ]) {
    if (s.ch > ch) continue;
    for (let i = 0; i < n; i++)
      enemy(
        s,
        x + spread * ((2 * (i + 0.5)) / n - 1),
        z + rand() * 8 - 4,
        i + (ch === 5 ? 7 : 0),
        'sector' + ch,
        i === 3 && ch === 3 ? 'mg42' : undefined
      );
  }
}
export function squad(g) {
  const w = g.world,
    nav = navigation((x, z) => !w.blocked(x, z, w.floor(x, z), 1.68, 0.39)),
    meta = new Map();
  const point = (x, z) => ({ x, z });
  const catBlocked = (x, z, feet = w.floor(x, z)) => w.blocked(x, z, feet, 1.06, 0.235);
  const catNav = navigation((x, z) => !catBlocked(x, z));
  function vault(a, x, z, d) {
    if (d < 2.5 || a.jump || a.seated) return false;
    const vx = (x - a.x) / d,
      vz = (z - a.z) / d;
    // The approach, apex and landing must all clear the actual, still intact obstacles.
    if (!catBlocked(a.x + vx * 1.2, a.z + vz * 1.2)) return false;
    const length = Math.min(2.85, d),
      ex = a.x + length * vx,
      ez = a.z + length * vz,
      ey = w.floor(ex, ez);
    if (catBlocked(ex, ez) || Math.abs(ey - a.y) > 0.34) return false;
    for (let i = 1; i < 24; i++) {
      const u = i / 24;
      if (catBlocked(a.x + vx * length * u, a.z + vz * length * u, a.y + (ey - a.y) * u + 4.65 * u * (1 - u)))
        return false;
    }
    a.leap = { x: a.x, y: a.y, z: a.z, ex, ey, ez, u: 0 };
    a.yaw = bearing(a, { x, z });
    return true;
  }
  function plan(a, to, s) {
    if (!to) {
      a.path = [];
      a.dest = null;
      return;
    }
    if (a.dest && dist(a.dest,to)<.88 && a.replan > s.t) return;
    if (a.leap) return;
    const d = dist(a, to),
      f = Math.min(1, 36 / (d || 1)),
      x = a.x + (to.x - a.x) * f,
      z = a.z + (to.z - a.z) * f;
    a.dest = { x: to.x, z: to.z };
    if (a.id === 'ted' && !a.leap && vault(a, x, z, Math.hypot(x - a.x, z - a.z))) {
      a.path = [];
      a.replan = s.t + 0.7;
      return;
    }
    a.path = d < 0.58 ? [] : (a.id === 'ted' ? catNav : nav).route(a.x, a.z, x, z);
    a.replan = s.t + 1.35 + (a.id.length % 5) * 0.09;
  }
  function cover(a, goal) {
    let best = 24,
      target = goal;
    for (const b of w.covers)
      if (!g.s.broken[b.id] && Math.abs(a.z - b.z) < 17 && Math.abs(a.x - b.x) < 14) {
        const p = point(b.x, b.z + (a.side === 'axis' ? -1 : 1) * (b.d / 2 + 0.68));
        const cost = dist(a, p) + 0.54 * dist(goal, p);
        if (cost < best && !w.blocked(p.x, p.z)) {
          best = cost;
          target = p;
        }
      }
    return target;
  }
  function orders(a, s) {
    const ted = a.id === 'ted',
      goal = selectedGoal(s),
      idx = s.actors.indexOf(a),
      cycle = Math.floor(s.t / 5 + idx) % 3;
    if (a.static || a.wounded) return;
    if (a.side === 'civil') {
      if (a.z > -982.4) return point(12, -983.5);
      return a.advance;
    }
    if (a.retreat) return a.retreat;
    if (s.activity) {
      if (ted)
        return s.activity.mode === 'range'
          ? point(-3, -2360)
          : point(cycle === 1 ? -8 : -4, cycle === 1 ? -2365 : -2363);
      return point(s.p.x + Math.sin(idx * 7) * 5, s.p.z - 2);
    }
    if (s.assignment?.id === a.id) return s.assignment;
    if (s.beach?.chores[a.id]) return s.beach.chores[a.id];
    if (a.id === 'evans') {
      const mate = s.actors.find((b) => b.core && b !== a && b.down > s.t && dist(a, b) < 17);
      if (mate) return mate;
    }
    if (ted && s.drag) return s.drag;
    if (ted && s.p.hp < 27 && !s.mount && s.t >= (s.savedUntil || 0) && s.ch > 1) return s.p;
    if (a.side === 'axis') {
      if (a.group === 'casemate' || a.riverPost) return;
      if (a.group === 'shore') {
        if (a.assault && dist(a, a.assault) > 3) return a.assault;
        if (a.reload > s.t || a.pinnedUntil > s.t || a.shock > s.t) return cover(a, a.home);
        if (a.target && cycle === 1 && !a.assault)
          return point(a.home.x + (idx % 2 ? 3 : -3), a.home.z + 1);
        return a.assault || a.home;
      }
      if (a.approach && dist(a, a.approach) > 3 && a.z < a.approach.z) return a.approach;
      if (a.flank && a.group === 'counter') {
        const side = Math.sign(a.home.x);
        if (a.z < -210) return point(side * 15.4, -209.5);
        return point(side * 9, -209.5);
      }
      if (a.group === 'relay') return point(Math.sin(idx) * 5, -2200);
      if (a.group === 'patrol' && !a.target && !a.alert)
        return point(a.home.x + Math.sin(s.t * 0.22 + idx) * 8, a.home.z);
      if (a.alert && dist(a, s.p) > 18) return s.p;
      if (a.target && a.group !== 'counter' && a.group !== 'river') {
        const b = meta.get(a.target);
        if (b && dist(a, b) < 34 && dist(a, a.home) < 26) {
          if (cycle === 1 && (a.reload > s.t || a.hp < 70)) return cover(a, b);
          if (idx % 3 !== 0 && cycle === 2)
            return point(b.x + (idx % 2 ? 1 : -1) * 10, b.z + (idx % 4 > 1 ? 3 : -5));
        }
      }
      if (a.group === 'counter') return point(a.home.x * 0.21, -215);
      if (a.group === 'river') return point(Math.sign(a.home.x) * (1 + (idx % 2)), -1051);
      if (a.target && a.hp < 65 && cycle === 1) return cover(a, a.home);
      if (a.target && a.role === 'MP-Schütze' && dist(a, a.home) < 15) {
        const b = meta.get(a.target);
        if (b) return point(b.x + (idx % 2 ? 4 : -4), b.z - 3);
      }
      return point(a.home.x + Math.sin(idx * 3 + Math.floor(s.t / 9)) * 3, a.home.z + cycle - 1);
    }
    if (s.ch === 1 || s.ch === 2) {
      const destination = beachOrders(s, a, idx);
      if (!ted && a.id !== 'baker' && !s.beach.chores[a.id] && destination && (a.reload > s.t || a.shock > s.t))
        return cover(a, destination);
      return destination;
    }
    if (a.advance) return a.advance;
    if (!a.core) return;
    const gap = dist(a, s.p);
    if (ted && !s.mount && !s.front && ![0, 6].includes(s.ch) && (s.ch !== 1 || s.t - s.enter > 31)) {
      // Hysteresis keeps him from oscillating around the end of the lead.
      if (a.intent === 'return' && gap < 4) {
        a.intent = 'wait';
        a.wait = s.t + 2.8;
      }
      if (a.intent === 'wait' && a.wait > s.t) return;
      if (gap > 26 || (a.intent === 'return' && gap > 3.9)) {
        a.intent = 'return';
        return point(s.p.x + (a.x < s.p.x ? -1.4 : 1.4), s.p.z - 0.7);
      }
      a.intent = dist(a, goal) < 3 ? 'watch' : 'lead';
    }
    if (a.id === 'baker' && s.ch === 10 && s.step === 3) return point(-9, -1549);
    if (s.ch === 3 && s.step < 3) return point(4 + (idx % 3 - 1) * .75, goal.z + (ted ? .2 : idx % 4));
    if (s.ch === 5 && s.step === 4 && s.choices?.battery === 'other')
      return point(-19 + (idx % 3 - 1) * 3, -423 + idx);
    if (s.ch === 7 && s.step === 4) {
      if (a.id === 'owen') return point(10,-984);
      if (ted) return point(-7,-993);
    }
    if (s.ch === 3 && s.step >= 4 && ted) return point(2, -216);
    if (s.ch === 4 && s.step === 0) {
      if (a.id === 'owen') {
        if (!s.mount && s.front?.started) return point(0.34, -216.15);
        if ((s.phase === 1 && !s.delivery) || (s.phase === 3 && !s.front.lastBelt)) return point(1.2, -216);
        return point(-3, -213.5);
      }
      if (a.id === 'cole' && s.phase <= 3) return point(4.15, -212.9);
      if (a.id === 'baker') return s.phase < 2 ? point(4, -216) : point(10, -210);
      if (ted) {
        if (!s.front?.started) return point(-1.8, -216);
        if (s.phase === 2 && !s.radio) return point(3.2, -213);
        if (s.phase === 3 && !s.support) return point(-3.3, -214);
        return [point(-4.9, -211), point(1.9, -216), point(5, -214)][cycle];
      }
      return point((idx % 2 ? -1 : 1) * (2 + idx), -216 + cycle);
    }
    if (s.ch === 4 && s.step === 1 && ted) return point(-3.6, -212.3);
    if (s.ch === 6 && s.step === 0) return point(ted ? 1.4 : idx === 1 ? -1.4 : idx + 2, -488);
    if (s.ch === 7 && s.step === 2) return point(-14 + idx, -953);
    if (s.ch === 8 && s.step === 1) {
      if (a.id === 'cole') return point(5, -1052);
      if (a.id === 'owen' && s.bridgeCall) return point(-4.9, -1054);
      if (ted) return s.phase === 2 && !s.bridgeCall ? point(4, -1052) : point(-5, -1054);
      return point((idx % 2 ? -1 : 1) * (4 + idx), -1054 + (idx % 3));
    }
    if (s.ch === 9 && s.step >= 5) return ted ? point(-3.7, -1256) : point(-10 + idx * 4, -1248 + idx);
    const dest = point(
      goal.x + (ted ? 1.27 : (idx % 2 ? 1 : -1) * (1.8 + idx * 0.78)),
      goal.z + (ted ? 1.2 : idx)
    );
    if (a.target && cycle === 1 && dist(a, dest) < 19) return cover(a, dest);
    return dest;
  }
  function choose(a, s) {
    if (s.ch === 10 && !s.flags.alarm) {
      a.target = null;
      return;
    }
    if (s.ch <= 2 && (a.group === 'shore' || a.group === 'casemate' || a.side === 'us')) {
      const hostile = a.side === 'axis', origin = a.station ? stationFrame(a).pivot : eye(a);
      const range = Math.min(weapons[a.gun].range, hostile ? 151 : 140);
      let score = Infinity, target;
      // Score first, then trace only contenders. Long-range MG crews rotate
      // between exposed firing lanes, with a preference for advancing targets.
      const consider = b => {
        if (b.side === a.side || b.side === 'civil' || !ready(b,s) || b.deck || b.retreat ||
            dormant(b,s) || (b === s.p && (s.ch === 0 || s.t < s.safeUntil))) return;
        const d = dist(a,b);
        if (d > range || (a.group === 'casemate' && (b.z < a.z || Math.abs(a.x-b.x) > (b.z-a.z)*1.55))) return;
        const priority = b === s.p ? (a.station ? .49 : .76) :
          b.station && (b.pinnedUntil > s.t || s.beach.firstCoverReached) ? .57 : 1;
        const cost = d * priority * (a.target === b.id ? .91 : 1 + Math.random() * .19);
        if (cost >= score || !w.sight(origin, eye(b))) return;
        score = cost;
        target = b.id;
      };
      if (hostile) consider(s.p);
      for (const b of s.actors) if (Math.abs(a.z-b.z) < range) consider(b);
      a.target = target;
      return;
    }
    let choice, score = a.side === 'axis' ? 85 : 94;
    const from = eye(a);
    const pool = a.side === 'axis' ? [s.p, ...s.actors.filter((b) => b.side === 'us')] : s.actors;
    for (const b of pool) {
      if (
        b.side === a.side ||
        b.hp <= 0 ||
        b.wounded ||
        b.down > s.t ||
        b.side === 'civil' ||
        b.deck ||
        b.carried ||
        b.retreat || dormant(b, s)
      )
        continue;
      const d = dist(a, b);
      if (d > score || (b === s.p && s.ch === 0) || !w.sight(from, eye(b))) continue;
      choice = b;
      score = d;
    }
    a.target = choice?.id;
  }
  function shoot(a, b, s) {
    if (
      a.reload > s.t ||
      a.stun > s.t ||
      a.next > s.t ||
      a.down > s.t ||
      a.pose === 'wave' ||
      a.pose === 'aid' || a.disabled || a.pinnedUntil > s.t || (s.transition && a.pose === 'gun') ||
      !ready(b,s) || (b === s.p && (s.ch === 0 || s.t < s.safeUntil))
    )
      return;
    const mg = a.pose === 'gun', hostile = a.side === 'axis',
      id = mg ? 'mg42' : a.gun, to = eye(b), k = s.guns.nest;
    let from = eye(a);
    if (mg || a.station) {
      if (mg && (k.reload || k.hot || k.cooldown || (!k.ammo && !k.reserve))) return;
      if (mg && !k.ammo) {
        k.reload = weapons.mg42.reload;
        return;
      }
      const pivot = mg ? mountFrame(s, 'nest').pivot : stationFrame(a).pivot;
      const yaw = bearing(pivot,b), pitch = Math.atan2(to.y-pivot.y,dist(pivot,b));
      if (mg && (Math.abs(yaw)>1.09 || pitch < -.29 || pitch > .42)) return;
      if (a.station && Math.abs(angle(yaw-Math.PI)) > 1.02) return;
      a.yaw = yaw;
      a.pitch = pitch;
      if (mg) Object.assign(k,{yaw,pitch});
      from = mg ? mountFrame(s,'nest').muzzle : stationFrame(a).muzzle;
      if (!w.sight(pivot,from)) return;
    } else {
      a.yaw = bearing(a,b);
      const d = Math.max(.001,dist(a,b));
      const reach = Math.min(.72,d*.42);
      const muzzle = {x:from.x + Math.sin(a.yaw)*reach, y:from.y - .105 + (to.y-from.y)*reach/d,
        z:from.z - Math.cos(a.yaw)*reach};
      if (!w.sight(from,muzzle)) return;
      from = muzzle;
    }
    const d = dist(from,b);
    if (!w.sight(from,to)) return;
    if (mg) {
      k.ammo--;
      k.wear++;
      k.heat = clamp(k.heat + .022);
      k.hot = k.heat >= 1;
      k.cooldown = .065;
      k.firedAt = s.t;
    }
    if (
      hostile &&
      b === s.p &&
      !s.mount &&
      !s.activity &&
      s.ch >= 2 &&
      d > 9 &&
      d < 25 &&
      s.t > (s.nextGrenade || 25) &&
      (b.stance || !b.moving)
    ) {
      const flight = 1.55;
      s.nextGrenade = s.t + 19;
      s.thrown.push({
        ...from,
        id: 'stick',
        team: 'axis',
        life: 2.95,
        vx: (b.x - a.x) / flight,
        vz: (b.z - a.z) / flight,
        vy: (b.y - from.y) / flight + 6 * flight,
      });
      a.pose = 'throw';
      a.throwUntil = s.t + 0.65;
      a.next = s.t + 2;
      g.notice('Granate! Deckung wechseln', 2.5);
      return;
    }
    a.lastShot = s.t;
    a.muzzle = from;
    const automatic = ['smg', 'lmg'].includes(weapons[id].kind);
    if (a.station) {
      if (!a.burst) a.burst = 5 + Math.floor(Math.random() * 5);
      a.next = s.t + (--a.burst ? .095 : 1.9 + Math.random() * 2.1);
    } else a.next = s.t + (mg ? .13 : automatic ? .32 + Math.random() * .28 : .98 + Math.random() * .9);
    if (!mg && !--a.clip) {
      a.reload = s.t + weapons[id].reload;
      a.clip = weapons[id].cap;
    }
    const coast = s.ch <= 2, player = b === s.p;
    const base = coast ? hostile
      ? (player ? .27 + .043 * s.level : .25) - d * (a.station ? .0012 : .00185)
      : (.36 - .03 * s.level) - d * .0025 + (b.pinnedUntil > s.t ? .25 : 0)
      : (hostile ? .34 + s.level * .043 : .55) - d * .004;
    const chance = clamp(base - (b.stance || 0) * .045 - (b.moving || 0) * (coast ? .018 : .068),
      coast && !hostile ? .026 : .045, .7);
    const hit = Math.random() < chance;
    const at = { ...to };
    if (!hit) {
      const spread = .45 + Math.random() * (1.35 + d * .009);
      const side = Math.random() < .5 ? -spread : spread;
      at.x += side * Math.cos(a.yaw);
      at.z += side * Math.sin(a.yaw);
      at.y += Math.random() * 1.8 - 1.38;
    }
    const dir = new THREE.Vector3(at.x-from.x,at.y-from.y,at.z-from.z);
    const length = dir.length();
    const impact = w.ray(from,dir.normalize(),length + (hit ? 0 : 12));
    const struck = hit && !impact.hit;
    if (impact.hit) {
      g.combat.damageObject(impact.hit, .17);
      if (dist(impact,s.p) < 68) {
        g.fx.impact(impact,impact.hit.mat);
        g.audio.impact(impact,impact.hit.mat);
      }
    }
    g.fx.line(from,impact,hostile ? 0xff8640 : 0xffe5a4);
    if (dist(a,s.p) < (a.station ? 162 : 106)) g.audio.shot(id,from,hostile);
    if (coast) {
      const stats = s.beach;
      stats.beachEngaged = true;
      const key = hostile ? 'incoming' : 'returnFire';
      stats[key] = (stats[key] || 0) + 1;
      if (impact.hit) stats.impacts = (stats.impacts || 0) + 1;
      if (struck) {
        const count = hostile ? 'axisHits' : 'usHits';
        stats[count] = (stats[count] || 0) + 1;
      }
    }
    if (struck) {
      g.combat.hurt(b, hostile ? (player ? coast ? (automatic ? 8 : 16) : (automatic ? 6 : 12) : 10)
        : mg ? 49 : coast ? (s.level === 0 ? 26 : 19) : 28, a.id);
      if (b.hp === 0 || b.down > s.t)
        for (const mate of s.actors)
          if (mate.side === b.side && dist(b,mate) < 7) mate.shock = s.t + 1.8;
    } else if (player && impact.distance > length - 3 && s.t > s.whizz) {
      s.whizz = s.t + .65;
      s.suppressedAt = s.t;
      s.shake = Math.max(s.shake,.12);
      g.audio.whizz();
    }
  }
  function walk(a, dt, s) {
    let speed = 0;
    if (a.leap) {
      const f = a.leap,
        u = (f.u = clamp(f.u + dt / 0.68));
      a.x = f.x + (f.ex - f.x) * u;
      a.z = f.z + (f.ez - f.z) * u;
      a.y = f.y + (f.ey - f.y) * u + 4.65 * u * (1 - u);
      a.speed = 4.2;
      if (u >= 1) {
        a.leap = null;
        a.replan = 0;
        a.dest = null;
      }
      return;
    }
    if (a.path.length && a.down <= s.t && a.stun <= s.t && !(s.t - a.riseAt < 0.85)) {
      const [x, z] = a.path[0],
        d = Math.hypot(x - a.x, z - a.z);
      speed =
        a.side === 'civil'
          ? 2.5
          : a.retreat
            ? 5.1
            : a.side === 'axis'
              ? a.rush
                ? 3.35
                : a.group === 'counter'
                  ? 2.28
                  : 2.24
              : a.id === 'ted'
                ? a.target && a.duck > 0.52
                  ? 2.04
                  : 4.5
                : 3.85;
      const step = Math.min(speed * dt, d),
        blocked = a.id === 'ted' ? catBlocked : w.blocked;
      let dx = ((x - a.x) / (d || 1)) * step,
        dz = ((z - a.z) / (d || 1)) * step;
      if (blocked(a.x + dx, a.z + dz)) {
        // Slide along a clear axis at doorposts. The grid samples alone cannot
        // rule out a very short corner intersection between two samples.
        if (Math.abs(dx) > 0.001 && !blocked(a.x + dx, a.z)) dz = 0;
        else if (Math.abs(dz) > 0.001 && !blocked(a.x, a.z + dz)) dx = 0;
        else {
          a.replan = 0;
          a.think = s.t + 0.18;
          a.path = [];
          a.dest = null;
          speed = dx = dz = 0;
        }
      }
      a.x += dx;
      a.z += dz;
      a.phase += Math.hypot(dx, dz) * 3.05;
      if (speed && !a.target) a.yaw += angle(Math.atan2(dx, -dz) - a.yaw) * clamp(dt * 8);
      if (Math.hypot(x - a.x, z - a.z) < 0.001) a.path.shift();
    }
    a.speed = speed;
    a.y = a.z > 10.5 && a.z < 22 && Math.abs(a.x - (a.boatX || 0)) < 1.55 ? 0.38 : w.floor(a.x, a.z);
    if (a.jump && a.z <= 12.9) {
      a.jump = Math.max(0, a.jump - dt);
      a.y += Math.sin(a.jump * 3.14) * 0.74;
    }
  }
  function update(dt) {
    const s = g.s;
    const ted = s.actors[0],
      p = s.p;
    if (s.drag) {
      const d = dist(p, s.drag),
        k = Math.min(1, (dt * 2.65) / (d || 1));
      const x = p.x + (s.drag.x - p.x) * k,
        z = p.z + (s.drag.z - p.z) * k;
      if (d < 0.3 || s.t > s.drag.end || w.blocked(x, z) || s.mount) {
        s.drag = null;
        p.hp = Math.max(p.hp, 45);
        p.stance = 1;
      } else {
        p.x = x;
        p.z = z;
        p.y = w.floor(x, z);
        p.stance = 2;
      }
    } else if (
      p.hp > 0 &&
      p.hp < 27 &&
      s.ch > 1 &&
      !s.mount &&
      !s.transition &&
      ted.down <= s.t &&
      dist(ted, p) < 2.9 &&
      s.t >= (s.savedUntil || 0)
    ) {
      const safe = cover(p, { x: p.x, z: p.z + 3 });
      s.savedUntil = s.t + 75;
      s.drag = { ...safe, end: s.t + 3 };
      g.say('Ted|Martin, ich ziehe dich raus. Kopf unten lassen!');
    }
    meta.clear();
    meta.set('martin', s.p);
    for (const a of s.actors) meta.set(a.id, a);
    for (const a of s.actors) {
      if (dormant(a,s) || !a.hp || a.deck || a.seated || a.wounded || a.static || a.carried || a.release > s.t) continue;
      const far = dist(s.p, a);
      if (!a.core && far > (a.station ? 165 : 152) && !a.retreat) continue;
      if (s.movie === 'outro') continue;
      if (a.core && a.down && a.down <= s.t) {
        a.hp = 65;
        a.down = 0;
        a.riseAt = s.t;
      }
      if (s.ch === 0 && !(a.landing || a.group === 'casemate' || a.group === 'shore')) continue;
      if (a.think <= s.t) {
        a.think = s.t + (far > 75 ? 0.93 : 0.31) + Math.random() * 0.16;
        if (a.side !== 'civil' && !a.retreat) choose(a, s);
        if (s.ch !== 0) plan(a, orders(a, s), s);
      }
      if (s.ch !== 0) walk(a, dt, s);
      const b = meta.get(a.target);
      const ted = a.id === 'ted',
        still = a.speed < 0.1;
      a.pose = a.reload > s.t ? 'load' : still ? 'watch' : 'move';
      if (a.down > s.t) {
        a.pose = 'prone';
        a.target = null;
      } else if (ted && still) {
        if (a.intent === 'wait' || (!b && a.intent === 'watch' && dist(a, p) > 4)) {
          a.pose = 'wave';
          a.yaw += angle(bearing(a, p) - a.yaw) * clamp(6 * dt);
        } else if (s.ch === 1 && s.step <= 2) {
          a.pose = 'wave';
          a.yaw = bearing(a, s.p);
        } else if ((s.ch === 4 && s.step === 1) || (s.ch === 9 && s.step >= 5)) a.pose = 'sit';
        else if ((s.ch === 4 && s.elapsed < 5) || (s.ch === 3 && s.step === 5)) a.pose = 'scan';
        else a.pose = ['map', 'radio', 'scan', 'wave'][Math.floor(s.t / 3.4) % 4];
      }
      if (still && !a.down && a.core) {
        if (a.id === 'mason' && s.ch === 5 && s.step === 2) a.pose = 'load';
        if (a.id === 'cole' && s.ch === 10 && s.step === 8) a.pose = 'radio';
        if (a.id === 'owen' && s.ch === 11 && [1,2,6].includes(s.step)) a.pose = 'load';
        if (a.id === 'cole' && ((s.front && (s.phase === 2 || s.phase === 3)) || (s.ch === 7 && s.step === 1))) a.pose = 'radio';
        if (a.id === 'owen' && s.front && !s.front.river && (!s.delivery || (s.phase === 3 && !s.front.lastBelt))) a.pose = 'load';
        if (a.id === 'baker' && ((s.ch === 2 && s.step >= 3) || (s.ch === 10 && s.step === 3)))
          a.pose = 'aid';
        if (ted && s.front && s.phase === 2 && !(s.front.river ? s.bridgeCall : s.radio)) {
          a.pose = 'wave';
          a.yaw = bearing(a, Math.floor(s.t / 2) % 2 ? p : meta.get('cole'));
        }
      }
      if (
        a.id === 'owen' &&
        s.front?.started &&
        !s.front.river &&
        !s.mount && !s.transition &&
        !a.down &&
        dist(a, { x: 0, z: -216 }) < 1.35
      )
        a.pose = 'gun';
      if (ted && s.ch === 3 && s.step >= 3 && dist(a, { x: 4, z: -194 }) < 3.7 && !s.broken.door) {
        s.broken.door = true;
        a.pose = 'wave';
        g.audio.sample('door');
      }
      const job = s.assignment?.id === a.id ? s.assignment : s.beach?.chores[a.id];
      if (job && dist(a,job) < 1.85 && !a.down) {
        a.pose = job.pose;
        a.target = null;
      } else if (b?.hp > 0 && !a.retreat && !a.down && !(s.t - a.riseAt < 0.9) && a.pose !== 'sit') {
        if ((still && a.pose === 'watch') || a.pose === 'map' || a.pose === 'scan' || a.pose === 'radio')
          a.pose = 'fire';
        shoot(a, b, s);
      }
      if (ted && s.drag) {
        a.pose = 'aid';
        a.yaw = bearing(a, p);
      }
      if (a.throwUntil > s.t) a.pose = 'throw';
      if (ted && s.gesture > s.t) a.pose = 'wave';
      if (a.id === 'evans' && a.down <= s.t) {
        const mate = s.actors.find((b) => b.core && b !== a && b.down > s.t && dist(a, b) < 1.8);
        if (mate) {
          a.pose = 'aid';
          a.yaw = bearing(a, mate);
          mate.down -= dt * 3;
        }
      }
      const duck =
        a.stun > s.t || a.shock > s.t || a.pinnedUntil > s.t ||
        a.down > s.t ||
        a.pose === 'aid' ||
        a.pose === 'sit' ||
        (ted && !still && a.target && Math.sin(s.t * 0.87) > 0.43) ||
        (!a.station && still && a.target && Math.sin(s.t * 1.53 + a.x) > 0.44);
      a.duck += (Number(!!duck) - a.duck) * clamp(dt * 9);
    }
  }
  function place(first) {
    const s = g.s;
    for (const a of s.actors) {
      if (first != null && (a.side !== 'axis' || +a.id.slice(1) < first)) continue;
      a.down ??= 0;
      if (!a.deck && !a.seated) a.y = w.floor(a.x, a.z);
      a.stun ??= 0;
      a.reload ??= 0;
      if (a.deck || a.seated || !(a.id === 'ted' ? catBlocked(a.x, a.z) : w.blocked(a.x, a.z))) continue;
      for (let j = 1; j < 145; j++) {
        const x = a.x + Math.cos(j * 2.4) * Math.sqrt(j) * 0.45,
          z = a.z + Math.sin(j * 2.4) * Math.sqrt(j) * 0.45;
        if (!(a.id === 'ted' ? catBlocked(x, z) : w.blocked(x, z))) {
          a.x = x;
          a.z = z;
          a.y = w.floor(x, z);
          break;
        }
      }
    }
  }
  return { update, place };
}
