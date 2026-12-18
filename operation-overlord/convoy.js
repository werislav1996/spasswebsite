import { angle, bearing, clamp, dist, ground, mix, road } from './campaign.js';
import { eye } from './weapons.js';

const pi = Math.PI;
const ambushes = [
  [0, 46, -596, 1],
  [1, 165, -727, -1],
  [2, 280, -826, 1],
];

export function convoyStatus(s, mode, keyHint) {
  if (mode === 'flak') {
    if (!s.aaStarted || s.mount !== 'aa') return [keyHint('KeyE') + 'Flak übernehmen', 0];
    const line = s.vehicles.filter((v) => v.supply && !v.destroyed);
    const incoming = s.vehicles.find((v) => v.air && v.enemy && !v.destroyed && !v.passed);
    const turn = incoming ? angle(bearing(s.p, incoming) - s.p.yaw) : 0;
    const heading = incoming
      ? turn < -0.17
        ? '← Links schwenken'
        : turn > 0.17
          ? 'Rechts schwenken →'
          : 'Anflug voraus'
      : s.flags.intercept
        ? 'Jagdschutz'
        : 'Himmel beobachten';
    const progress = (s.airCover?.distance || 0) / (32 - (line.at(-1)?.start ?? -38));
    return [line.length + '/3 Wagen · ' + heading, clamp(progress)];
  }
  const escort = s.vehicles.find((v) => v.id === 'convoy');
  const health = escort ? Math.ceil((100 * escort.hp) / (escort.maxHp || 145)) : 100;
  const nearest = s.vehicles.find((v) => v.chaser && !v.destroyed && !v.lost);
  const order = nearest
    ? 'Verfolger hinten'
    : s.drive < 150
      ? 'Hohlweg'
      : s.drive < 230
        ? 'Schranke'
        : s.drive < 320
          ? 'Doppelkurve'
          : 'Sainte-Luce';
  return [order + ' · Laster ' + health + ' %', s.drive / 408];
}

