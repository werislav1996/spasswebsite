import { inscriptions } from './story.js';
import { blocked, clamp, floor } from './terrain.js';
import { glyphs, names, chapters, treasures, discovery } from './expedition.js';
export const marks = ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest'];
export const pattern = (n) => [n, (n + 2) % 4, (n + 1) % 4];
export const inscription = (i) => inscriptions[Math.floor(i / 5) - 8]?.[i % 5];
export const relicName = (i) => inscription(i)?.[0] ?? treasures[i % 5] + ' · ' + (1 + Math.floor(i / 5));
export function target(g) {
  const local = g.level.target?.(g);
  if (local !== undefined) return local;
  const { level: l, s } = g;
  if (!l.id) return 'Erkunde die Villa. Der geheime Schalter liegt in der Bibliothek.';
  const q = l.locks.find((q) => !s.locks[q.k].done);
  if (l.id === 4 && !q) {
    if (s.locks[2].water < 1 && !s.refill) return 'Der Pegel sinkt. Der Ostgang öffnet sich gleich.';
    if (s.locks[0].water < 1 && s.refill)
      return 'Die Schleusen füllen sich. Der Westüberlauf öffnet sich gleich.';
    return (
      (s.refill ? 'Westüberlauf offen' : 'Ostgang offen') +
      ' · Zum Nordaltar oder an den Rädern den Pegel wechseln.'
    );
  }
  if (l.id === 4 && q.kind === 'gear' && !s.locks[1].cog) return 'Tauche im Westüberlauf nach dem Bronzerad.';
  if (!q && l.id >= 9) return 'Überquere die brüchigen Platten bis zum Nordschrein.';
  if (!q)
    return l.id === 8
      ? s.escape
        ? 'Springe über die zerbrechenden Platten zum Team!'
        : 'Öffne die Dose im Norden.'
      : 'Erreiche den Altar hinter dem letzten Tor.';
  const a = s.locks[q.k];
  if (q.needsKey && !a.key) return 'Im Westen der ersten Halle hat sich die Sternentür geöffnet.';
  return (
    chapters[l.id][2 + q.k] +
    ' · ' +
    {
      bells: 'Spiele die Melodie der drei Glocken. ' + a.seq + '/3',
      duet: a.pressed
        ? 'Schiebe den Wappenstein auf die Waage.'
        : a.dial === 3
          ? 'Ted muss die Gegenplatte erreichen.'
          : 'Beschwere beide Platten mit Stein und Pfote.',
      lever: 'Finde beide Hebel ' + (+a.left + +a.right) + '/2',
      block: 'Bewege den Stein auf die goldene Platte.',
      cat: 'Öffne Ted den Weg zur Pfotenplatte.',
      gear: a.cog ? 'Drehe das Uhrwerk auf ' + q.n + '.' : 'Finde das fehlende Bronzerad.',
      rope: 'Hebe das Gegengewicht bis Kerbe ' + q.n + '.',
      timer: a.time > 0 ? 'Lauf durch das Tor!' : 'Starte die Sanduhr und durchquere das Tor.',
      symbols:
        'Ordne das Relief ' +
        pattern(q.n)
          .map((v) => glyphs[v])
          .join('  '),
      flood: 'Tauche zum Ventil und flute die Schleuse.',
      drain: 'Tauche und öffne den Abfluss.',
      mirror: 'Lenke den Strahl nach ' + marks[q.n] + '.',
      combine: a.seal ? 'Setze das Siegel ein.' : 'Vereine beide Siegelhälften im Rucksack.',
      guardian: 'Entlade beide Säulen und stoppe die Maschine.',
    }[q.kind]
  );
}
export function hint(g) {
  const local = g.level.hint?.(g);
  if (local !== undefined) return local;
  const { level: l, s } = g,
    q = l.locks.find((q) => !s.locks[q.k].done);
  if (l.id === 4 && !q)
    return s.refill
      ? 'An den Rädern in allen drei Hallen ablassen. Der Ostgang verbindet Luftkammer und Flutkammer.'
      : 'Der Ostgang beginnt östlich des letzten Beckens. Unter dem Querträger kriechen. Die Räder fluten den Westweg erneut.';
  if (l.id === 4 && q.kind === 'gear' && !s.locks[1].cog)
    return [
      'Das Bronzerad wurde in den Überlauf gespült.',
      'Betritt den Westkanal von der Korallenhöhle oder westlich des Uhrwerks.',
      'Tauche mit C unter dem Querbogen hindurch. Das Rad liegt am Grund nördlich des Bogens.',
    ][Math.min(2, s.locks[1].help++)];
  if (!q) return target(g);
  const a = s.locks[q.k],
    sign = q.x > 0 ? 'östlich' : q.x < 0 ? 'westlich' : 'mittig';
  if (q.needsKey && !a.key)
    return [
      'Das Sternenschloss trägt die Farben der ersten Halle.',
      'Gehe zurück durch beide Tore.',
      'Im ersten Hof nach Westen bis ganz hinten. Nimm den Schlüssel mit E.',
    ][Math.min(2, a.help++)];
  const guide = {
    bells: [
      'Die Inschrift nennt Höhen, keine Zahlen.',
      'Eine Glocke hängt auf der Empore, eine in der Westkapelle, eine im Osten.',
      'Erst die tiefe Glocke oben, dann die hohe im Westen und zuletzt die mittlere im Osten.',
    ],
    duet: [
      'Zwei Gewichte, zwei Abdrücke.',
      'Der Stein gehört nach Osten, die andere Waage braucht vier Pfoten.',
      'Schiebe dreimal mit E. Schicke Ted mit E am Durchlass oder mit T zur Platte.',
    ],
    lever: [
      'Zwei Federn halten dasselbe Schloss.',
      'Die Hebel liegen auf gegenüberliegenden Seiten.',
      a.left ? 'Betätige den zweiten Hebel weiter nördlich.' : 'Drücke E am ersten Hebel.',
    ],
    block: [
      'Das Wappen ist zu schwer für eine Hand.',
      'Der goldene Bodenrahmen ist eine Waage.',
      'Drücke E am Block zum Schieben nach Osten, C + E zum Ziehen.',
    ],
    cat: [
      'Die Öffnung ist zu klein für mich.',
      'Hinter dem Durchlass liegt eine Pfotenplatte.',
      'Ziehe den Hebel und warte, bis Ted auf der Platte sitzt.',
    ],
    gear: [
      'Eine Lücke im Zahnkranz …',
      'Am Anfang der Kammer liegt ein Bronzerad auf der Gegenseite.',
      a.cog
        ? 'Betätige das Uhrwerk bis zur Zahl ' + q.n + '.'
        : 'Sammle das Rad und setze es am Uhrwerk ein.',
    ],
    rope: [
      'Der Seilzug ist noch lose.',
      'Die Kerben am Seil zeigen die richtige Höhe.',
      'Ziehe mit E ' + (q.n - a.dial) + ' Mal am Seil.',
    ],
    timer: [
      'Das Tor ist nur kurz offen.',
      'Die Sanduhr liegt vor dem Durchgang.',
      'Aktiviere sie und sprinte mit Shift zum Tor.',
    ],
    symbols: [
      'Der Mond folgt der Sonne.',
      'Die Randnotiz im Tagebuch zeigt die drei Zeichen.',
      'Wähle ' + glyphs[pattern(q.n)[a.seq]] + ' mit A oder D und bestätige mit E.',
    ],
    flood: [
      'Der Wasserweg ist noch zu flach.',
      'Suche das Handrad am Beckenboden.',
      'Steige hinab, öffne das Ventil mit E und schwimme mit Leertaste hoch.',
    ],
    drain: [
      'Die Luft unter dem Bogen reicht nicht lange.',
      'Das Ventil liegt tief hinter dem Bogen.',
      'Halte C zum Tauchen und drücke E direkt am Bodenrad.',
    ],
    mirror: [
      'Ein Kristall fängt Licht ein.',
      'Beobachte die Richtung der goldenen Linie.',
      'Drehe mit E bis ' + marks[q.n] + '.',
    ],
    combine: [
      'Zwei Bruchflächen passen zusammen.',
      'Suche links am Eingang und rechts nahe dem Tor.',
      a.seal ? 'Setze das Siegel am Sockel ein.' : 'Wähle im Inventar eine Siegelhälfte und „Kombinieren“.',
    ],
    guardian: [
      'Die Maschine bezieht Strom von aussen.',
      'Zwei Säulen flankieren den Wächter.',
      a.left && a.right
        ? 'Drücke E am leuchtenden Kern.'
        : 'Entlade die beiden Kristalle mit E. Weiche dem Puls aus.',
    ],
  };
  if (l.id >= 9) {
    guide.gear[1] = [
      'Suche die Westkapelle.',
      'Klettere auf die Empore im Ostflügel.',
      'Suche östlich vor der zerbrochenen Brücke.',
    ][q.k];
    guide.gear[2] = a.cog ? 'Bis zur Kerbe ' + q.n + ' drehen.' : guide.gear[1];
    guide.combine[1] = 'Eine Hälfte liegt in der Westkapelle, die zweite östlich hinter den Türmen.';
    guide.lever[2] = q.k
      ? 'Betritt beide seitlichen Kapellen von Süden.'
      : 'Ein Hebel liegt oben auf der Insel. Der andere ist in der Westkapelle.';
    if (q.y > 0 && q.kind !== 'bells')
      guide[q.kind][0] = 'Steige auf den hohen Turm. Springe über die Lücke zur zweiten Insel.';
  }
  return guide[q.kind][Math.min(2, a.help++)] + '  ·  ' + sign + ' im Bereich ' + (q.k + 1);
}
export function label(g, o) {
  const local = g.level.label?.(g, o);
  if (local !== undefined) return local;
  if (!o) return '';
  const a = g.s.locks[o.k],
    q = g.level.locks[o.k];
  if (q?.needsKey && !a.key && [q.kind, 'cat', 'block', 'lever2'].includes(o.kind))
    return 'Sternenschloss untersuchen';
  if (o.kind === 'pump') return g.s.refill ? 'Ablassen · Ostgang öffnen' : 'Fluten · Westüberlauf öffnen';
  if (o.kind === 'relic') return (inscription((g.s.id - 1) * 5 + o.k)?.[0] ?? treasures[o.k]) + ' nehmen';
  if (o.kind === 'climb')
    return { ladder: 'Leiter', rope: 'Seil', wall: 'Felswand' }[o.ref.type] + ' greifen';
  if (o.kind === 'block') return 'Schieben · C + E ziehen';
  if (o.label) return o.label;
  const extra = {
    symbols: ' · ' + glyphs[a.dial] + '  ‹ A / D ›  ' + a.seq + '/3',
    mirror: ' · ' + marks[a.dial],
    rope: ' · ' + a.dial + ' / ' + q.n,
    gear: ' · ' + a.dial + ' / ' + q.n,
  };
  return names[o.kind] + (extra[o.kind] || '');
}
export function solve(g, k) {
  const { s, level: l } = g,
    a = s.locks[k];
  if (a.done || (l.locks[k].needsKey && !a.key)) return;
  a.done = true;
  // Finish transferring the weight to the mechanism before releasing it.
  if (s.p.interaction?.o.k === k) s.p.interaction.solved = true;
  else g.pose('relief', 0.75);
  g.sound('solve');
  g.say(l.id ? discovery[l.id] : 'Der Stein sitzt. Noch einmal?');
  if (l.custom) {
    l.solved?.(g, k);
    g.save();
  } else if (l.id) {
    const q = l.locks[k];
    s.check = [q.gx, q.end - 1.6];
    g.shot = { x: q.gx, z: q.end, t: 1.55 };
    if (l.id >= 9 && k === 1) {
      g.shot = { x: -24, z: 17, t: 2.35, side: true };
      g.say('Lara · Der Stern im ersten Hof bewegt sich …');
    }
    g.save();
  }
}
export function combine(g) {
  const a = g.s.locks.find((a) => a.half && a.half2 && !a.seal);
  if (!a) return false;
  a.seal = true;
  g.sound('solve');
  g.save();
  return true;
}
export function callTed(g, q) {
  const a = g.s.locks[q.k];
  if (q.needsKey && !a.key) {
    g.say(target(g));
    return false;
  }
  Object.assign(a, { called: true, stage: 0, through: false, paw: 0 });
  Object.assign(g.s.ted, { mode: 'press', inspect: null, wait: 0, idle: 0 });
  g.nav = {};
  g.sound('mew');
  g.say('Ted · Ich übernehme die wissenschaftliche Leitung.');
  g.save();
}
const pickups = ['relic', 'key', 'cog', 'half', 'half2', 'cache'];
function ease(t) {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
}

