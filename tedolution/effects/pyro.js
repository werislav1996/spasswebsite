const T = THREE,
  { sin, cos, min, max, PI } = Math;
const V = (...v) => new T.Vector3(...v),
  up = V(0, 1, 0);
// Surface colour, hot core, flash length, plume radius, trace radius, visible
// interval, lobe count. Distinct silhouettes are built in muzzle() and fire().
export const signatures = [
  [0xff8733, 0xffedbe, 0.84, 0.14, 0.018, 0.094, 5], // Judicator
  [0xff5930, 0xffcf78, 1.06, 0.116, 0.024, 0.072, 3], // Dominion
  [0xffbb76, 0xfffaf0, 0.51, 0.068, 0.009, 0.057, 2], // Vesper
  [0x159cf5, 0x9bffff, 0.62, 0.19, 0.059, 0.146, 6], // Helios
  [0xff4d12, 0xffe484, 1.17, 0.32, 0.093, 0.177, 9], // Solaris
  [0xff3008, 0xffb24a, 0.63, 0.17, 0.069, 0.104, 4], // Infernum
  [0xfe7514, 0xfef0ba, 0.67, 0.088, 0.014, 0.058, 4], // Bastion
  [0x51b3ed, 0xd9ffff, 1.69, 0.124, 0.024, 0.224, 2], // Longinus
  [0xe2641e, 0xffbe6d, 0.57, 0.215, 0.055, 0.132, 7], // Tremor
  [0x705cff, 0xd5bfff, 0.4, 0.177, 0.024, 0.122, 6], // Tempest
  [0xff8238, 0xfff5dd, 0.45, 0.139, 0.015, 0.086, 4], // Sentinel
  [0x0fdca9, 0x8bffec, 0.31, 0.102, 0.035, 0.108, 3], // Ember
];
const blades = [0xffad36, 0x65cfff, 0xe26827, 0x64f7ff, 0xf94725, 0xeacb80];
const fixed = (p, to) => p.set(to.x, to.y, to.z);

