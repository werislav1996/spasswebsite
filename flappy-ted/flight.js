/* Fixed-step flight model. Distances in world pixels, time in seconds.
   The camera follows Ted. A gate at x = 0 is directly over him. */
const Flight = (() => {
  'use strict';
  const H = 720,
    STEP = 1 / 120,
    FLAP = -360,
    GRAVITY = 1190,
    TERMINAL = 545;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const worlds = [
    'Das Wohnzimmer',
    'Martins Küche',
    'Die Stadt',
    'Die Schweizer Alpen',
    'Das Gewitter',
    'Der Flughafen',
    'Der Weltraum',
    'Teds Traum',
  ];
  const modes = { classic: 'Klassisch', campaign: 'Kampagne', chaos: 'Chaos', training: 'Training' };
  const powers = ['Katzenminze', 'Feder', 'Luftballon', 'Goldener Fisch', 'Propellerhut', 'Seifenblase'];

  // Each digit is a deliberately placed gate, from ceiling (1) to floor (7).
  // The level specifies the flight line, opening, speed, spacing and special rule.
  // prettier-ignore
  const levels = [
    ['Sofastart',         '444344',           258,175,330],
    ['Über den Kissen',   '4332345',          248,180,320],
    ['Lesestunde',        '45564334',         242,184,310],
    ['Licht aus!',        '432346554',        236,190,305],
    ['Frühstücksflug',    '43565432',         238,190,310],
    ['Pommes im Anflug',  '453235654',        234,193,307,'bob'],
    ['Doppelburger',      '4322356654',       228,198,302],
    ['Küchenschluss',     '4432134564',       226,202,305,'bob'],
    ['Dachterrasse',      '432123454',        224,200,305],
    ['Wäschetag',         '4565654323',       228,202,300,'bob'],
    ['Fenster zu!',       '4234532454',       230,205,305,'shutters'],
    ['Hoch hinaus',       '46543212434',      221,208,305,'shutters'],
    ['Gondelfahrt',       '4323345654',       225,205,300,'bob'],
    ['Im Tiefschnee',     '4567654354',       220,208,305,'snow'],
    ['Föhn im Fell',      '43213456532',      224,210,300,'wind'],
    ['Gipfelstürmer',     '453212345674',     216,211,305,'snow'],
    ['Wolkenbruch',       '4356543234',       226,207,307,'wind'],
    ['Gelber Alarm',      '44323456543',      238,213,305,'bolt'],
    ['Seitenwind',        '464532123454',     220,215,300,'wind'],
    ['Donnerkater',       '4321356765423',    230,216,305,'storm'],
    ['Gepäckausgabe',     '45676453234',      216,214,295,'bob'],
    ['Letzter Aufruf',    '432123456654',     210,221,285],
    ['Rollfeld',          '454323456534',     217,224,286,'shutters'],
    ['Startfreigabe',     '46543212456754',   210,228,292,'wind'],
    ['Mondspaziergang',   '43223456654',      224,210,312,'orbit'],
    ['Satellitenslalom',  '453244565434',     216,216,304,'satellite'],
    ['Sternenstaub',      '4654321234564',    211,218,310,'orbit'],
    ['Rückkehr zur Erde', '42123456543234',   207,222,304,'orbit'],
    ['Wolke sieben',      '4356765432123',    212,222,300,'bob'],
    ['Fischli-Regen',     '45432123565434',   207,225,295,'wind'],
    ['Wollknäuelwalzer',  '432345654321234',  208,228,292,'shutters'],
    ['Noch fünf Minuten', '4532123456765434', 201,232,296,'dream']
  ].map(([name,route,gap,speed,spacing,rule='calm'],i) =>
    ({name,route,gap,speed,spacing,rule,world:Math.floor(i/4),number:i+1}));

  const weather = [
    ['Rückenwind', 32, 1],
    ['Gegenwind', -27, 1],
    ['Mondbauch', 0, 0.72],
    ['Schweres Frühstück', 0, 1.19],
    ['Aufwind', 15, 0.87],
    ['Föhnsturm', -15, 1.09],
  ];
  const gear = [
    ['Pilotenbrille', '3 Punkte in einer Runde', (s) => Math.max(...Object.values(s.best)) >= 3],
    ['Superheldenumhang', '50 Flügelschläge', (s) => s.flaps >= 50],
    ['Propellerhut', '5 Extras einsammeln', (s) => s.items >= 5],
    ['Krone', '15 Punkte in Klassisch', (s) => s.best.classic >= 15],
    ['General-Ted-Helm', '8 Level schaffen', (s) => s.done.length >= 8],
    ['Astronautenhelm', 'Im Weltraum gewinnen', (s) => s.done.some((i) => i >= 24 && i < 28)],
    ['Fledermausflügel', '10 Fehlversuche', (s) => s.fails >= 10],
    ['Goldene Engelsflügel', 'Alle 32 Level schaffen', (s) => s.done.length === 32],
    ['Schweizer Fahne', 'In den Alpen gewinnen', (s) => s.done.some((i) => i >= 12 && i < 16)],
    ['Schlafmütze', '1 km fliegen', (s) => s.meters >= 1000],
  ];

  function profile(raw = {}) {
    const n = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
    const s = {
      best: {},
      done: [],
      gear: -1,
      sound: raw?.sound !== false,
      guide: raw?.guide !== false,
      comments: raw?.comments !== false,
      motion: raw?.motion !== false,
    };
    for (const mode in modes) s.best[mode] = Math.floor(n(raw?.best?.[mode]));
    for (const key of ['meters', 'flaps', 'fails', 'items', 'close', 'gates']) s[key] = n(raw?.[key]);
    if (Array.isArray(raw?.done)) s.done = [...new Set(raw.done.filter((i) => Number.isInteger(i) && levels[i]))];
    if (Number.isInteger(raw?.gear) && gear[raw.gear]?.[2](s)) s.gear = raw.gear;
    return s;
  }

  // Obstacles share a physical cross-section with the renderer. The cord or
  // structure behind each cap is narrower. Decorative fringe is always safe.
  const stem = [6, 43, 8, 40, 37, 34, 6, 38, 42, 42, 38, 33, 7, 38, 38, 40];
  const heights = [110, 87, 114, 94, 87, 82, 96, 91, 93, 88, 104, 79, 84, 96, 100, 96];
  const cap = [39, 46, 32, 45, 46, 44, 37, 42, 42, 42, 32, 46, 45, 43, 38, 43];
  const body = [
    [-12, 1, 22],
    [15, -6, 17],
  ];
  // Half-width of the silhouette at the lip, followed by the depth at which
  // the obstacle reaches full width. E.g. the chalet roof and lightning tip
  // must not collide in the transparent corners of their sprite.
  const lip = [
    [33, 6],
    [44, 3],
    [18, 13],
    [28, 10],
    [32, 9],
    [31, 15],
    [31, 8],
    [9, 32],
    [9, 32],
    [26, 13],
    [13, 24],
    [43, 5],
    [13, 19],
    [26, 10],
    [35, 6],
    [21, 13],
  ];
  const radius = 42;
  function limits(g) {
    return [g.y - g.gap / 2, g.y + g.gap / 2];
  }
  function clearance(y, g, angle = 0) {
    const [lowerTop, bottom] = limits(g);
    const top = g.orbit ? g.orbit.top : lowerTop;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    let space = Infinity;
    for (const [x0, y0, r] of body) {
      const dx = Math.abs(x0 * c - y0 * s - g.x),
        cy = y + x0 * s + y0 * c;
      if (g.orbit) {
        const edge = Math.max(0, dx - g.orbit.width/2);
        space = Math.min(space, Math.hypot(edge, Math.max(0,g.orbit.bottom-cy,cy-lowerTop))-r);
      }
      for (let side = 0; side < 2; side++) {
        const id = side ? g.lower : g.upper;
        const dy = side ? bottom - cy : cy - top;
        // Signed gap to the closest point on either solid part.
        const dist = (w, start, end = Infinity) =>
          Math.hypot(Math.max(0, dx - w), Math.max(0, dy + start, -dy - end)) - r;
        const [tip, depth] = lip[id];
        const back = Math.min(heights[id] - 5, id === 0 ? 51 : id === 2 ? 67 : heights[id]);
        space = Math.min(space, dist(tip, 0, depth), dist(cap[id], depth, back), dist(stem[id], back));
      }
    }
    return space;
  }
  function make(mode = 'classic', level = 0, rng = Math.random) {
    const plan = mode === 'campaign' ? levels[level] : null;
    const training = mode === 'training',
      chaos = mode === 'chaos';
    const f = {
      mode,
      level,
      plan,
      rng,
      world: plan?.world ?? (chaos ? 7 : -1),
      t: 0,
      y: H / 2,
      vy: 0,
      angle: 0,
      state: 'ready',
      gates: [],
      count: 0,
      lastY: H / 2,
      score: 0,
      passed: 0,
      meters: 0,
      flaps: 0,
      fails: 0,
      items: 0,
      close: 0,
      events: [],
      lastFlap: -1,
      safe: 0,
      shield: false,
      boost: 0,
      light: 0,
      bubble: 0,
      auto: 0,
      weather: -1,
      gravity: GRAVITY,
      velocity: 0,
      speed: plan?.speed ?? (training ? 148 : chaos ? 208 : 214),
      spacing: plan?.spacing ?? (training ? 325 : chaos ? 330 : 309),
      gap: plan?.gap ?? (training ? 282 : chaos ? 226 : 194),
      rule: plan?.rule ?? (chaos ? 'chaos' : 'calm'),
    };
    fill(f);
    return f;
  }
  function fill(f) {
    let x = f.gates.length ? f.gates.at(-1).x + f.spacing : 425;
    while (x < 2000 && (!f.plan || f.count < f.plan.route.length)) {
      const i = f.count++,
        chaos = f.mode === 'chaos';
      // Leave extra room for the 60 px relative motion of two chaos gates.
      const delta = i === 0 ? 55 : chaos ? 102 : 132;
      const base = f.plan
        ? 360 + (Number(f.plan.route[i]) - 4) * 56
        : clamp(f.lastY + (f.rng() * 2 - 1) * delta, 176, 544);
      const theme = chaos ? Math.floor(f.rng() * 8) : Math.max(f.world, 0);
      const swap = theme === 2 || theme === 5;
      const pickup = chaos && i % 2 === 0 ? Math.floor(f.rng() * 6) : -1;
      f.gates.push({
        i,
        base,
        x,
        y: base,
        gap: f.gap,
        passed: false,
        hit: false,
        near: Infinity,
        orbit: f.rule === 'satellite' && i>=6 && i<=8
          ? {top:base-324, bottom:base-156, width:84, crossed:false} : null,
        pickup,
        upper: 2 * theme + Number(swap),
        lower: 2 * theme + Number(!swap),
        warn: false,
        strike: false,
      });
      f.lastY = base;
      x += f.spacing;
    }
  }
  function flap(f) {
    if (!['ready', 'flying'].includes(f.state) || f.auto > 0) return false;
    f.state = 'flying';
    f.vy = FLAP;
    f.flaps++;
    f.lastFlap = f.t;
    f.events.push('flap');
    return true;
  }
  function pickup(f, id) {
    f.items++;
    if (id === 0) f.boost = 3.5;
    if (id === 1) f.light = 4;
    if (id === 2) f.shield = true;
    if (id === 3) f.score += 3;
    if (id === 4) f.auto = 3.6;
    if (id === 5) f.bubble = 5;
    f.events.push('item' + id);
  }
  function conditions(f) {
    const period = Math.floor(f.t / 5);
    let wind = 0,
      gravity = 1;
    if (f.rule === 'chaos') {
      if (f.weather !== period) {
        f.weather = period;
        f.events.push('weather');
      }
      [, wind, gravity] = weather[period % weather.length];
    } else if (f.rule === 'orbit') gravity = 0.78;
    else if (['storm', 'wind', 'dream'].includes(f.rule)) {
      wind = 23 * Math.sin(f.t * 1.7);
      gravity = 1 + 0.1 * Math.cos(f.t * 1.7);
    }
    f.velocity = f.speed + wind + (f.boost > 0 ? 50 : 0);
    f.gravity = GRAVITY * Math.max(0.67, gravity * (f.light > 0 ? 0.74 : 1));
  }
  function moveGate(f, g, d) {
    g.x -= d;
    const wave = Math.sin(f.t * 2.25 + g.i * 2);
    const rule = f.rule;
    if (g.orbit) {
      const drift = 18*Math.sin(f.t*2.65 + g.i*1.25);
      g.orbit.top = g.base - 324 + drift;
      g.orbit.bottom = g.base - 156 + drift;
    }
    if (['bob', 'snow', 'orbit', 'chaos', 'dream','satellite'].includes(rule))
      g.y = g.base + wave * (rule === 'chaos' ? 30 : 17);
    if (rule === 'shutters' || rule === 'dream' || (rule === 'chaos' && g.i % 2)) g.gap = f.gap - 12 * (1 + wave);
    if ((rule === 'bolt' || rule === 'storm') && g.i % 2 === 1) {
      g.warn = g.x > 115 && g.x < 385;
      if (g.x <= 115 && !g.strike) {
        g.strike = true;
        g.gap -= 28;
        g.y += 14;
        f.events.push('bolt');
      }
    }
  }
  function impact(f, g) {
    if (f.safe > 0) return;
    const protectedHit = f.bubble > 0 || f.shield || f.auto > 0;
    if (f.mode === 'training' || protectedHit) {
      if (!protectedHit) {
        f.fails++;
        f.events.push('miss');
        if (g) g.hit = true;
      } else {
        if (f.bubble <= 0 && f.auto <= 0) f.shield = false;
        f.events.push('save');
      }
      f.safe = 0.72;
      f.y = g?.y ?? clamp(f.y, 140, H - 140);
      f.vy = -110;
      return;
    }
    f.state = 'crash';
    f.fails++;
    f.events.push('crash');
  }
  function step(f) {
    if (f.state !== 'flying') return;
    f.t += STEP;
    for (const k of ['boost', 'bubble', 'auto', 'light', 'safe']) f[k] = Math.max(0, f[k] - STEP);
    conditions(f);
    const d = f.velocity * STEP;
    f.meters += d / 13;
    for (const g of f.gates) moveGate(f, g, d);
    if (f.auto > 0) {
      const next = f.gates.find((g) => g.x >= -62);
      f.vy = clamp((next.y - f.y) * 5, -330, 330);
    } else f.vy = Math.min(TERMINAL, f.vy + f.gravity * STEP);
    f.y += f.vy * STEP;
    f.angle += (clamp(f.vy * 0.00096, -0.34, 0.5) - f.angle) * 0.115;
    if (f.y < 23 || f.y > H - 23) {
      impact(f, null);
      f.y = clamp(f.y, 23, H - 23);
    }
    for (const g of f.gates) {
      if (f.state !== 'flying' || g.passed) continue;
      if (g.pickup >= 0 && Math.hypot(g.x - f.spacing * 0.42, g.y - f.y) < 52) {
        pickup(f, g.pickup);
        g.pickup = -1;
      }
      if (Math.abs(g.x) < 90) {
        const space = clearance(f.y, g, f.angle);
        if (space <= 0) {
          if (f.mode === 'training') g.hit = true;
          impact(f, g);
          if (f.state !== 'flying') return;
        }
        if (g.orbit && g.x<=0 && f.y < g.orbit.bottom) g.orbit.crossed = true;
        if (Math.abs(g.x) < 35) g.near = Math.min(g.near, space);
      }
      if (g.x < -radius - 6 - Math.max(cap[g.upper], cap[g.lower], stem[g.upper], stem[g.lower])) {
        g.passed = true;
        if (!g.hit) {
          f.score++;
          f.passed++;
          if (g.orbit?.crossed) pickup(f,3);
          const close = g.near > 0 && g.near < 12;
          if (close) f.close++;
          f.events.push(close ? 'near' : 'point');
        }
        if (f.plan && f.passed === f.plan.route.length) {
          f.state = 'won';
          f.events.push('won');
        }
      }
    }
    if (f.gates[0]?.x < -700) f.gates.shift();
    fill(f);
  }
  function advance(f, elapsed) {
    f.acc = (f.acc || 0) + elapsed;
    while (f.acc + 1e-10 >= STEP) {
      step(f);
      f.acc -= STEP;
    }
  }
  return {
    H,
    STEP,
    FLAP,
    GRAVITY,
    TERMINAL,
    clamp,
    worlds,
    modes,
    powers,
    levels,
    gear,
    weather,
    profile,
    limits,
    stem,
    cap,
    heights,
    clearance,
    make,
    flap,
    pickup,
    step,
    advance,
  };
})();
if (typeof module !== 'undefined') module.exports = Flight;
