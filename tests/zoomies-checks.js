/* Shared by Node and Chromium. Drive via inputs. Exercise the normal reset
   and damage handlers directly in the dedicated checkpoint and shield checks. */
(() => {
  const Z = globalThis.Zoomies;
  function check(condition, message) {
    if (!condition) throw Error(message);
  }
  function checks(draw) {
    let count = 0,
      attempts = 0,
      loops = 0,
      checkpoints = 0,
      damageRuns = 0,
      surfaces = 0,
      routes = 0,
      gain = 0,
      bosses = 0,
      boosters = 0,
      flights = 0,
      prizes = 0;
    function ok(condition, message) {
      check(condition, message);
      count++;
    }
    function run(type, n, keys, len, mat) {
      const { track, p } = Z.lab(type, mat, len),
        ev = [],
        log = [],
        cam = {};
      for (let i = 0; i < n; i++) {
        Z.move(p, keys(i, p), track, (e) => ev.push(e));
        Z.camera(p, cam, Z.DT, 16 / 9);
        log.push({ x: p.x, y: p.y, v: p.v, tx: p.tx, ty: p.ty, rail: p.rail?.kind, cx: cam.x, cy: cam.y });
      }
      return { p, ev, log };
    }
    const right = () => ({ dir: 1 });
    const a = run('flat', 210, (i) => ({ dir: i < 149 ? 1 : -1 })).log;
    ok(a[0].v > 0 && a[0].v < 10 && a[80].v > a[50].v && a[130].v === 960, 'acceleration / speed');
    ok(a[150].v > 0 && a[150].v < a[149].v && a.at(-1).v < 50, 'braking');
    const coast = (mat) => run('flat', 266, (i) => (i < 211 ? right() : {}), 3200, mat).p.v;
    ok(coast('ice') > coast('carpet') + 100, 'friction');
    const motion = run('slope', 300, (i) => ({ dir: 1, dash: i === 180 })).log;
    ok(motion[255].v > motion[218].v + 150 && motion[287].v < motion[255].v, 'gravity along slope');
    const rolling = run('slope', 300, (i) => ({ dir: 1, dash: i === 180, down: i > 215 })).log;
    ok(
      rolling[240].v > motion[240].v + 50 && rolling[298].v > motion[298].v + 30,
      'rolling carries momentum over crest',
    );
    const leap = (start) => {
      const log = run('flat', start + 115, (i) => ({ dir: 1, jump: i >= start }), 4000).log;
      return log.slice(start + 10).find((p) => p.rail).x - log[start].x;
    };
    ok(leap(145) > leap(25) + 240, 'jump distance depends on takeoff speed');
    const jump = (n) => run('flat', 180, (i) => ({ dir: 1, jump: i >= 60 && i < 60 + n })).log;
    const high = jump(80),
      short = jump(6);
    ok(
      Math.min(...high.map((e) => e.y)) < Math.min(...short.map((e) => e.y)) - 60 &&
        high[170].rail === 'floor',
      'jump cut + landing',
    );
    const ramp = run('slope', 296, (i) => ({ dir: 1, jump: i >= 287 })).p;
    ok(!ramp.rail && ramp.vy < -710, 'tangent launch');
    const sprint = run('flat', 105, (i) => ({ down: i < 97, jump: i < 97 })).p;
    ok(sprint.v > 1200 && sprint.x > 110, 'charged sprint');
    const wall = run('wall', 290, right, 840);
    ok(
      wall.ev.includes('wall') && wall.log.some((e) => Math.abs(e.tx) < 0.01 && e.ty < -0.99),
      'vertical wall',
    );
    for (const len of [180, 325, 450, 800, 1320]) {
      const { ev, log } = run('loop', len < 500 ? 240 : 350, right, len);
      if (len < 500)
        ok(ev.includes('fall') && ev.includes('land') && !ev.includes('loop'), 'missed loop ' + len);
      else ok(ev.includes('loop') && log.some((e) => e.tx < -0.99 && e.rail === 'loop'), 'loop crown ' + len);
      ok(
        log
          .slice(1)
          .every(
            (e, i) =>
              Math.abs(e.x - log[i].x) < 14 &&
              Math.abs(e.cx - log[i].cx) < 20 &&
              Math.abs(e.cy - log[i].cy) < 16,
          ),
        'no jumps in motion / camera',
      );
    }
    const block = run('block', 320, (i) => ({ dir: 1, dash: i === 180 }));
    ok(block.ev.includes('bump') && block.p.x <= 1384.01 && block.log[195].v >= 1200, '3 pixel wall');
    const rates = [24, 30, 60, 90, 120, 144].map((fps) => {
      const m = new Z.Race(Z.levels[0]),
        clock = new Z.Clock();
      for (let i = 0; i < fps * 14; i++) clock.advance(1 / fps, () => m.tick(Z.steering(m, 1)));
      return [m.frame, m.p.x, m.p.y, m.meter, m.fish, m.stats.loops];
    });
    ok(
      rates.every((v) => v[0] === 1680 && v.join() === rates[0].join()),
      'fixed step across frame rates',
    );
    const zoom = new Z.Race(Z.levels[0]);
    while (!zoom.done && zoom.meter < 100 && zoom.time < 16) zoom.tick(Z.steering(zoom, 1));
    ok(zoom.meter === 100, 'meter from actual pickups');
    zoom.tick({ dir: 1, zoom: true });
    ok(zoom.p.zoom > 5.9 && zoom.meter === 0, 'zoom trigger');
    let peak = 0;
    for (let i = 0; i < 725; i++) {
      zoom.tick(Z.steering(zoom, 1));
      peak = Math.max(peak, zoom.p.v);
    }
    ok(peak > 1400 && !zoom.p.zoom, 'zoom speed and duration');
    const chase = new Z.Race(Z.levels[3]);
    while (!chase.done && !chase.boss && chase.time < 36) chase.tick(Z.steering(chase, 1));
    while (!chase.done && !chase.stats.respawns && chase.time < 48) chase.tick({});
    ok(
      chase.check && chase.stats.respawns === 1 && chase.p.x === chase.check.x,
      'real boss catch at checkpoint',
    );
    const fight = new Z.Race({ ...Z.levels[0], score: '@bot D125 ! @dog' });
    while (!fight.done && !fight.stats.hits && fight.time < 4) fight.tick(right());
    ok(fight.stats.hits === 1 && fight.drops.length > 0 && fight.p.safe > 1, 'damage and scatter');
    const hits = fight.fish;
    for (let i = 0; i < 610; i++) fight.tick({});
    ok(!fight.drops.length && fight.fish >= hits, 'scatter lifetime');
    const unlucky = new Z.Race({ ...Z.levels[0], score: '@bot' });
    while (unlucky.time < 4 && !unlucky.done && !unlucky.stats.respawns) {
      const i = unlucky.frame;
      unlucky.tick(
        unlucky.stats.hits
          ? { dir: i < 212 ? -1 : i < 230 ? 0 : 1 }
          : { dir: 1, jump: i >= 4 && i < 120, dash: i === 0 },
      );
    }
    ok(
      unlucky.stats.hits === 2 && !unlucky.fish && unlucky.stats.respawns === 1,
      'second hit without a fish',
    );
    const dash = new Z.Race({ ...Z.levels[0], score: '@bot' });
    while (!dash.done && dash.time < 6) dash.tick({ dir: 1, dash: dash.p.x > 1080 });
    ok(dash.map.items.some((o) => o.kind === 'enemy' && o.gone) && !dash.stats.hits, 'dash vs robot');
    // Same inputs throughout the ramp and flight. Only the initial sprint differs.
    function approach(charged, roll = false) {
      const m = new Z.Race(Z.levels[0], 'endless');
      const ramp = m.map.sections.find((s) => s.type === 'H');
      let speed, landing, air = false;
      while (m.time < 10 && m.p.x < ramp.end) {
        const p = m.p;
        if (p.rail && p.x > ramp.x && p.x < ramp.lip) {
          speed = p.v;
          check(!p.dash && !p.cooldown && !p.zoom, 'residual speed only');
        }
        m.tick(charged && m.time < 0.82 ? { down: true, jump: true } : { dir: 1, down: roll && p.x > ramp.x });
        if (p.x >= ramp.lip && !p.rail) air = true;
        if (p.x >= ramp.lip && p.rail && !landing) landing = p.rail.kind;
      }
      ok(m.p.x >= ramp.end && !m.stats.respawns && !m.stats.jumps, 'both paths rejoin');
      return { speed: Math.round(speed / 10), landing, air, gold: m.gold, cans: m.cans, boosts: m.stats.boosts };
    }
    const slow = approach(false), fast = approach(true), rolled = approach(true, true);
    ok(slow.air && fast.air && slow.speed < fast.speed, 'two approach speeds, two real flights');
    ok(slow.landing === 'low' && slow.cans === 1 && !slow.gold, 'carpet and can catch a short flight');
    ok(fast.landing === 'high' && fast.gold === 1 && fast.boosts === 1, 'momentum reaches the gold path');
    ok(!rolled.air && rolled.landing === 'low' && rolled.boosts === 1, 'roll under the ramp');
    const long = new Z.Race(Z.levels[0], 'endless');
    const sequence = [];
    let lastCheck = 0;
    while (sequence.length < 106 && long.time < 1650) {
      long.tick(Z.steering(long, 1));
      const map = long.map;
      if (!long.check || long.check.x === lastCheck) continue;
      const part = map.sections.filter((s) => s.x > lastCheck && s.x <= long.check.x);
      ok(part.at(-1).token === '!' && part.filter((s) => s.type === 'H').length === 1, 'complete section');
      sequence.push(part.map((s) => s.token + (s.action ? ':' + s.action : '')).join(' '));
      lastCheck = long.check.x;
      ok(map.items.length < 400 && map.rails.length < 170 && map.platforms.length < 8, 'endless retention');
    }
    ok(!long.done && !long.stats.respawns && sequence.length === 106, 'full endless cycle and restart');
    ok(sequence.slice(0, 25).every((score, i) => score !== sequence[i + 25]), 'no replay at section 26');
    ok(new Set(sequence.slice(0, 105)).size === 105 && sequence[0] === sequence[105], '105 distinct sections');
    long.reset('Checkpoint');
    ok(long.p.x === lastCheck && long.map.rails.includes(long.p.rail), 'retained checkpoint after pruning');
    for (let i = 0; i < 2600 && long.check.x === lastCheck; i++) long.tick(Z.steering(long, 1));
    ok(long.check.x > lastCheck && long.stats.respawns === 1, 'can continue after restart');
    const store = new Map(),
      storage = { setItem: (k, v) => store.set(k, v), getItem: (k) => store.get(k) };
    const save = Z.read(storage, false),
      trial = new Z.Race(Z.levels[0], 'time');
    while (!trial.done && trial.time < 35) trial.tick(Z.steering(trial, 1));
    ok(
      trial.done &&
        Z.result(storage, save, trial).record &&
        Z.ghost(storage, Z.read(storage), 0)?.length > 200,
      'ghost roundtrip',
    );
    const training = Z.drive(Z.training, 1);
    ok(training.done, 'training');
    const guarded = new Z.Race(Z.levels[0]);
    while (!guarded.shield && guarded.time < 18) guarded.tick(Z.steering(guarded, 0));
    const heldFish = guarded.fish;
    ok(guarded.shield && guarded.gold === 1, 'hidden gold fish enables shield');
    guarded.hit();
    ok(
      !guarded.shield &&
        guarded.fish === heldFish &&
        guarded.stats.guards === 1 &&
        !guarded.drops.length &&
        !Z.rating(guarded).clean,
      'shield consumed, inventory protected',
    );
    const portal = new Z.Race(Z.levels[30]);
    let traveled = false,
      step = 0;
    while (portal.time < 3) {
      const before = portal.p.x;
      portal.tick(right());
      traveled ||= !!portal.p.warp;
      step = Math.max(step, Math.abs(portal.p.x - before));
    }
    ok(traveled && !portal.p.warp && step < 20 && portal.p.x > 2700, 'continuous cat flap traversal');
    const platformRun = Z.drive(Z.levels[1], 3);
    ok(platformRun.trace.junction.has('moving'), 'ride a moving deck');
    const core = { x: 230, y: -178, radius: 25 };
    ok(
      !Z.coreHit({ x: 180, y: 0 }, { x: 300, y: 0, radius: 16 }, core, core),
      'passing below the core never damages it',
    );
    ok(!Z.coreHit({ x: 180, y: -220 }, { x: 300, y: -220, radius: 16 }, core, core), 'near miss above core');
    ok(
      Z.coreHit({ x: 180, y: -178 }, { x: 300, y: -178, radius: 16 }, core, core),
      'swept core hit between samples',
    );
    ok(
      Z.coreHit(
        { x: 230, y: -178 },
        { x: 230, y: -178, radius: 16 },
        { x: 170, y: -178 },
        { ...core, x: 290 },
      ),
      'moving core',
    );
    const miss = new Z.Race({ ...Z.levels[31], score: 'B90 ! boss' }, 'rush');
    while (!miss.stats.respawns && miss.time < 12) miss.tick(right());
    ok(
      miss.stats.respawns === 1 &&
        !miss.boss &&
        !miss.shots.length &&
        !miss.done &&
        miss.map.items.every((o) => o.kind !== 'bossTarget' || !o.gone),
      'missed all returns, reset boss and all three balls',
    );
    while (!miss.done && miss.time < 22) miss.tick(Z.steering(miss, 1));
    ok(miss.done && miss.boss.damage === 3 && miss.stats.respawns === 1, 'retry last boss from checkpoint');
    const older = {
      version: 1,
      unlocked: 26,
      entries: [{ paws: 3, photo: true, yarn: true, campaign: 12.5, time: 13.1 }],
      endless: 17291,
      music: false,
      touch: true,
    };
    const legacyPath = JSON.stringify({ time: 13.1, path: [[80, 0, 0, 1]] });
    store.set('zoomies.save.v1', JSON.stringify(older));
    store.set('zoomies.ghost.0', legacyPath);
    const migrated = Z.read(storage);
    ok(
      migrated.unlocked === 26 &&
        migrated.endless === 17291 &&
        !migrated.music &&
        migrated.touch &&
        migrated.entries[0].classic.campaign === 12.5 &&
        migrated.entries[0].photo &&
        migrated.entries[0].yarn &&
        !Z.ghost(storage, migrated, 0),
      'keep classic records separate',
    );
    Z.result(storage, migrated, trial);
    const restored = Z.read(storage);
    ok(
      restored.entries[0].paws === 3 &&
        restored.entries[0].classic.time === 13.1 &&
        store.get('zoomies.ghost.0') === legacyPath &&
        Z.ghost(storage, restored, 0)?.length === trial.record.length,
      'old and new ghosts coexist',
    );
    for (const l of Z.levels) {
      const styles = [0, 1, 2, 3];
      if (l.challenge[0] === 'Sprünge') styles.push(5);
      if (['Dosen', 'ZOOM'].includes(l.challenge[0])) styles.push(4);
      const runs = styles.map((style) => Z.drive(l, style)),
        main = runs[1];
      for (const key of main.map.branch.options) {
        const attempt = Z.drive(l, key),
          b = attempt.map.branch;
        routes++;
        ok(
          b.i + '' + b.j === key && b.active.every((r) => attempt.trace.visited.has(r)),
          'connected branch ' + l.name + ' ' + key,
        );
        ok(
          attempt.map.items.every((o) => !o.branchRail?.locked || (!o.gone && !o.fired)),
          'inactive branch isolated ' + l.name + ' ' + key,
        );
        ok(
          attempt.trace.checks.length === attempt.map.checks.length &&
            attempt.trace.checks.every((o, i) => o === attempt.map.checks[i]),
          'junction checkpoints ' + l.name + ' ' + key,
        );
        runs.push(attempt);
      }
      attempts += runs.length;
      ok(
        runs.every((m) => m.done && m.check && m.p.x >= m.map.goal && !m.stats.respawns),
        'finish ' + l.name,
      );
      ok(runs[0].stats.high === 0 && main.stats.high > 0, 'separate routes ' + l.name);
      for (const [i, kind] of ['low', 'high', 'mid'].entries()) {
        const route = runs[i].trace.junction;
        ok(
          route.size === 1 && route.has(kind),
          'stay on ' + kind + ' through the whole fork ' + l.name + ' ' + [...route],
        );
      }
      ok(main.time < runs[0].time * 0.92, 'meaningful time saving ' + l.name);
      ok(
        main.trace.pads <= main.map.items.filter((o) => o.kind === 'pad').length,
        'one trigger per pad ' + l.name,
      );
      gain += 1 - main.time / runs[0].time;
      ok(
        main.trace.loops.size > 0 &&
          main.map.rails.filter((r) => r.kind === 'loop').every((r) => main.trace.loops.has(r)),
        'each individual loop ' + l.name,
      );
      ok(
        main.gold === 2 && main.stats.bonus === 1 && runs[0].gold === 1 && !runs[0].stats.bonus,
        'gold and bonus tunnel ' + l.name,
      );
      ok(
        main.trace.checks.length === main.map.checks.length &&
          main.trace.checks.every((o, i) => o === main.map.checks[i]),
        'all checkpoints crossed in order ' + l.name,
      );
      const retry = new Z.Race(l);
      let reached = 0;
      while (!retry.done && retry.time < 65) {
        retry.tick(Z.steering(retry, 1));
        const check = retry.map.checks[reached];
        if (check && retry.check === check) {
          const cost = retry.damage,
            n = retry.fish;
          retry.reset('Checkpoint-Test');
          ok(
            retry.p.x === check.x &&
              retry.p.rail === check.rail &&
              retry.p.safe > 0 &&
              retry.fish === n &&
              retry.damage === cost &&
              !retry.rope &&
              !retry.boss,
            'return ' + l.name + ' ' + reached,
          );
          reached++;
        }
      }
      ok(
        retry.done &&
          reached === retry.map.checks.length &&
          retry.stats.respawns === reached &&
          !Z.rating(retry).clean,
        'complete after every respawn ' + l.name,
      );
      checkpoints += reached;
      const chaos = Z.drive(l, 2, 65, 'damage');
      damageRuns++;
      ok(chaos.done && Z.rating(chaos).medal === 3, 'gold damage challenge ' + l.name);
      const total = Object.values(Z.property).reduce(
        (sum, [key, value]) => sum + value * (chaos.bill[key] || 0),
        0,
      );
      ok(total === chaos.damage && chaos.points > 0 && chaos.peak > 960, 'CHF invoice and points ' + l.name);
      Z.result(storage, restored, chaos);
      ok(
        runs.some((m) => Z.rating(m).paws === 3),
        'all paws ' + l.name,
      );
      ok(main.map.items.filter((o) => o.kind === 'c').length === 3, 'three cans');
      ok(
        main.map.items
          .filter((o) => o.slot >= 0)
          .map((o) => o.kind)
          .join('') === 'ZOOM',
        'letters',
      );
      const all = main.map.items.filter((o) => o.kind === 'fish' || o.kind === 'gold' || o.kind.length === 1);
      for (const o of all)
        ok(
          runs.some((m) => m.map.items[o.id].gone),
          'unreachable ' + l.name + ' ' + o.kind + ' ' + o.x,
        );
      prizes += all.length;
      const actionRuns = [Z.drive(l, 6), Z.drive(l, 7)];
      attempts += actionRuns.length;
      ok(
        actionRuns.every((m) => m.done && !m.stats.respawns),
        'roll and star routes ' + l.name,
      );
      const approaches = [...runs, ...actionRuns];
      for (const item of main.map.items) {
        if (item.kind === 'booster') {
          ok(
            approaches.some((m) => m.map.items[item.id].fired > 0),
            'unreached booster ' + l.name + ' ' + item.x,
          );
          boosters++;
        }
        if (item.kind === 'star' && main.map.items[item.id - 1]?.group !== item.group) {
          ok(
            approaches.some((m) => m.map.items[item.id].group.hits === 3),
            'missed star line ' + l.name + ' ' + item.x,
          );
          flights++;
        }
      }
      // Match equivalent rails by build order across independently built races.
      // A shelf that is only flown over does not count as visited.
      const visited = new Set();
      function countSurfaces(run) {
        run.map.rails.forEach((r, i) => {
          if (run.trace.visited.has(r)) visited.add(i);
        });
      }
      approaches.forEach(countSurfaces);
      for (const inputs of Z.detours) {
        if (visited.size === main.map.rails.length) break;
        const detour = Z.drive(l, inputs);
        attempts++;
        ok(detour.done && !detour.stats.respawns, 'finish platform route ' + l.name);
        countSurfaces(detour);
      }
      main.map.rails.forEach((r, i) =>
        ok(visited.has(i), 'unvisited ' + l.name + ' ' + r.kind + ' ' + r.left),
      );
      surfaces += visited.size;
      if (l.id % 4 === 3) {
        bosses++;
        ok(main.boss?.won && main.boss.count === 3, 'boss ' + l.name);
        if (l.world === 7)
          ok(
            main.boss.damage === 3 &&
              main.trace.impacts.length === 3 &&
              main.trace.impacts.every(({ impact, core }) => impact.x === core.x && impact.y === core.y),
            'impact events at the three rendered cores',
          );
        const rush = new Z.Race({ ...l, score: 'B90 ! boss' }, 'rush');
        while (!rush.done && rush.time < 25) rush.tick(Z.steering(rush, 1));
        ok(rush.done && rush.boss.won, 'rush ' + l.name);
      }
      loops += main.stats.loops;
      if (draw) draw(l);
    }
    ok(
      Z.wardrobe(Z.read(storage))[3][1] && restored.unlocked === 26,
      'damage unlock without campaign progression',
    );
    return {
      levels: Z.levels.length,
      endlessSections: new Set(sequence).size,
      approaches: [slow, fast],
      attempts,
      routes,
      bosses,
      boosters,
      flights,
      loops,
      prizes,
      checkpoints,
      surfaces,
      damageRuns,
      fasterPercent: Math.round((gain * 100) / Z.levels.length),
      checks: count,
    };
  }
  Z.checks = checks;
})();
