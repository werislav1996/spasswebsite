import { glyphs, names, chapters, treasures, discovery } from './expedition.js';
export const marks = ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest'];
export const pattern = (n) => [n, (n + 2) % 4, (n + 1) % 4];
export const relicName = (i) => treasures[i % 5] + ' · ' + (1 + Math.floor(i / 5));
export function target(g) {
  const { level: l, s } = g;
  if (!l.id) return 'Erkunde die Villa. Der geheime Schalter liegt in der Bibliothek.';
  const q = l.locks.find((q) => !s.locks[q.k].done);
  if (!q)
    return l.id === 8
      ? s.escape
        ? 'Springe über die zerbrechenden Platten zum Team!'
        : 'Öffne die Dose im Norden.'
      : 'Erreiche den Altar hinter dem letzten Tor.';
  const a = s.locks[q.k];
  return (
    chapters[l.id][2 + q.k] +
    ' · ' +
    {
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
  const { level: l, s } = g,
    q = l.locks.find((q) => !s.locks[q.k].done);
  if (!q) return target(g);
  const a = s.locks[q.k],
    sign = q.x > 0 ? 'östlich' : q.x < 0 ? 'westlich' : 'mittig';
  const guide = {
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
  return guide[q.kind][Math.min(2, a.help++)] + '  ·  ' + sign + ' im Bereich ' + (q.k + 1);
}
export function label(g, o) {
  if (!o) return '';
  const a = g.s.locks[o.k],
    q = g.level.locks[o.k];
  if (o.kind === 'relic') return treasures[o.k] + ' nehmen';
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
  if (a.done) return;
  a.done = true;
  g.pose('relief', 0.75);
  g.sound('solve');
  g.say(l.id ? discovery[l.id] : 'Der Stein sitzt. Noch einmal?');
  if (l.id) {
    s.check = [l.locks[k].gx, l.locks[k].end - 1.6];
    g.shot = { x: s.check[0], z: s.check[1] + 1.6, t: 1.55 };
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
export function use(g, o, pull) {
  const { level: l, s } = g,
    k = o.k,
    a = s.locks[k],
    q = l.locks[k];
  const tell = (t) => g.say(t);
  g.sound('switch');
  g.pose('lever', 0.55);
  switch (o.kind) {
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
      if (!s.found.includes(i)) s.found.push(i);
      if (!g.profile.collection.includes(i)) g.profile.collection.push(i);
      g.pose('pickup', 0.7);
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
    case 'cog':
    case 'half':
    case 'half2':
      a[o.kind] = true;
      g.pose('pickup', 0.62);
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
        tell('Ein Rad fehlt. Suche auf der anderen Seite am Eingang.');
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
      const p = s.p,
        tx = q.x + next;
      if (Math.abs(p.x - tx) < 1.03 && Math.abs(p.z - q.z) < 1.04) {
        tell('Stell dich an die breite Vorderseite des Steins.');
        return;
      }
      a.dial = next;
      g.pose(pull ? 'pull' : 'push', 0.55);
      g.sound('slide');
      if (a.dial !== 3) return;
      break;
    }
    case 'cat':
      a.called = true;
      g.sound('mew');
      tell('Ted · Ich übernehme die wissenschaftliche Leitung.');
      g.save();
      return;
    case 'timer':
      a.time = q.n;
      tell((l.id === 2 ? 'Steinlawine! ' : '') + 'Das Tor öffnet sich für ' + q.n + ' Sekunden.');
      return;
    case 'lever':
    case 'lever2':
      a[o.kind === 'lever' ? 'left' : 'right'] = true;
      if (!a.left || !a.right) {
        tell('Ein Riegel bleibt. Suche den zweiten Hebel.');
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
}