export function pyrotechnics(root, draw, rng) {
  const tmp = V(),
    q = V(),
    a = V(),
    b = V(),
    p = V(),
    end = V(),
    dir = V(),
    side = V(),
    rise = V();
  const lights = [new T.PointLight(0xff9b46, 0, 7), new T.PointLight(0xff6c2d, 0, 13)];
  for (const light of lights) root.add(light);
  // Only the short visual connection from the weapon socket to the physical
  // flight path is interpolated. The last segment always uses its exact hit.
  const offsets = new WeakMap();
  const live = [],
    free = [];
  let now = 0,
    quality = 1,
    gore = true,
    factor = 1,
    world,
    cap = 520;
  function create(kind, pos, life, size, c = 0xffffff) {
    const e = free.pop() || { p: V(), v: V(), to: V(), rotation: new T.Euler() };
    e.kind = kind;
    e.p.copy(pos);
    e.v.set(0, 0, 0);
    e.life = life;
    e.age = 0;
    e.c = c;
    e.s = size;
    e.k = rng();
    e.angle = rng() * PI * 2;
    e.rate = (rng() - 0.5) * 16;
    e.i = 0;
    e.power = 1;
    e.still = false;
    e.trace = false;
    e.limit = Infinity;
    e.owner = null;
    if (live.length >= cap) free.push(live.shift());
    live.push(e);
    return e;
  }
  function pulse(which, pos, c, power) {
    const l = lights[which];
    if (l.intensity > power && which === 0) return;
    l.position.copy(pos);
    l.color.setHex(c);
    l.intensity = power;
  }
  function begin(dt, w, level, options) {
    world = w;
    quality = level;
    gore = options.gore !== false;
    factor = (options.effects ?? 1) * [0.42, 0.68, 1, 1.2][quality];
    cap = [285, 430, 685, 890][quality];
    now += dt;
    lights[0].intensity *= Math.exp(-dt * 29);
    lights[1].intensity *= Math.exp(-dt * 10);
    for (let i = live.length - 1; i >= 0; i--) {
      const e = live[i];
      e.age += dt;
      if (e.age >= e.life) {
        free.push(e);
        live.splice(i, 1);
        continue;
      }
      if (e.still) continue;
      if (e.kind === 'smoke' || e.kind === 'fire') {
        e.v.x += sin(e.angle + now * 1.8) * dt * 0.47;
        e.v.y += dt * (e.kind === 'fire' ? 1.5 : 0.55);
        e.p.addScaledVector(e.v, dt);
      } else if (['spark', 'chunk', 'casing', 'blood'].includes(e.kind)) {
        e.v.y -= dt * 14.4;
        e.p.addScaledVector(e.v, dt);
        const ground = (world.ground?.(e.p.x, e.p.z) || 0) + e.s * 0.75;
        if (e.p.y < ground) {
          e.p.y = ground;
          if (e.kind === 'blood') {
            e.still = true;
            e.s *= 1.48;
            continue;
          }
          e.v.y *= -0.31;
          e.v.x *= 0.65;
          e.v.z *= 0.65;
          e.rate *= 0.58;
          if (Math.abs(e.v.y) < 0.34) e.still = true;
        }
        e.rotation.x += e.rate * dt;
        e.rotation.y += e.angle * dt;
        e.rotation.z += e.rate * 0.64 * dt;
      }
    }
  }
  function reset() {
    free.push(...live);
    live.length = 0;
    for (const l of lights) l.intensity = 0;
  }
  function shower(pos, count, velocity, kind, c, size) {
    for (let i = 0; i < Math.ceil(count * factor); i++) {
      const e = create(
        kind,
        pos,
        (kind === 'spark' ? 0.21 : kind === 'blood' ? 0.38 : 0.82) * (0.75 + rng() * 1.35),
        size * (0.6 + rng() * 0.75),
        c
      );
      const speed = velocity * (0.36 + rng() * 0.67);
      e.v.set(cos(e.angle) * speed, (0.25 + rng()) * velocity, sin(e.angle) * speed);
      e.rotation.set(e.angle, e.rate, e.angle * 0.4);
    }
  }
  function ring(pos, normal, r, c, life = 0.35) {
    const e = create('ring', pos, life, r, c);
    e.to.copy(normal);
  }
  function smoke(pos, size, life, velocity) {
    const e = create('smoke', pos, life, size, 0x514843);
    e.v.set((rng() - 0.5) * velocity, velocity * (0.45 + rng() * 0.57), (rng() - 0.5) * velocity);
    return e;
  }
  function explosion(pos, r, c, energy = false) {
    const scale = min(4.2, max(0.34, r * 0.67));
    if (r < 1.1) {
      shower(pos, 3, 2.8, 'spark', 0xff9a32, 0.016);
      create('fire', pos, 0.123, 0.51, c);
      return;
    }
    pulse(1, pos, c, min(138, scale * 39));
    const floor = world.ground?.(pos.x, pos.z) || 0;
    tmp.set(pos.x, Math.max(floor + 0.055, pos.y - 0.42), pos.z);
    ring(tmp, up, r, c, 0.27 + 0.04 * r);
    if (pos.y - floor < r) {
      tmp.y = floor + 0.05;
      ring(tmp, up, r * 0.86, energy ? 0x5dceff : 0xfeb761, 0.49);
      if (!energy) create('scorch', tmp, 3.82, r * 0.42);
    }
    create('fire', pos, 0.22, scale * 1.85, energy ? 0xacfaff : 0xffd875);
    const plumes = Math.ceil((5 + scale * 2) * factor);
    for (let i = 0; i < plumes; i++) {
      const angle = i * 2.39996,
        k = scale * (0.24 + rng() * 0.64);
      tmp.copy(pos);
      tmp.y += rng() * 0.3;
      tmp.x += cos(angle) * k * 0.39;
      tmp.z += sin(angle) * k * 0.39;
      const e = create(
        'fire',
        tmp,
        0.25 + rng() * 0.41,
        scale * (0.7 + rng() * 0.64),
        energy ? c : i % 3 ? 0xff550c : 0xffa023
      );
      e.v.set(cos(angle) * k * 2.1, (0.6 + rng()) * scale, sin(angle) * k * 2.1);
      if (i % 2 === 0) {
        const s = smoke(tmp, scale * (0.98 + rng()), 1.43 + rng() * 0.91, scale * 0.69);
        s.v.x += cos(angle) * k * 0.61;
        s.v.z += sin(angle) * k * 0.61;
      }
    }
    shower(pos, 16 + scale * 5, scale * 3.91, 'spark', energy ? 0x74eeff : 0xff9b2c, 0.023);
    shower(pos, 3 + scale * 2, scale * 1.46, 'chunk', 0x534742, 0.065);
  }
  function shot(e, cast) {
    const i = e.weapon,
      hero = e.unit.kind === 'ted';
    const sig = signatures[i] || signatures[8];
    const socket = cast.get(e.unit)?.userData.muzzle;
    fixed(p, e);
    if (socket && i !== 18) socket.getWorldPosition(p);
    end.set(e.tx, e.ty, e.tz);
    if (e.projectile && Number.isFinite(e.dx)) {
      end.copy(p).add(tmp.set(e.dx, e.dy, e.dz));
    } else if (Number.isFinite(e.dx)) {
      const axis = tmp.set(e.dx, e.dy, e.dz);
      // The weapon can be tucked in at a wall. Never draw back through it.
      if (q.subVectors(end, p).dot(axis) <= 0) p.copy(end).addScaledVector(axis, -0.12);
    }
    dir.subVectors(end, p);
    const length = dir.length();
    if (length < 0.01) return;
    dir.multiplyScalar(1 / length);
    if (i !== 18) {
      const flash = create('muzzle', p, sig[5], hero ? 1 : 0.72, sig[0]);
      flash.to.copy(dir);
      flash.i = i;
      flash.power = 1 + (e.charge || 0) * 0.83;
      if (!e.projectile) flash.limit = length;
      if (hero || quality > 1) pulse(0, p, sig[0], (hero ? 8 : 2.7) * flash.power * sig[2]);
    }
    if ([0, 1, 2, 6, 7, 8, 10].includes(i)) {
      if (hero || (quality > 1 && rng() < 0.46)) {
        const shell = create(
          'casing',
          p,
          0.99 + rng() * 0.59,
          i === 8 ? 0.053 : i === 10 ? 0.018 : 0.025,
          0xd8a553
        );
        shell.p.addScaledVector(dir, i === 10 ? -0.2 : -0.46);
        side.crossVectors(dir, up).normalize();
        shell.v.copy(side).multiplyScalar(1.4 + rng() * 1.35);
        shell.v.y = 1.4 + rng() * 1.12;
        shell.rotation.set(rng() * PI, 0, rng() * PI);
      }
      if ((hero || quality > 1) && (i === 8 || i === 7 || rng() < 0.37))
        smoke(p, i === 8 ? 0.97 : 0.42, 0.4 + rng() * 0.25, 0.62);
    }
    if (i === 18 || e.projectile) return;
    if (i === 4 || i === 5) {
      const count = Math.ceil((i === 5 ? 11 : 18) * factor);
      for (let j = 0; j < count; j++) {
        const f = (j + rng()) / count,
          width = (i === 5 ? 0.065 : 0.35) * f * length;
        tmp.copy(p).lerp(end, f);
        tmp.x += (rng() - 0.5) * width;
        tmp.z += (rng() - 0.5) * width;
        tmp.y += (rng() - 0.5) * width * 0.58;
        const puff = create(
          'fire',
          tmp,
          (i === 5 ? 0.31 : 0.19) * (0.7 + rng() * 0.63),
          (0.41 + f * 1.49) * (i === 5 ? 1 : 1.46),
          j % 2 ? sig[0] : sig[1]
        );
        puff.v.copy(dir).multiplyScalar(1.2 + rng() * 2.2);
        puff.v.y += rng();
      }
      if (i === 4) ring(p, dir, 1.41, sig[1], 0.23);
    } else if (length > 1.85 || ![3, 11, 8].includes(i)) {
      const e2 = create(i === 9 ? 'arc' : 'line', p, sig[5], sig[4], sig[0]);
      e2.i = i;
      e2.to.copy(end);
    }
    if (i === 7)
      for (let j = 1; j < 4 && j * 0.7 < length; j++)
        ring(tmp.copy(p).addScaledVector(dir, j * 0.7), dir, 0.16 + j * 0.041, sig[1], 0.25);
  }
  // Keep the emitter on the contact plane. The response cone tilts towards
  // the reflected vector, so a grazing round skims along a plate.
  function surface(e) {
    const mat = e.material,
      force = e.force || 0.7;
    const normal = dir.set(e.nx ?? -(e.dx || 0), e.ny ?? -(e.dy || 0), e.nz ?? -(e.dz || 0)).normalize();
    if (normal.lengthSq() < 0.01) normal.copy(up);
    const incident = q.set(e.dx || 0, e.dy || 0, e.dz || 0);
    incident.reflect(normal);
    side.crossVectors(normal, up);
    if (side.lengthSq() < 0.01) side.set(1, 0, 0);
    side.normalize();
    rise.crossVectors(normal, side).normalize();
    fixed(p, e).addScaledVector(normal, 0.013);
    const strength = (0.55 + force * 0.68) * (e.critical ? 1.21 : 1);
    function spray(kind, color, count, speed, size) {
      const number = Math.ceil(count * strength * factor);
      for (let j = 0; j < number; j++) {
        const span = kind === 'spark' ? 0.18 : kind === 'blood' ? 0.31 : 0.62;
        const splinter = create(kind, p, span * (0.63 + rng()), size * (0.7 + rng() * 0.84), color);
        const v = splinter.v,
          a = splinter.angle,
          scatter = 0.42 + rng();
        v.copy(normal)
          .multiplyScalar(0.4 + rng() * 0.47)
          .addScaledVector(incident, 0.54)
          .addScaledVector(side, cos(a) * scatter)
          .addScaledVector(rise, sin(a) * scatter)
          .multiplyScalar(speed * strength * (0.44 + rng() * 0.66));
        v.y += kind === 'spark' ? 0.54 : 1.11;
        splinter.rotation.set(a, splinter.rate, a * 0.47);
      }
    }
    if (mat === 'shield' || mat === 'core') {
      const c = mat === 'shield' ? 0x47c8ff : 0xff4430;
      ring(p, normal, 0.66 * strength, c, 0.22);
      ring(p, normal, 0.37 * strength, 0xefffff, 0.14);
      const radius = min(1.05, e.unit.radius || 0.68);
      for (const sign of [-1, 1]) {
        const arc = create('arc', p, 0.13, 0.018, c);
        arc.to
          .copy(p)
          .addScaledVector(side, sign * radius * 0.81)
          .addScaledVector(normal, -0.36 * radius)
          .addScaledVector(rise, 0.23 * sign);
      }
      create('fire', p, 0.091, 0.46 * strength, c);
    } else if (mat === 'chitin') {
      // Broad amber flakes and dark shell fragments read even without gore.
      spray('chunk', 0xf4bd71, 4, 3.7, 0.053);
      spray('chunk', 0x67352f, 3, 2.9, 0.077);
      create('fire', p, 0.073, 0.31 * strength, 0xff9f3e);
      smoke(p, 0.54 * strength, 0.34, 0.67).v.addScaledVector(normal, 0.72);
    } else if (mat === 'stone') {
      spray('chunk', 0xb69d80, 6, 3.55, 0.041);
      spray('spark', 0xffb365, 3, 4.3, 0.011);
      const dust = smoke(p, 1.06 * strength, 0.59, 0.83);
      dust.c = 0x978879;
      dust.v.addScaledVector(normal, 1.45);
    } else if (mat === 'flesh') {
      if (gore) spray('blood', e.unit.team === 'vesper' ? 0x942881 : 0x741d15, 7, 3.15, 0.039);
      else spray('chunk', 0x997965, 3, 2.55, 0.033);
      smoke(p, 0.48 * strength, 0.25, 0.56).v.addScaledVector(normal, 0.73);
    } else {
      spray('spark', 0xffbe4a, 9, 7.2, 0.015);
      spray('spark', 0xfff1b5, 3, 4.9, 0.023);
      create('fire', p, 0.11, 0.47 * strength, 0xffce7d);
      create('glint', p, 0.068, 0.077 * strength, 0xfff8d8);
    }
    if (e.broken) {
      // Bright branching fracture while the struck plate is still attached.
      for (let j = 0; j < 5; j++) {
        const line = create('line', p, 0.092, 0.013, 0xffdb96);
        const angle = j * 2.4;
        line.to
          .copy(p)
          .addScaledVector(side, cos(angle) * 0.23)
          .addScaledVector(rise, sin(angle) * 0.31);
        line.trace = true;
      }
    }
    if (e.melee && !e.blast) {
      const floor = world.ground?.(e.x, e.z) || 0;
      tmp.set(e.x, floor + 0.04, e.z);
      const mass = e.weapon === 13 ? 1.58 : 0.88;
      smoke(tmp, mass * strength, 0.54, 1.1);
      if (e.weapon === 13) {
        shower(tmp, 9, 3.8, 'chunk', 0xb09b89, 0.049);
        ring(tmp, up, 1.28, 0xf4bd77, 0.21);
      }
    }
  }
  function impact(e) {
    const u = e.unit,
      swarm = u.team === 'vesper',
      ash = u.team === 'ash',
      hero = u.kind === 'ted';
    const violet = swarm && gore,
      c = violet ? 0x932c8f : ash ? 0xff4b23 : 0xffab37;
    fixed(p, e);
    if (e.type === 'hit' || e.type === 'impact') {
      if (e.type === 'hit' && hero) return;
      surface(e);
    } else if (e.type === 'death') {
      shower(p, swarm ? 11 : 9, 3.85, violet ? 'blood' : 'spark', c, violet ? 0.059 : 0.016);
      shower(p, 4, 2.56, 'chunk', swarm ? 0x684762 : 0x50433c, 0.049);
      if (!swarm) smoke(p, 1.38, 1.61, 1.5);
      if (u.spec?.boss) explosion(p, Math.min(5.3, u.height), swarm ? 0xac43fc : 0xff6422, ash);
    } else {
      shower(p, 13, 4.25, 'spark', hero ? 0x59cfff : c, 0.019);
      ring(p, up, u.radius * 1.75, c, 0.3);
    }
  }
  function event(e, cast) {
    if (e.type === 'shot') shot(e, cast);
    else if (e.type === 'trail') {
      const i = e.weapon,
        sig = signatures[i] || signatures[8];
      const line = create(
        i === 9 ? 'arc' : 'line',
        fixed(p, e),
        i === 9 ? 0.159 : i === 8 || i === 18 ? 0.15 : 0.093,
        sig[4],
        sig[0]
      );
      line.i = i;
      line.to.set(e.tx, e.ty, e.tz);
      line.trace = true;
      if (e.projectileRef && i !== 18 && e.from < 2.6) {
        let offset = offsets.get(e.projectileRef);
        if (e.from === 0) {
          const socket = cast.get(e.unit)?.userData.muzzle;
          if (socket) {
            offset = socket.getWorldPosition(V()).sub(line.p).clampLength(0, 2.2);
            offsets.set(e.projectileRef, offset);
          }
        }
        if (offset) {
          line.p.addScaledVector(offset, max(0, 1 - e.from / 2.6));
          if (!e.final) line.to.addScaledVector(offset, max(0, 1 - e.to / 2.6));
          else if (q.subVectors(line.to, line.p).dot(tmp.set(e.tx - e.x, e.ty - e.y, e.tz - e.z)) < 0)
            fixed(line.p, e);
        }
      }
      if ((i === 8 || i === 18) && rng() < 0.23) smoke(p, 0.32, 0.42, 0.5);
    } else if (e.type === 'explode') {
      const i = e.weapon,
        energy = [3, 11, 13, 19].includes(i);
      explosion(fixed(p, e), e.radius, energy ? 0x44bcff : 0xff7c1a, energy);
    } else if (e.type === 'special') {
      fixed(p, e);
      ring(p, up, 4.7, 0x79e5ff, 0.59);
      shower(p, 25, 5.8, 'spark', 0x65ceff, 0.022);
    } else if (e.type === 'melee' || e.type === 'finisher') {
      if (!e.unit.spec && e.unit.kind !== 'guard') {
        const arc = create(
          'slash',
          fixed(p, e),
          e.unit.swing?.duration ?? e.unit.swingTime ?? 0.41,
          e.unit.kind === 'ted' ? 1.74 : 1.29,
          blades[e.weapon - 12] || 0xffbc66
        );
        arc.owner = e.unit;
        arc.i = e.weapon;
        arc.angle = e.unit.yaw;
        arc.power = (e.combo || 0) % 2 ? -1 : 1;
      }
    } else impact(e);
  }

  function muzzle(e, f) {
    const [c, hot, len, r, , , count] = signatures[e.i] || signatures[8];
    const radius = r * e.s * e.power * (1 - f * 0.65),
      length = min(e.limit, len * e.s * e.power * (1 - f * f));
    const i = e.i,
      s = e.p,
      d = e.to,
      power = 1 - f;
    side.crossVectors(d, up).normalize();
    rise.crossVectors(side, d).normalize();
    draw.puff(s, radius * 4.8, radius * 4.8, c, f, e.k * 14);
    draw.ball(s, radius * 0.69, hot, power * 2.3);
    b.copy(s).addScaledVector(d, length);
    draw.span(s, b, radius * 0.62, hot, power * 1.68, true);
    if (i === 3 || i === 11 || i === 9) {
      draw.ring(s, d, radius * (1 + f * 3.5), c, power * 1.6);
      if (i === 3) draw.ring(b, d, radius, c, power);
    }
    const rays = i === 6 ? 3 : count;
    for (let k = 0; k < rays; k++) {
      const angle = (i === 7 ? 0 : i === 6 ? now * 27 : e.angle) + (k * PI * 2) / rays;
      const dx = cos(angle),
        dy = sin(angle);
      const spread = radius * (i === 7 ? 3 : i === 8 ? 1.46 : i === 4 ? 2.72 : i === 10 ? 1.51 : 1.13);
      a.copy(s).addScaledVector(d, length * (i === 7 ? 0.1 : 0.03));
      b.copy(s).addScaledVector(d, length * (0.38 + 0.24 * sin(k * 3.1 + e.k * 17)));
      b.addScaledVector(side, spread * dx).addScaledVector(rise, spread * dy);
      if (i === 9) {
        tmp
          .copy(a)
          .lerp(b, 0.5)
          .addScaledVector(side, 0.074 * dy);
        draw.span(a, tmp, 0.011, hot, power * 2);
        draw.span(tmp, b, 0.009, c, power);
      } else draw.span(a, b, radius * (i === 7 ? 0.13 : 0.34), k % 2 ? hot : c, power * 1.42, true);
    }
  }
  function line(e, t) {
    const r = e.s * (1 - t * 0.81),
      power = 1 - t;
    const i = e.i,
      c = e.c,
      to = e.to;
    if (e.kind === 'arc') {
      const segs = max(5, min(23, Math.ceil(e.p.distanceTo(to) / 0.42)));
      a.copy(e.p);
      for (let j = 1; j <= segs; j++) {
        const jitter = j === segs ? 0 : 0.12 + e.k * 0.26;
        b.copy(e.p).lerp(to, j / segs);
        b.x += jitter * sin(j * 10.4 + e.k * 4);
        b.y += jitter * cos(j * 6.92 + e.k * 14);
        b.z += jitter * cos(j * 18.5 + e.k * 3);
        draw.span(a, b, r * 1.46, c, power * 0.69);
        draw.span(a, b, r * 0.38, 0xddeaff, power * 1.62);
        if (j % 4 === 0) draw.span(b, tmp.copy(b).addScaledVector(up, jitter * 2), r * 0.6, c, power);
        a.copy(b);
      }
      return;
    }
    if (i === 7) {
      draw.span(e.p, to, r * 3.3, c, power * 0.37);
      draw.span(e.p, to, r, 0xf2ffff, power * 2.68);
      return;
    }
    if (e.trace) {
      draw.span(e.p, to, r * 0.77, c, power * (i === 8 ? 0.55 : 1));
      return;
    }
    // Direct-fire contact and the tip of the luminous trail share a frame.
    // The tail then contracts into the hit. Flights use real swept segments.
    const tail = i === 2 ? 0.17 : i === 0 ? 0.33 : i === 6 ? 0.26 : i === 1 ? 0.44 : 0.23;
    a.copy(e.p).lerp(to, 1 - tail * power);
    b.copy(to);
    if (t < 0.39) draw.span(e.p, a, r * 0.45, c, 0.43 * (1 - t / 0.39));
    draw.span(a, b, r * 1.19, c, power * 0.93);
    tmp.copy(a).lerp(b, 0.64);
    draw.span(tmp, b, r * 0.65, signatures[i]?.[1] || 0xfff7d3, power * 2.3);
    if (i === 0 || i === 10) draw.ball(b, r * 1.8, 0xffdd91, power * 2.3);
  }
  function slash(e, t) {
    const f = e.owner.melee || t;
    if (f < 0.21 || f > 0.94) return;
    const d = f * 3.72,
      tilt = e.i === 13 ? 1.42 : e.i === 14 ? 0.12 : 0.63;
    let last = a,
      next = b;
    for (let j = 0; j < 8; j++) {
      const angle = d - 1.95 - j * 0.135,
        r = e.s * (e.i === 14 ? 0.65 : 1);
      const x = sin(angle) * r * e.power,
        z = -cos(angle) * r;
      next.set(
        e.owner.x + x * cos(e.angle) + z * sin(e.angle),
        e.p.y + 0.16 + tilt * sin(angle + e.k),
        e.owner.z + z * cos(e.angle) - x * sin(e.angle)
      );
      if (j) draw.span(last, next, 0.043 * (1 - j * 0.09), e.c, 1.33 - j * 0.13);
      const swap = last;
      last = next;
      next = swap;
    }
  }
  function update(sim) {
    for (const e of live) {
      const t = e.age / e.life,
        s = e.s,
        f = 1 - t;
      if (e.kind === 'muzzle') muzzle(e, t);
      else if (e.kind === 'line' || e.kind === 'arc') line(e, t);
      else if (e.kind === 'slash') slash(e, t);
      else if (e.kind === 'glint') draw.ball(e.p, s * f, e.c, f * 2.5);
      else if (e.kind === 'spark')
        draw.span(e.p, tmp.copy(e.p).addScaledVector(e.v, -0.087 * f), s * f, e.c, 2.34 * f, true);
      else if (e.kind === 'ring') draw.ring(e.p, e.to, s * (1 - f * f * 0.96), e.c, f * 0.74);
      else if (e.kind === 'fire' || e.kind === 'smoke') {
        const haze = e.kind === 'smoke',
          r = s * (haze ? 0.31 + 1.33 * t : 0.62 + sin(t * PI) * 0.69);
        draw.puff(e.p, r, r * (haze ? 1.13 : 1.29), e.c, t, e.k * 31, haze);
      } else if (e.kind === 'scorch') draw.mark(e.p, s * min(1, f * 3));
      else draw.fragment(e.p, e.rotation, s * min(1, f * 4), e.c, e.kind === 'casing');
    }
    for (const obj of sim.projectiles || []) {
      fixed(p, obj);
      const offset = offsets.get(obj);
      if (offset && obj.travel < 2.6) p.addScaledVector(offset, 1 - obj.travel / 2.6);
      dir.set(obj.vx, obj.vy, obj.vz).normalize();
      const i = obj.weapon,
        acid = obj.owner?.team === 'vesper';
      if (i === 8 || i === 18) {
        const r = i === 18 ? 0.097 : 0.072;
        draw.fragment(p, new T.Euler(now * 6, now * 3, 0.17), r, 0x534631);
        draw.ring(p, dir, r * 1.32, 0xffac25, 1.81);
        draw.puff(p, r * 4, r * 4, 0xff841d, 0.35, 2);
      } else {
        const col = acid ? 0xcf54f5 : i === 11 ? 0x30ffa3 : obj.owner?.team === 'ash' ? 0xff4232 : 0x26cfff;
        const r = acid ? 0.111 : i === 11 ? 0.066 : 0.115 + obj.radius * 0.011;
        draw.ball(p, r, col, 1.76);
        draw.puff(p, r * 5.4, r * 5.4, col, 0.15, now * 2);
        draw.ring(p, dir, r * (1.48 + 0.24 * sin(now * 39)), col, 1.51);
        draw.span(p, tmp.copy(p).addScaledVector(dir, -r * 5), r * 0.77, col, 1.18, true);
      }
    }
    for (const fire of sim.fires || []) {
      const count = quality < 2 ? 5 : 9;
      for (let j = 0; j < count; j++) {
        const t = (now * 1.78 + j * 0.618) % 1,
          angle = j * 2.4,
          r = fire.radius * (j % 4) * 0.21;
        const size = (1.31 - t * 0.64) * min(fire.life * 2, 1);
        p.set(fire.x + cos(angle) * r, fire.y + 0.09 + t * 0.81, fire.z + sin(angle) * r);
        draw.puff(
          p,
          size,
          size * (1.49 + 0.47 * sin(now * 15 + j)),
          j % 3 ? 0xff620c : 0xffab20,
          t,
          j * 4.14
        );
      }
    }
  }
  return { begin, event, update, reset };
}