// Only the accepted puzzle action mutates the save. The scene and the rig read
// the very same transient object transform, including the moving block face.
function contact(g, o, pose, duration, shift = 0) {
  const p = g.s.p;
  // A swimmer or a player still under the crawl lintel cannot take a standing
  // step. Leave those locomotion poses intact when accepting the action.
  if (!p.ground || p.swim || blocked(g.level, p.x, p.z, p.y, 1.76, 0.29)) return;
  g.pose(pose, duration);
  const x = shift ? g.level.locks[o.k].solid.x : o.x;
  const side = p.z > o.z ? -1 : 1;
  const yaw = shift ? (side > 0 ? 0 : Math.PI) : Math.atan2(x - p.x, o.z - p.z);
  // Stand slightly across the lever arc so the same shoulder can follow the
  // knob from either side. The block instead needs a square, two-handed stance.
  const lever = pose === 'lever';
  const stance = shift ? 1.34 : lever ? 0.48 : 0.54;
  const standX = x + (lever ? 0.07 : 0) - Math.sin(yaw) * stance;
  const standZ = o.z - Math.cos(yaw) * stance;
  const approach = clamp(Math.hypot(standX - p.x, standZ - p.z) / (6.5 * duration), 0.33, 0.5);
  Object.defineProperty(p, 'interaction', {
    configurable: true,
    value: {
      o, pose, duration, side, shift, approach, standX, standZ,
      yaw: lever ? yaw - 0.72 : yaw, from: x,
    },
  });
}

