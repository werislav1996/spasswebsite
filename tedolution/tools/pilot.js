import { centre, distance } from '../combat/space.js';

// Regular movement, aiming and actions only. The same decisions drive both test harnesses.
export function pilot(sim, mission, god = false) {
  const p = sim.player;
  return function choose(frame) {
    const objective = mission.current;
    const live = sim.units.filter((u) => u.spec && !u.dead);
    const visible = live.filter((u) => sim.space.clear(centre(p, 0.695), centre(u, 0.61)));
    const closest = (list) =>
      list.reduce((a, b) => (!a || distance(p, b) - b.radius < distance(p, a) - a.radius ? b : a), null);
    const target = closest(visible),
      near = closest(live);
    let move = objective;
    const dist = target ? distance(p, target) : Infinity;
    const hold = objective.time && mission.elapsed < objective.time;
    if (!objective.action && !hold && mission.remaining && !target && near) move = near;
    const aim = target || move,
      dx = aim.x - p.x,
      dz = aim.z - p.z;
    const yaw = Math.atan2(-dx, -dz),
      pitch = target ? Math.atan2(target.y + target.height * 0.63 - p.y - p.height * 0.695, dist) : 0;
    const visibleDanger = live.filter((u) => u.windup?.target === p && u.warning < 0.18 && u.warning > 0);
    const heavy = visibleDanger.find((u) => u.heavy),
      parry = visibleDanger.some((u) => !u.heavy && !u.windup.ranged);
    const active = objective.action && distance(p, objective) < 3.05;
    const close = target && dist < 2.75 + target.radius && Math.abs(target.y - p.y) < 1.65;
    const out = p.ammo <= 0 && p.reserve <= 0;
    const slot = out && p.weapon === p.primary ? 1 : -1;
    if (out && slot < 0 && !hold && target && !objective.action) move = target;
    const kit =
      !mission.wave &&
      !hold &&
      !active &&
      p.hp < 69 &&
      !p.medkits &&
      mission.loot.items.find((item) => item.type === 'medical' && distance(p, item) < 11);
    if (kit) move = kit;
    const dest = sim.space.route(p, move);
    let mx = dest.x - p.x,
      mz = dest.z - p.z,
      len = Math.hypot(mx, mz);
    mx /= len || 1;
    mz /= len || 1;
    if (distance(p, move) < 1.45 || active) mx = mz = 0;
    // Keep clear of Malachor's area attack while firing. Circle within the arena.
    if (target?.kind === 26 && !out && dist < 9 && !close) {
      const side = p.x > 6 ? -1 : p.x < -6 ? 1 : Math.sin(frame * 0.06) > 0 ? 1 : -1;
      mx = Math.sin(yaw) * 0.73 + Math.cos(yaw) * 0.62 * side;
      mz = Math.cos(yaw) * 0.73 - Math.sin(yaw) * 0.62 * side;
    }
    if (heavy && !p.dodgeCD) {
      mx = Math.cos(yaw);
      mz = -Math.sin(yaw);
    }
    const act = (p.context || active || (kit && mission.loot.near() === kit)) && frame % 2 === 0;
    const fire = !!target && (!out || slot === 1) && (p.weapon !== p.side || frame % 2 === 0);
    const special =
      !p.specialCD &&
      (live.filter((u) => distance(p, u) < 8).length >= 4 ||
        (mission.boss && dist < 8) ||
        (p.armor < 0.4 && dist < 10));
    return {
      god,
      mx,
      mz,
      yaw,
      pitch,
      slot,
      fire: fire && !parry && !close,
      aim: fire && !close,
      melee: !!close && !parry,
      sprint: !target,
      interact: !!act,
      grenade: !p.melee && p.grenades > 0 && dist > 6 && dist < 16 && live.length >= 5 && frame % 87 === 0,
      block: parry,
      dodge: !!heavy,
      heal: p.hp < 55 && p.medkits > 0,
      special,
      assist: true,
      device: 'pad',
    };
  };
}
