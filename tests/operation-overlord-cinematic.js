// Browser integration using the same game step, AI and save code as a normal campaign.
async function checkCinematic(g) {
  const { active, dist, pt } = await import('/operation-overlord/campaign.js');
  const { journal } = await import('/operation-overlord/dossier.js');
  const check = (ok, name) => {
    if (!ok) throw Error(name + ' @ ' + [g.s.ch, g.s.step, g.s.phase, g.s.elapsed]);
  };
  const actor = (id) => g.s.actors.find((a) => a.id === id);
  const vehicle = (id) => g.s.vehicles.find((v) => v.id === id);
  g.frozen = true;
  g.start(0, 0);
  const ted = actor('ted'),
    seen = new Set();
  const boat = vehicle('boat0');
  let near = -10,
    far = 10;
  for (let i = 0; i < 675; i++) {
    g.advance(0.1);
    const localZ = ted.z - boat.z;
    near = Math.max(near, localZ);
    far = Math.min(far, localZ);
    seen.add(ted.intent);
    check(Math.abs(ted.x) < 1.3 && dist(ted, g.s.p) > 0.63, 'deck boundary');
    check(
      g.s.actors.filter((a) => a.deck && a !== ted).every((a) => dist(a, ted) > 0.59),
      'deck collision'
    );
  }
  check(near - far > 3.6 && ['patrol', 'cole', 'martin', 'ramp'].every((k) => seen.has(k)), 'deck orders');
  check(boat.ramp > 0.99 && g.s.flags.rampDrop, 'ramp did not fall');
  g.advance(0.6);
  check(g.s.ch === 1 && !g.s.p.deck && !ted.deck, 'live landing');
  g.start(2, 0);
  g.input.action('Enter');
  check(!actor('cole').wounded && !actor('lost'), 'duplicate/injured radio operator');
  g.advance(4);
  check(g.s.beach.signal === 'cole' && !actor('cole').wounded, 'Cole did not radio');
  Object.assign(g.s.p, pt(14, -87));
  g.input.action('KeyE');
  check(actor('baker').core && g.s.rescued.baker && journal(g.s).includes('Stiefel'), 'Baker rescue');
  const x = actor('baker').x;
  g.advance(4);
  check(actor('baker').x < x - 1, 'Baker did not join');
  g.combat.hurt(actor('owen'), 200);
  g.advance(0.6);
  check(actor('owen').pose === 'prone', 'Owen down');
  g.advance(6.5);
  check(!actor('owen').down && actor('owen').riseAt != null, 'Owen recovery');
  g.start(9, 0);
  const a = actor('ted');
  g.s.actors = [a];
  Object.assign(g.s.p, pt(0, -1092));
  Object.assign(a, pt(0, -1122), { think: 0, path: [], dest: null });
  const turns = new Set();
  for (let j = 0; j < 50; j++) {
    g.advance(0.2);
    turns.add(a.intent);
    check(!g.world.blocked(a.x, a.z, a.y, 1.06, 0.235), 'return through obstacle');
  }
  check(turns.has('return') && turns.has('wait') && turns.has('lead'), 'return, wait and lead');
  // Regression from the campaign run: the corner of the generator room used
  // to let A* accept a shortcut that every actual movement step rejected.
  g.start(6, 0);
  for (const id of ['ted', 'mason']) {
    const b = actor(id);
    Object.assign(b, pt(-26.74953639333561, id === 'ted' ? -378.93168706862735 : -378.78), {
      path: [],
      dest: null,
      think: 0,
    });
  }
  for (let j = 0; j < 185; j++) {
    g.advance(0.2);
    for (const id of ['ted', 'mason']) {
      const b = actor(id);
      check(
        !g.world.blocked(b.x, b.z, b.y, id === 'ted' ? 1.06 : 1.68, id === 'ted' ? 0.235 : 0.29),
        'jamb collision ' + id
      );
    }
  }
  check(
    ['ted', 'mason'].every((id) => dist(actor(id), vehicle('ride')) < 4),
    'jeep rendezvous'
  );
  Object.assign(g.s.p, pt(0, -486));
  Object.assign(actor('ted'), pt(-26, -376), { static: true });
  g.input.action('KeyE');
  check(!g.s.mount && !g.s.movie, 'no time to rendezvous');
  g.advance(10.5);
  g.input.action('KeyE');
  check(g.s.movie === 'pickup', 'stranded jeep companion');
  g.input.action('Enter');
  check(g.s.mount === 'rear' && active(g.s).mode === 'ride', 'pickup failed');
  g.start(4, 0);
  g.advance(50);
  check(!g.s.front.started && !g.s.actors.some((a) => a.group === 'counter'), 'premature start');
  g.input.action('KeyE');
  g.advance(0.3);
  check(!!g.s.transition && !g.s.front.started, 'premature mount');
  g.advance(0.5);
  check(g.s.front.started, 'gun takeover');
  // Artificially clear both patrols. A real event must bring on the truck before the old deadline.
  for (let i = 0; i < 22 && !g.s.phase; i++) {
    for (const b of g.s.actors) if (b.group === 'counter') g.combat.hurt(b, 200);
    g.advance(1);
  }
  check(g.s.phase === 1 && vehicle('truck') && g.s.front.since < 74, 'early phase transition');
  g.wreck(vehicle('truck'));
  const belts = g.s.guns.nest.reserve;
  g.advance(12);
  check(g.s.delivery && !g.s.flags.dismount && g.s.guns.nest.reserve === belts + 300, 'intercept and belts');
  const snapshot = JSON.parse(g.checkpoint);
  g.restore(snapshot);
  g.advance(1);
  check(g.s.guns.nest.reserve === belts + 300, 'duplicate delivery on restore');
  // The pre-update format had no front object. Do not invent a new tank for a restored kill.
  const legacy = JSON.parse(g.checkpoint);
  delete legacy.front;
  delete legacy.journal;
  Object.assign(legacy, { phase: 3, elapsed: 142, radio: true, support: false });
  legacy.vehicles.push({ ...pt(9, -260), id: 'armour', kind: 'panzer', destroyed: true, speed: 0 });
  g.restore(structuredClone(legacy));
  check(g.mission.target().key === 'support', 'legacy marker');
  // Leave the scripted objective unattended to test the crew fallback.
  g.advance(85);
  check(
    g.s.step === 1 &&
      g.s.flags.nestHelp.includes('support') &&
      !g.s.mount &&
      g.s.vehicles.filter((v) => v.id === 'relief').length === 1,
    'legacy relief fallback'
  );
  const radio = JSON.parse(JSON.stringify(legacy));
  delete radio.front;
  Object.assign(radio, { phase: 2, radio: false, elapsed: 95, support: false });
  g.restore(radio);
  g.advance(34);
  check(g.s.radio && g.s.front.fallback.includes('radio'), 'radio fallback');
  for (const scenario of ['missing', 'stalled', 'near-exit', 'uncalled']) {
    g.start(8, 0);
    const saved = JSON.parse(g.checkpoint);
    Object.assign(saved, { step: 1, elapsed: 167, bridgeCall: scenario !== 'uncalled', phase: 4 });
    delete saved.front;
    saved.flags.phone = saved.flags.breach = true;
    if (scenario === 'stalled') saved.vehicles.push({ ...pt(0, -1070), id: 'evac', kind: 'truck', speed: 0 });
    if (scenario === 'near-exit') saved.vehicles.push({ ...pt(0, -1041), id: 'evac', kind: 'truck', speed: 0 });
    g.restore(saved);
    check(g.s.phase === 2, 'stale MG phase at the bridge');
    g.advance(0.2);
    check(active(g.s).mode === 'bridge' && !g.s.flags.evacSafe, 'ended before actual crossing');
    g.advance(83);
    check(
      g.s.step === 2 &&
        g.s.bridgeCall &&
        g.s.flags.evacSafe &&
        vehicle('evac').z >= -1037 &&
        g.s.vehicles.filter((v) => v.id === 'evac').length === 1,
      'evacuation ' + scenario
    );
  }
  return { deck: seen.size, legacy: 6 };
}

