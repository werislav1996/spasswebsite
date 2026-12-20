import { mounts, clamp, ground, pt, angle, dist, bearing } from './campaign.js';
import { bearings, mountFrame } from './mount-frame.js';
export { mountFrame, stationFrame } from './mount-frame.js';
import { plateHit } from './operations.js';
import { timings } from './timing.js';

const specs = {
  garand: ['M1 Garand', 8, 0.26, 2.1, 78, 148, 'ar', 'clip'],
  thompson: ['Thompson M1A1', 30, 0.094, 2.4, 34, 68, 'smg', 'box'],
  carbine: ['M1 Carbine', 15, 0.18, 1.8, 52, 101, 'ar', 'box'],
  bar: ['BAR M1918A2', 20, 0.128, 2.7, 70, 138, 'lmg', 'box'],
  springfield: ['Springfield M1903', 5, 1.01, 3.1, 124, 218, 'sniper', 'strip'],
  colt: ['Colt M1911A1', 7, 0.23, 1.48, 47, 47, 'pistol', 'pistol'],
  bazooka: ['Bazooka M1A1', 1, 1.1, 3.9, 170, 128, 'rocket', 'rocket'],
  m1919: ['Browning M1919A4', 100, 0.114, 3.6, 79, 196, 'lmg', 'belt'],
  m2: ['Browning M2', 100, 0.106, 4.2, 108, 249, 'lmg', 'belt'],
  mk2: ['Mk 2', 1, 1, 1, 140, 28, 'grenade', 'throw'],
  k98: ['Karabiner 98k', 5, 0.88, 3, 110, 170, 'sniper', 'strip'],
  mp40: ['MP 40', 32, 0.122, 2.6, 38, 73, 'smg', 'box'],
  mg34: ['MG 34', 50, 0.079, 3.7, 63, 163, 'lmg', 'belt'],
  mg42: ['MG 42', 100, 0.055, 3.95, 63, 184, 'lmg', 'belt'],
  g43: ['Gewehr 43', 10, 0.24, 2.5, 76, 162, 'ar', 'box'],
  p38: ['Walther P38', 8, 0.21, 1.71, 44, 52, 'pistol', 'pistol'],
  schreck: ['Panzerschreck', 1, 1.3, 4.5, 185, 125, 'rocket', 'rocket'],
  stick: ['Stielhandgranate', 1, 1, 1, 135, 32, 'grenade', 'throw'],
  flak: ['2-cm-Flak 38', 20, 0.15, 2.8, 145, 330, 'flak', 'side'],
};
export const weapons = Object.fromEntries(
  Object.entries(specs).map(([id, [name, cap, delay, reload, power, range, kind, feed]]) => [
    id,
    { id, name, cap, delay, reload, power, range, kind, feed, weight: kind === 'lmg' ? 1.5 : 1 },
  ])
);
export const weapon = (id, clips = 6) => ({
  id,
  ammo: weapons[id].cap,
  reserve: weapons[id].cap * clips,
  heat: 0,
  hot: false,
  cooldown: 0,
  reload: 0,
  wear: 0,
});
export const throwDuration = .58, releaseTime = .34, grenadeFuse = 2.4;
export const current = (s) => (s.mount ? s.guns[s.mount] : s.p.gear[s.p.slot]);
export const eye = (p) => ({
  x: p.x,
  y:
    p.y +
    (p.id === 'ted'
      ? p.pose === 'prone'
        ? 0.48
        : p.pose === 'sit'
          ? 0.85
          : 0.76 - 0.18 * p.duck
      : (p.eye ?? 1.48 - 0.57 * p.duck)),
  z: p.z,
});
export const forward = (p) => ({
  x: Math.sin(p.yaw) * Math.cos(p.pitch),
  y: Math.sin(p.pitch),
  z: -Math.cos(p.yaw) * Math.cos(p.pitch),
});
// Mechanical contacts, in order. The BAR shares heat rules with the belt
// guns, but its box magazine has no cover or feed tray.
const { box, pistol, clip, strip, belt, side, rocket, cycle } = timings;
const contacts = {
  box: [[box.release, 'slide', .18, 1.12], [box.seat, 'clunk', .21, 1.14],
    [box.pull, 'slide', .14, 1.19], [box.shut, 'clink', .16, .94]],
  pistol: [[pistol.release, 'slide', .15, 1.31], [pistol.seat, 'clunk', .17, 1.38],
    [pistol.shut, 'clink', .16, 1.24, 'empty']],
  clip: [[clip.pull, 'slide', .19, 1.09, 'partial'], [clip.seat, 'clink', .17, 1.35],
    [clip.shut, 'clunk', .21, 1.16]],
  strip: [[strip.lift, 'clink', .13, .97], [strip.pull, 'slide', .18, .96],
    [strip.seat, 'clink', .16, 1.18], [strip.push, 'slide', .16, 1.08], [strip.shut, 'clunk', .16, 1.19]],
  belt: [[belt.unlock, 'clink', .16, .87], [belt.open, 'clunk', .19, .78],
    [belt.lay, 'slide', .21, .81], [belt.close, 'clunk', .23, .88],
    [belt.pull, 'slide', .16, .97], [belt.shut, 'clink', .18, .86]],
  side: [[side.release, 'slide', .21, .75], [side.seat, 'clunk', .22, .71],
    [side.pull, 'slide', .17, .84], [side.shut, 'clunk', .19, .83]],
  rocket: [[rocket.align, 'slide', .19, .83], [rocket.seat, 'clunk', .21, .85]],
  throw: [],
  cycle: [[cycle.lift, 'clink', .11, 1.04], [cycle.pull, 'slide', .15, .99],
    [cycle.push, 'slide', .13, 1.17], [cycle.shut, 'clunk', .15, 1.21]],
};
export function combat(g) {
  const { world: w } = g;
  // A restored checkpoint can contain firedAt, but is not a new discharge.
  let lastShot;
  function shotAge(gun) {
    return gun === lastShot ? g.s.t - gun.firedAt : Infinity;
  }
  function interrupt() {
    lastShot = null;
    g.audio.cancelReload();
  }
  function soundContacts(gun, feed, duration, before, after, continuing = false) {
    for (const [at, name, volume, rate, condition] of contacts[feed]) {
      // A round already being extracted leads straight into the reload.
      if (continuing && (feed === 'cycle' ? at > cycle.pull : at <= strip.pull)) continue;
      const remaining = duration * (1 - at);
      if (before <= remaining || after > remaining) continue;
      if ((condition === 'empty' && gun.ammo) || (condition === 'partial' && !gun.ammo)) continue;
      g.audio.contact(name, volume, rate);
    }
  }
  function reload() {
    const s = g.s,
      k = current(s),
      def = weapons[k.id];
    if (k.reload || k.ammo >= def.cap || !k.reserve || s.transition) return;
    k.reload = def.reload;
    g.audio.cancelReload();
  }
  function swap(i) {
    const s = g.s,
      p = s.p;
    if (s.mount || s.transition || p.slot === i) return;
    interrupt();
    current(s).reload = 0;
    p.slot = i;
    p.swap = 0.42;
    g.audio.cue('cloth');
  }
  function hurt(a, damage, source = 'martin') {
    const s = g.s;
    if (a === s.p) {
      if (s.activity?.mode === 'range' || s.ch === 0 || s.movie || s.over || s.finished || s.t < s.safeUntil) return;
      const armour = s.mount === 'rear' ? 0.46 : s.mount ? 0.65 : 1;
      a.hp = Math.max(0, a.hp - damage * armour * [0.38, 0.85, 1.06, 1.32][s.level]);
      s.lastHit = s.t;
      s.shake = 0.55;
      g.audio.cue('pop');
    } else if (a.hp > 0) {
      a.hp -= damage;
      a.stun = s.t + 0.3;
      a.hitAt = s.t;
      if (a.hp <= 0) {
        if (a.id === 'ted' || a.core) {
          a.hp = 1;
          a.down = s.t + 6;
          a.fellAt = s.t;
          a.target = null;
          a.speed = 0;
          a.leap = null;
          return;
        }
        a.hp = 0;
        a.dead = s.t;
        if (a.side === 'axis') {
          s.stats.kills++;
          const tally = source === 'martin' ? 'personal' : 'allied';
          s.stats[tally] = (s.stats[tally] || 0) + 1;
          if (a.station) {
            a.disabled = true;
            return; // The emplacement stays bolted down.
          }
          s.loot.push({ ...pt(a.x, a.z, 0.23), id: a.gun, key: 'drop' + a.id });
        }
      }
    }
  }
  function damageObject(b, n) {
    const s = g.s;
    if (!b?.hp || !b.id || s.broken[b.id]) return;
    s.damage[b.id] = (s.damage[b.id] || 0) + n;
    if (s.damage[b.id] >= b.hp) {
      s.broken[b.id] = true;
      g.fx.burst(b, 'dust', 9);
      g.audio.sample('crack');
    }
  }
  function blast(pos, r = 6, power = 115, team = 'us', source = 'martin') {
    const s = g.s;
    if (s.ch === 10 && team === 'us' && power > 0) s.flags.alarm = true;
    g.fx.burst(pos, 'blast', 19);
    if (pos.z < -6 && Math.abs(pos.y - ground(pos.x, pos.z)) < 0.5) g.fx.crater(pt(pos.x, pos.z));
    g.audio.boom(pos);
    if (dist(pos, s.p) < 14) s.shake = 1;
    for (const a of [s.p, ...s.actors]) {
      const d = dist(a, pos);
      if (d < 10) a.stun = s.t + ({ owen: 1.65, cole: 0.68, baker: 0.42 }[a.id] || 1.25);
      if (
        power > 0 &&
        d < r &&
        a.hp > 0 &&
        (a === s.p || (a.side !== 'civil' && a.side !== team)) &&
        w.sight({ ...pos, y: pos.y + 0.18 }, eye(a))
      )
        hurt(a, power * (1 - d / r), source);
    }
    for (const b of w.solids)
      if (
        b.hp &&
        Math.hypot(
          Math.max(0, Math.abs(b.x - pos.x) - b.w / 2),
          Math.max(0, Math.abs(b.z - pos.z) - b.d / 2)
        ) < r
      )
        damageObject(b, b.hp > 15 ? 18 : 6);
    for (const b of s.activity?.targets || []) if (dist(pos, b) < r) plateHit(g, b);
  }
  function fire(melee = false) {
    const s = g.s,
      p = s.p,
      k = current(s),
      def = weapons[k.id];
    if (
      s.ch === 0 ||
      s.movie ||
      s.over ||
      s.transition ||
      p.swap > 0 ||
      k.cooldown > 0 ||
      k.reload > 0 ||
      k.hot
    )
      return;
    if ((melee && s.mount) || s.drag) return;
    if (s.ch === 10 && !melee && k.ammo && !s.flags.alarm) {
      s.flags.alarm = true;
      g.notice('Schuss gehört · Patrouillen alarmiert');
      for (const b of s.actors) if (b.side === 'axis' && dist(b, p) < 68) b.alert = true;
    }
    if (!melee && !k.ammo) {
      reload();
      if (!k.reserve) {
        g.notice('Keine Munition');
        k.cooldown = 0.48;
      }
      return;
    }
    const frame = s.mount && mountFrame(s);
    const ignore = s.mount === 'rear' ? 'ride' : '';
    // Never skip thin concrete between the trunnion and the tip of the barrel.
    if (frame && w.ray(frame.pivot, frame.direction, bearings[s.mount].barrel + .006, ignore).hit) {
      if (s.t > s.hintAt) {
        g.notice('Schussfeld blockiert');
        s.hintAt = s.t + 1.5;
      }
      return;
    }
    k.cooldown = melee ? 0.62 : def.delay;
    if (!melee) {
      k.ammo--;
      k.wear++;
      s.stats.shots++;
      k.firedAt = s.t;
      lastShot = k;
      g.audio.shot(k.id, frame ? frame.muzzle : undefined, false, true);
      if (frame) g.audio.sample('clunk', .15, k.id === 'flak' ? .64 : .96, frame.eject);
      g.spread.shot(def);
      if (k.id === 'garand' && !k.ammo) {
        g.audio.ping();
        s.stats.pings++;
      }
      if (def.kind === 'lmg' || def.kind === 'flak') {
        // The Flak can overheat before the end of a continuous 20-round salvo.
        k.heat = clamp(k.heat + (k.id === 'mg42' ? .022 : k.id === 'flak' ? .069 : s.mount ? .026 : .023));
        if (k.heat >= 1) {
          k.hot = true;
          g.notice('Lauf überhitzt · Feuer einstellen');
        }
      }
    } else {
      lastShot = null;
      g.audio.cue('cloth');
    }
    const a = frame ? frame.muzzle : eye(p);
    let direction = frame ? { ...frame.direction } : forward(p);
    if (frame) {
      // Bring the bore to the optical line at the measured range. The second
      // trace starts at the actual muzzle, so a visible parapet still stops it.
      const zero = w.ray(frame.camera, direction, Math.min(def.range, 60), ignore);
      if (zero.distance > bearings[s.mount].barrel + 2)
        direction = { x: zero.x - a.x, y: zero.y - a.y, z: zero.z - a.z };
      const length = Math.hypot(direction.x, direction.y, direction.z);
      for (const axis of ['x', 'y', 'z']) direction[axis] /= length;
    }
    const spread = melee
      ? 0
      : (0.0032 + 0.006 * p.moving + 0.011 * p.sprint + 0.003 * k.heat) *
        (1 - p.aim * 0.92) *
        (1 - 0.2 * p.stance);
    for (const c of ['x', 'y', 'z']) direction[c] += (Math.random() - 0.5) * spread;
    const reach = melee ? 2.36 : def.range;
    const length = Math.hypot(direction.x, direction.y, direction.z);
    for (const axis of ['x', 'y', 'z']) direction[axis] /= length;
    let hit = w.ray(a, direction, reach, ignore);
    let target = null,
      critical = false;
    function probe(b, r, entity, head = false) {
      const x = b.x - a.x,
        y = b.y - a.y,
        z = b.z - a.z;
      const along = x * direction.x + y * direction.y + z * direction.z;
      if (along <= 0 || along >= hit.distance) return;
      const margin = g.opts.assist ? Math.min(along * 0.015, 1.12) : 0.025;
      if (
        (x - along * direction.x) ** 2 + (y - along * direction.y) ** 2 + (z - along * direction.z) ** 2 >
        (r + margin) ** 2
      )
        return;
      if (!w.sight(a, b, ignore)) return;
      target = entity;
      critical = head;
      hit = { ...b, distance: along };
    }
    for (const e of s.actors)
      if (e.hp > 0 && e.side === 'axis') {
        const top = eye(e);
        probe(top, 0.25, e, true);
        probe({ ...top, y: top.y - 0.45 }, melee ? 0.83 : 0.46, e);
        probe({ ...top, y: top.y - 0.89 }, 0.34, e);
      }
    if (!melee) {
      for (const e of s.actors) {
        if ((!e.station && !e.riverPost) || e.hp <= 0 || e.disabled) continue;
        const aim = eye(e), dx = aim.x - a.x, dy = aim.y - a.y, dz = aim.z - a.z;
        const t = dx * direction.x + dy * direction.y + dz * direction.z;
        if (t <= 0 || t > hit.distance + 1 || dx * dx + dy * dy + dz * dz - t * t > 2.4 ** 2) continue;
        if (w.sight(a, aim, ignore)) e.pinnedUntil = s.t + 1.5;
      }
    }
    for (const b of s.activity?.targets || []) if (s.t >= b.until) probe(b, 0.66, b);
    for (const v of s.vehicles)
      if (v.air && v.kind === 'foePlane' && !v.destroyed) probe(v, k.id === 'flak' ? 6 : 3, v);
    if (!melee) {
      const start = frame ? frame.muzzle : {
        x: a.x + 0.23 * Math.cos(p.yaw) + 0.8 * direction.x,
        y: a.y - 0.19 + 0.8 * direction.y,
        z: a.z + 0.23 * Math.sin(p.yaw) + 0.8 * direction.z,
      };
      g.fx.line(start, hit, k.id === 'flak' ? 0xffa335 : 0xffd785);
      g.fx.burst(start, 'smoke', 1);
      if (def.kind !== 'rocket') {
        const right = 0.12 + 0.085 * (1 - p.aim);
        g.fx.burst(
          frame ? { ...frame.eject, yaw: p.yaw } : {
            x: a.x + 0.38 * direction.x + right * Math.cos(p.yaw),
            y: a.y - 0.09 + 0.38 * direction.y,
            z: a.z + 0.38 * direction.z + right * Math.sin(p.yaw),
            yaw: p.yaw,
          },
          'case',
          1
        );
      }
    }
    if (target) {
      if (target.plate) plateHit(g, target);
      else if (target.air) {
        target.hp -= def.power;
        if (target.hp <= 0) {
          target.destroyed = true;
          s.stats.planes++;
          g.fx.burst(target, 'blast', 12);
          g.audio.boom(target);
        }
      } else hurt(target, melee ? 120 : critical ? def.power * 2 : def.power);
      s.hit = s.t + 0.17;
      s.stats.hits++;
      g.audio.hit(critical, target.hp <= 0);
      if (critical && !s.activity && hit.distance > 32 && s.t > (s.dialog?.until || 0)) {
        if (s.t > (s.praise || 0)) {
          s.praise = s.t + 72;
          s.gesture = s.t + 1.6;
          g.say('Ted|Volltreffer! Und das mit nur zwei Augen.');
        }
      }
    } else if (hit.hit) {
      const b = hit.hit;
      if (b.vehicle) {
        const v = b.vehicle;
        if (v.enemy && !v.destroyed) {
          if (v.armour && hit.y - v.y < 0.94 && !melee) {
            v.trackDamage = (v.trackDamage || 0) + def.power;
            if (v.trackDamage >= 245 && !v.immobile) {
              v.immobile = true;
              v.speed = 0;
              v.brokenSide = hit.x < v.x ? -1 : 1;
              g.notice('Kette beschädigt · Panzer gestoppt');
              g.fx.burst(hit, 'blast', 6);
            }
          } else if (v.armour && hit.y - v.y > 1.67 && def.kind === 'rocket') {
            v.disabled = true;
            v.hp -= def.power;
            g.notice('Turm ausser Gefecht');
            if (v.hp <= 0) g.wreck(v);
          } else if (v.armour && def.kind !== 'rocket') {
            if (s.t > s.hintAt) {
              g.notice('Panzerung · Unterstützung anfordern');
              s.hintAt = s.t + 3;
            }
          } else {
            v.hp -= def.power;
            if (v.hp <= 0) g.wreck(v);
          }
        }
      } else damageObject(b, melee ? 1 : 1 + def.power / 100);
      g.fx.impact(hit, b.mat);
      if (b.mat === 'metal') g.audio.sample('clink', 0.24, 1, hit);
    }
    if (!melee && def.kind === 'rocket') blast(hit, 7, 180);
    if (melee) p.thrust = 0.44;
    p.kick = 1;
    // A fixed carriage absorbs recoil. The bolt, cradle and gunner's view
    // kick locally and recover without changing the commanded elevation.
    if (!frame && !melee)
      p.pitch = clamp(p.pitch + (0.006 + def.power * 0.000069) * (1 - 0.48 * p.aim), -1.25, 1.46);
  }
  function grenade() {
    const s = g.s,
      p = s.p;
    if (!p.grenades || s.mount || s.transition || p.swap > 0 || s.ch === 0 || s.movie) return;
    const dir = forward(p);
    interrupt();
    p.grenades--;
    p.throwing = p.swap = throwDuration;
    g.audio.cue('cloth');
    s.thrown.push({
      ...eye(p),
      vx: dir.x * 17,
      vy: dir.y * 16 + 5,
      vz: dir.z * 17,
      life: grenadeFuse,
      held: releaseTime,
      id: p.grenade,
    });
  }
  function update(dt) {
    const s = g.s,
      p = s.p,
      k = current(s);
    p.kick = Math.max(0, p.kick - dt * 7.5);
    p.thrust = Math.max(0, (p.thrust || 0) - dt);
    p.throwing = Math.max(0, (p.throwing || 0) - dt);
    if (
      s.t > (s.missComment || 0) &&
      s.stats.shots > 8 &&
      s.stats.hits === 0 &&
      !s.mount &&
      !s.activity &&
      s.t > (s.dialog?.until || 0)
    ) {
      s.missComment = s.t + 80;
      g.say('Ted|Martin, die Wolken haben sich bereits ergeben.');
    }
    p.swap = Math.max(0, p.swap - dt);
    for (const b of [...p.gear, ...Object.values(s.guns)]) {
      const cooling = b.cooldown;
      b.cooldown = Math.max(0, cooling - dt);
      const audible = b === k && !s.transition && !p.throwing;
      const def = weapons[b.id];
      const cycling = audible && b === lastShot && def.feed === 'strip';
      const continuing = cycling && b.reload > 0 && shotAge(b) - dt - (def.reload - b.reload) < .56 * def.delay;
      if (cycling && cooling && (!b.reload || continuing))
        soundContacts(b, 'cycle', def.delay, cooling, b.cooldown, continuing);
      b.heat = clamp(b.heat - dt * (b.hot ? 0.153 : 0.103));
      if (b.heat < 0.24) b.hot = false;
      if (b.reload > 0) {
        const before = b.reload;
        b.reload = Math.max(0, before - dt);
        if (audible) soundContacts(b, def.feed, def.reload, before, b.reload, continuing);
        if (!b.reload) {
          const n = Math.min(b.reserve, weapons[b.id].cap - b.ammo);
          b.ammo += n;
          b.reserve -= n;
        }
      }
    }
    if (s.mount && !s.transition) {
      const m = mounts[s.mount];
      p.yaw = clamp(angle(p.yaw), -m.arc, m.arc);
      p.pitch = clamp(p.pitch, m.lo, m.hi);
      k.yaw = p.yaw;
      k.pitch = p.pitch;
    }
    if (g.input.fire) fire();
    for (const b of s.thrown) {
      b.life -= dt;
      if (b.held > 0) {
        const pulled = releaseTime - .20;
        if (b.held > pulled && b.held - dt <= pulled && p.throwing) g.audio.cue('snap');
        b.held -= dt;
        Object.assign(b, eye(p));
        continue;
      }
      b.vy -= dt * 12;
      const l = Math.hypot(b.vx, b.vy, b.vz) || 1;
      const hit = w.ray(b, { x: b.vx / l, y: b.vy / l, z: b.vz / l }, dt * l);
      if (hit.hit || hit.y <= ground(hit.x, hit.z) + 0.1) {
        b.vy = Math.abs(b.vy) * 0.25;
        b.vx *= 0.32;
        b.vz *= 0.32;
        b.y = Math.max(b.y, ground(b.x, b.z) + 0.12);
      } else Object.assign(b, { x: hit.x, y: hit.y, z: hit.z });
      if (b.life <= 0) blast(b, 6, b.team ? 78 : 115, b.team || 'us');
    }
    s.thrown = s.thrown.filter((b) => b.life > 0);
    const quiet = s.t - Math.max(s.lastHit, s.suppressedAt ?? -Infinity);
    const limit = [100, 100, 75, 45][s.level];
    if (p.hp > 0 && p.hp < limit && quiet > [3.1, 6, 8, 11][s.level])
      p.hp = Math.min(limit, p.hp + dt * [9, 6, 3, 1.8][s.level]);
  }
  return { fire, shotAge, interrupt, hurt, grenade, blast, damageObject, update, reload, swap };
}
