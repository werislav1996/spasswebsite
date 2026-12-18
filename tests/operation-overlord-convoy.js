import { active, bearing, dist, pt, seeded } from '../operation-overlord/campaign.js';
import { eye } from '../operation-overlord/weapons.js';
import { convoyStatus } from '../operation-overlord/convoy.js';

// These isolated fixtures start at the weapon. The separate campaign pilot
// walks from the battery entrance and takes both guns without changing position.
export async function testConvoy(g) {
  const random = Math.random,
    frozen = g.frozen;
  g.frozen = true;
  function check(ok, reason) {
    if (!ok) throw Error('Konvoi · ' + reason + ' @ ' + [g.s.step, g.s.elapsed.toFixed(1), g.s.p.hp]);
  }
  const wagons = () => g.s.vehicles.filter((v) => v.supply);
  const count = () => wagons().filter((v) => !v.destroyed).length;
  function prepareFlak() {
    Math.random = seeded(543);
    g.start(5, 1);
    const s = g.s;
    Object.assign(s.p, pt(0, -449));
    s.step = 5;
    g.mission.enter();
    g.mission.save();
    g.advance(1.5);
    check(!s.aaStarted && !wagons().length, 'Angriff vor Übernahme');
    g.input.action('KeyE');
    g.advance(0.3);
    check(!s.aaStarted, 'Angriff während der Kamerafahrt');
    g.advance(0.5);
    check(s.aaStarted && count() === 3, 'Versorgungskolonne fehlt');
  }
  function airDefence(limit) {
    const s = g.s,
      p = s.p;
    for (let i = 0; i < 100 && active(s).mode === 'flak' && g.playing; i++) {
      const b = s.vehicles.find(
        (v) => v.kind === 'foePlane' && !v.destroyed && !v.passed && Math.abs(v.x) < 65
      );
      if (b && s.stats.planes < limit) {
        p.yaw = bearing(p, b);
        p.pitch = Math.atan2(b.y - eye(p).y, dist(p, b));
        g.input.fire = true;
      }
      g.advance(0.32);
      g.input.fire = false;
      g.advance(0.68);
    }
    return s.flags.convoySaved;
  }
  function board(level) {
    Math.random = seeded(543);
    g.start(6, level);
    g.advance(10);
    Object.assign(g.s.p, pt(0, -487));
    g.input.action('KeyE');
    if (g.s.movie) g.input.action('Enter');
    g.advance(0.75);
    check(g.s.mount === 'rear', 'Jeep-Einstieg');
  }
  try {
    prepareFlak();
    const legacy = structuredClone(g.s);
    legacy.vehicles = legacy.vehicles.filter((v) => !v.supply);
    delete legacy.airCover;
    for (const v of legacy.vehicles) delete v.targetTruck;
    g.restore(legacy);
    g.advance(0.3);
    check(count() === 3 && g.s.vehicles.filter((v) => v.air).length === 1, 'Laufender Altstand');
    const start = wagons()[0].x;
    g.advance(3);
    check(wagons()[0].x > start && convoyStatus(g.s, 'flak', () => '')[1] > 0, 'Kolonne steht');
    g.input.fire = g.input.aim = true;
    g.mission.save();
    const shots = g.s.stats.shots;
    g.retry();
    g.advance(0.3);
    check(count() === 3 && !g.input.aim && !g.input.fire && g.s.stats.shots === shots, 'Feuer beim Laden');
    g.advance(60);
    check(
      !g.playing && g.s.p.hp > 0 && count() === 0 && g.s.flags.airRaids === 3 && active(g.s).mode === 'flak',
      'Unverteidigte Kolonne'
    );
    g.retry();
    check(g.playing && count() === 3 && g.s.mount === 'aa', 'Wiederholung an der Flak');
    prepareFlak();
    const one = airDefence(1);
    check(g.playing && one === 1 && g.s.stats.planes === 1 && !g.s.mount, 'Ein Wagen gerettet');
    prepareFlak();
    const full = airDefence(3);
    check(
      g.playing &&
        full === 3 &&
        g.s.stats.planes === 3 &&
        wagons().every((v) => v.safe) &&
        g.s.flags.intercept &&
        !g.s.mount,
      'Alle Wagen gerettet'
    );
    board(0);
    g.advance(85);
    check(
      !g.playing &&
        g.s.p.hp > 0 &&
        g.s.vehicles.find((v) => v.id === 'convoy').destroyed &&
        !g.s.flags.convoyDelivered,
      'Verfolger ignoriert'
    );
    const lostAt = Math.round(g.s.drive);
    board(1);
    let restored = false;
    for (let i = 0; i < 90 && g.s.mount && g.playing; i++) {
      const s = g.s,
        p = s.p;
      const truck = s.vehicles.find((v) => v.chaser && !v.destroyed && !v.lost);
      const b =
        truck ||
        s.actors
          .filter((a) => a.group === 'sector6' && a.hp > 0 && dist(a, p) < 85 && g.world.sight(eye(p), eye(a)))
          .sort((a, b) => dist(a, p) - dist(b, p))[0];
      if (b) {
        p.yaw = bearing(p, b);
        p.pitch = Math.atan2((truck ? truck.y + 1.16 : eye(b).y) - eye(p).y, dist(p, b));
        g.input.fire = true;
      }
      g.advance(0.5);
      g.input.fire = false;
      g.advance(0.5);
      if (s.flags.roadCheckpoint && !restored) {
        const save = JSON.parse(g.checkpoint);
        g.input.fire = g.input.aim = true;
        g.retry();
        check(
          g.s.mount === 'rear' &&
            g.s.drive === save.drive &&
            g.s.drive >= 205 &&
            !g.input.fire &&
            !g.input.aim &&
            g.s.vehicles.filter((v) => v.chaser).length === 1,
          'Fahrt fortsetzen'
        );
        restored = true;
      }
    }
    const s = g.s,
      stopped = s.vehicles.filter((v) => v.chaser && v.destroyed).length;
    check(
      restored &&
        g.playing &&
        stopped === 2 &&
        s.flags.convoyDelivered &&
        s.flags.convoyHealth > 0 &&
        s.drive === 408 &&
        !s.mount &&
        s.flags.hedge0 &&
        s.flags.hedge1 &&
        s.flags.hedge2,
      'Sichere Fahrt'
    );
    return { air: [0, one, full], lostAt, stopped, protection: s.flags.convoyHealth, distance: s.drive };
  } finally {
    Math.random = random;
    g.frozen = frozen;
    g.input.reset();
  }
}
