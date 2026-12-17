/* Shared by Node and Chromium. There are no writes to positions, inventory,
   completion flags, boss states, velocities, checkpoints or the clock. */
(() => {
  const Z = globalThis.Zoomies;
  function check(condition, message) {
    if (!condition) throw Error(message);
  }
  function checks(draw) {
    let count = 0,
      attempts = 0,
      loops = 0,
      bosses = 0,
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
    const jump = (n) => run('flat', 180, (i) => ({ dir: 1, jump: i >= 60 && i < 60 + n })).log;
    const high = jump(80),
      short = jump(6);
    ok(
      Math.min(...high.map((e) => e.y)) < Math.min(...short.map((e) => e.y)) - 60 && high[170].rail === 'floor',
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
    ok(unlucky.stats.hits === 2 && !unlucky.fish && unlucky.stats.respawns === 1, 'second hit without a fish');
    const dash = new Z.Race({ ...Z.levels[0], score: '@bot' });
    while (!dash.done && dash.time < 6) dash.tick({ dir: 1, dash: dash.p.x > 1080 });
    ok(dash.map.items.some((o) => o.kind === 'enemy' && o.gone) && !dash.stats.hits, 'dash vs robot');
    const long = new Z.Race(Z.levels[0], 'endless');
    for (let i = 0; i < 24000; i++) long.tick(Z.steering(long, 1));
    ok(
      long.map.laps > 15 && long.map.items.length < 400 && long.map.rails.length < 170,
      'endless compatibility / retention',
    );
    const store = new Map(),
      storage = { setItem: (k, v) => store.set(k, v), getItem: (k) => store.get(k) };
    const save = Z.read(storage, false),
      trial = new Z.Race(Z.levels[0], 'time');
    while (!trial.done && trial.time < 35) trial.tick(Z.steering(trial, 1));
    ok(
      trial.done && Z.result(storage, save, trial).record && Z.ghost(storage, Z.read(storage), 0)?.length > 200,
      'ghost roundtrip',
    );
    const training = Z.drive(Z.training, 1);
    ok(training.done, 'training');
    for (const l of Z.levels) {
      const styles = [0, 1, 2, 3];
      if (l.challenge[0] === 'Sprünge') styles.push(5);
      if (['Dosen', 'ZOOM'].includes(l.challenge[0])) styles.push(4);
      const runs = styles.map((style) => Z.drive(l, style)),
        main = runs[1];
      attempts += runs.length;
      ok(
        runs.every((m) => m.done && m.check && m.p.x >= m.map.goal && !m.stats.respawns),
        'finish ' + l.name,
      );
      ok(runs[0].stats.high === 0 && main.stats.high > 0, 'separate routes ' + l.name);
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
      const all = main.map.items.filter((o) => o.kind === 'fish' || o.kind.length === 1);
      for (const o of all)
        ok(
          runs.some((m) => m.map.items[o.id].gone),
          'unreachable ' + l.name + ' ' + o.kind + ' ' + o.x,
        );
      prizes += all.length;
      if (l.id % 4 === 3) {
        bosses++;
        ok(main.boss?.won && main.boss.count === 3, 'boss ' + l.name);
        const rush = new Z.Race({ ...l, score: 'B90 ! boss' }, 'rush');
        while (!rush.done && rush.time < 25) rush.tick(Z.steering(rush, 1));
        ok(rush.done && rush.boss.won, 'rush ' + l.name);
      }
      loops += main.stats.loops;
      if (draw) draw(l);
    }
    return { levels: Z.levels.length, attempts, bosses, loops, prizes, checks: count };
  }
  Z.checks = checks;
})();
