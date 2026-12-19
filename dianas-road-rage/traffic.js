'use strict';
// Distances are metres along the road, lateral positions are lane centres.
// Intent (plan) reserves a gap while the indicators run. Only target steers.
const roadTraffic = (() => {
  const commuter = { headway: 1.05, reaction: 0.26, cross: 1.05, chance: 0.21 };
  const delivery = { headway: 1.42, reaction: 0.32, cross: 1.32, chance: 0.08 };
  const impatient = { headway: 0.76, reaction: 0.17, cross: 0.86, chance: 0.53 };
  const lanes = [-1.5, -0.5, 0.5, 1.5];
  function profile(a) {
    if (a.id) return impatient;
    if ([2, 3, 4, 9, 10, 11, 12, 13].includes(a.kind)) return delivery;
    return a.kind === 5 || a.personality === 4 ? impatient : commuter;
  }
  function occupies(a, x, margin = 0.74) {
    return Math.abs(a.x - x) < margin || Math.abs(a.target - x) < margin || Math.abs(a.plan - x) < margin;
  }
  function solid(a) {
    return !a.decor && !pickups.includes(a.kind);
  }
  // Keep an exit through the whole group, including construction and lanes
  // already promised to someone else. Check now and at the rider's arrival.
  function openLane(r, car, target, time) {
    const z = car.z + car.speed * time;
    const near = b => b !== car && solid(b) && Math.abs(b.z + b.speed * time - z) < 14;
    const group = [...r.traffic, ...r.npc, ...r.features].filter(near);
    return lanes.some(x => (!raceRoad.forkAt(r,z) || raceRoad.side(x)===raceRoad.side(target)) &&
      Math.abs(x - target) > 0.74 && Math.abs(x - car.x) > 0.74 &&
      !group.some(b => occupies(b, x, 0.56)));
  }
  function room(r, a, target) {
    const arrival = clamp((a.z - r.z) / Math.max(8, r.speed - a.speed), 0, 4);
    return openLane(r, a, target, 0) && openLane(r, a, target, arrival);
  }
  // Different cruising speeds can close an initially safe gap. Stagger the
  // last arrival before a projected four-abreast group reaches the rider.
  function stagger(r) {
    if (r.t < r.checkGapAt) return;
    r.checkGapAt = r.t + 0.15;
    const actors = [...r.traffic, ...r.npc, ...r.features].filter(solid);
    for (const time of [1, 1.5, 2, 2.5, 3]) {
      const group = actors.filter(b => Math.abs(b.z - r.z + (b.speed - r.speed) * time) < 13);
      if (group.length < 3 || lanes.some(x => !group.some(b => occupies(b, x, 0.56)))) continue;
      // Pick the rearmost vehicle *at the encounter*. The current tail
      // can be overtaking the others when the group reaches the rider.
      const last = group.filter(b => !b.prop && b.kind !== 9 && b.speed > 5)
        .sort((a, b) => a.z - b.z + (a.speed - b.speed) * time)[0];
      if (last) last.brakeTime = Math.max(last.brakeTime || 0, 1.12);
      break;
    }
  }
  function insert(r, a, fixed = false) {
    const initial = lanes.indexOf(a.x);
    for (let n = 0; n < (fixed ? 1 : 4); n++) {
      a.x = a.target = lanes[(initial + n) % 4];
      if (r.traffic.some(b => solid(b) && occupies(b, a.x) &&
        Math.abs(b.z - a.z) < 12 + Math.max(0, (b.speed - a.speed) * Math.sign(a.z - b.z)) * 1.15)) continue;
      if (!room(r, a, a.x)) continue;
      a.uid = ++r.trafficId;
      r.traffic.push(a);
      return true;
    }
    return false;
  }
  function clear(r, a, x, wait) {
    const horizon = profile(a).cross + wait;
    for (const b of [r, ...r.traffic, ...r.npc, ...r.features]) {
      if (a === b || !solid(b) || !occupies(b, x)) continue;
      const d = b.z - a.z, closing = (a.speed - b.speed) * Math.sign(d);
      const clearance = b === r ? 8 + Math.max(0, closing) * 0.44 : 9;
      if (Math.abs(d) - Math.max(0, closing) * horizon < clearance) return false;
    }
    // A rival can travel alongside the player, making time-to-catch zero.
    // Check the crossing itself as well as the exit at the current speed.
    return room(r, a, x) && openLane(r, a, x, wait + 0.5 * profile(a).cross) &&
      openLane(r, a, x, horizon);
  }
  function request(r, a, side) {
    if (a.blink || a.target !== a.x || a.kind === 9 || !solid(a) || (!a.id && a.z - r.z < 12)) return false;
    const x = a.x + side;
    const wait = [1.12, 0.93, 0.78][r.difficulty] + (profile(a) === delivery ? 0.17 : 0);
    // Finish the lane change before the median, including the indicator delay.
    if (raceRoad.side(x)!==raceRoad.side(a.x) &&
        (raceRoad.forkAt(r,a.z)||raceRoad.forkAt(r,a.z+(a.speed+12)*(wait+profile(a).cross)))) return false;
    if (!lanes.includes(x) || !clear(r, a, x, wait)) return false;
    a.decided = true;
    a.plan = x;
    a.blink = side;
    a.timer = wait;
    return true;
  }
  function steer(r, a, dt) {
    if (raceRoad.forkAt(r,a.z) && (raceRoad.side(a.target)!==raceRoad.side(a.x) ||
        (a.plan!=null && raceRoad.side(a.plan)!==raceRoad.side(a.x)))) {
      a.target=raceRoad.side(a.x)*.5;
      a.plan=undefined;
      a.blink=0;
    }
    if (a.plan != null && a.brakeTime > 0.8) {
      a.plan = undefined;
      a.blink = 0;
    }
    if (a.plan != null && (a.timer -= dt) <= 0) {
      if ((a.id || a.z - r.z > 10) && clear(r, a, a.plan, 0)) {
        a.originLane = a.x;
        a.target = a.plan;
      }
      else a.blink = 0;
      a.plan = undefined;
    }
    const step = dt / profile(a).cross;
    const lateral = clamp(a.target - a.x, -step, step);
    a.vx = lateral / dt;
    a.x += lateral;
    if (a.plan == null && a.target === a.x) {
      a.blink = 0;
      a.originLane = undefined;
    }
  }
  // A sideswipe interrupts the manoeuvre. Ease back along the committed
  // path if there is still room, without snapping through an occupied lane.
  function abortTurn(r, a, side) {
    if (a.target == null || (a.target - a.x) * side >= 0) return;
    const origin = a.originLane ?? a.target + side;
    const occupied = [...r.traffic, ...r.npc, ...r.features].some(b => b !== a && solid(b) &&
      raceRoad.shared(r, a, b) && Math.abs(b.z - a.z) < 10 && occupies(b, origin));
    a.target = !occupied && lanes.includes(origin) && (origin - a.x) * side > 0 &&
      (!raceRoad.forkAt(r, a.z) || raceRoad.side(origin) === raceRoad.side(a.x)) ? origin : a.x;
    a.plan = a.originLane = undefined;
    a.blink = Math.sign(a.target - a.x);
    a.vx = 0;
  }
  function leader(r, a, includeRivals = !!a.id) {
    let first;
    for (const b of includeRivals ? [...r.traffic, ...r.npc] : r.traffic) {
      if (b === a || b.z <= a.z || !solid(b) || (first && b.z >= first.z)) continue;
      if (!raceRoad.shared(r, a, b)) continue;
      if (occupies(b, a.x) || occupies(b, a.target)) first = b;
    }
    return first;
  }
  // Limit the impact impulse to the braking space in front of the struck
  // vehicle. In a queue the bump may reach one neighbour, never recurse.
  function push(r, a, impulse) {
    if (a.kind === 9) return;
    const front = leader(r, a, true);
    if (front) {
      const gap = front.z - a.z;
      const headroom = Math.sqrt(49 + 28 * Math.max(0, gap - 7)) - 7;
      const safe = Math.max(0, front.speed + headroom - a.speed);
      if (gap < 12 && impulse > safe + 3 && !front.contact && front.kind !== 9) {
        front.damage = Math.max(front.damage || 0, 1);
        front.damageSide = Math.sign(a.x - front.x);
        front.brakeTime = 0.8;
        front.brake = true;
        front.contact = true;
      }
      impulse = Math.min(impulse, safe);
    }
    a.speed += impulse;
  }
  // The rivals keep their preferred racing lines and special moves, but
  // crossing a lane needs the same reservation as an ordinary overtake.
  function rival(r, a, preferred, dt) {
    a.target ??= a.x;
    const ahead = leader(r, a);
    const closing = ahead ? Math.max(0, a.speed - ahead.speed) : 0;
    const gap = ahead ? ahead.z - a.z : Infinity;
    const blocked = gap < 12 + closing * 2.35;
    if (!a.blink && !a.brakeTime && r.t >= (a.retry || 0)) {
      const side = Math.sign(preferred - a.x) || (a.x < 0 ? 1 : -1);
      if (blocked || Math.abs(preferred - a.x) > 0.82) {
        if (!request(r, a, side) && blocked) request(r, a, -side);
      }
      a.retry = r.t + (blocked ? 0.3 : 0.72);
    }
    steer(r, a, dt);
    // Brake if the pass is delayed. A committed lane change clears the
    // old lane before braking for its former leader becomes necessary.
    return !a.blink && gap < 8 + closing * 0.3 + closing * closing / 42;
  }
  function update(a, dt) {
    a.signal = Math.max(0, a.signal - dt);
    if (!solid(a)) return;
    const p = profile(a), dist = a.z - g.z;
    const ahead = leader(g, a);
    const site = g.features.find(b => b.prop === 'cones' && b.z > a.z &&
      b.z - a.z < 85 && Math.abs(a.x - b.x) < 0.6);
    const impeded = ahead && ahead.speed + 2 < a.speed && ahead.z - a.z < 12 + a.speed * 1.8;
    if (!a.decided && dist < Math.max(75, g.speed * 2.65) && dist > 12) {
      a.decided = true;
      if (a.eventRoll < p.chance || (impeded && p === impatient)) {
        const side = a.x <= -1 ? 1 : a.x >= 1 || p === impatient ? -1 : a.eventRoll < 0.1 ? 1 : -1;
        request(g, a, side);
      } else if (a.eventRoll > 0.92 && a.kind !== 9) a.brakeTime = 1.7;
    }
    if (site && !a.blink && g.t >= (a.retry || 0)) {
      request(g, a, -Math.sign(site.x));
      a.retry = g.t + 0.4;
    }
    steer(g, a, dt);
    // Follow a moving leader. The reaction interval lights the lamps before
    // the brakes bite. A stopped queue leaves a seven-metre centre spacing.
    a.brakeTime = Math.max(0, a.brakeTime - dt);
    a.sprint = Math.max(0, a.sprint - dt);
    let wanted = a.brakeTime ? a.base * 0.51 : a.sprint ? a.base * 1.4 : a.base;
    if (raceRoad.modern(g) && a.kind!==9) {
      const road=raceRoad.sample(g,a.z+12,a.x);
      // Slow on approach only if cruising faster than the corner allows.
      // Ordinary queue braking remains governed by headway, not road type.
      wanted = Math.min(wanted,32-6*Math.abs(road.bend)-road.grade*20);
    }
    const reaction = p.reaction + [0.13, 0.06, 0][g.difficulty];
    if (ahead) {
      const gap = ahead.z - a.z - 7;
      const closing = Math.max(0, a.speed - ahead.speed);
      const reserve = gap - reaction * closing - closing * closing / 24;
      wanted = Math.min(wanted, Math.max(0, ahead.speed + (reserve - p.headway * a.speed) * 0.85));
    }
    if (site && !a.blink) wanted = Math.min(wanted, Math.max(0, (site.z - a.z - 6) * 0.58));
    a.brake = wanted < a.speed - 0.35 || a.brakeTime > 0;
    a.brakeAge = a.brake ? (a.brakeAge || 0) + dt : 0;
    const slowing = a.brakeAge >= reaction;
    a.speed += clamp(wanted - a.speed, -(slowing ? 14 : 0.35) * dt, dt * (p === impatient ? 6 : 4));
    a.z += a.speed * dt;
  }
  return { insert, update, request, rival, stagger, push, abortTurn };
})();
