import { clamp, dist, ground, mounts, person, pt } from './campaign.js';
import { enemy } from './squad.js';
import { eye } from './weapons.js';

// A stage owns its attackers. Dispatch times are relative to the last hand-off.
// The old 42 / 88 / 135 / 177 s boundaries now only bound stragglers, never the whole encounter.
const originalNest = [
  [
    'Aufklärung am Hohlweg',
    42,
    [
      [2, -11, 5],
      [14, 18, 4],
    ],
  ],
  [
    'Transporter am Waldrand',
    46,
    [
      [5, 29, 4],
      [18, -21, 3],
    ],
  ],
  [
    'Zangenangriff auf die Zugänge',
    47,
    [
      [6, 34, 4],
      [17, -36, 4],
      [29, 9, 5],
    ],
  ],
  [
    'Einschlag an der Scharte',
    42,
    [
      [3, 13, 4],
      [14, -16, 3],
      [26, 31, 5],
    ],
  ],
  [
    'Panzer und letzte Welle',
    33,
    [
      [1, -28, 5],
      [6, 31, 5],
      [12, 0, 4],
      [21, -18, 4],
    ],
  ],
];
// Reuse the original opening patrol and the previous deadlines for legacy
// checkpoints. New attacks alternate reinforcement lanes while the crew works.
// Fresh sections enter the fight every 8–13 seconds, never gated on a timer alone.
const nest = [
  originalNest[0],
  [originalNest[1][0], 65, [...originalNest[1][2], [29, 8, 4], [41, -28, 5]]],
  [originalNest[2][0], 71, [...originalNest[2][2], [40, -12, 4], [51, 28, 4]]],
  [originalNest[3][0], 68, [...originalNest[3][2], [37, -34, 5], [48, 6, 4]]],
  [originalNest[4][0], 74, [...originalNest[4][2], [32, 16, 5], [43, -30, 5], [54, 8, 6]]],
];
const bridge = [
  [
    'Vorposten am Nordufer',
    35,
    [
      [1, 0, 5],
      [11, -17, 4],
    ],
  ],
  [
    'Durchbruch am Ostufer',
    31,
    [
      [2, 25, 5],
      [10, 12, 4],
    ],
  ],
  [
    'Der letzte Wagen',
    40,
    [
      [4, -18, 4],
      [13, 18, 4],
    ],
  ],
  [
    'Nachhut am Fluss',
    48,
    [
      [2, -24, 4],
      [9, 24, 4],
      [15, 0, 5],
    ],
  ],
];
const evacuationExit = -1037;
const gates = {
  radio: { x: 5, z: -212, text: 'Repariere mit Cole das Funkgerät', action: 'Kabel verbinden' },
  support: {
    x: -4,
    z: -213,
    text: 'Markiere das Vorfeld für die Schiffe',
    action: 'Rote Leuchtkugel abfeuern',
  },
  bridgeCall: { x: 6, z: -1051, text: 'Gib den Weg am Feldtelefon frei', action: 'Wagen durchlassen' },
};
const group = (river) => (river ? 'river' : 'counter');
const alive = (a, river) => a.group === group(river) && a.hp > 0 && !a.retreat;

export function beginDefence(s, river, legacy = false) {
  if (!legacy) {
    s.phase = 0;
    if (river) s.bridgeCall = false;
    else s.radio = s.support = s.delivery = false;
  } else if (river) {
    // v1 did not reset phase after Omaha. Rebuild it from completed bridge events.
    s.phase = s.bridgeCall || s.flags.phone ? 2 : s.flags.breach ? 1 : 0;
  } else {
    s.phase = clamp(s.phase || 0, 0, 4);
    if (s.phase >= 3 && !s.radio) s.phase = 2;
    if (s.phase === 4 && (!s.support || !s.vehicles.find((v) => v.id === 'armour')?.destroyed)) s.phase = 3;
  }
  const index = [0, 42, 88, 135, 177][s.phase];
  const age = legacy ? Math.max(0, s.elapsed - (river ? [0, 35, 66][s.phase] : index)) : 0;
  const stages = river ? bridge : legacy ? originalNest : nest;
  s.front = {
    river,
    legacy,
    started: river || (legacy && (s.elapsed > 2 || !!s.mount)),
    since: s.elapsed - Math.min(age, stages[s.phase][1]),
    sent: stages[s.phase][2].filter(([at]) => at <= age).length,
    fallback: [],
  };
  if (legacy && !river && s.strike) {
    s.front.impact = s.strike;
    s.strike = 0;
  }
}