// The full walks below cover collisions and progression. Here isolate the choice,
// including a stale interaction kept across a change of plan or checkpoint restore.
async function routeChoices(g) {
  const { active, pt, read, dist } = await import('/operation-overlord/campaign.js');
  const { journal } = await import('/operation-overlord/dossier.js');
  const check = (ok, reason) => { if (!ok) throw Error(reason); };
  g.frozen = true;
  for (const [ch, step] of [[3, 4], [5, 3], [10, 1]]) for (const other of [false, true]) {
    g.start(ch, 0);
    if (g.s.movie) g.input.action('Enter');
    let s = g.s;
    s.step = step;
    const q = active(s), id = q.choice.id, startBelt = s.guns.nest.reserve;
    if (q.clear && !other)
      for (const a of s.actors) if (a.side === 'axis' && dist(q, a) < q.clear) a.hp = 0;
    s.p.hp = 52;
    s.p.gear[0].reserve = 0;
    s.p.grenades = 1;
    const original = journal(s);
    g.input.action('KeyQ');
    const alt = g.mission.target();
    check(alt === q.choice.other && dist(q, alt) > 6, 'same route ' + id);
    Object.assign(s.p, pt(alt.x, alt.z));
    const stale = g.mission.nearby();
    check(stale?.text === alt.action, 'missing route ' + id);
    g.input.action('KeyQ');
    stale.run();
    check(active(s) === q && !s.choices && s.p.hp === 52 && !s.flags.dark, 'switch rewarded ' + id);
    if (other) g.input.action('KeyQ');
    const goal = g.mission.target();
    Object.assign(s.p, pt(goal.x, goal.z));
    const beforeRestore = g.mission.nearby();
    g.mission.save();
    g.restore(read());
    s = g.s;
    beforeRestore.run();
    check(active(s) === q && g.mission.target() === goal && !s.choices, 'bad restored selection ' + id);
    const action = g.mission.nearby();
    g.input.action('KeyE');
    const completed = JSON.stringify(s);
    action.run();
    check(JSON.stringify(s) === completed && s.step === step + 1 && !s.detour, 'double reward ' + id);
    check(read().choices[id] === (other ? 'other' : 'main') && original !== journal(s), 'missing record ' + id);
    if (id === 'radio') {
      check(s.guns.nest.reserve === startBelt + (other ? 0 : 100), 'belt');
      if (other) check(s.actors.some(a => a.side === 'axis' && a.alert && a.hp), 'unsecured radio');
    } else if (id === 'battery') {
      const guns = s.vehicles.filter(v=>v.kind==='battery');
      check(guns.filter(v=>v.disabled).length===1 && guns.find(v=>v.disabled).x===goal.x,
        'wrong battery disabled');
      check(s.flags.batteryGuard && s.step===4,'no counterattack');
    } else {
      check(s.flags.dark && !!s.flags.alarm === other, 'searchlight');
      if (other) check(s.actors.some(a => a.group === 'patrol' && a.alert), 'patrol');
    }
  }
  g.start(2,0);
  const s = g.s;
  s.p.gear[0].reserve = 0;
  g.mission.tick(.02);
  check(s.beach.ammo && s.p.gear[0].reserve === 32,'ammunition');
  g.mission.tick(.02);
  check(s.p.gear[0].reserve === 32,'duplicated supply');
  Object.assign(s.p,pt(14,-87),{hp:52});
  g.mission.tick(.02);
  check(s.p.hp === 87 && s.spareDressing,'first aid');
  s.p.hp = 26;
  g.mission.tick(.02);
  check(s.p.hp === 61 && !s.spareDressing,'bandage');
  s.p.hp = 26;
  g.mission.tick(.02);
  check(s.p.hp === 26,'bandage reused');
  return '6 route outcomes, 2 supply pickups, stale interactions, saves and rewards passed';
}

