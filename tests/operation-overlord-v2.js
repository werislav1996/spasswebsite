// Integration checks run in the real renderer on localhost only.
async function checkExpansion(g) {
  const { weapons, current, eye } = await import('/operation-overlord/weapons.js');
  const { slotKey, read, store, pt, active, dist } = await import('/operation-overlord/campaign.js');
  const { equip, awards, ending } = await import('/operation-overlord/operations.js');
  const check = (ok, reason) => {
    if (!ok) throw Error(reason);
  };
  g.frozen = true;
  const saved = [1, 2, 3].map((n) => localStorage.getItem(slotKey(n)));
  g.drill('range', 'garand', 0);
  const s = g.s;
  g.advance(0.5);
  const models = Object.keys(weapons);
  for (const id of models) {
    equip(s, id);
    g.advance(0.45);
    if (weapons[id].kind === 'grenade') {
      check(s.p.grenade === id, 'wrong grenade');
      g.combat.grenade();
      g.advance(0.22);
      g.draw(0.02);
      g.advance(2.5);
    } else {
      check(current(s).id === id, 'wrong weapon');
      g.combat.fire();
      g.draw(0.016);
      g.combat.reload();
      g.advance(0.47);
      g.draw(0.016);
    }
  }
  check(models.length === 19, 'missing weapons');
  equip(s, 'garand');
  g.advance(3);
  s.p.pitch = Math.atan2(-0.17, 25);
  s.p.yaw = 0;
  const before = s.activity.score;
  g.combat.fire();
  check(s.activity.score === before + 1, 'target hit missing');
  g.advance(0.4);
  g.combat.fire();
  check(s.activity.score === before + 1, 'double hit');
  g.advance(2);
  g.combat.fire();
  check(s.activity.score === before + 2, 'target failed to reset');
  g.advance(0.4);
  g.combat.fire(true);
  g.advance(0.16);
  g.draw(0.02);
  check(s.p.thrust > 0, 'thrust missing');
  g.drill('survival', 'garand', 0);
  g.advance(4);
  const h = g.s;
  check(h.activity.wave === 1 && h.actors.length === 6, 'wave 1');
  const start = h.actors[1].z;
  g.advance(9);
  check(h.actors[1].z > start, 'stalled enemy');
  for (let n = 1; n <= 5; n++) {
    for (const a of h.actors.slice(1)) g.combat.hurt(a, 2000);
    g.advance(0.2);
    check(h.activity.cleared === n, 'clear ' + n);
    g.advance(8.1);
    check(h.activity.wave === n + 1, 'wave ' + n);
  }
  check(read('overlord.record') >= 5 && read('overlord.awards').includes('survivor'), 'missing best wave');
  check(
    saved.every((data, i) => data === localStorage.getItem(slotKey(i + 1))),
    'drills changed saves'
  );
  g.start(10, 0);
  g.input.action('Enter');
  const night = g.s;
  Object.assign(night.p, pt(-28, -1426));
  night.t = (2 * Math.PI) / 0.55;
  night.p.stance = 2;
  g.advance(0.05);
  check(!night.flags.alarm, 'prone alarm');
  night.p.stance = 0;
  g.advance(0.05);
  check(night.flags.alarm, 'no alarm');
  for (const key of ['KeyE', 'KeyQ']) {
    g.start(11, 0);
    g.input.action('Enter');
    Object.assign(g.s.p, pt(17, -1860));
    g.input.tick(0.02);
    check(g.s.inside, 'rain inside mill');
    Object.assign(g.s.p, pt(17, -1848));
    g.input.tick(0.02);
    check(!g.s.inside, 'no rain outside mill');
    const s = g.s;
    s.step = 4;
    Object.assign(s.p, pt(8, -2060));
    g.input.action(key);
    const expected = key === 'KeyE' ? 'aid' : 'guns';
    check(s.step === 5 && s.flags.power === expected && read().flags.power === expected, 'choice not saved');
    s.step = 9;
    Object.assign(s.p, pt(0, -2290));
    g.input.action('KeyE');
    check(s.ch === 9, 'bad handoff to estate');
    check(
      key === 'KeyE' ? s.actors.some((a) => a.id === 'reinforcement0') : s.p.gear[1].id === 'bazooka',
      'missing benefit'
    );
  }
  const results = new Set();
  for (const rescued of [{}, { family: true }, { family: true, baker: true, waggon: true }]) {
    g.start(9, 0);
    const s = g.s;
    s.rescued = rescued;
    s.step = 6;
    Object.assign(s.p, pt(-5, -1256));
    Object.assign(s.actors[0], pt(-3.7, -1256));
    g.mission.enter();
    g.advance(12.5);
    g.draw(0.03);
    const [title, , line] = ending(s);
    check(s.dialog.text === line.split('|')[1], 'wrong closing line');
    g.advance(7);
    check(s.finished && document.querySelector('dialog').textContent.includes(title), 'no ending');
    results.add(title);
  }
  check(results.size === 3, 'ending variants');
  g.start(7, 0);
  const v = g.s;
  Object.assign(v.actors[0], pt(v.p.x + 1, v.p.z));
  v.p.hp = 19;
  g.advance(0.16);
  check(v.drag, 'no rescue');
  g.advance(3.1);
  check(!v.drag && v.p.hp > 20, 'failed rescue');
  const wall = g.world.solids.find((b) => b.id.startsWith('facade'));
  g.combat.damageObject(wall, 30);
  check(v.broken[wall.id], 'wall intact');
  g.start(9, 0);
  const tank = g.s.vehicles.find((v) => v.id === 'estatePanzer'),
    p = g.s.p;
  Object.assign(p, pt(tank.x, tank.z + 9));
  p.pitch = Math.atan2(0.57 - p.eye, 6);
  for (let j = 0; j < 4; j++) {
    g.combat.fire();
    g.advance(0.3);
    p.pitch = Math.atan2(0.57 - p.eye, 6);
  }
  check(tank.immobile, 'track intact');
  return { models: models.length, endings: results.size, waves: h.activity.cleared };
}