export function defenceTask(s) {
  const d = s.front;
  if (!d) return;
  if (!d.started) return { ...mounts.nest, text: 'Übernimm das MG 42 an der Scharte' };
  // The new Omaha team works the radio and flares while Martin stays on the gun.
  if (!d.river && !d.legacy) return;
  const key = d.river
    ? s.phase === 2
      ? 'bridgeCall'
      : ''
    : s.phase === 2
      ? 'radio'
      : s.phase === 3
        ? 'support'
        : '';
  if (key && !s[key]) {
    if (d.river && !d.legacy && s.mount === 'bridge' && s.elapsed - d.since < 10) return;
    return { ...gates[key], key };
  }
}

export function defenceStatus(s) {
  const d = s.front,
    list = d.river ? bridge : d.legacy ? originalNest : nest;
  if (!d.started) return ['Owen bereitet die Gurte vor', 0];
  if (d.river && d.held) return ['MG am Nordufer · halte den Schützen unten', .65];
  if (d.river && s.phase===2 && !s.bridgeCall && !d.legacy)
    return ['Cole ruft den Wagen · decke das Nordufer', .52];
  const [name, , groups] = list[s.phase];
  const live = s.actors.filter((a) => alive(a, d.river)).length;
  const status =
    d.reliefAt != null
      ? 'Entsatz rückt vor'
      : d.clearAt != null
        ? 'Atempause'
        : d.river && s.bridgeCall && !d.safe
          ? 'Wagen auf der Brücke'
          : d.impact
            ? 'Signal bestätigt'
            : live
              ? live + ' Angreifer'
              : 'Stellung halten';
  return [name + ' · ' + status, (s.phase + (d.sent / groups.length) * (live ? 0.55 : 0.9)) / list.length];
}

