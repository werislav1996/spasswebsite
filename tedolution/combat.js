import { ground as terrain } from './world/terrain.js';
import { weapons, enemies, hostile } from './combat/arsenal.js';
import { createSpace, clamp, distance, centre } from './combat/space.js';
import { controlTed, resetMovement } from './combat/player.js';
import { think } from './combat/ai.js';
import { contact } from './combat/impact.js';
import { armaments } from './combat/shots.js';
export { weapons, enemies, hostile, factions, hostility } from './combat/arsenal.js';

const allies = {
  ted: [2.25, 0.51, 100, 0, 10, 12],
  martin: [2.25, 0.53, 138, 6, 10, 14],
  diana: [2.07, 0.44, 113, 1, 10, 16],
  lara: [2.06, 0.44, 100, 7, 11, 15],
  guard: [1.94, 0.43, 84, 2, 10, 12],
};
const durations = [
  'fireTime',
  'hitTime',
  'immune',
  'stun',
  'marked',
  'shield',
  'cloaked',
  'counter',
  'cooldown',
  'specialCD',
  'skillCD',
  'dodgeCD',
  'landing',
  'swingCD',
  'comboTime',
  'suppressed',
  'burn',
  'rage',
  'repath',
  'rethink',
  'noise',
  'weak',
  'chargeCD',
  'jumpCD',
  'expose',
  'regenCD',
  'ramCD',
  'reloadCD',
];
const saved = [
  'kind',
  'hp',
  'armor',
  'x',
  'z',
  'yaw',
  'weapon',
  'primary',
  'side',
  'blade',
  'grenades',
  'medkits',
  'specialCD',
  'kills',
  'rounds',
  'stock',
  'temps',
  'locked',
  'helmet',
];

