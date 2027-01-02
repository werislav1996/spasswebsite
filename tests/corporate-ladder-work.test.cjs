// Run from the repository root with node --test tests/corporate-ladder-work.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const html = readFileSync(join(__dirname, '../corporate-ladder/index.html'), 'utf8');
const context = {};
runInNewContext(html.split('<script id="economy-engine">')[1].split('</script>')[0], context);
const E = context.OfficeEngine;
const options = {events: false};
const reload = s => E.validateSave(JSON.parse(JSON.stringify(s)));
const rates = [30, 50, 60, 75, 90, 120, 144];
const near = (got, expected) => assert.ok(Math.abs(got - expected) < 1e-8, `${got} ≠ ${expected}`);

function office(people = 1) {
  const s = E.freshState(81);
  if (people > 1) E.credit(s, 1e10, 'event'); // Advanced fixture, including enough SP.
  assert.ok(E.buyStaff(s, 'intern', people));
  return s;
}
function assist(s, settings) {
  for (const [key, value] of Object.entries({enabled: true, ...settings}))
    assert.ok(E.setAssistant(s, key, value), key);
}
function learn(s, ...skills) {
  for (const id of skills) assert.ok(E.buySkill(s, id), id);
}

for (const hz of [...rates, null]) {
  test(`40 tasks before 10 s, last due at 9.75 s · ${hz ? hz + ' Hz' : 'uneven frames'}`, () => {
    const s = office();
    assert.ok(E.acceptOrder(s, 'inbox'));
    assert.equal(s.order.tasksTarget, 40);
    const steps = hz ? [1 / hz] : [.009, .061, .017, .153, .035, .013, .007, .223];
    assert.ok(E.work(s).ok);
    const passive = E.production(s).passive;
    let firstReady;
    for (let i = 0, time = 0; time < 9.999; i++) {
      const dt = Math.min(9.999 - time, steps[i % steps.length]);
      time += dt;
      const before = s.stats.tasks;
      const result = E.advanceWork(s, dt, true, options);
      assert.equal(s.stats.tasks, 1 + Math.floor((s.playSeconds + 1e-9) * 4));
      assert.equal(!!result.work, s.stats.tasks !== before);
      if (result.work) {
        assert.ok(result.work.ok);
        near(s.playSeconds - s.sinceTask, (s.stats.tasks - 1) / 4);
      }
      if (!firstReady && E.orderReady(s)) {
        firstReady = s.playSeconds;
        near(firstReady - s.sinceTask, 9.75);
        assert.ok(firstReady <= 9.75 + dt + 1e-9);
      }
    }
    assert.ok(firstReady);
    assert.equal(s.stats.tasks, 40);
    near(s.runSeconds, 9.999);
    near(s.stats.passive, passive * 9.999);
    E.advanceWork(s, .001, true, options);
    assert.equal(s.stats.tasks, 41);
  });
}

test('Releasing, tapping and holding again respects the original cooldown', () => {
  const s = office();
  assert.ok(E.work(s).ok);
  E.advanceWork(s, .078, false, options);
  assert.equal(E.work(s).ok, false);
  E.advanceWork(s, .171, true, options);
  assert.equal(s.runTasks, 1);
  E.advanceWork(s, .011, true, options);
  assert.equal(s.runTasks, 2);
  near(s.sinceTask, .010);
  for (let i = 0; i < 10; i++) E.advanceWork(s, .25, false, options);
  assert.equal(s.runTasks, 2);
  assert.ok(E.work(s).ok);
  assert.equal(s.runTasks, 3);
});