export function convoyController(g, { vehicle, once, next, mount, transition, save, wreck }) {
  const actor = (id) => g.s.actors.find((a) => a.id === id),
    veh = (id) => g.s.vehicles.find((v) => v.id === id);
  function convoyLost(message) {
    // Separate failure state. Losing a truck must never manufacture a player hit.
    g.stop();
    g.ui.panel(
      'Konvoi verloren',
      '<p>' + message + '</p>',
      [
        ['Vom Kontrollpunkt', g.retry],
        ['Hauptmenü', g.ui.home, 'row'],
      ],
      g.retry
    );
  }

  function supplyLine(s) {
    // Older saves contain elapsed time and airborne raiders but no lorries.
    // Place the column at the corresponding point, without replaying old attacks.
    s.airCover = { distance: clamp(s.elapsed * 1.2, 0, 70) };
    for (let i = 0; i < 3; i++) {
      const start = -10 - i * 14;
      vehicle(s, 'supply' + i, 'truck', start + s.airCover.distance, -468 - i * 3, {
        start,
        yaw: pi / 2,
        supply: true,
        speed: 1.2,
      });
    }
    for (const a of s.vehicles) {
      if (!a.air || a.kind !== 'foePlane') continue;
      a.passed = a.z > -486;
      a.targetTruck = 'supply' + (Number(a.id.slice(6)) % 3);
    }
  }

  function raid(s, index, target) {
    const side = index % 2 ? -1 : 1;
    const vx = -side * (index === 2 ? 5 : 8);
    const vz = 11;
    const x = target.x + (target.speed - vx) * 9;
    const z = target.z - 14 - vz * 9;
    vehicle(s, 'raider' + index, 'foePlane', x, z, {
      air: true,
      enemy: true,
      targetTruck: target.id,
      y: 48 + index * 2,
      vx,
      vz,
      hp: 240,
      yaw: Math.atan2(vx, -vz),
      pitch: -0.19,
      roll: side * 0.17,
    });
    g.say(
      side > 0
        ? 'Owen|Rechts oben! Der Sturzkampfflieger geht auf die Wagen!'
        : 'Cole|Von links! Er zieht direkt zur Strasse.'
    );
    g.audio.sample('pass', 0.38, 0.75);
  }

  // Both low passes and pursuit fire use the same collision query as a bullet.
  // Only a direct hit on the actual chassis damages the load.
  function shootTruck(from, truck, damage, ignore) {
    const aim = { x: truck.x, y: truck.y + 1.45, z: truck.z };
    const dir = new THREE.Vector3(aim.x - from.x, aim.y - from.y, aim.z - from.z);
    const reach = dir.length();
    const hit = g.world.ray(from, dir.normalize(), reach + 0.2, ignore);
    g.fx.line(from, hit, 0xff994b);
    g.audio.shot('mg34', from, true);
    if (hit.hit) g.fx.impact(hit, hit.hit.mat);
    if (hit.hit?.vehicle !== truck) return;
    truck.hp = Math.max(0, truck.hp - damage);
    if (!truck.hp) wreck(truck);
  }

  function attackPass(s, plane, dt) {
    const truck = veh(plane.targetTruck);
    if (plane.passed || !truck || truck.destroyed || truck.safe) {
      plane.passed = true;
      plane.y += dt * 5.8;
      plane.pitch = mix(plane.pitch || 0, 0.39, dt * 2);
      plane.roll = mix(plane.roll || 0, Math.sign(plane.vx) * 0.6, dt);
      return;
    }
    plane.y = Math.max(19, plane.y - dt * 3.2);
    if (plane.z < truck.z - 14) return;
    plane.passed = true;
    s.flags.airRaids = (s.flags.airRaids || 0) + 1;
    shootTruck(plane, truck, 165, plane.id);
    if (truck.destroyed) g.say('Cole|Ein Wagen brennt! Deckt die anderen!');
  }

  function fighterPass(s, fighter) {
    const target = s.vehicles.find(
      (a) =>
        a.kind === 'foePlane' && !a.destroyed && !a.passed && dist(a, fighter) < 78 && g.world.sight(fighter, a)
    );
    if (!target || s.t < (fighter.shoot || 0)) return;
    fighter.shoot = s.t + 0.54;
    g.fx.line(fighter, target, 0xffed9f);
    g.audio.shot('m2', fighter);
    target.hp -= 60;
    if (target.hp <= 0) {
      // Allied interceptions do not count towards Martin's ace award.
      wreck(target);
      s.airCover.assists = (s.airCover.assists || 0) + 1;
    }
  }

  function planes(dt) {
    const s = g.s;
    if (!s.aaStarted) {
      if (s.mount !== 'aa' || s.transition) {
        s.elapsed = 0;
        return;
      }
      s.aaStarted = true;
    }
    if (!s.airCover) supplyLine(s);
    const cover = s.airCover;
    const trucks = s.vehicles.filter((v) => v.supply && !v.destroyed);
    const kills = s.stats.planes - s.firstPlane;
    const speed = kills >= 3 || cover.assists ? 4.5 : 1.2;
    cover.distance += speed * dt;
    for (const truck of trucks) {
      truck.x = Math.min(32, truck.start + cover.distance);
      truck.y = ground(truck.x, truck.z);
      truck.safe = truck.x >= 32;
      truck.speed = truck.safe ? 0 : speed;
    }
    if (s.elapsed >= s.nextPlane && s.nextPlane <= 36 && kills < 3) {
      const index = Math.round(s.nextPlane / 12);
      const target = trucks.find((v) => v.id === 'supply' + index && !v.safe) || trucks.find((v) => !v.safe);
      if (target) raid(s, index, target);
      s.nextPlane += 12;
    }
    if (s.elapsed >= 34 || kills >= 3)
      once('intercept', () => {
        for (let i = 0; i < 2; i++)
          vehicle(s, 'interceptor' + i, 'fighter', -142 - i * 14, -569 + i * 19, {
            air: true,
            y: 52 + i * 9,
            vx: 21,
            vz: 9,
            yaw: 1.976,
          });
        g.audio.sample('pass', 0.3, 0.58);
        g.say('Cole|Unsere Jäger übernehmen.');
      });
    for (const v of s.vehicles) {
      if (!v.air || v.leaving || v.y < 0) continue;
      v.x += v.vx * dt;
      v.z += v.vz * dt;
      if (v.destroyed) {
        v.y -= dt * 7.5;
        v.roll = (v.roll || 0) + dt * 1.7;
        if (v.y < ground(v.x, v.z)) {
          g.fx.burst(v, 'blast', 20);
          g.audio.boom(v);
          v.y = -1;
        }
      } else if (v.kind === 'fighter') fighterPass(s, v);
      else attackPass(s, v, dt);
    }
    const survivors = trucks.filter((v) => !v.destroyed);
    if (!survivors.length)
      return convoyLost('Die Angreifer haben alle drei Wagen getroffen. Fange sie vor dem Tiefflug ab.');
    if (!survivors.every((v) => v.safe) || s.transition) return;
    s.flags.convoySaved = survivors.length;
    if (s.mount) {
      mount(s.mount);
      transition(1);
    }
    for (const plane of s.vehicles) if (plane.air) plane.leaving = true;
    next();
  }

  function startChase(s, jeep, id, offset) {
    const z = jeep.z + 58;
    vehicle(s, id, 'truck', road(z) + offset, z, {
      chaser: true,
      enemy: true,
      speed: 10.5,
      offset,
      hp: 285,
    });
    g.say(
      id === 'pursuer'
        ? 'Ted|Transporter hinter uns. Dreh die Browning!'
        : 'Cole|Noch ein Verfolger! Er zieht links an uns vorbei!'
    );
    g.audio.sample('engine', 0.6, 1.2);
  }

  function chase(s, jeep, escort, truck, dt) {
    if (!truck || truck.destroyed || truck.lost) return;
    const end = truck.id === 'pursuer' ? 197 : 382;
    if (s.drive >= end) {
      // The first truck brakes at the broken barrier. The other turns away at the village.
      truck.lost = true;
      truck.speed = 0;
      return;
    }
    truck.chaser = true;
    truck.z = Math.max(jeep.z + 19, truck.z - dt * 10.5);
    truck.x = road(truck.z) + (truck.offset ?? -2.1);
    truck.y = ground(truck.x, truck.z);
    truck.yaw = Math.atan2(road(truck.z - 0.25) - road(truck.z), 0.25);
    truck.speed = truck.z <= jeep.z + 19.05 ? jeep.speed : 10.5;
    if (dist(truck, escort) > 40 || s.t < (truck.shoot || 0)) return;
    const muzzle = {
      x: truck.x + Math.sin(truck.yaw) * 1.6,
      y: truck.y + 2.46,
      z: truck.z - Math.cos(truck.yaw) * 1.6,
    };
    if (!truck.volley) {
      truck.volley = 3;
      truck.bursts = (truck.bursts || 0) + 1;
    }
    truck.shoot = s.t + (--truck.volley ? 0.12 : 2.55);
    if (truck.bursts % 4 === 0 && g.world.sight(muzzle, eye(s.p), truck.id)) {
      g.fx.line(muzzle, eye(s.p), 0xff9933);
      g.audio.shot('mg34', muzzle, true);
      g.combat.hurt(s.p, 6);
    } else {
      shootTruck(muzzle, escort, 6 + s.level, truck.id);
      if (escort.hp <= escort.maxHp * 0.42)
        once('convoyHit', () => g.say('Owen|Die Plane ist durchlöchert! Schiess auf den Kühler!'));
    }
  }

  function escortColumn(s, jeep, dt) {
    // The crew and the following truck move together in staging.js. Keep their
    // collision shape live so vehicles and roadside obstacles can absorb rounds.
    const escort = veh('convoy');
    if (!escort) return;
    if (!escort.maxHp) {
      const loads = s.flags.convoySaved ?? 3;
      escort.maxHp = 100 + 24 * loads;
      escort.hp = Math.ceil((escort.hp / 145) * escort.maxHp);
      escort.solid = true;
    }
    if (s.drive > 57) once('pursuit', () => startChase(s, jeep, 'pursuer', -2.15));
    if (s.drive > 230) once('secondPursuit', () => startChase(s, jeep, 'pursuit2', -2.55));
    for (const id of ['pursuer', 'pursuit2']) {
      chase(s, jeep, escort, veh(id), dt);
      if (escort.destroyed) {
        convoyLost(
          'Der Wagen des Trupps steht in Flammen. Dreh die Browning nach hinten und stoppe die Verfolger.'
        );
        return;
      }
    }
    // Alert each prepared squad at its own bend and send the outer riflemen
    // to the verge. Their movement, line of fire and casualties use the normal AI.
    for (const [index, at, z, side] of ambushes) {
      if (s.drive < at) continue;
      once('hedge' + index, () => {
        let count = 0;
        for (const a of s.actors) {
          if (a.group !== 'sector6' || a.hp <= 0 || Math.abs(a.home.z - z) > 6) continue;
          const dz = z + 5 + 2.7 * count;
          a.approach = { x: road(dz) + side * (5.7 + (count % 3)), z: dz };
          a.replan = a.think = 0;
          count++;
        }
        if (count)
          g.say(side > 0 ? 'Mason|Schützen an der rechten Hecke!' : 'Mason|Links beim Hof! Deck die Kurve!');
      });
    }
    if (s.drive > 205 && s.drive < 213 && s.p.hp > 35 && escort.hp > escort.maxHp * 0.5)
      once('roadCheckpoint', () => save('Schranke passiert'));
  }

  function drive(dt) {
    const s = g.s,
      v = veh('ride'),
      p = s.p;
    v.speed =
      clamp((s.elapsed - 1.24) / 1.5) * (5.3 + 1.8 * Math.sin(s.elapsed * 0.21) + (s.drive > 260 ? 2 : 0));
    s.drive = Math.min(408, s.drive + dt * v.speed);
    v.z = -488 - s.drive;
    v.x = road(v.z);
    v.y = ground(v.x, v.z) + 0.045 * Math.sin(s.drive * 2.31);
    const old = v.yaw;
    v.yaw = Math.atan2(road(v.z - 0.4) - v.x, 0.4);
    v.roll = 0.037 * Math.sin(s.drive * 1.54);
    p.yaw += angle(v.yaw - old);
    p.x = v.x - Math.sin(v.yaw) * 0.98;
    p.z = v.z + Math.cos(v.yaw) * 0.98;
    p.y = v.y + 0.54;
    for (const [id, side] of [
      ['ted', 1],
      ['mason', -1],
    ]) {
      const a = actor(id);
      a.seated = true;
      a.pose = 'sit';
      a.speed = 0;
      a.yaw = v.yaw + (side > 0 ? Math.sin(s.t * 0.73) * 1.25 : 0);
      a.x = v.x + 0.39 * side * Math.cos(v.yaw);
      a.z = v.z + 0.39 * side * Math.sin(v.yaw);
      a.y = v.y + (id === 'ted' ? 0.79 : 0.39);
      const seat = s.boarding?.[id === 'ted' ? 0 : 1],
        u = clamp(s.elapsed / 1.22);
      if (seat && u < 1) {
        a.x = mix(seat.x, a.x, u);
        a.z = mix(seat.z, a.z, u);
        a.y = mix(seat.y, a.y, u) + Math.sin(u * pi) * 0.39;
        a.yaw = seat.yaw + angle(a.yaw - seat.yaw) * u;
      }
    }
    escortColumn(s, v, dt);
    if (!g.playing || p.hp <= 0) return;
    if (s.drive > 191)
      once('barrier', () => {
        g.audio.sample('crack');
        g.fx.burst(v, 'dust', 15);
        g.say('Mason|Festhalten!');
      });
    if (s.drive > 303)
      once('map', () => g.say('Ted|Die Karte ist von vor dem Krieg. Die Kurve offenbar auch.'));
    if (s.drive >= 408) {
      s.mount = '';
      g.input.reset();
      v.speed = 0;
      p.yaw = 0;
      p.pitch = 0;
      p.y = 6;
      p.eye = 1.61;
      for (const id of ['ted', 'mason']) {
        const a = actor(id);
        a.seated = false;
        a.replan = 0;
        a.path = [];
      }
      s.flags.convoyDelivered = true;
      s.flags.convoyHealth = veh('convoy')?.hp;
      for (const truck of s.vehicles) if (truck.chaser) truck.speed = 0;
      next();
    }
  }
  return { planes, drive };
}
