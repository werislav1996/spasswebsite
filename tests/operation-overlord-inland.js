import { active, pt, seeded, bearing, dist } from '../operation-overlord/campaign.js';
import { eye } from '../operation-overlord/weapons.js';

// Component fixtures. Only driveCampaign is used to measure continuous play.
export async function testInland(g) {
  const random = Math.random,
    frozen = g.frozen;
  const check = (ok, message) => {
    if (!ok) throw Error('Hinterland · ' + message);
  };
  const prepare = (chapter, step, x, z) => {
    g.start(chapter, 0);
    const s = g.s;
    s.step = step;
    Object.assign(s.p, { x, z, y: g.world.floor(x, z) });
    s.actors = s.actors.filter((a) => a.side !== 'axis');
    return s;
  };
  Math.random = seeded(6508);
  g.frozen = true;
  try {
    let s = prepare(5, 0, -28, -361);
    g.advance(0.5);
    check(!s.step && !s.broken.gate, 'Tor ohne Eingriff offen');
    g.combat.blast(pt(-28, -364.7, 0.5), 3, 90);
    g.advance(0.1);
    check(s.step === 1 && s.broken.gate, 'Tor reagiert nicht auf Sprengung');
    // A recovered worker must be able to take over without the first worker.
    const cole = s.actors.find((a) => a.id === 'cole');
    cole.down = s.t + 45;
    Object.assign(s.p, pt(-28, -387));
    g.advance(0.15);
    check(s.assignment?.id && s.assignment.id !== 'cole', 'kein Ersatz am Generator');
    const replacement = s.actors.find((a) => a.id === s.assignment.id);
    // This fixture moves the substitute to his work site. Recompute the
    // previous approach path, which still starts at the chapter entrance.
    Object.assign(replacement, pt(-28, -386), { path: [], think: 0, dest: null, replan: 0 });
    g.advance(1);
    check(s.step === 1 && s.assignment.progress > 0, 'Arbeit ist nicht unterbrechbar');
    g.mission.save();
    g.retry();
    s = g.s;
    g.advance(2);
    check(s.step === 2 && s.broken.generator && s.flags.generatorBy === replacement.id, 'Generator nach Laden');
    const prior = structuredClone(s);
    prior.step = 4;
    delete prior.broken.generator;
    delete prior.broken.lift;
    delete prior.assignment;
    prior.vehicles.find((v) => v.id === 'battery-19').disabled = true;
    g.restore(prior);
    check(g.s.broken.generator && g.s.broken.lift && g.mission.target().x === 24, 'altes Westgeschütz');
    s = prepare(7, 2, -19, -965);
    s.p.yaw = Math.PI;
    g.advance(1.5);
    check(s.step === 2 && !s.flags.spottedBridge, 'Turm ohne Beobachtung');
    s.p.yaw = 0.2;
    s.p.pitch = -0.08;
    g.advance(0.9);
    check(s.step === 3 && s.flags.spottedBridge, 'Sicht aus dem Turm');
    s = prepare(7, 4, 12, -975);
    g.mission.enter();
    const civilians = s.actors.filter((a) => a.side === 'civil');
    const guard = s.actors.find((a) => a.group === 'marketGuard');
    Object.assign(guard, pt(12, -974), { static: true });
    g.advance(0.2);
    check(
      civilians.every((a) => a.static) && s.escortThreat && !s.rescued.family,
      'Familie ignoriert Hinterhalt'
    );
    guard.retreat = pt(8, -1009);
    g.advance(0.1);
    check(!s.escortThreat && civilians.every((a) => !a.static), 'Familie bleibt stehen');
    s = prepare(9, 2, -17, -1186);
    const tank = s.vehicles.find((v) => v.id === 'estatePanzer');
    s.p.yaw = bearing(s.p, tank);
    s.p.pitch = Math.atan2(tank.y + 1.7 - eye(s.p).y, dist(s.p, tank));
    g.advance(2);
    check(s.step === 2 && !s.strike, 'Panzer ohne Visierung');
    g.input.aim = true;
    g.advance(0.7);
    check(s.observation > 0 && s.observation < 1, 'Zielerfassung');
    s.p.yaw += 1.6;
    g.advance(1);
    check(!s.observation && active(s).field === 'spot', 'Zielerfassung ohne Sichtkontakt');
    s.p.yaw = bearing(s.p, tank);
    g.advance(1.65);
    check(s.flags.tankStop === 'spotter' && s.strike > s.t && !tank.destroyed, 'vorzeitiger Beschuss');
    g.mission.save();
    g.retry();
    g.advance(3.2);
    check(
      g.s.vehicles.find((v) => v.id === 'estatePanzer').destroyed && !g.s.strike,
      'Zielmeldung beim Laden verloren'
    );
    return { generator: replacement.id, lookout: true, ambush: true, strike: true };
  } finally {
    g.input.reset();
    Math.random = random;
    g.frozen = frozen;
  }
}

// A fresh page per run isolates the random sequence from rendering and other pilots.
export async function patrol(g, route) {
  const { awards } = await import('../operation-overlord/operations.js');
  const stealth = route === 'stealth';
  const random = Math.random,
    frozen = g.frozen;
  try {
    g.frozen = true;
    Math.random = seeded(543);
    g.start(stealth ? 10 : 5, stealth ? 0 : 1);
    const stop = stealth ? 11 : 10;
    const chapters = new Set();
    const stats = await window.driveCampaign(g, ([id]) => chapters.add(id), route === 'east', stop);
    const s = g.s,
      f = s.flags;
    if (s.ch !== stop || stats.retries || !g.playing) throw Error('Einsatz vorzeitig abgebrochen');
    if (stealth) {
      if (
        !s.rescued.waggon ||
        !f.ambulance ||
        !f.nightDone ||
        f.alarm ||
        stats.shots ||
        !awards(s).includes('night')
      )
        throw Error('Westmast · Schleichweg fehlgeschlagen ' + JSON.stringify([f, stats]));
    } else {
      if (
        [...chapters].join() !== '5,6,7,8' ||
        !s.rescued.family ||
        !f.spottedBridge ||
        !f.convoyDelivered ||
        f.convoySaved !== 3 ||
        !f.evacSafe ||
        !f.bridgeOperator ||
        s.choices.battery !== (route === 'east' ? 'other' : 'main')
      )
        throw Error('Batterie bis Brücke · ' + route + ' ' + JSON.stringify([f, s.choices]));
    }
    return {
      route,
      seconds: +s.t.toFixed(2),
      shots: stats.shots,
      hp: s.p.hp,
      alarm: !!f.alarm,
      wagons: f.convoySaved,
      health: f.convoyHealth,
      phone: f.bridgeOperator,
      pinned: !!f.evacPinned,
    };
  } finally {
    Math.random = random;
    g.frozen = frozen;
    g.input.reset();
  }
}