test('Held work matches individual key presses, including critical hits, Focus, skills and customer sequence', () => {
  const manual = office(5);
  learn(manual, 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p13');
  assert.ok(E.acceptCustomer(manual, 'bakery', 'active'));
  assert.ok(E.acceptOrder(manual, 'client'));
  const held = reload(manual);
  assert.ok(E.work(manual).ok && E.work(held).ok);
  let critical = 0;
  E.advanceWork(held, .0625, true, options);
  for (let i = 0; i < 39; i++) {
    E.tick(manual, .25, options);
    const hit = E.work(manual);
    E.checkAchievements(manual);
    if (hit.critical) critical++;
    // The deadline lies inside each frame except the last one.
    const result = E.advanceWork(held, i === 38 ? .1875 : .25, true, options);
    assert.equal(result.work.critical, hit.critical);
    near(result.work.amount, hit.amount);
  }
  assert.ok(critical > 0);
  for (const key of ['seed', 'focus', 'hyperCount', 'runTasks']) assert.equal(held[key], manual[key]);
  for (const key of ['active', 'passive', 'longestFocus']) near(held.stats[key], manual.stats[key]);
  for (const key of ['order', 'clientOrder']) {
    assert.equal(held[key].tasksDone, manual[key].tasksDone);
    near(held[key].passiveDone, manual[key].passiveDone);
  }
});

test('When an event falls on a work deadline it consumes its RNG draw before the critical roll', () => {
  const initial = office(5);
  learn(initial, 'p1', 'p3', 'p13');
  function run(hz) {
    const s = reload(initial);
    E.work(s);
    for (let i = 0; i < 25 * hz; i++) E.advanceWork(s, 1 / hz, true);
    assert.ok(s.event);
    return s;
  }
  const reference = reload(initial);
  E.work(reference);
  for (let i = 0; i < 100; i++) {
    E.tick(reference, .25);
    E.work(reference);
    E.checkAchievements(reference);
  }
  for (const hz of rates) {
    const s = run(hz);
    assert.equal(s.event.id, reference.event.id);
    assert.equal(s.seed, reference.seed);
    near(s.eventWait, reference.eventWait);
    near(s.stats.active, reference.stats.active);
  }
});

test('The optional boss challenge needs 15 focused seconds and pays once at the boundary', () => {
  const s = office(5);
  s.event = {id: 'boss', started: false, remaining: 20, progress: 0, payout: 0};
  s.eventWait = 60;
  assert.ok(E.claimEvent(s).challenge);
  assert.equal(E.claimEvent(s).ok, false);
  const before = s.stats.eventCash, payout = s.event.payout;
  s.focus = 68;
  E.advanceWork(s, .1, false);
  assert.equal(s.event.progress, 0);
  E.work(s);
  for (let i = 1; i < 15 * 30; i++) E.advanceWork(s, 1 / 30, true);
  assert.equal(s.stats.eventCash, before);
  assert.ok(E.advanceWork(s, 1 / 30, true).completed);
  assert.equal(s.event, null);
  E.advanceWork(s, .25, true);
  assert.equal(s.stats.events, 1);
  assert.equal(s.stats.eventCash, before + payout);
});

test('A short stall produces every due action with just one final feedback result', () => {
  const s = office();
  s.runTasks = s.stats.tasks = 98;
  assert.ok(E.work(s).ok);
  const passive = E.production(s).passive;
  const result = E.advanceWork(s, .889, true, options);
  assert.ok(result.work.ok);
  assert.equal(result.taskBefore, 101);
  assert.equal(s.stats.tasks, 102);
  assert.equal(s.focus, E.CONFIG.focusGain * 4);
  assert.ok(s.achievements.includes('first100'));
  assert.equal(result.achievements.filter(a => a.id === 'first100').length, 1);
  near(s.stats.passive, passive * .889);
  near(s.sinceTask, .139);
  near(s.taskCooldown, .111);
});

test('Polling consumes one interval even just below the boundary, and never pays twice', () => {
  for (const hz of rates) for (const interval of [1, .5, .25]) {
    const s = office();
    s.runOrders = 3; // Isolate the polling limit from unlocks and task speed.
    s.skills.a5 = Number(interval <= .5);
    s.skills.a7 = Number(interval === .25);
    assert.equal(E.automationEffects(s).interval, interval);
    assert.ok(E.acceptOrder(s, 'inbox'));
    s.order.tasksDone = s.order.tasksTarget - 1;
    const reward = s.order.reward;
    assist(s, {claim: true});
    const step = () => E.tick(s, 1 / hz, options).automation.includes('claim');
    for (let i = 0; i < hz; i++) assert.equal(step(), false);
    near(s.assistant.clock, 0);
    assert.ok(E.work(s).ok);
    const frame = Math.ceil(hz * interval);
    for (let i = 1; i < frame; i++) assert.equal(step(), false, `${hz} Hz · ${interval} s · ${i}`);
    assert.equal(step(), true);
    near(s.assistant.clock, frame / hz - interval);
    assert.equal(E.claimOrder(s), 0);
    for (let i = 0; i < hz; i++) assert.equal(step(), false);
    assert.equal(s.stats.orderCash, reward);
    assert.equal(s.stats.orders, 1);
    assert.equal(s.personal.assistedOrders, 1);
  }
});

test('A faster polling skill consumes full intervals and retains a genuine remainder', () => {
  const s = office(25);
  learn(s, 'a1', 'a2', 'a3', 'a4', 'a6');
  assert.ok(E.acceptOrder(s, 'inbox'));
  assist(s, {process: true});
  E.tick(s, .83, options);
  learn(s, 'a5', 'a7');
  E.tick(s, .02, options);
  near(s.assistant.clock, .10);
  near(s.assistant.taskClock, .87);
  E.tick(s, .14, options);
  near(s.assistant.clock, .24);
  near(s.assistant.taskClock, .15);
  assert.equal(s.order.assistedTasks, 1);
  E.tick(s, .01, options);
  near(s.assistant.clock, 0);
  near(s.assistant.taskClock, .17);
  assert.ok(E.respecSkills(s));
  E.tick(s, .25, options);
  near(s.assistant.clock, .25);
  near(s.assistant.taskClock, 0);
});

test('A7 keeps the current polling phase without collecting work from after the purchase', () => {
  for (const hz of [4, 30, 60, 75, 144]) {
    const s = office(25);
    s.runOrders = 3;
    learn(s, 'a1', 'a2', 'a3', 'a4', 'a5', 'a6');
    assert.ok(E.acceptOrder(s, 'inbox'));
    s.order.tasksDone = s.order.tasksTarget - 1;
    assist(s, {claim: true, process: true});
    E.tick(s, .97, options);
    near(s.assistant.clock, .47);
    near(s.assistant.taskClock, .97);
    learn(s, 'a7');
    // The routine completes at 0.985 s. The next actual check is due at 1 s.
    for (let i = 0; i < Math.ceil(.03 * hz); i++) E.advanceWork(s, 1 / hz, false, options);
    assert.equal(s.stats.orders, 1);
    near(s.assistant.log[0].at, 1);
    assert.equal(s.stats.tasks, 0);
  }
});

test('At an exact tie the assistant checks before the held key completes the final task', () => {
  const s = office();
  s.runOrders = 3;
  assert.ok(E.acceptOrder(s, 'inbox'));
  s.order.tasksDone = s.order.tasksTarget - 2;
  assist(s, {claim: true});
  E.tick(s, .75, options);
  assert.ok(E.work(s).ok);
  const result = E.advanceWork(s, .25, true, options);
  assert.ok(result.work.ok && E.orderReady(s));
  assert.equal(result.automation.length, 0);
  for (let i = 0; i < 3; i++) E.advanceWork(s, .25, false, options);
  assert.ok(E.orderReady(s));
  assert.ok(E.advanceWork(s, .25, false, options).automation.includes('claim'));
  assert.equal(s.stats.orders, 1);
});

test('A frame crossing staggered work and polling deadlines collects only if work came first', () => {
  for (const untilPoll of [.11, .19]) {
    const s = office();
    s.runOrders = 3;
    assert.ok(E.acceptOrder(s, 'inbox'));
    s.order.tasksDone = 38;
    assist(s, {claim: true});
    E.tick(s, 1 - untilPoll - .10, options);
    E.work(s);
    E.advanceWork(s, .10, true, options);
    const result = E.advanceWork(s, .22, true, options); // Held key is due at +.15.
    assert.equal(result.automation.includes('claim'), untilPoll > .15);
    assert.equal(E.orderReady(s), untilPoll < .15);
    if (untilPoll > .15) {
      assert.equal(result.claimed, 'inbox');
      near(s.orderCooldown, 30 - (.22 - untilPoll));
    }
  }
});

test('Assisted tasks are separate from cash, Focus, RNG, customer work and manual eligibility', () => {
  let s = office(5);
  learn(s, 'a1', 'a2', 'a4', 'a6', 'a12');
  assert.ok(E.acceptCustomer(s, 'bakery', 'active'));
  assert.ok(E.acceptOrder(s, 'inbox'));
  const {reward, completionCooldown} = s.order;
  assist(s, {process: true});
  assert.ok(E.manualOrderEligible(s));
  const passive = E.production(s).passive;
  E.tick(s, .75, options);
  near(s.assistant.clock, .75);
  near(s.assistant.taskClock, .125);
  assert.equal(s.order.assistedTasks, 1);
  assert.equal(E.manualOrderEligible(s), false);
  s = reload(s);
  assert.equal(E.manualOrderEligible(s), false);
  const seed = s.seed;
  for (let i = 0; i < 22 * 4; i++) {
    const result = E.advanceWork(s, .25, false, options);
    assert.ok(!result.work);
  }
  assert.ok(E.orderReady(s));
  assert.equal(s.seed, seed);
  assert.equal(s.order.assistedTasks, s.order.tasksTarget);
  assert.equal(s.runTasks + s.stats.tasks + s.stats.active + s.focus, 0);
  assert.equal(s.clientOrder.tasksDone + s.clientOrder.passiveDone, 0);
  near(s.stats.passive, passive * 22.75);
  assert.equal(E.claimOrder(s), reward);
  assert.equal(E.claimOrder(s), 0);
  assert.equal(s.orderCooldown, completionCooldown);
  assert.equal(s.personal.assistedOrders, 1);
  assert.equal(s.personal.manualOrders, 0);
  assert.equal(E.personalCompletions(s), 1);
});

test('Repeat respects the entire cooldown and a manual pickup stays manual', () => {
  const s = office();
  s.runOrders = 5;
  assert.ok(E.acceptOrder(s, 'inbox'));
  assist(s, {repeat: 'inbox'});
  for (let i = 0; i < 40; i++) {
    assert.ok(E.work(s).ok);
    E.tick(s, .25, options);
  }
  const {reward, completionCooldown} = s.order;
  assert.equal(E.claimOrder(s), reward);
  assert.equal(s.personal.manualOrders, 1);
  assert.equal(s.personal.assistedOrders, 0);
  assert.equal(E.acceptOrder(s, 'inbox'), false);
  for (let i = 1; i < completionCooldown * 60; i++) E.tick(s, 1 / 60, options);
  assert.equal(s.order, null);
  assert.ok(E.tick(s, 1 / 60, options).automation.includes('repeat'));
  assert.equal(s.order.id, 'inbox');
  assert.equal(s.order.tasksDone, 0);
  assert.equal(s.stats.orderCash, reward);
  assert.equal(s.stats.orders, 1);
});

test('Only offline income is credited during an absence, and both assistant clocks restart', () => {
  const s = office(5);
  learn(s, 'a1', 'a2', 'a4', 'a6');
  s.runOrders = 3;
  assert.ok(E.acceptOrder(s, 'client'));
  assist(s, {claim: true, process: true});
  E.work(s);
  E.tick(s, .18, options);
  const before = {...s.order};
  const expected = E.production(s).stable * E.offlineInfo(s).efficiency * 1800;
  near(E.applyOffline(s, 1800).amount, expected);
  near(s.stats.offlineCash, expected);
  assert.deepEqual({...s.order}, before);
  assert.equal(s.playSeconds, .18);
  assert.equal(s.assistant.clock + s.assistant.taskClock + s.focus + s.taskCooldown, 0);
  assert.equal(s.stats.tasks, 1);
});

test('Career, the next workday and Feierabend preserve the ledgers and redeem completions once', () => {
  const fresh = reload(E.freshState());
  assert.equal(fresh.version, 11);
  assert.equal(reload({...fresh, version: 10}).version, fresh.version);
  let s = office(5);
  // Fixture at the end of the customer arc, with six classified office orders.
  for (const {id} of E.CUSTOMERS) s.customers[id] = s.customerArchive[id] = 3;
  s.personal.manualCustomers = 90;
  s.personal.manualOrders = s.stats.orders = s.runOrders = 6;
  assert.ok(E.acceptOrder(s, 'inbox'));
  s.order.tasksDone = 39;
  assist(s, {claim: true});
  E.work(s);
  E.tick(s, 1, options);
  s = reload(s);
  assert.equal(s.personal.assistedOrders, 1);
  const career = E.careerResetQuote(s, 'career');
  assert.ok(career.can && career.cp > 0);
  assert.ok(E.confirmCareerReset(s, career).ok);
  s = reload(s);
  assert.equal(s.cp, career.cp);
  assert.equal(s.personal.pp, 0);
  assert.equal(E.personalPending(s), 3);
  assert.equal(E.work(s).ok, false);
  assert.equal(s.assistant.enabled, false);
  assert.ok(E.buyPerk(s, 'assistDesk'));
  assert.ok(E.startRun(s));
  assert.equal(E.campaignStories(s), 30);
  assert.equal(s.runTasks + s.runOrders, 0);
  E.credit(s, 1e10, 'event');
  assert.ok(E.startFinalPhase(s));
  E.applyOffline(s, 3600);
  assert.equal(E.campaignStatus(s).ready, false);
  E.work(s);
  for (let i = 1; i < 40; i++) E.advanceWork(s, .25, true, options);
  assert.ok(E.finishFinalPhase(s));
  assert.ok(E.startFinalPhase(s));
  assist(s, {claim: true});
  for (let i = 0; i < 3; i++) {
    assert.ok(E.acceptOrder(s, 'inbox'));
    s.order.tasksDone = s.order.tasksTarget;
    E.tick(s, 1, options);
    if (i < 2) for (let j = 0; j < 30; j++) E.tick(s, 1, options);
  }
  assert.equal(E.campaignStatus(s).orders, 3);
  assert.ok(E.finishFinalPhase(s));
  assert.ok(E.startFinalPhase(s));
  for (let i = 0; i < 80; i++) {
    assert.ok(E.work(s).ok);
    E.tick(s, .25, options);
  }
  const ending = E.careerResetQuote(s, 'ending');
  assert.equal(ending.pp, 4);
  assert.ok(E.confirmCareerReset(s, ending).ok);
  assert.equal(E.confirmCareerReset(s, ending).ok, false);
  s = reload(s);
  assert.equal(s.lastEnding.pp, 4);
  assert.equal(s.personal.pp, 4);
  assert.equal(E.personalPending(s), 0);
  assert.equal(s.personal.assistedOrders, 4);
  assert.equal(E.campaignStories(s), 0);
  assert.equal(E.archiveStories(s), 30);
  assert.ok(E.startRun(s));
  assert.equal(s.runTasks + s.runOrders, 0);
});

test('Kurz den Tab wechseln erhält Fokus und zieht nur die Abwesenheit ab',()=>{
  const s=office(5);
  E.spawnEvent(s);
  s.focus=80;s.sinceTask=0;s.buffs.coffee=12;s.deepTimers=[.2,4];
  const remaining=s.event.remaining;
  E.applyOffline(s,.5);
  near(s.focus,80);near(s.buffs.coffee,11.5);near(s.event.remaining,remaining-.5);
  assert.deepEqual([...s.deepTimers],[3.5]);
  E.applyOffline(s,100);
  assert.equal(s.event,null);near(s.buffs.coffee,0);near(s.focus,0);
});