export function createCombat({
  obstacles = [],
  difficulty = 1,
  emit = () => {},
  loadout = {},
  seed = 117,
} = {}) {
  difficulty = clamp(Math.trunc(difficulty) || 0, 0, 3);
  const chapter = obstacles[0]?.chapter ?? -1;
  const ground = (x, z) => terrain(chapter, x, z);
  const units = [],
    projectiles = [],
    fires = [],
    space = createSpace(obstacles, ground);
  const buffs = { damage: 0, rate: 0, armor: 0, reload: 0, special: 0, melee: 0, grenades: 0, support: 0 };
  const byId = new Map();
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const get = (id) => byId.get(id);
  const event = (type, unit, info = {}) => emit({ type, unit, ...centre(unit), ...info });
  function spawn(kind, x, z) {
    const ally = allies[kind],
      spec = enemies[kind];
    if (!ally && !spec) throw new RangeError('Unbekannte Einheit ' + kind);
    const [height, radius, hp, primary, side, blade] = ally || [
      spec.height,
      spec.radius,
      Math.round(spec.hp * [0.83, 1, 1.07, 1.13][difficulty]),
      [2, 11, 3, 1, 7, 6, 9, 1, 1, 1, 7, 5, 8, 3, 2, 7, 1, 1, 1, 1, 1, 1, 1, 8, 8, 3, 3][kind],
      10,
      16,
    ];
    const unit = {
      id: ++sequence,
      kind,
      team: spec?.team || (kind === 'guard' ? 'guard' : 'ted'),
      spec,
      height,
      radius,
      hp,
      maxHp: hp,
      armor: spec?.armor ?? (kind === 'guard' ? 1 : 3),
      primary,
      side,
      blade,
      weapon: primary,
      x,
      z,
      lift: 0,
      get y() {
        return this.lift + ground(this.x, this.z);
      },
      set y(value) {
        this.lift = value - ground(this.x, this.z);
      },
      yaw: ally ? 0 : Math.PI,
      aim: false,
      block: false,
      sprinting: false,
      speed: 0,
      stride: 0,
      fire: 0,
      shotSerial: 0,
      clearance: 0,
      impactState: null,
      melee: 0,
      combo: 0,
      dodge: 0,
      reload: 0,
      hit: 0,
      dead: false,
      attack: 0,
      finisher: -1,
      phase: 1,
      heavy: false,
      warning: 0,
      spin: 0,
      charge: 0,
      vault: 0,
      kills: 0,
      target: 0,
      memory: 0,
      deathTimer: 0,
      vx: 0,
      vz: 0,
      pushX: 0,
      pushZ: 0,
      parryAge: 99,
      hitCount: 0,
      attacks: 0,
      summons: 0,
      state: 'idle',
      threat: 0,
      sight: spec?.boss ? 70 : kind === 10 ? 51 : 35,
      hearing: 21,
      flank: sequence % 2 ? 1 : -1,
      home: { x, z },
      lastKnown: null,
      nav: null,
    };
    for (const key of durations) unit[key] = 0;
    unit.cooldown = ally ? 0 : 0.45 + random() * 0.7;
    unit.skillCD = spec?.boss ? 0 : random() * 1.8;
    if (kind === 4) unit.lift = 2.6;
    space.place(unit, x, z);
    units.push(unit);
    byId.set(unit.id, unit);
    return unit;
  }
  let sequence = 0;
  const player = spawn('ted', 0, 0);
  resetMovement(player);
  spawn('martin', -2, 1.3);
  spawn('diana', 2.1, 0.8);
  spawn('lara', -3, 3);
  const squad = units.slice();

  function stockFor(w) {
    return Math.round(w.stock * [1.45, 1, 0.8, 0.68][difficulty]) || 0;
  }
  function sync() {
    const i = player.weapon;
    player.ammo = player.rounds[i] || 0;
    player.reserve = player.stock[i] || 0;
    player.heat = player.temps[i] || 0;
    player.overheated = !!player.locked[i];
  }
  function equip({ primary, side, blade, helmet } = {}) {
    if (Number.isInteger(primary) && primary >= 0 && primary <= 9) player.primary = primary;
    if (side === 10 || side === 11) player.side = side;
    if (Number.isInteger(blade) && blade >= 12 && blade <= 17) player.blade = blade;
    if (typeof helmet === 'boolean') player.helmet = helmet;
    if (player.swing?.victim) player.swing.victim.reserved = false;
    player.weapon = player.primary;
    player.fireCarry = 0;
    player.reload = player.burst = player.charge = player.spin = player.hammerCharge = 0;
    player.swing = null;
    player.melee = 0;
    player.finisher = -1;
    sync();
  }
  function refill(heal = false) {
    const p = player;
    p.rounds = weapons.map((w) => w.mag);
    p.stock = weapons.map(stockFor);
    p.temps = weapons.map(() => 0);
    p.locked = weapons.map(() => false);
    p.grenades = (difficulty === 0 ? 4 : 3) + Math.min(5, buffs.grenades);
    p.medkits = difficulty <= 1 ? 2 : 1;
    p.reload = 0;
    for (const u of squad) {
      if (heal) {
        u.hp = u.maxHp;
        u.dead = false;
        u.deathTimer = 0;
        u.burn = 0;
      }
      if (!u.dead) u.armor = 3;
    }
    sync();
  }

  function snapshot() {
    return {
      squad: squad.map((u) => {
        const data = Object.fromEntries(
          saved.filter((k) => k in u).map((k) => [k, Array.isArray(u[k]) ? u[k].slice() : u[k]])
        );
        // Never persist a mid-air position inside intact cover.
        if (u.vaultPlan) {
          data.x = u.vaultPlan.startX;
          data.z = u.vaultPlan.startZ;
        }
        return data;
      }),
      buffs: { ...buffs },
    };
  }
  function restore(s) {
    if (!Array.isArray(s?.squad) || s.squad[0]?.kind !== 'ted') return false;
    for (const k in buffs) buffs[k] = clamp(Math.floor(Number(s.buffs?.[k])) || 0, 0, 100);
    resetMovement(player);
    sim.previous = {};
    sim.usedInteraction = false;
    equip(s.squad[0]);
    refill(true);
    for (const u of squad) {
      const data = s.squad.find((a) => a?.kind === u.kind);
      if (!data) continue;
      if (Number.isFinite(data.x) && Number.isFinite(data.z)) space.place(u, data.x, data.z);
      for (const [k, hi] of Object.entries({
        hp: u.maxHp,
        armor: 3,
        kills: 1e7,
        grenades: 8,
        medkits: 2,
        specialCD: 35,
      }))
        if (Number.isFinite(data[k])) u[k] = clamp(data[k], 0, hi);
      if (Number.isFinite(data.yaw)) u.yaw = data.yaw;
      u.dead = u.hp <= 0;
      if (u !== player) continue;
      if ([u.primary, u.side, u.blade].includes(data.weapon)) u.weapon = data.weapon;
      for (const [i, w] of weapons.entries()) {
        if (Number.isFinite(data.rounds?.[i])) u.rounds[i] = clamp(Math.trunc(data.rounds[i]), 0, w.mag);
        if (Number.isFinite(data.stock?.[i])) u.stock[i] = clamp(Math.trunc(data.stock[i]), 0, stockFor(w));
        if (Number.isFinite(data.temps?.[i])) u.temps[i] = clamp(data.temps[i], 0, 1);
        u.locked[i] = !!data.locked?.[i] && u.temps[i] > 0.18;
      }
    }
    sync();
    return true;
  }
  refill(true);
  equip(loadout);

  function repair(u, value) {
    if (u.armor >= 3 || u.dead) return;
    u.armor = Math.min(3, u.armor + value);
    event('armor', u);
  }
  function stagger(u, time) {
    if (u.spec?.boss) return;
    u.stun = Math.max(u.stun, time);
    u.warning = u.attack = 0;
    u.windup = null;
    u.dash = null;
  }
  function damage(u, source, amount, opt = {}) {
    if (!u || u.dead || u.reserved || !(amount > 0) || !hostile(u.team, source.team) || u.finisher >= 0)
      return 0;
    if (u === player) {
      if (u.dodge > 0 && u.dodge < 0.86) {
        if (!u.perfect && u.dodge < sim.window / 0.55) {
          u.perfect = true;
          u.counter = 1.35;
          event('evade', u, { target: source });
        }
        return 0;
      }
      if (u.god || u.immune > 0) return 0;
      if (u.block && opt.melee && !opt.heavy) {
        if (u.parryAge < sim.window + (u.blade === 15 ? 0.065 : 0)) {
          stagger(source, 1.35);
          source.weak = 1.35;
          repair(u, 0.7);
          u.counter = 1.35;
          u.immune = 0.35;
          event('parry', u, { target: source });
          return 0;
        }
        amount *= u.blade === 17 ? 0 : 0.22;
      } else if (u.block && !opt.heavy && u.blade === 17) amount *= 0.38;
      if (amount <= 0) return 0;
      amount *= [0.59, 1, 1.28, 1.55][difficulty];
      u.immune = opt.heavy ? 0.5 : 0.26;
    }
    const raw = amount;
    let shield = !!(u.shield > 0 && (!u.spec || !u.weak));
    const before = u.hp,
      plates = u.armor;
    if (u.team === 'ted' || u.team === 'guard') {
      if (u.shield > 0) amount *= 0.27;
      const capacity = u === player ? 25 + 4 * buffs.armor : 20;
      const absorb = Math.min(amount, capacity * u.armor);
      u.armor = Math.max(0, u.armor - absorb / capacity);
      amount -= absorb;
    } else {
      if (u.marked > 0) amount *= 1.22;
      if (u.shield > 0 && !u.weak) amount *= 0.42;
      if (opt.critical) amount *= u.spec.boss ? 1.35 : 1.68;
      if (u.weak) amount *= 1.37;
      const dx = source.x - u.x,
        dz = source.z - u.z;
      if (
        u.kind === 19 &&
        u.armor > 0 &&
        !opt.melee &&
        !opt.critical &&
        -Math.sin(u.yaw) * dx - Math.cos(u.yaw) * dz > 0.5 * Math.hypot(dx, dz)
      ) {
        shield = true;
        amount *= 0.28;
      }
      if (u.armor > 0 && !u.weak && opt.weapon !== 14 && !opt.critical) {
        const beforeArmor = amount;
        amount *= opt.weapon === 7 ? 0.91 : 0.69;
        u.armor = Math.max(0, u.armor - beforeArmor / (u.spec.boss ? 1050 : 82));
      }
      if (source !== player && u.spec.boss) amount = Math.min(amount * 0.55, u.hp - 1);
      u.cloaked = 0;
    }
    u.hp = Math.max(0, u.hp - amount);
    const impact = contact(u, source, raw, opt, plates, shield);
    u.impactState = { ...impact, age: 0 };
    if (opt.melee && !opt.blast && opt.weapon >= 12 && !source.swing?.contactHit) {
      if (source.swing) source.swing.contactHit = true;
      event('contact', source, { ...impact, target: u, combo: source.combo, finisher: source.finisher });
    }
    if (impact.broken) {
      u.armor = 0;
      event('break', u, { ...impact, target: source });
    }
    u.hitTime = 0.24;
    u.hit = 1;
    u.hitCount++;
    u.hunter = source.id;
    u.threat = Math.min(25, u.threat + 4 + amount / 12);
    if (!u.spec?.boss && u !== player && (opt.melee || opt.critical || amount > 55)) {
      stagger(u, opt.melee ? 0.31 : 0.14);
    }
    if (opt.push && !u.spec?.boss) {
      const origin = impact.origin || source;
      const k = opt.push / Math.max(0.5, distance(u, origin)) / Math.max(0.6, u.radius);
      u.pushX = (u.x - origin.x) * k;
      u.pushZ = (u.z - origin.z) * k;
    }
    event('hit', u, {
      target: source,
      damage: Math.round(before - u.hp + (plates - u.armor) * (u.team === 'ted' ? 25 : 0)),
      ...impact,
    });
    if (!u.hp) {
      u.dead = true;
      if (u === player) resetMovement(u);
      u.warning = u.attack = u.melee = u.speed = 0;
      u.state = 'dead';
      u.windup = null;
      u.dash = null;
      source.kills++;
      event('death', u, { ...impact, target: source });
      for (const a of units)
        if (a.team === u.team && a !== u && distance(a, u) < 9) {
          a.rethink = 0;
          a.hunter = source.id;
          a.threat = Math.max(a.threat, 4);
        }
    } else if (u.spec?.boss) {
      const phase =
        u.kind === 26
          ? u.hp < u.maxHp * 0.33
            ? 3
            : u.hp < u.maxHp * 0.67
              ? 2
              : 1
          : u.hp < u.maxHp * 0.51
            ? 2
            : 1;
      if (phase > u.phase) {
        u.phase = phase;
        u.armor = 0;
        u.weak = 1.6;
        u.shield = 0;
        u.skillCD = 0;
        u.cooldown = 0.9;
        u.attacks = 0;
        u.windup = null;
        u.dash = null;
        u.warning = u.attack = 0;
        event('phase', u, { ...impact, phase });
      }
    }
    return before - u.hp;
  }

  function step(dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    sim.usedInteraction = false;
    const frames = Math.ceil(Math.min(0.25, dt) * 60),
      h = Math.min(0.25, dt) / frames;
    sim.window =
      ({ touch: 0.32, pad: 0.255, mouse: 0.215 }[input.device] || 0.215) * [1.32, 1, 0.86, 0.76][difficulty];
    for (let i = 0; i < frames; i++) {
      sim.time += h;
      for (let j = units.length - 1; j >= 0; j--) {
        const u = units[j];
        if (u.impactState && (u.impactState.age += h) >= u.impactState.duration) u.impactState = null;
        if (u.dead) {
          u.deathTimer += h;
          if (u.team !== 'ted' && u.deathTimer > 3.5) {
            units.splice(j, 1);
            byId.delete(u.id);
          }
          continue;
        }
        // Only this substep may carry a sub-frame remainder into continuous
        // fire. A pause, released trigger or blocked action cannot bank shots.
        if (u === player) {
          u.fireCarry =
            input.fire && sim.previous.fire && u.cooldown > 0 && u.cooldown <= h + 1e-9
              ? Math.max(0, h - u.cooldown)
              : 0;
          if (u.cooldown <= h + 1e-9) u.cooldown = 0;
        }
        for (const k of durations) if (u[k] > 0) u[k] = Math.max(0, u[k] - h);
        u.fire = u.fireTime / 0.14;
        u.hit = u.hitTime / 0.24;
        u.threat = Math.max(0, u.threat - h * 2.7);
        if (u.burn && u.burnBy && sim.time >= u.tickBurn) {
          damage(u, u.burnBy, 7, { weapon: 5 });
          u.tickBurn = sim.time + 0.33;
          if (u.dead) continue;
        }
        const x = u.x,
          z = u.z,
          vaulting = u.vault > 0;
        if (u === player) controlTed(sim, h, input);
        else think(sim, u, h);
        if (Math.abs(u.pushX) + Math.abs(u.pushZ) > 0.06) {
          if (!vaulting && !u.vault) space.move(u, u.pushX * h, u.pushZ * h);
          u.pushX *= Math.exp(-5 * h);
          u.pushZ *= Math.exp(-5 * h);
        }
        if (u.radius >= 1) u.clearance += (space.clearance(u) - u.clearance) * Math.min(1, h * 14);
        u.speed = Math.hypot(u.x - x, u.z - z) / h;
        const prev = u.stride;
        u.stride += u.speed * h;
        const length = u.sprinting ? 1.73 : 1.24;
        if (
          !u.lift &&
          !u.dodge &&
          !u.vault &&
          !u.landing &&
          Math.floor(prev / length) !== Math.floor(u.stride / length) &&
          (u === player || u.spec?.boss || distance(u, player) < 7)
        )
          event('step', u);
      }
      sim.shots.update(h);
      sim.previous = {
        fire: input.fire,
        dodge: input.dodge,
        special: input.special,
        slot: input.slot,
        grenade: input.grenade,
        heal: input.heal,
        interact: input.interact,
        melee: input.melee,
      };
      sync();
    }
  }
  const sim = {
    player,
    ground,
    stockFor,
    units,
    squad,
    spawn,
    step,
    refill,
    equip,
    sync,
    snapshot,
    restore,
    damage,
    repair,
    stagger,
    event,
    projectiles,
    fires,
    buffs,
    space,
    get,
    difficulty,
    random,
    previous: {},
    usedInteraction: false,
    time: 0,
    window: 0.215,
  };
  sim.shots = armaments(sim);
  return sim;
}