export function updateInteraction(g, i, dt) {
  const p = g.s.p, a = p.interaction;
  if (!a) return;
  const interrupted = !p.ground || p.swim || Math.hypot(i.x, i.y) > 0.05;
  if (!p.action || p.pose !== a.pose || interrupted) {
    delete p.interaction;
    if (interrupted && p.pose === a.pose) p.action = 0;
    if (!interrupted && a.solved && !p.action) g.pose('relief', 0.75 - a.duration);
    return;
  }
  const u = 1 - p.action / a.duration;
  const stroke = ease((u - a.approach) / (0.75 - a.approach));
  a.weight = ease(u / a.approach) * ease((1 - u) / 0.24);
  if (a.pose === 'lever') a.angle = 0.51 - 1.4 * stroke;
  else if (a.shift) a.block = a.from + a.shift * stroke;
  else {
    // The find keeps hovering until the glove closes, then follows the hand.
    const held = ease((u - a.approach) / 0.22);
    a.height = (1.21 + 0.13 * Math.sin(g.s.time * 2.1)) * (1 - held) + 0.53 * held;
    a.taken = u >= 0.65;
  }

  // A short approach is interruptible on every tick. Do not align through a
  // wall, over a drop or onto another storey just because an item is in range.
  const dx = a.standX + a.shift * stroke * 0.5 - p.x, dz = a.standZ - p.z;
  const f = Math.min(1, (dt * 6.5) / (Math.hypot(dx, dz) || 1));
  const x = p.x + dx * f, z = p.z + dz * f;
  const b = floor(g.level, x, z, p.y, 0);
  if (b && Math.abs(b.top - p.y) < 0.025 && !blocked(g.level, x, z, b.top)) {
    p.x = x;
    p.z = z;
    p.y = b.top;
  }
  const turn = a.yaw - p.yaw;
  p.yaw += clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -dt * 18, dt * 18);
}

