const Mining = (() => {
  const node = typeof module !== 'undefined';
  const D = node ? require('./content.js') : MineData;
  const W = node ? require('./world.js') : MineWorld;
  const radio = node ? require('./radio.js') : Radio;
  const { ores, regions, upgrades, stations, tech, tasks, sites, items } = D;
  const { World, WIDTH, CORE, AIR, WALL, SEAL, gears, key, region } = W;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const zero = (list) => list.map(() => 0);
  function initial(seed) {
    return {
      version: 1,
      seed: seed >>> 0,
      x: 64.5,
      y: 0,
      vx: 0,
      vy: 0,
      dir: 1,
      money: 240,
      fuel: 65,
      hp: 100,
      reserve: 0,
      heat: 20,
      energy: 100,
      levels: zero(upgrades),
      cargo: zero(ores),
      found: zero(ores),
      scanned: zero(ores),
      tech: zero(tech),
      bag: [1, 1, 1, 0, 0, 1, 1, 0, 0],
      visited: zero(sites),
      done: zero(tasks),
      dug: new Set(),
      loose: {},
      zones: [0],
      beacons: [],
      locks: 0,
      won: 0,
      clock: 0,
      boost: 0,
      shield: 0,
      scan: 0,
      run: 0,
      escape: false,
      log: [],
      serial: zero(regions),
      stats: { max: 0, sales: 0, earned: 0, blocks: 0, bought: 0, flight: 0, sold: 0, rescues: 0 },
      report: null,
      events: [],
      lastZone: 0,
      radioDue: 11,
      damageWait: 0,
    };
  }
  class Game {
    constructor(seed, state) {
      this.s = state || initial(seed);
      this.world = new World(this.s);
      this.queue = [];
      this.rig = {};
      this.alert = 0;
      if (!state) this.chat(...radio[0][this.s.serial[0]++]);
    }
    emit(type, data) {
      this.queue.push({ type, data });
    }
    chat(who, line) {
      this.s.log.unshift([who, line]);
      this.s.log.length = Math.min(this.s.log.length, 40);
      this.emit('radio', [who, line]);
    }
    val(i) {
      return upgrades[i][2][this.s.levels[i]];
    }
    get weight() {
      return this.s.cargo.reduce((n, c, i) => n + c * ores[i].kg, 0);
    }
    price(i) {
      return Math.round(ores[i].price * (this.s.tech[0] && this.s.scanned[i] ? 1.2 : 1));
    }
    get worth() {
      return this.s.cargo.reduce((n, c, i) => n + c * this.price(i), 0);
    }
    get power() {
      return this.val(0) * (this.s.boost > 0 ? 3 : 1) * (this.s.heat > 100 ? 0.55 : 1);
    }
    get zone() {
      return region(this.s.y);
    }
    get pressX() {
      return 64.5 + Math.sin(this.s.clock * 1.4) * 7;
    }
    get parts() {
      return sites.filter(([, , name], i) => this.s.visited[i] && name.startsWith('Gold')).length;
    }
    get station() {
      return Math.abs(this.s.y) < 0.13 ? stations.findIndex(([x]) => Math.abs(this.s.x - x - 0.5) < 1.82) : -1;
    }
    get target() {
      const s = this.s;
      return sites
        .map(([x, y, name], i) => ({ x: x + 0.5, y, name, i, dist: Math.hypot(x + 0.5 - s.x, y - s.y) }))
        .filter((t) => !s.visited[t.i])
        .sort((a, b) => a.dist - b.dist)[0];
    }
    get progress() {
      const s = this.s;
      return {
        ...s.stats,
        types: s.found.filter(Boolean).length,
        analysed: s.scanned.filter(Boolean).length,
        parts: this.parts,
        sites: s.visited.filter(Boolean).length,
        won: s.won,
        locks: s.locks,
      };
    }
    reward() {
      const p = this.progress,
        s = this.s;
      tasks.forEach(([name, k, n, cash], i) => {
        if (!s.done[i] && p[k] >= n) {
          s.done[i] = 1;
          s.money += cash;
          this.emit('reward', { name, cash });
        }
      });
    }
    sell(id = -1) {
      const s = this.s;
      let cash = 0;
      s.cargo.forEach((c, i) => {
        const count = id === -1 ? c : id === i ? Math.min(1, c) : 0;
        cash += count * this.price(i);
        s.stats.sold += count;
        s.cargo[i] -= count;
      });
      if (cash) {
        s.stats.earned += cash;
        s.stats.sales++;
        s.money += cash;
        this.reward();
      }
      return cash;
    }
    cost(i) {
      const lv = this.s.levels[i];
      if (lv >= upgrades[i][2].length - 1) return Infinity;
      return Math.round(
        (i < 8 ? [220, 560, 1500, 6500, 26500, 75000] : [340, 4800, 23000])[lv] *
          [1, 0.8, 1, 1, 0.85, 0.8, 0.9, 0.68, 0.6, 1, 0.65, 1, 0.8, 0.75][i],
      );
    }
    pay(cost) {
      if (!Number.isFinite(cost) || cost < 0 || this.s.money < cost) return false;
      this.s.money -= cost;
      return true;
    }
    upgrade(i) {
      if (!this.pay(this.cost(i))) return false;
      const s = this.s;
      s.levels[i]++;
      s.stats.bought++;
      if (i === 2) s.fuel = this.val(2);
      if (i === 4) s.hp = this.val(4);
      if (i === 9) s.reserve = this.val(9);
      this.reward();
      return true;
    }
    refuel(litres = Infinity) {
      const s = this.s,
        amount = Math.min(litres, this.val(2) - s.fuel, s.money / 2);
      if (amount < 0 || !this.pay(Math.ceil(amount * 2))) return 0;
      s.fuel += amount;
      if (s.fuel >= this.val(2) - 0.001) s.reserve = this.val(9);
      return amount;
    }
    repair() {
      const n = Math.min(this.val(4) - this.s.hp, this.s.money);
      if (n <= 0 || !this.pay(Math.ceil(n))) return false;
      this.s.hp += n;
      return true;
    }
    analyse(i) {
      if (!this.s.found[i] || this.s.scanned[i]) return false;
      this.s.scanned[i] = 1;
      this.reward();
      return true;
    }
    research(i) {
      const [, samples, cost, parent] = tech[i];
      if (
        this.s.tech[i] ||
        this.progress.analysed < samples ||
        (parent >= 0 && !this.s.tech[parent]) ||
        !this.pay(cost)
      )
        return false;
      this.s.tech[i] = 1;
      return true;
    }
    buy(i) {
      if (!this.pay(items[i][1])) return false;
      this.s.bag[i]++;
      return true;
    }
    take(i, x, y) {
      const s = this.s;
      if (this.weight + ores[i].kg > this.val(3)) {
        s.loose[key(x, y)] = i;
        if (this.alert <= 0) {
          this.emit('info', 'Fracht voll · Erz bleibt im Stollen');
          this.alert = 4;
        }
        return false;
      }
      s.cargo[i]++;
      s.found[i]++;
      delete s.loose[key(x, y)];
      this.emit('ore', i);
      if (s.found[i] === 1 && ores[i].rate <= 3) this.chat(1, `${ores[i].name}! Das kommt ins Schaufenster.`);
      return true;
    }
    pickup() {
      const s = this.s,
        r = this.val(13),
        x = Math.floor(s.x),
        y = Math.floor(s.y - 0.35);
      // Flood fill only open paths, never through an unmined wall.
      const todo = [[x, y, 0]],
        seen = new Set();
      for (const [a, b, d] of todo) {
        const k = key(a, b);
        if (seen.has(k) || this.world.at(a, b) !== AIR) continue;
        seen.add(k);
        if (s.loose[k] != null) this.take(s.loose[k], a, b);
        if (d < r) todo.push([a - 1, b, d + 1], [a + 1, b, d + 1], [a, b - 1, d + 1], [a, b + 1, d + 1]);
      }
    }
    damage(n, why) {
      const s = this.s;
      if (s.shield > 0 || s.report || n <= 0) return;
      s.hp = Math.max(0, s.hp - n * (s.tech[3] ? 0.75 : 1));
      if (s.damageWait <= 0) {
        this.emit('hit', why);
        s.damageWait = 2;
        this.chat(
          1,
          why === 'Aufprall'
            ? 'Aua! Meine Zähne stecken im Lenkrad.'
            : `Schaden durch ${why}! Diana, bist du dran?`,
        );
      }
      if (!s.hp) this.rescue(why);
    }
    surface() {
      const s = this.s;
      Object.assign(s, { x: 64.5, y: 0, vx: 0, vy: 0, run: 0, heat: 20, escape: false, events: [] });
      this.rig = {};
      this.emit('travel');
    }
    rescue(cause) {
      const s = this.s;
      if (s.report) return;
      const before = this.worth;
      s.cargo = s.cargo.map((v) => Math.floor(v * 0.6));
      const cost = Math.min(Math.floor(s.money * 0.12), Math.ceil(35 + s.run * 0.4));
      s.money -= cost;
      s.stats.rescues++;
      s.report = {
        cause,
        depth: s.run,
        cost,
        lost: before - this.worth,
        comment: [
          'Nächstes Mal retten wir zuerst den Fisch.',
          'Die Seilwinde ist jetzt dein teuerster Mitarbeiter.',
          'Immerhin stimmt die Anzahl der Räder noch.',
        ][s.stats.rescues % 3],
      };
      this.surface();
      s.hp = this.val(4);
      s.fuel = this.val(2);
      s.reserve = this.val(9);
      this.emit('rescue', s.report);
    }
    travel(i) {
      const s = this.s,
        b = s.beacons[i];
      if (!b || s.escape || this.station !== 6 || !this.pay(s.tech[2] ? 0 : 55)) return false;
      Object.assign(s, { x: b[0], y: b[1], vx: 0, vy: 0, run: b[1], shield: 5, events: [] });
      this.rig = {};
      this.emit('travel');
      return true;
    }
    use(i) {
      const s = this.s;
      if (s.report || !s.bag[i] || (s.escape && [2, 3, 4].includes(i))) return false;
      const x = Math.floor(s.x),
        y = Math.floor(s.y - 0.35);
      switch (i) {
        case 0:
          if (s.fuel >= this.val(2)) return false;
          s.fuel = Math.min(this.val(2), s.fuel + 40);
          break;
        case 1:
          if (s.hp >= this.val(4)) return false;
          s.hp = Math.min(this.val(4), s.hp + 90);
          break;
        case 2:
        case 3: {
          let count = 0;
          for (let a = -4; a <= 4; a++)
            for (let b = -2; b <= (i === 2 ? 2 : 4); b++) {
              if (i === 2 ? Math.hypot(a, b) > 2.3 : b <= 0) continue;
              if (this.mine(x + a, y + b, true)) count++;
            }
          if (!count) return false;
          break;
        }
        case 4:
          this.surface();
          break;
        case 5:
          if (s.heat <= 18) return false;
          s.heat = 18;
          break;
        case 6:
          s.scan += 20;
          break;
        case 7:
          s.shield += 15;
          break;
        case 8:
          s.boost += 20;
          break;
        default:
          return false;
      }
      s.bag[i]--;
      this.emit('use', i);
      return true;
    }
    special() {
      const s = this.s;
      if (s.energy < 50 || s.report) return false;
      s.energy -= 50;
      s.scan = Math.max(s.scan, 9);
      s.shield = Math.max(s.shield, 3);
      this.emit('info', 'Impuls · 9 s Ortung · 3 s Schild');
      return true;
    }
    mine(x, y, area = false) {
      const tile = this.world.at(x, y),
        s = this.s;
      if (tile === AIR || tile === WALL || s.report || (tile === SEAL && (area || gears[s.locks] !== x)))
        return false;
      this.world.clear(x, y);
      s.stats.blocks++;
      this.emit('break', { x, y, tile });
      if (ores[tile]) this.take(tile, x, y);
      if (tile >= 10000) {
        const r = tile - 10000;
        if ([2, 5, 7].includes(r)) {
          s.heat += s.shield ? 0 : 18;
          this.damage((r === 5 ? 48 : 22) * (1 - this.val(11) / 100), regions[r][5]);
        } else {
          s.events.push({ x: x + 0.5, y: y - 1.4, base: x + 0.5, age: 0, r });
        }
      }
      return true;
    }
    drill(x, y, dt) {
      const tile = this.world.at(x, y);
      if (tile === AIR || tile === WALL) return;
      if (tile === SEAL && x !== gears[this.s.locks]) {
        if (this.alert <= 0) {
          this.emit('info', 'Reihenfolge · links, rechts, Mitte');
          this.alert = 2;
        }
        return;
      }
      const r = this.rig;
      if (x !== r.x || y !== r.y) Object.assign(r, { x, y, fraction: 0 });
      r.active = true;
      r.tile = tile;
      const hard = (ores[tile]?.hard || 1) * regions[region(y)][6] * (tile === SEAL ? 4 : 1);
      r.fraction += (dt * this.power) / (18 * hard);
      if (r.fraction >= 1) {
        this.mine(x, y);
        r.fraction = 0;
      }
    }
    hint() {
      const s = this.s;
      if (s.escape) return 'Aufstieg · A/D weicht den Pressen aus';
      if (this.station >= 0) return stations[this.station][1];
      if (s.y > CORE - 7 && !s.won) {
        const x = gears[s.locks];
        if (x == null) return Math.abs(s.x - 64.5) < 1.6 ? 'Urthunfischdose bergen' : 'Zur Dose · X 64';
        return `${this.world.at(x, CORE - 1) === SEAL ? 'Siegel aufbohren' : 'Antrieb aktivieren'} · X ${x} · ${CORE} m`;
      }
      const t = this.target;
      if (t && t.dist < 2.3) return t.name + ' untersuchen';
      return '';
    }
    interact() {
      const s = this.s;
      if (s.escape || s.report) return;
      if (this.station >= 0) {
        this.emit('station', this.station);
        return;
      }
      const t = this.target;
      if (t && t.dist < 2.3) {
        s.visited[t.i] = 1;
        this.reward();
        this.chat(
          1,
          t.name +
            '! ' +
            (t.name.startsWith('Gold')
              ? `Wir haben ${this.parts} von sieben Teilen.`
              : [
                  '',
                  'Der Laborbericht erwähnt eine Dose bei 1’798 m.',
                  '',
                  'Die Crew ist durch den Rettungsschacht entkommen.',
                  '',
                  '',
                  'Drei Schläge. Links, rechts, Mitte.',
                  '',
                  '',
                  '«Erst die Pfote, dann die Klaue, zuletzt das Herz.»',
                  'Sieben Fragmente schützen vor den Pressen.',
                  '',
                ][t.i]),
        );
        return;
      }
      if (s.y < CORE - 1.2 || s.won) return;
      const x = gears[s.locks] ?? 64;
      if (Math.abs(s.x - x - 0.5) > 1.6) return;
      if (s.locks < 3) {
        if (this.world.at(x, CORE - 1) === SEAL) return;
        s.locks++;
        this.reward();
        this.emit('info', `Antrieb ${s.locks} synchronisiert`);
      } else {
        s.escape = true;
        s.fuel = this.val(2);
        s.hp = this.val(4);
        s.events = [];
        s.vy = 0;
        s.heat = 20;
        this.chat(2, 'Die Dose sitzt! Der Aufzug startet. Weiche seitlich den roten Pressen aus!');
      }
    }
  }
  return { Game, initial, clamp, radio, ...W, ...D };
})();
if (typeof module !== 'undefined') module.exports = Mining;
