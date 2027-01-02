// GOLD MEINER! · Ein gemeinsamer Simulationskern für Browser und Streckenprüfung.
(function (GM) {
  'use strict';
  const X = 600, Y = 168, REST = 73, TIP = 5, STEP = 1 / 120;
  const EXTEND = 850, SWEEP = 78 * Math.PI / 180, TAU = 2 * Math.PI;
  const modes = ['daily', 'classic', 'relaxed', 'hard', 'endless', 'practice'];
  const periods = { daily: 3.3, classic: 3.3, relaxed: 4, hard: 2.85, endless: 3.15, practice: 3.3 };
  const people = ['martin', 'diana', 'lara'];
  const living = [...people, 'mouse', 'mole', 'bird'];
  const packages = ['bag', 'box'];
  const targets = [0, 650, 1500, 2750, 4250, 6000, 8000, 10250, 12750, 15500, 18500,
    21600, 24800, 28100, 31500, 35000, 38600, 42300, 46100, 50000, 54000,
    58100, 62300, 66600, 71000, 75500];

  function goal(mode, level) {
    if (mode === 'practice' || level <= 0) return 0;
    if (mode === 'endless') {
      const count = Math.min(level, 9);
      return count * (3350 + (count - 1) * 50) + (level - count) * 4150;
    }
    const scale = mode === 'hard' ? 1.12 : mode === 'relaxed' ? .74 : 1;
    return Math.round((targets[level] || targets[25]) * scale / 10) * 10;
  }

  const goods = {
    dynamite: ['Dynamit', 70, 'Eine Ladung extra. Bleibt bis zum Einsatz im Vorrat.'],
    power: ['Krafttrunk', 150, 'Nächste Runde 45 % schneller einziehen. Auch Martin.'],
    polish: ['Diamantenpolitur', 165, 'Nächste Runde 900 statt 600 CHF je Diamant.'],
    book: ['Steinsammler-Handbuch', 65, 'Nächste Runde 160 bzw. 320 CHF für kleine und grosse Steine.'],
    clover: ['Glücksklee', 105, 'Nächste Runde nur gute Beutel und Kisten. Kein Gemüse.'],
    energy: ['Ted XL Energiefutter', 110, 'Doppeltes Einzugstempo für die ersten 20 Sekunden.'],
    watch: ['Schweizer Präzisionsuhr', 145, 'Nächste Runde 8 Sekunden länger graben.'],
    winch: ['Premium-Seilwinde', 95, 'Nächste Runde 20 % schneller einziehen. Frisch geölt.'],
    filter: ['Martin-Filter', 35, 'Warnt, wenn du jetzt Martin greifen würdest.'],
    insurance: ['Karottenversicherung', 40, 'Nächste Runde einmal 2 Sekunden Zeitabzug verhindern.']
  };
  const upgradeNames = Object.fromEntries(Object.entries(goods).map(([id, a]) => [id, a[0]]));

  // Eigener Strom für Preise und Auslage. Was im Beutel war, ändert die Preise nie.
  function random(g) {
    g.rng = (Math.imul(1664525, g.rng) + 1013904223) >>> 0;
    return g.rng / 4294967296;
  }
  function offers(g) {
    const rng = { rng: (g.seed ^ Math.imul(g.level, 2654435761)) >>> 0 };
    const field = GM.layout(g.mode, g.level + 1, g.seed, g.shopVersion);
    const has = (...kinds) => field.some(o => kinds.includes(o.kind) || kinds.includes(o.cargo));
    const useful = {
      polish: has('diamond'), book: has('rock1', 'rock2'),
      clover: has('bag', 'box'), filter: has('martin'), insurance: has('carrot')
    };
    const pool = Object.keys(goods).filter(id => id !== 'dynamite' && useful[id] !== false);
    const stock = ['dynamite'];
    if (useful.filter) stock.push(pool.splice(pool.indexOf('filter'), 1)[0]);
    if (useful.insurance && g.level % 2 === 0) stock.push(pool.splice(pool.indexOf('insurance'), 1)[0]);
    while (stock.length < 4) stock.push(pool.splice(Math.floor(random(rng) * pool.length), 1)[0]);
    return stock.map(id => {
      const [name, base, description] = goods[id];
      const price = Math.round(base * (.85 + random(rng) * .3) * (g.mode === 'hard' ? 1.35 : 1) / 5) * 5;
      return { id, name, description, price, bought: false };
    });
  }
  function buy(g, id) {
    const offer = g.offers.find(o => o.id === id);
    if (g.status !== 'won' || !offer || offer.bought || offer.price > g.money) return false;
    offer.bought = true;
    g.money -= offer.price;
    if (id === 'dynamite') g.dynamite++;
    else g.pending[id] = true;
    emit(g, 'buy', id, { amount: -offer.price });
    return true;
  }
  function next(g) {
    if (g.status !== 'won') return null;
    return create(g.mode, g.level + 1, g.money, g.dynamite, g.seed, g.pending, g.shopVersion);
  }

  function create(mode = 'classic', level = 1, money = 0, dynamite = 2, seed = 1, upgrades = {}, layoutVersion = 2) {
    if (!modes.includes(mode) || !Number.isSafeInteger(level) || level < 1 ||
        (mode !== 'endless' && level > 25)) throw new RangeError('Unbekannte Schicht');
    seed >>>= 0;
    const practice = mode === 'practice';
    const time = practice ? Infinity : (mode === 'relaxed' ? 90 : 60) + (upgrades.watch ? 8 : 0);
    const g = {
      mode, level, world: mode === 'endless' ? 5 : Math.ceil(level / 5),
      money, dynamite: practice ? 9 : dynamite, target: goal(mode, level), nextTarget: goal(mode, level + 1),
      startMoney: money, time, elapsed: 0, carry: 0, seed, rng: (seed ^ Math.imul(99173, level)) >>> 0,
      status: 'playing', upgrades: { ...upgrades }, pending: {}, offers: [], events: [], chain: [],
      objects: GM.layout(mode, level, seed, layoutVersion), reaction: '', reactionTime: 0, warning: false,
      phase: -.55, period: periods[mode], shots: 0, catches: 0,
      claw: { state: 'PENDULUM', angle: 0, length: REST, x: X, y: Y + REST, open: 1,
        item: null, fuse: -1, age: 0, speed: 0 }
    };
    if (mode === 'endless') {
      g.layoutVersion = layoutVersion;
      g.shopVersion = 2;
      // Feste Schienenbreite auch nach einem Fang oder Laden mitten im Lauf.
      g.belts = [];
      for (const o of g.objects) {
        if (!o.belt) continue;
        let rail = g.belts.find(r => r.id === o.belt);
        if (!rail) {
          rail = { id: o.belt, left: 1200, right: 0, y: 0 };
          g.belts.push(rail);
        }
        rail.left = Math.min(rail.left, o.homeX - o.range - o.rx);
        rail.right = Math.max(rail.right, o.homeX + o.range + o.rx);
        rail.y = Math.max(rail.y, o.y + o.ry);
      }
    }
    aim(g);
    return g;
  }

  function exercise(id) {
    const objects = GM.exerciseLayout(id);
    const { world, time, target } = GM.exercises[id];
    const g = create('practice');
    Object.assign(g, { exercise: id, world, objects, time, target, dynamite: 0 });
    if (id === 'window') g.upgrades.filter = true;
    aim(g);
    return g;
  }

  function emit(g, type, kind = '', detail) {
    if (g.events.length >= 128) g.events.splice(0, 32);
    g.events.push({ type, x: g.claw.x, y: g.claw.y, kind, ...detail });
  }
  function drain(g) {
    const events = g.events;
    g.events = [];
    return events;
  }
  function react(g, kind) {
    g.reaction = kind;
    g.reactionTime = 1.2;
  }

  // Segment gegen Ellipse oder konvexen Umriss. Zeit des ersten Kontakts
  // zwischen 0 und 1, auch wenn die Greifspitze das Ziel ganz durchquert.
  function ellipse(x, y, dx, dy, rx, ry) {
    x /= rx; y /= ry; dx /= rx; dy /= ry;
    const a = dx * dx + dy * dy, b = x * dx + y * dy, d = x * x + y * y - 1;
    if (d <= 0) return 0;
    const det = b * b - a * d;
    if (a === 0 || b >= 0 || det < 0) return Infinity;
    const t = (-b - Math.sqrt(det)) / a;
    return t <= 1 ? t : Infinity;
  }
  function polygon(x, y, dx, dy, rx, ry, points) {
    let enter = 0, leave = 1;
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      const nx = (a[1] - b[1]) * ry, ny = (b[0] - a[0]) * rx;
      const dist = (x - a[0] * rx) * nx + (y - a[1] * ry) * ny + TIP * Math.hypot(nx, ny);
      const change = dx * nx + dy * ny;
      if (change > 0) enter = Math.max(enter, -dist / change);
      else if (change < 0) leave = Math.min(leave, -dist / change);
      else if (dist < 0) return Infinity;
      if (leave < enter) return Infinity;
    }
    return enter;
  }
  const crate = [[-1,-.77],[-.75,-1],[.75,-1],[1,-.77],[1,.77],[.75,1],[-.75,1],[-1,.77]];
  const boxKinds = ['can', 'premium', 'golden', 'dry', 'box', 'tnt', 'cart'];
  function contact(o, x, y, dx, dy) {
    const { kind, rx, ry } = o;
    if (Math.min(x, x + dx) > rx + TIP || Math.max(x, x + dx) < -rx - TIP ||
        Math.min(y, y + dy) > ry + TIP || Math.max(y, y + dy) < -ry - TIP) return Infinity;
    const hull = GM.hulls[kind] || (boxKinds.includes(kind) ? crate : null);
    if (hull) return polygon(x, y, dx, dy, rx, ry, hull);
    if (people.includes(kind)) {
      const head = ellipse(x, y + ry * .53, dx, dy, rx * .55 + TIP, ry * .46 + TIP);
      const suit = ellipse(x, y - ry * .33, dx, dy, rx * .89 + TIP, ry * .66 + TIP);
      return Math.min(head, suit);
    }
    return ellipse(x, y, dx, dy, rx + TIP, ry + TIP);
  }
  function firstHit(objects, x0, y0, x1, y1, moving = false) {
    let item = null, t = Infinity;
    for (const o of objects) {
      const ox = moving && o.range ? o.prevX : o.x;
      const hit = contact(o, x0 - ox, y0 - o.y, x1 - x0 - (o.x - ox), y1 - y0);
      if (hit < t) { item = o; t = hit; }
    }
    return item ? { item, t } : null;
  }
  function move(o) {
    o.prevX = o.x;
    if (o.pause > 0) { o.pause = Math.max(0, o.pause - STEP); return; }
    o.x += o.vx * STEP;
    if (Math.abs(o.x - o.homeX) >= o.range) {
      o.x = o.homeX + Math.sign(o.vx) * o.range;
      o.vx *= -1;
      o.pause = o.belt ? .25 : .18 + .08 * (o.id % 4);
    }
  }

  function transition(c, state) {
    c.state = state;
    c.age = 0;
  }
  function position(c, length) {
    c.length = length;
    c.x = X + Math.sin(c.angle) * length;
    c.y = Y + Math.cos(c.angle) * length;
  }
  function aim(g) {
    const c = g.claw;
    // Nahezu gleichförmig in der Mitte, weiches Abbremsen vor der Umkehr.
    c.angle = SWEEP * Math.asin(.96 * Math.sin(g.phase)) / Math.asin(.96);
    position(c, REST);
    g.warning = wouldCatchMartin(g);
  }
  function canFire(g) {
    return g.status === 'playing' && g.time > 0 && g.claw.state === 'PENDULUM' &&
      !(g.exercise === 'window' && g.shots);
  }
  // Nur die beweglichen Fundorte brauchen eigene Koordinaten. Der synchrone
  // Vorlauf endet beim ersten Kontakt, ohne Ereignisse oder einen Aufruf von aim.
  const preview = { objects: [], chain: [], claw: {} }, movers = [];
  function wouldCatchMartin(g) {
    if (!g.upgrades.filter || !canFire(g)) return false;
    const c = g.claw;
    // Ein freier Strahl, der schon an Martins Kontur vorbeigeht, kann ihn
    // auch mit fahrenden Hindernissen nicht erreichen.
    let possible = false;
    for (const o of g.objects) {
      if (o.kind !== 'martin') continue;
      const reach = limit(c) - c.length;
      if (o.range || contact(o, c.x - o.x, c.y - o.y,
          reach * Math.sin(c.angle), reach * Math.cos(c.angle)) !== Infinity) {
        possible = true;
        break;
      }
    }
    if (!possible) return false;

    const p = preview.claw;
    p.x = c.x; p.y = c.y; p.angle = c.angle; p.length = c.length;
    transition(p, 'LAUNCH');
    preview.objects.length = 0;
    let index = 0;
    for (const o of g.objects) {
      if (!o.range) preview.objects.push(o);
      else {
        const copy = movers[index++] ||= {};
        copy.belt = o.belt;
        preview.objects.push(Object.assign(copy, o));
      }
    }
    preview.chain.length = 0;
    for (const o of g.chain) preview.chain.push({ ...o });
    while (p.state === 'LAUNCH' || p.state === 'EXTENDING') {
      moveField(preview);
      const item = advanceShot(preview.objects, p);
      if (item) return item.kind === 'martin';
    }
    return false;
  }
  function fire(g) {
    const c = g.claw;
    if (!canFire(g)) return false;
    g.warning = false;
    g.shots++;
    transition(c, 'LAUNCH');
    emit(g, 'launch');
    return true;
  }
  function canBlast(g) {
    const c = g.claw;
    return g.status === 'playing' && g.dynamite > 0 && c.fuse < 0 && !!c.item &&
      c.item.kind !== 'carrot' && (c.state === 'GRABBING' || c.state === 'RETRACTING');
  }
  function blast(g) {
    if (!canBlast(g)) return false;
    g.dynamite--;
    g.claw.fuse = 0;
    g.claw.speed = 0;
    emit(g, 'dynamite', g.claw.item.kind);
    return true;
  }
  function remove(g, o) {
    g.objects.splice(g.objects.indexOf(o), 1);
  }
  function explode(g, o) {
    if (g.events) emit(g, 'explosion', 'tnt', { x: o.x, y: o.y });
    for (const victim of g.objects.slice()) {
      if (Math.hypot(victim.x - o.x, victim.y - o.y) > 155) continue;
      remove(g, victim);
      if (victim.kind === 'tnt') g.chain.push({ ...victim, timer: .115 });
      else if (g.events && living.includes(victim.kind)) emit(g, 'escape', victim.kind, { x: victim.x, y: victim.y });
    }
  }
  function moveField(g) {
    for (const o of g.objects) if (o.range) move(o);
    for (let i = g.chain.length - 1; i >= 0; i--) {
      if ((g.chain[i].timer -= STEP) <= 0) explode(g, g.chain.splice(i, 1)[0]);
    }
  }
  function limit(c) {
    return Math.min(580 / Math.abs(Math.sin(c.angle)), 572 / Math.cos(c.angle));
  }
  function advanceShot(objects, c) {
    c.age += STEP;
    if (c.state === 'LAUNCH') {
      if (c.age >= .04) transition(c, 'EXTENDING');
      return;
    }
    const edge = limit(c);
    const start = c.length, end = Math.min(edge, start + EXTEND * STEP);
    const x = c.x, y = c.y;
    position(c, end);
    const hit = firstHit(objects, x, y, c.x, c.y, true);
    if (hit) {
      position(c, start + (end - start) * hit.t);
      return hit.item;
    }
    if (end >= edge) transition(c, 'RETRACTING');
  }
  // Nur der echte Schuss liefert eine Rückmeldung. Vergleiche auf Höhe des
  // Maulwurfs beide Positionen zum selben Zeitpunkt, nie seine spätere Lage.
  function passage(g, x, y, c) {
    const mole = g.objects.find(o => o.kind === 'mole');
    if (!mole || mole.pause || y > mole.y || c.y < mole.y || y === c.y) return;
    const dx = mole.x - mole.prevX;
    if (!dx) return;
    const t = (mole.y - y) / (c.y - y);
    const gap = x - mole.prevX + t * (c.x - x - dx);
    if (Math.abs(gap) > mole.rx + TIP) g.passage = gap * dx > 0 ? 'ahead' : 'behind';
  }
  function extend(g, c) {
    const x = c.x, y = c.y;
    const o = advanceShot(g.objects, c);
    if (g.exercise === 'window' && o?.kind !== 'mole') passage(g, x, y, c);
    if (o) {
      remove(g, o);
      if (o.kind === 'tnt') {
        explode(g, o);
        transition(c, 'RETRACTING');
      } else {
        c.item = o;
        c.grabX = o.x;
        c.grabY = o.y;
        c.grabLength = c.length;
        transition(c, 'GRABBING');
        emit(g, 'grab', o.kind);
      }
    } else if (c.state === 'RETRACTING') {
      emit(g, 'miss');
    }
  }

  function carrot(g) {
    const covered = !!g.upgrades.insurance;
    const loss = covered || g.mode === 'practice' ? 0 : Math.min(2, g.time);
    g.time -= loss;
    if (covered) g.upgrades.insurance = false;
    react(g, 'carrot');
    emit(g, 'carrot', 'carrot', { amount: -loss, text: covered ? 'Versichert!' : loss ? '−2 s' : 'Rüebli!' });
  }

  const contents = ['coins', 'cash', 'jackpot', 'time', 'dynamite', 'power', 'diamond', 'golden', 'dry', 'carrot', 'picnic'];
  function unpack(g) {
    const possible = g.upgrades.clover ? ['jackpot', 'time', 'diamond', 'golden', 'power'] : contents;
    const reward = possible[Math.floor(random(g) * possible.length)];
    const rewards = {
      coins: [45, 'Kleingeld'], cash: [240, 'Zahltag'], jackpot: [1000, 'Jackpot!'],
      diamond: [g.upgrades.polish ? 900 : 600, 'Diamant'], golden: [750, 'Goldene Dose'],
      dry: [15, 'Trockenfutter'], picnic: [120, 'Martins Notburger'],
      time: [0, '+5 s'], dynamite: [0, '+1 Dynamit'], power: [0, 'Krafttrunk!'], carrot: [0, 'Rüebli!']
    };
    if (reward === 'time') {
      if (g.time > 0 && Number.isFinite(g.time)) g.time += 5;
      else rewards.time = [150, 'Zeitguthaben'];
    }
    if (reward === 'dynamite') g.dynamite++;
    if (reward === 'power') {
      if (g.upgrades.power) rewards.power = [150, 'Pfand zurück'];
      else g.upgrades.power = true;
    }
    const [amount, text] = rewards[reward];
    emit(g, 'open', g.claw.item.kind, { reward, amount, text });
    if (reward === 'carrot') carrot(g);
    return { amount, reaction: reward };
  }
  function deliver(g, o) {
    if (g.exercise) g.lastCatch = o.kind;
    let amount = o.value, reaction = o.kind;
    if (packages.includes(o.kind)) ({ amount, reaction } = unpack(g));
    if (g.upgrades.polish && (o.kind === 'diamond' || o.cargo === 'diamond')) amount = 900;
    if (g.upgrades.book && o.kind === 'rock1') amount = 160;
    if (g.upgrades.book && o.kind === 'rock2') amount = 320;
    if (o.kind === 'lara') {
      if (!g.upgrades.winch && random(g) < .5) {
        g.upgrades.winch = true;
        emit(g, 'bonus', o.kind, { text: 'Winde repariert! +20 %' });
      } else {
        g.dynamite++;
        emit(g, 'bonus', o.kind, { text: 'Lara schenkt dir Dynamit!' });
      }
    }
    if (o.kind === 'martin' && random(g) < .22) {
      amount += 120;
      emit(g, 'bonus', o.kind, { text: 'Davon 120 CHF für Martins Burger!' });
    }
    if (o.kind === 'diana' && random(g) < .5) {
      amount += 100;
      emit(g, 'bonus', o.kind, { text: 'Inkl. 100 CHF Trinkgeld von Diana!' });
    }
    g.catches++;
    react(g, reaction);
    emit(g, 'deliver', o.kind, { amount });
    const reachesGoal = g.money < g.target && g.money + amount >= g.target;
    g.money += amount;
    if (reachesGoal) emit(g, 'goal');
  }
  // Erst greifen, dann den Gurt straffen. Zeichnung und Last folgen derselben
  // Kurve innerhalb der vorhandenen 140 ms.
  function tension(open) {
    const t = Math.max(0, 1 - open / .45);
    return t * t * (3 - 2 * t);
  }
  function hook(c, progress) {
    const o = c.item;
    // Ein am Rand gepackter Brocken behält seinen Versatz zur Spitze.
    // Menschen steigen in den Gurt, alte Spielstände behalten ihre Aufhängung.
    if (c.grabLength !== undefined && !living.includes(o.kind)) {
      const travel = c.length - c.grabLength;
      o.x = c.grabX + travel * Math.sin(c.angle);
      o.y = c.grabY + travel * Math.cos(c.angle);
      return;
    }
    const drop = o.ry * (people.includes(o.kind) ? .95 : .7);
    o.x = c.grabX + (c.x - c.grabX) * progress;
    o.y = c.grabY + (c.y + drop - c.grabY) * progress;
  }

  function advanceClaw(g) {
    const c = g.claw;
    if (c.state === 'LAUNCH' || c.state === 'EXTENDING') return extend(g, c);
    c.age += STEP;
    if (c.fuse >= 0) {
      c.fuse = Math.min(1, c.fuse + STEP / .35);
      if (c.fuse >= 1) {
        const o = c.item;
        emit(g, living.includes(o.kind) ? 'escape' : 'explosion', o.kind, { x: o.x, y: o.y });
        c.item = null;
        c.fuse = -1;
        c.open = 1;
        transition(c, 'RETRACTING');
      }
      return;
    }
    switch (c.state) {
      case 'PENDULUM': {
        const previous = g.phase;
        g.phase = (g.phase + STEP * TAU / g.period) % TAU;
        if (Math.cos(previous) * Math.cos(g.phase) < 0) emit(g, 'swing');
        aim(g);
        break;
      }
      case 'GRABBING': {
        const close = Math.min(1, c.age / .14);
        c.open = 1 - close;
        hook(c, tension(c.open));
        if (close >= 1) {
          if (c.item.kind === 'carrot') {
            carrot(g);
            c.item = null;
            c.open = 1;
          }
          transition(c, 'RETRACTING');
          emit(g, 'retract', c.item?.kind);
        }
        break;
      }
      case 'RETRACTING': {
        const boost = (g.upgrades.power ? 1.45 : 1) * (g.upgrades.winch ? 1.2 : 1) * (g.upgrades.energy ? 2 : 1);
        c.speed = 410 * boost / (c.item?.pull || .7);
        const stop = c.item ? 27 : REST;
        position(c, Math.max(stop, c.length - c.speed * STEP));
        if (c.item) hook(c, 1);
        if (c.length === stop) {
          c.speed = 0;
          transition(c, c.item ? 'DELIVERING' : 'RETURNING');
        }
        break;
      }
      case 'DELIVERING': {
        const duration = packages.includes(c.item.kind) ? .37 : .18;
        const fraction = Math.min(1, c.age / duration);
        c.open = fraction;
        hook(c, 1);
        c.item.x -= (c.item.x - c.x) * fraction;
        c.item.y -= (c.item.y - Y) * fraction;
        if (fraction >= 1) {
          deliver(g, c.item);
          c.item = null;
          transition(c, 'RETURNING');
        }
        break;
      }
      case 'RETURNING':
        position(c, Math.min(REST, c.length + STEP * 400));
        if (c.age >= .12 && c.length === REST) {
          transition(c, 'PENDULUM');
          g.warning = wouldCatchMartin(g);
        }
        break;
    }
  }

  function finish(g) {
    g.status = g.money < g.target ? 'lost' : g.level === 25 && g.mode !== 'endless' ? 'complete' : 'won';
    if (g.status === 'won') g.offers = offers(g);
    emit(g, g.status, '', { amount: g.money - g.startMoney });
  }
  function tick(g) {
    const previous = Math.ceil(g.time);
    g.time = g.time <= STEP + 1e-9 ? 0 : g.time - STEP;
    g.elapsed += STEP;
    if (g.upgrades.energy && g.elapsed >= 20 - 1e-9) g.upgrades.energy = false;
    g.reactionTime = Math.max(0, g.reactionTime - STEP);
    if (!g.reactionTime) g.reaction = '';
    moveField(g);
    advanceClaw(g);
    const now = Math.ceil(g.time);
    if (now < previous && now > 0 && now <= 10) emit(g, 'tick', '', { amount: now });
    if (g.claw.state === 'PENDULUM' && !g.chain.length) {
      if (g.exercise) {
        const windowShot = g.exercise === 'window';
        if (windowShot ? g.shots : !g.time || g.money >= g.target) {
          g.success = windowShot ? g.lastCatch === 'mole' : g.money >= g.target;
          g.status = 'practiced';
          g.warning = false;
        }
      } else if (g.mode === 'practice') {
        if (!g.objects.length) {
          g.objects = GM.layout('practice', 1, g.seed);
          g.dynamite = 9;
        }
      } else if (!g.time || !g.objects.length) finish(g);
    }
  }
  function step(g, dt) {
    if (g.status !== 'playing' || !(dt > 0) || !Number.isFinite(dt)) return;
    g.carry += dt;
    while (g.carry >= STEP - 1e-10 && g.status === 'playing') {
      g.carry = Math.max(0, g.carry - STEP);
      tick(g);
    }
    if (g.status !== 'playing' || g.carry < 1e-10) g.carry = 0;
  }

  // JSON enthält nur die veränderlichen Daten. Preise, Konturen, Fundwerte
  // und Modusregeln werden aus dem geprüften Level neu aufgebaut.
  function save(g) {
    if (g.exercise) return null;
    const { mode, level, startMoney, money, dynamite, seed, rng, time, elapsed, carry, status,
      phase, upgrades, shots, catches, reaction, reactionTime } = g;
    function compact(o) {
      return { id: o.id, x: o.x, y: o.y, vx: o.vx, pause: o.pause, timer: o.timer };
    }
    return {
      version: 1, mode, level, startMoney, money, dynamite, seed, rng, time: time === Infinity ? null : time,
      elapsed, carry, status, phase, upgrades: { ...upgrades }, shots, catches, reaction, reactionTime,
      ...(mode === 'endless' && { layoutVersion: g.layoutVersion, shopVersion: g.shopVersion }),
      bought: g.offers.filter(o => o.bought).map(o => o.id),
      objects: g.objects.map(compact), chain: g.chain.map(compact),
      claw: { ...g.claw, item: g.claw.item ? compact(g.claw.item) : null }
    };
  }

  function restore(data) {
    const number = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
    const uint = (v, hi = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(v) && v >= 0 && v <= hi;
    if (!data || data.version !== 1 || !modes.includes(data.mode) || !uint(data.level, 1e8) || !data.level ||
        (data.mode !== 'endless' && data.level > 25) || !uint(data.seed, 4294967295) || !uint(data.rng, 4294967295) ||
        !uint(data.money) || !uint(data.startMoney) || !uint(data.dynamite) || !uint(data.shots) ||
        !uint(data.catches, data.shots) || !number(data.elapsed, 0, 1e9) || !number(data.carry, 0, STEP) ||
        !number(data.phase, -.56, TAU) || !number(data.reactionTime, 0, 1.2) ||
        typeof data.reaction !== 'string' || !(data.reaction === '' || Object.hasOwn(GM.items, data.reaction) || contents.includes(data.reaction)) ||
        !['playing', 'lost', 'won', 'complete'].includes(data.status) ||
        !Array.isArray(data.objects) || !Array.isArray(data.chain) || !Array.isArray(data.bought) ||
        !data.upgrades || typeof data.upgrades !== 'object' || Array.isArray(data.upgrades) ||
        !Object.entries(data.upgrades).every(([id, value]) => Object.hasOwn(goods, id) && typeof value === 'boolean') ||
        (data.mode === 'practice' ? data.time !== null || data.status !== 'playing' : !number(data.time, 0, 240))) return null;
    // Alte Fänge und TNT-Ketten behalten ihre Objekt-IDs. Bei einem bereits
    // geöffneten Laden gilt auch noch die alte Folgeschicht samt passender Ware.
    const legacy = data.mode === 'endless' && data.layoutVersion === undefined;
    const layoutVersion = legacy ? 1 : data.layoutVersion;
    const shopVersion = legacy && data.status === 'won' ? 1 : legacy ? 2 : data.shopVersion;
    if (data.mode === 'endless' && (![1, 2].includes(layoutVersion) || ![1, 2].includes(shopVersion))) return null;
    const g = create(data.mode, data.level, data.startMoney, data.dynamite, data.seed, data.upgrades, layoutVersion);
    if (data.mode === 'endless') g.shopVersion = shopVersion;
    const c = data.claw;
    if (!c || !['PENDULUM', 'LAUNCH', 'EXTENDING', 'GRABBING', 'RETRACTING', 'DELIVERING', 'RETURNING'].includes(c.state) ||
        !number(c.angle, -SWEEP, SWEEP) || !number(c.length, 27, 850) || !number(c.speed, 0, 2500) ||
        !number(c.age, 0, 1e9) || !number(c.open, 0, 1) || !(c.fuse === -1 || number(c.fuse, 0, 1)) ||
        (c.fuse >= 0 && !c.item) || (data.status !== 'playing' && c.state !== 'PENDULUM') ||
        (c.item && !['GRABBING', 'RETRACTING', 'DELIVERING'].includes(c.state)) ||
        (!c.item && ['GRABBING', 'DELIVERING'].includes(c.state)) ||
        (c.grabLength !== undefined && !number(c.grabLength, REST, 850)) ||
        (c.item && (!number(c.grabX, 0, 1200) || !number(c.grabY, 0, 760)))) return null;

    const field = g.objects;
    const used = new Set();
    function read(o, hanging, chain) {
      if (!o || !uint(o.id, field.length - 1) || used.has(o.id)) return null;
      const base = field[o.id];
      if (!number(o.x, 0, 1200) || !number(o.y, 0, 760) || !number(o.pause, 0, .5) ||
          !Number.isFinite(o.vx) || Math.abs(o.vx) !== Math.abs(base.vx) ||
          (!hanging && (Math.abs(o.x - base.homeX) > base.range || o.y !== base.y)) ||
          (chain && (base.kind !== 'tnt' || !number(o.timer, 0, .115))) || (hanging && base.kind === 'tnt')) return null;
      used.add(o.id);
      return { ...base, x: o.x, y: o.y, vx: o.vx, pause: o.pause, ...(chain ? { timer: o.timer } : {}) };
    }
    if (data.objects.length + data.chain.length > field.length) return null;
    g.objects = data.objects.map(o => read(o, false, false));
    g.chain = data.chain.map(o => read(o, false, true));
    const item = c.item ? read(c.item, true, false) : null;
    if (g.objects.includes(null) || g.chain.includes(null) || (c.item && !item)) return null;
    Object.assign(g.claw, { state: c.state, angle: c.angle, age: c.age, open: c.open, speed: c.fuse >= 0 ? 0 : c.speed,
      fuse: c.fuse, item, grabX: c.grabX, grabY: c.grabY, grabLength: c.grabLength });
    position(g.claw, c.length);
    for (const key of ['money', 'dynamite', 'rng', 'elapsed', 'carry', 'status', 'phase', 'shots', 'catches', 'reaction', 'reactionTime']) {
      g[key] = data[key];
    }
    if (g.mode !== 'practice') g.time = data.time;
    if (c.state === 'PENDULUM') aim(g);
    else g.warning = false;
    if (g.status === 'won') {
      if (g.level === 25 && g.mode !== 'endless') return null;
      g.offers = offers(g);
      for (const id of data.bought) {
        const offer = g.offers.find(o => o.id === id);
        if (!offer || offer.bought) return null;
        offer.bought = true;
        if (id !== 'dynamite') g.pending[id] = true;
      }
      if (g.money + g.offers.reduce((sum, o) => sum + (o.bought ? o.price : 0), 0) < g.target) return null;
    } else if (data.bought.length || (g.status === 'lost' && g.money >= g.target) ||
        (g.status === 'complete' && (g.level !== 25 || g.mode === 'endless' || g.money < g.target))) return null;
    return g;
  }

  Object.assign(GM, { create, exercise, fire, canBlast, blast, step, drain, buy, next, goal, firstHit, wouldCatchMartin,
    tension, turn: length => (REST - length) / 26, save, restore, upgradeNames });
  if (typeof module !== 'undefined' && module.exports) module.exports = GM;
})(typeof module !== 'undefined' && module.exports ? (require('./levels.js'), globalThis.GM) : globalThis.GM);
