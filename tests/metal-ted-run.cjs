// Pure input replay. No teleports, damage overrides or state writes.
function play(game, limit = 220, trace = () => {}, routeId = null, options = {}) {
  const touched = new Set(),
    phases = new Set(),
    vehicles = new Set();
  const route = game.world.routes.find((r) => r.id === routeId) ||
    (game.world.bypass?.id === routeId ? game.world.bypass : null);
  const skipRide = route && route.from < game.vehicle.endX && route.to > game.vehicle.x;
  let holdJump = 0,
    prevJump = false,
    priorX = 0,
    stuck = 0,
    lastThrow = -2,
    lastUse = -1;
  for (let frame = 0; frame < limit * 40 && ['playing', 'boss'].includes(game.state); frame++) {
    const p = game.player,
      b = game.boss,
      x = p.x,
      now = game.time;
    if (b) phases.add(b.family + '-' + b.phase);
    if (p.vehicle) vehicles.add(p.vehicle.type);
    const access = route && game.world.ladders.find((l) => l.top === route.y && l.x >= route.from && l.x < route.to);
    const rescue = options.crew !== undefined && game.world.bypass && x < 1230;
    const cage = rescue && game.world.bypass.crew < options.crew &&
      game.props.find((q) => q.crew && !q.destroyed && q.x > x - 30 && q.x < x + 363);
    const atLadder = access && x > access.x - 22 && x < access.x + 35 && p.y > access.top + 3;
    const ladder =
      atLadder ||
      (game.mission.id === 'abriss' &&
        x > 1803 &&
        x < 1870 &&
        p.y > -37 &&
        !game.encounters.find((e) => e.type === 'climb').done);
    const ramp = route && !access && route.access !== 'grate' && x > route.from - 125 && x < route.from + 88;
    const grate = routeId === 'underground' && !game.flags.tunnel && Math.abs(x - game.world.tunnel.entry) < 52;
    const gate = game._activeGate,
      target = !p.underground && gate && game.props.find((q) => !q.destroyed && q.x === gate.target);
    const ledge = !options.drop && route?.gaps && p.routeId === route.id &&
      route.gaps.some(([start]) => start >= x - 2 && start < x + 39);
    const gap = ledge || game.world.gaps.find((q) => q.from >= x - 2 && q.from < x + (p.vehicle ? 82 : 36));
    const enemies = game.enemies
      .filter(
        (e) =>
          !e.dead &&
          !e.hidden &&
          !!p.underground === (e.routeId === 'underground') &&
          Math.abs(e.x - x) < 445 &&
          Math.abs(e.y - p.y) < 240 &&
          e.state !== 'transport'
      )
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    const enemy = enemies[0];
    let move = b
      ? x < b.left + (['shotgun', 'flame', 'acid'].includes(p.weapon) ? 548 : 328)
        ? 1
        : 0
      : target && target.x - x < 186
        ? 0
        : ladder
          ? 0
          : 1;
    if (b?.dead) move = 0;
    const boss = b && !b.dead && b.family !== 'squad';
    const aim = cage || (
      enemy && (!boss || Math.abs(enemy.x - x) < 195)
        ? enemy
        : boss
          ? b
          : target && target.x - x < 430
            ? target
            : game.props.find((q) => !q.destroyed && q.y === 420 && q.x > x + 30 && q.x < x + 215));
    const spot = boss && aim === b ? game.getBossWeakspot() : null;
    const danger = game.hazards.some(
      (h) => Math.abs(h.x - p.x) < h.w / 2 + 40 && h.stage === 'warn' && h.duration - h.timer < 0.33
    );
    if (gap && p.grounded && !prevJump) holdJump = now + 0.12;
    const descend = target && target.x - x < 282 && p.grounded && p.y < target.y - 68;
    const jump =
      (descend && !prevJump) ||
      (ramp && (p.grounded || p.vy < 0)) ||
      now < holdJump ||
      ladder ||
      (p.climbing && p.y > -37) ||
      (!prevJump && p.grounded && (gap || danger || (b && b.state === 'attack' && b.timer < 0.18) || stuck > 2));
    let interact = false;
    if (
      now - lastUse > 0.42 &&
      !(skipRide && game.nearVehicle) &&
      !p.vehicle &&
      (game.nearSwitch ||
        game.nearVehicle ||
        (game.nearWeapon && !touched.has(game.nearWeapon.id) && !game.nearWeapon.swapped))
    ) {
      interact = true;
      lastUse = now;
      if (game.nearWeapon) touched.add(game.nearWeapon.id);
    }
    const grenade =
      now - lastThrow > 1.06 &&
      ((p.vehicle && p.vehicle.cool === 0) || (boss && p.grenades > 0 && b.x - x < 500 && b.x > x + 210));
    if (grenade) lastThrow = now;
    const input = {
      move,
      crouch: grate || !!descend,
      jump: !!jump && !grate,
      interact,
      fire: !rescue || !!cage,
      grenade: !!grenade,
      nova: p.nova >= 0.999 && ((boss && b.x - x < 432) || (enemy && Math.abs(enemy.x - x) < 110)),
      aimPointX: spot ? spot.x + spot.w / 2 : (aim?.x ?? x + 220),
      aimPointY: spot ? spot.y + spot.h / 2 : aim ? aim.y - aim.h * 0.48 : p.y - 40,
    };
    options.record?.(input);
    game.update(0.025, input);
    prevJump = !!jump;
    stuck = move && Math.abs(x - priorX) < 0.05 ? stuck + 0.025 : 0;
    priorX = x;
    if (frame % 4 === 0) trace(game, input);
    if (options.stopAt && game.saved.includes(options.stopAt)) break;
  }
  return {
    state: game.state,
    time: Math.round(game.time),
    x: Math.round(game.player.x),
    hp: game.player.hp,
    phases: [...phases],
    vehicles: [...vehicles],
    hits: game.damageTaken,
  };
}
if (typeof module !== 'undefined') module.exports = play;