export function use(g, o, pull) {
  const { level: l, s } = g,
    k = o.k,
    a = s.locks[k],
    q = l.locks[k];
  if (s.p.interaction && s.p.interaction.o !== o) delete s.p.interaction;
  if (l.use?.(g, o, pull)) return;
  const tell = (t) => g.say(t);
  if (!pickups.includes(o.kind) && !['block', 'lever', 'lever2'].includes(o.kind)) {
    g.sound('switch');
    g.pose('lever', 0.55);
  }
  if (q?.needsKey && !a.key && [q.kind, 'block', 'cat', 'lever2'].includes(o.kind)) {
    tell(target(g));
    return;
  }
  switch (o.kind) {
    case 'pump':
      if (s.id !== 4 || !s.locks[2].done) return;
      s.refill = !s.refill;
      g.sound('water');
      tell(s.refill ? 'Fluten · Der Westüberlauf öffnet sich.' : 'Ablassen · Der Ostgang öffnet sich.');
      g.save();
      return;
    case 'panel':
      s.bonus = true;
      g.shot = { x: 15.5, z: 16, t: 2.35, side: true };
      g.sound('secret');
      tell('Ein Luftzug aus dem ersten Saal.');
      g.save();
      return;
    case 'cache':
      if (s.cache) return;
      contact(g, o, 'pickup', 0.62);
      s.cache = true;
      s.small++;
      g.sound('secret');
      tell('Geheimfach · Verbandspäckchen und eine Notiz. ' + discovery[s.id]);
      g.save();
      return;
    case 'bell0':
    case 'bell1':
    case 'bell2': {
      const n = Number(o.kind.at(-1));
      g.sound('bell' + n);
      if (n !== [0, 2, 1][a.seq]) {
        a.seq = 0;
        tell('Die Schwingung verstummt. Tief, hoch, mittel …');
        return;
      }
      if (++a.seq < 3) {
        tell('Der Stein singt mit. ' + a.seq + ' / 3');
        g.save();
        return;
      }
      break;
    }
    case 'start':
      s.race = 0.001;
      s.flags = [];
      tell('Berühre Mauer, Sprungstein und Balken der Reihe nach.');
      return;
    case 'finish':
      if (!s.race || s.flags.length < 3) {
        tell('Erst am Start die Glocke aktivieren und alle drei Hindernisse überqueren.');
        return;
      }
      g.profile.best = Math.min(g.profile.best || Infinity, s.race);
      tell('Zeit ' + s.race.toFixed(2) + ' s · Bestzeit ' + g.profile.best.toFixed(2) + ' s');
      s.race = 0;
      g.store();
      return;
    case 'note':
      tell(
        k
          ? 'E schiebt den Stein, C + E zieht ihn zurück.'
          : 'Leiter mit E greifen. W und S klettern, Strg lässt los.'
      );
      return;
    case 'martin':
      s.small++;
      tell('Martin · Hier, ein Erste-Hilfe-Paket. Der Käse bleibt hier.');
      return;
    case 'diana':
      tell('Diana · Ich fahre. Du kannst schon mal hinten im Garten trainieren.');
      return;
    case 'secret':
      s.secret = true;
      g.sound('solve');
      tell('Geheimnis entdeckt · Die Schatzkammer im Nordwesten ist offen.');
      g.shot = { x: -14, z: 45, t: 1.65 };
      return;
    case 'relic': {
      const i = (l.id - 1) * 5 + k;
      if (s.found.includes(i)) return;
      s.found.push(i);
      if (!g.profile.collection.includes(i)) g.profile.collection.push(i);
      contact(g, o, 'pickup', 0.7);
      g.pick = { kind: 'relic' + k, title: relicName(i), t: 3 };
      g.sound('secret');
      g.line(5 + k);
      g.store();
      g.save();
      return;
    }
    case 'exit':
      g.finish();
      return;
    case 'open':
      g.movie('final');
      return;
    case 'key':
    case 'cog':
    case 'half':
    case 'half2':
      if (a[o.kind]) return;
      a[o.kind] = true;
      contact(g, o, 'pickup', 0.62);
      g.pick = { kind: o.kind, title: o.label, t: 2.2 };
      g.sound('secret');
      g.save();
      return;
    case 'pylon':
      s.locks[2][k < 0 ? 'left' : 'right'] = true;
      tell('Die Säule erlischt.');
      g.save();
      return;
    case 'guardian':
      if (!a.left || !a.right) {
        tell('Die beiden Kristalle schützen den Kern.');
        return;
      }
      break;
    case 'combine':
      if (!a.seal) {
        tell('Zwei Hälften. Im Rucksack kann ich sie zusammensetzen.');
        return;
      }
      break;
    case 'mirror':
      a.dial = (a.dial + 1) % 8;
      if (a.dial !== q.n) {
        tell('Licht nach ' + marks[a.dial] + ' · Ziel ' + marks[q.n]);
        return;
      }
      break;
    case 'rope':
    case 'gear':
      if (q.kind === 'gear' && !a.cog) {
        tell('Ein Bronzerad fehlt.');
        return;
      }
      a.dial++;
      g.sound(q.kind === 'rope' ? 'creak' : 'clank');
      if (a.dial !== q.n) {
        tell('Kerbe ' + a.dial + ' von ' + q.n);
        return;
      }
      break;
    case 'block': {
      const next = Math.max(-1, Math.min(3, a.dial + (pull ? -1 : 1)));
      if (next === a.dial) return;
      const p = s.p,
        tx = q.x + next;
      if (Math.abs(p.x - tx) < 1.03 && Math.abs(p.z - q.z) < 1.04) {
        tell('Stell dich an die breite Vorderseite des Steins.');
        return;
      }
      contact(g, o, pull ? 'pull' : 'push', 0.55, next - a.dial);
      a.dial = next;
      g.sound('slide');
      if (a.dial !== 3) return;
      if (q.kind === 'duet' && !a.pressed) {
        tell('Die zweite Platte trägt eine Pfote.');
        g.save();
        return;
      }
      break;
    }
    case 'cat':
      callTed(g, q);
      return;
    case 'timer':
      a.time = q.n;
      tell((l.id === 2 ? 'Steinlawine! ' : '') + 'Das Tor öffnet sich für ' + q.n + ' Sekunden.');
      return;
    case 'lever':
    case 'lever2':
      if (a[o.kind === 'lever' ? 'left' : 'right']) return;
      contact(g, o, 'lever', 0.55);
      g.sound('switch');
      a[o.kind === 'lever' ? 'left' : 'right'] = true;
      if (!a.left || !a.right) {
        tell('Ein Riegel bleibt. Suche den zweiten Hebel.');
        g.save();
        return;
      }
      break;
    case 'symbols':
      if (a.dial !== pattern(q.n)[a.seq]) {
        a.seq = 0;
        tell('Das Relief setzt sich zurück. ' + target(g));
        return;
      }
      if (++a.seq !== 3) {
        tell('Zeichen ' + a.seq + ' passt.');
        return;
      }
      break;
    case 'drain':
    case 'flood':
      g.sound('water');
      break;
    default:
      return;
  }
  solve(g, k);
  if (s.id === 4 && o.kind === 'flood')
    tell('Lara · Ein Durchgang in der Korallenhöhle! Dort muss das Bronzerad sein.');
  if (s.id === 4 && o.kind === 'drain')
    tell('Diana · Der Ostgang führt zur Luftkammer zurück. An den Rädern kannst du erneut fluten.');
}