async function campaignCheckpoints(g, detours = false) {
  const { slotKey, active, chapters, order } = await import('/operation-overlord/campaign.js');
  const snapshots = [],
    put = Storage.prototype.setItem;
  // Record the bytes actually persisted, including saves made inside a tick.
  Storage.prototype.setItem = function (key, value) {
    if (key === slotKey(1)) snapshots.push(value);
    return put.call(this, key, value);
  };
  let route;
  try {
    g.frozen = true;
    g.start(0, 0);
    const log = [];
    const stats = await driveCampaign(g, (row) => log.push(row), detours);
    if (g.s.journal.join() !== order.join() || [...new Set([0, ...log.map(row => row[0])])].join() !== order.join())
      throw Error('wrong chapter order ' + g.s.journal);
    for (const id of ['radio', 'battery', 'light'])
      if (g.s.choices[id] !== (detours ? 'other' : 'main')) throw Error('wrong choice ' + id);
    const field = ['generatorBy','liftBy','sabotageBy','convoySaved','convoyDelivered','lindeFreed',
      'phoneBy','spottedBridge','marketGuard','bridgeOperator','evacSafe','signalStop','relaySent',
      'barnBy','tankStop','breachBy','lastGuard'];
    for (const id of field) if (!g.s.flags[id]) throw Error('missing field outcome ' + id);
    if (g.s.vehicles.filter(v=>v.kind==='battery' && v.disabled).length!==2)
      throw Error('battery still firing');
    route = {
      stats,
      inland:Object.fromEntries(field.map(id=>[id,g.s.flags[id]])),
      time: g.s.t,
      visited: new Set(log.map((v) => v[0] + '.' + v[1])).size,
      finished: g.s.finished,
      radio: g.s.radio,
      support: g.s.support,
      bridge: g.s.bridgeCall,
      family: g.s.rescued.family,
      railway: g.s.rescued.waggon,
      mission: g.s.flags.nightDone,
      power: g.s.flags.power === (detours ? 'guns' : 'aid'),
      alarm: !!g.s.flags.alarm,
      journal: g.s.journal.length,
      choices: g.s.choices,
    };
  } finally {
    Storage.prototype.setItem = put;
  }
  if (!route.finished || !document.querySelector('dialog').textContent.includes('Auftrag erfüllt'))
    throw Error('missing closing report');
  const marks = new Set(),
    defences = new Set();
  for (const raw of snapshots) {
    const state = JSON.parse(raw);
    marks.add(state.ch + '.' + state.step);
    if (state.front) defences.add(state.ch + '.' + state.phase);
    const expected = active(state);
    g.restore(state);
    if (g.checkpoint !== raw || active(g.s) !== expected || !g.mission.target()?.text)
      throw Error('checkpoint mismatch ' + state.ch + '.' + state.step);
    if (state.ch >= 1 && state.ch <= 4 && !state.movie && state.level === 0) {
      // Test the real death screen and retry on each recorded combat checkpoint.
      const retries = state.stats.retries;
      g.advance(Math.max(0,(state.safeUntil || 0) - state.t) + .01);
      g.combat.hurt(g.s.p,1e4);
      g.advance(.05);
      if (g.playing || g.s.p.hp > 0) throw Error('death not triggered ' + state.ch);
      g.retry();
      if (!g.playing || g.s.p.hp <= 0 || g.s.stats.retries !== retries + 1 || active(g.s)!==expected)
        throw Error('retry failed ' + state.ch + '.' + state.step);
    }
    g.advance(0.1);
    if (!g.playing || !Number.isFinite(g.s.p.y) || g.s.actors.some((a) => !Number.isFinite(a.x + a.y + a.z)))
      throw Error('invalid checkpoint simulation ' + state.ch + '.' + state.step);
  }
  if (marks.size !== chapters.reduce((n, c) => n + c.goals.length, 0) || defences.size !== 9)
    throw Error('incomplete checkpoint coverage ' + [marks.size, defences.size]);
  return { ...route, checkpoints: snapshots.length, goals: marks.size, phases: defences.size };
}