export function defenceController(g, { vehicle, save, next, mount, transition, wreck }) {
  const veh = (id) => g.s.vehicles.find((v) => v.id === id);
  function dispatch(s) {
    if (!veh('evac')) vehicle(s, 'evac', 'truck', -1.85, -1099, { yaw: Math.PI, speed: 6 });
    // Open a lane between the Browning and the bridge parapet.
    for (const i of [2, 3, 4]) s.broken['bridgeW' + i] = true;
    s.front.callAt ??= s.elapsed;
  }
  function assist(key, automatic = false) {
    const s = g.s,
      d = s.front;
    if (!d || (!automatic && defenceTask(s)?.key !== key) || s[key]) return;
    s[key] = true;
    if (automatic) d.fallback.push(key);
    if (key === 'bridgeCall') {
      s.flags.bridgeOperator = automatic ? d.operator || 'reserve' : 'martin';
      dispatch(s);
      g.say(
        automatic ? (d.operator === 'owen' ? 'Owen' : d.operator === 'ted' ? 'Ted' : 'Cole') + '|Ich habe den Fahrer. Der Wagen rollt!' : 'Owen|Da ist er! Ich halte die Spur frei.'
      );
    } else if (key === 'radio') {
      g.say(
        automatic
          ? 'Cole|Die Reserveleitung hält. Ich hab die Schiffe!'
          : 'Cole|Leitung steht! Ich erreiche die Schiffe wieder.'
      );
    } else {
      d.impact = s.t + 4;
      s.flareAt = s.t;
      g.say(
        automatic
          ? 'Ted|Owen hat die Leuchtkugel abgefeuert. Köpfe runter!'
          : 'Ted|Schiffsartillerie unterwegs. Weg von der Öffnung!'
      );
    }
    g.audio.sample('relay');
    save();
  }
  function wave(s, river, [at, lane, count]) {
    const first = s.serial;
    for (let j = 0; j < count; j++) {
      const x = lane + (j - (count - 1) / 2) * 2.4;
      const z = Math.min((river ? -1124 : -302) - (j % 3) * 3, s.p.z - 48);
      const a = enemy(
        s,
        x,
        z,
        first + j,
        group(river),
        j === 0 && s.phase > 0 ? 'mg34' : j === 1 ? 'mp40' : 'k98'
      );
      a.approach = river
        ? pt(clamp(x * 0.13, -2.7, 2.7), -1086)
        : pt(lane * (s.phase === 2 || s.phase === 4 ? 0.76 : 0.48), -259 - (j % 2) * 5);
      a.flank = Math.abs(lane) > 20;
      a.rush = at < 3 || s.phase === (river ? 3 : 4);
    }
    g.ai.place(first);
  }
  function withdraw(s, river) {
    for (const a of s.actors)
      if (alive(a, river)) {
        a.retreat = pt(a.x, river ? -1208 : -381);
        a.target = null;
        a.replan = a.think = 0;
        a.path = [];
      }
  }
  function phase(s, river) {
    const d = s.front;
    s.phase++;
    d.since = s.elapsed;
    d.sent = 0;
    d.clearAt = null;
    if (river) {
      if (s.phase === 1) {
        s.flags.breach = s.broken.wall = true;
        g.combat.blast(pt(10, -1059, 1), 4, 0);
        g.say('Ted|Die rechte Mauer fällt. Auf die Fenster ausweichen!');
      } else if (s.phase === 2) {
        s.flags.phone = true;
        if (!d.legacy) {
          const first=s.serial;
          const mg=enemy(s,-7,-1088,2,'river','mg34');
          mg.riverPost=true;
          g.ai.place(first);
          g.say('Cole|Ich rufe den Fahrer. Links am Nordufer steht ein MG!');
        } else g.say('Cole|Martin, gib dem Wagen das Signal am Telefon!');
      } else {
        s.flags.roof = s.broken.roof = true;
        g.combat.blast(pt(-12, -1045, 6), 6, 0);
        g.say('Ted|Der Wagen ist durch. Die Nachhut braucht noch Deckung!');
      }
    } else if (s.phase === 1) {
      vehicle(s, 'truck', 'truck', -14, -322, { yaw: Math.PI, speed: 7, enemy: true });
      g.say('Ted|Links! Ein Transporter am Waldrand. Owen, Gurte nach vorn!');
    } else if (s.phase === 2) {
      g.say('Mason|Sie teilen sich auf. Ich nehme den linken Zugang!');
    } else if (s.phase === 3) {
      for (let i = 0; i < 4; i++) s.broken['nest9' + i] = true;
      s.broken.lintel = true;
      s.dustAt = s.t;
      g.combat.blast(pt(3, -218, 2), 5, 0);
      g.say('Ted|Cole, hol die Schiffe! Owen, den letzten Gurt!');
      if (d.legacy && !veh('armour')) vehicle(s, 'armour', 'panzer', 9, -315, { yaw: Math.PI, speed: 4.2, enemy: true });
    } else {
      if (!veh('armour')) vehicle(s, 'armour', 'panzer', 9, -315, { yaw: Math.PI, speed: 4.2, enemy: true });
      for (let i = 0; i < 3; i++) s.broken['nest-9' + i] = true;
      g.combat.blast(pt(-5, -219, 1.6), 4, 0);
      g.say('Ted|Noch einmal. Haltet sie von den Eingängen fern!');
    }
    save();
  }
  function column(s, dt, age) {
    const truck = veh('truck');
    if (truck && !truck.destroyed && !s.flags.dismount) {
      truck.z = Math.min(-271, truck.z + dt * truck.speed);
      truck.y = ground(truck.x, truck.z);
      if (truck.z >= -271 || age > 15) {
        s.flags.dismount = true;
        truck.speed = 0;
        const first = s.serial;
        for (let i = 0; i < 5; i++) enemy(s, truck.x + (i % 2 ? 2 : -2), truck.z - i, i, 'counter');
        g.ai.place(first);
        g.fx.burst(truck, 'smoke', 15);
      }
    }
    if (!s.delivery && age >= 8) {
      const owen = s.actors.find((a) => a.id === 'owen');
      if ((owen && owen.down <= s.t && dist(owen, mounts.nest) < 4) || age >= 23) {
        s.guns.nest.reserve += 300;
        s.delivery = true;
        g.say('Owen|Drei Gurte, direkt neben dir!');
        save();
      }
    }
    return s.delivery && (!truck || truck.destroyed || s.flags.dismount);
  }
  function armour(s, dt, age) {
    const d = s.front;
    const v =
      veh('armour') || vehicle(s, 'armour', 'panzer', 9, -315, { yaw: Math.PI, speed: 4.2, enemy: true });
    if (!v.destroyed) {
      v.z = Math.min(-260, v.z + v.speed * dt);
      v.y = ground(v.x, v.z);
      if (v.z >= -260) v.speed = 0;
      if (!v.disabled && age > 9 && s.t >= (d.shellAt || 0)) {
        d.shellAt = s.t + 8;
        const hit = pt(-4, -218, 1.6);
        g.fx.line({ ...v, y: v.y + 2 }, hit, 0xffb451);
        g.combat.blast(hit, 4.7, 23, 'axis');
      }
    }
    if (s.support && !v.destroyed && !d.impact) d.impact = s.t + 4;
    if (d.impact && s.t >= d.impact) {
      d.impact = 0;
      wreck(v);
      for (const side of [-1, 1]) g.combat.blast(pt(v.x + side * 8, v.z - 3), 9, 130);
      save();
    }
    return s.support && !d.impact && v.destroyed;
  }
  function crossing(s, dt) {
    const d = s.front;
    if (!s.bridgeCall && !d.legacy) {
      // A player on foot can still take the call. The gunner can stay at
      // the Browning while the first available operator connects the line.
      const op = ['cole','ted','owen'].map(id=>s.actors.find(a=>a.id===id))
        .find(a=>a && a.hp>0 && a.down<=s.t && a.stun<=s.t && dist(a,gates.bridgeCall)<3.5);
      if (op) {
        d.operator=op.id;
        d.callWork=(d.callWork || 0)+dt;
        op.pose='radio';
        if (d.callWork>=3.4) assist('bridgeCall',true);
      }
    }
    if (!s.bridgeCall) return false;
    if (d.safe) return true;
    dispatch(s);
    const v = veh('evac');
    const gunner = s.actors.find(a=>a.riverPost && alive(a,true));
    const held = gunner && v.z>=-1091 && v.z<-1077 && !(gunner.pinnedUntil>s.t) &&
      gunner.stun<=s.t && gunner.reload<=s.t &&
      g.world.sight(eye(gunner),{x:v.x,y:v.y+1.5,z:v.z},v.id);
    if (held) {
      if (!d.held) g.say('Owen|Der Fahrer bremst! Feuert auf das MG links vom Brückenkopf!');
      d.held=true;
      v.speed=0;
      s.flags.evacPinned=true;
      return false;
    }
    if (d.held) {
      v.speed=6;
      d.held=false;
    }
    if (v.z < -1063) v.x = Math.max(-1.85, v.x - dt * 1.4);
    if (s.elapsed - d.callAt > 16 && v.z < evacuationExit) {
      // A damaged or stalled legacy truck gets a tow. Keep the crossing visible.
      v.destroyed = false;
      v.speed = 8;
    }
    v.z = Math.min(evacuationExit, v.z + dt * v.speed);
    v.y = ground(v.x, v.z);
    if (v.z >= evacuationExit) {
      v.speed = 0;
      d.safe = s.flags.evacSafe = true;
      g.say('Cole|Alle Verwundeten sind drüben. Ich zähle zwei Wagenladungen auf einem Laster.');
      save();
    }
    return !!d.safe;
  }
  function endDefence(s, river) {
    if (!s.front || s.transition || s.p.hp <= 0) return;
    withdraw(s, river);
    if (s.mount) {
      mount(s.mount);
      transition(1);
    }
    if (!river) s.beach.counterattackRepelled = true;
    if (s.front.fallback.length) s.flags[river ? 'bridgeHelp' : 'nestHelp'] = s.front.fallback;
    s.front = null;
    next();
  }
  function defence(dt, river) {
    const s = g.s,
      d = s.front;
    if (!d.started) {
      if (s.mount !== 'nest' || s.transition) return;
      d.started = true;
      s.beach.counterattackStarted = true;
      g.say('Cole|Feindliche Verstärkung, nördlich der Baumlinie.');
      d.since = s.elapsed;
      save();
    }
    const age = s.elapsed - d.since;
    if (d.reliefAt != null) {
      if (veh('relief')?.z <= -225 || s.elapsed - d.reliefAt > 9) endDefence(s, false);
      return;
    }
    const stages = river ? bridge : d.legacy ? originalNest : nest;
    const [, limit, groups] = stages[s.phase];
    while (d.sent < groups.length && age >= groups[d.sent][0]) wave(s, river, groups[d.sent++]);
    const task = defenceTask(s);
    if (task?.key && age >= limit - (river ? 14 : 7)) assist(task.key, true);
    let ready = true;
    if (river && s.phase === 2) ready = crossing(s, dt);
    if (!river && s.phase === 1) ready = column(s, dt, age);
    if (!river && d.legacy) {
      if (s.phase === 2) ready = s.radio;
      if (s.phase === 3) ready = armour(s,dt,age);
    } else if (!river && s.phase === 3) {
      const cole = s.actors.find(a => a.id === 'cole');
      const owen = s.actors.find(a => a.id === 'owen');
      if (!s.radio && age > 4 && ((cole && cole.down <= s.t && dist(cole,gates.radio)<3) || age > 10))
        assist('radio',true);
      if (!d.lastBelt && age > 8 && ((owen && owen.down <= s.t && dist(owen,mounts.nest)<4) || age > 14)) {
        d.lastBelt = true;
        s.guns.nest.reserve += 100;
        g.say('Owen|Das ist der letzte Gurt. Kurze Stösse!');
        save();
      }
      ready = d.lastBelt && s.radio;
    } else if (!river && s.phase === 4) {
      if (!s.support && age >= 26) assist('support',true);
      ready = armour(s,dt,age);
    }
    if (!ready || d.sent < groups.length || s.p.hp <= 0) return;
    if (s.actors.some((a) => alive(a, river))) {
      if (age < limit - 4) return;
      withdraw(s, river);
    }
    if (d.clearAt == null) {
      d.clearAt = s.elapsed;
      if (!river && s.phase === 0) g.say('Ted|Erste Gruppe zurückgeschlagen. Owen, zähl die Gurte.');
      if (!river && s.phase === 3) g.say('Ted|Hier Linde. Wir brauchen jetzt die Reserve!');
    }
    if (s.elapsed - d.clearAt < 4 || s.transition) return;
    if (s.phase + 1 < stages.length) phase(s, river);
    else if (river) endDefence(s, true);
    else {
      d.reliefAt = s.elapsed;
      vehicle(s, 'relief', 'sherman', 23, -201, { speed: 5 });
      for (let i = 0; i < 6; i++) {
        const a = person('relief' + i, 'us', 16 + i, -208, 'Schütze', 'garand');
        a.advance = pt(16 + i, -266);
        s.actors.push(a);
      }
      g.say('Owen|Rechts vom Bunker! Das sind unsere!');
      save();
    }
  }
  return { defence, assist };
}
