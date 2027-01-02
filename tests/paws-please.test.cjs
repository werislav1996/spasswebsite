'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../paws-please.html'), 'utf8');

// Run all game modules up to the DOM bootstrap, including the renderer and audio.
const context = {};
const code = html.match(/<script>\s*([\s\S]*?)\/\* @PP:APP/);
assert.ok(code, 'Spielmodule vor dem Start der Oberfläche');
vm.runInNewContext(code[1], context);
const {PP} = context;
const cases = PP.CASE_POOLS.flatMap(pool => pool.valid.concat(pool.invalid));
const byId = new Map(cases.map(c => [c.id, c]));
const actors = ['diana', 'lara', 'martin'];
const rules = [
  ['name', 'photo', 'validity', 'seal'],
  ['burger-limit', 'burger-declaration'],
  ['cat-permit']
];

// Independent expectations preserve the original cases even if pools are reordered.
const valid = [
  '1-m-thermos', '1-m-receipt', '1-l-plant', '1-l-list', '1-d-velvet', '1-d-postcard',
  '2-m-double', '2-m-empty', '2-l-seedling', '2-l-phone', '2-d-mirror', '2-d-scarf',
  '3-m-cat', '3-m-radio', '3-l-cat', '3-l-plant', '3-d-cat', '3-d-reserve'
];
const invalid = {
  '1-m-expired': ['validity'], '1-m-name': ['name'], '1-l-photo': ['photo'],
  '1-l-expired': ['validity'], '1-d-seal': ['seal'], '1-d-photo': ['photo'],
  '2-m-limit': ['burger-limit'], '2-m-declaration': ['burger-declaration'],
  '2-l-declaration': ['burger-declaration'], '2-l-photo': ['photo'],
  '2-d-name': ['name'], '2-d-doublefault': ['burger-limit', 'burger-declaration'],
  '3-m-permit': ['cat-permit'], '3-m-declaration': ['burger-declaration'],
  '3-l-permit': ['cat-permit'], '3-l-expired': ['validity'],
  '3-d-limit': ['burger-limit'], '3-d-seal': ['seal']
};
const pairs = {
  '1-m-nachtdienst': 'validity', '1-l-atelier': 'photo', '1-d-termin': 'name',
  '2-m-depot': 'burger-limit', '2-l-packliste': 'burger-declaration', '2-d-kopie': 'seal',
  '3-m-umzug': 'burger-declaration', '3-l-archiv': 'validity', '3-d-reisetasche': 'cat-permit'
};

function checkCase(id, codes) {
  const c = byId.get(id);
  assert.ok(c, id);
  assert.equal(c.stage, Number(id[0]), id);
  assert.equal(c.actor, actors.find(a => a[0] === id[2]), id);
  const pool = PP.CASE_POOLS[c.stage - 1];
  assert.ok((codes.length ? pool.invalid : pool.valid).includes(c), id);
  for (let stage = 1; stage <= 3; stage++) {
    const expected = codes.filter(code => rules.slice(0, stage).flat().includes(code));
    const result = PP.evaluate({...c, stage});
    assert.deepEqual(Array.from(result.violations, v => v.code).sort(), expected.sort(), id);
    assert.equal(result.allow, !expected.length, id);
  }
  return c;
}

test('36 bisherige Akten behalten ihre IDs, Urteile und Beanstandungen', () => {
  assert.equal(new Set([...valid, ...Object.keys(invalid)]).size, 36);
  for (const id of valid) checkCase(id, []);
  for (const [id, codes] of Object.entries(invalid)) checkCase(id, codes);
});

test('18 neue Akten bilden neun Gegenproben zu den kumulativen Regeln', () => {
  assert.equal(cases.length, 54);
  assert.equal(byId.size, 54);
  assert.equal(PP.RULESETS.length, 3);
  for (const {stage, rules: active} of PP.RULESETS) {
    assert.deepEqual(Array.from(active, r => r.id).sort(), rules.slice(0, stage).flat().sort());
  }
  for (const [pair, code] of Object.entries(pairs)) {
    const a = checkCase(pair + '-a', []), b = checkCase(pair + '-b', [code]);
    assert.equal(a.pairId, pair);
    assert.equal(b.pairId, pair);
    assert.deepEqual(a.baggage.extras, b.baggage.extras, pair);
    if (code === 'validity') {
      assert.equal(a.passport.validThrough, 17);
      assert.equal(b.passport.validThrough, 16);
    } else if (code === 'burger-declaration') {
      assert.equal(a.baggage.burgers, b.baggage.burgers);
      assert.equal(Math.abs(a.baggage.declaredBurgers - b.baggage.declaredBurgers), 1);
    } else if (code === 'cat-permit') {
      assert.deepEqual(a.passport, b.passport);
      assert.equal(a.passport.catPermit, false);
      assert.equal(a.baggage.animals, 0);
      assert.equal(b.baggage.animals, 1);
    }
  }
});

function checkReturn(game) {
  const current = game.current, visit = current.returnVisit;
  const previous = game.history.find(h => h.caseId === visit.previousCaseId);
  assert.equal(previous.actor, current.actor);
  assert.equal(previous.allowed, visit.previousAllowed);
  const before = PP.evaluate(byId.get(previous.caseId)).violations;
  const after = PP.evaluate(current).violations;
  assert.ok(visit.correctedCodes.includes(visit.mentionedCorrection));
  for (const code of visit.correctedCodes) {
    assert.ok(before.some(v => v.code === code));
    assert.ok(!after.some(v => v.code === code));
  }
}

test('Viererblöcke lehren jede neue Regel, Wiederkehr korrigiert den alten Beleg', () => {
  const counts = [new Set(), new Set(), new Set()];
  const seen = new Set(), returns = new Set();
  let blind = 0;
  for (let seed = 0; seed < 500; seed++) {
    const game = new PP.Engine(seed, seed % 2 ? 'relaxed' : 'timed');
    const replay = PP.makeShift(seed);
    assert.deepEqual(game.deck, replay);
    assert.equal(game.deck.length, 12);
    assert.equal(new Set(game.deck.map(c => c.id)).size, 12);
    const pairIds = game.deck.map(c => c.pairId).filter(Boolean);
    assert.equal(new Set(pairIds).size, pairIds.length);
    let balance = 0;
    for (let i = 0; i < 12; i++) {
      if (i % 4 === 0) {
        balance = 0;
        assert.ok(game.begin());
        const block = game.deck.slice(i, i + 4);
        assert.deepEqual([...new Set(block.map(c => c.actor))].sort(), actors);
        counts[i / 4].add(block.filter(c => PP.evaluate(c).allow).length);
        assert.ok(block.some(c => PP.evaluate(c).violations.some(v => rules[i / 4].includes(v.code))));
      }
      const c = game.current, original = byId.get(c.id);
      assert.equal(c.stage, 1 + Math.floor(i / 4));
      assert.equal(game.rules, PP.RULESETS[c.stage - 1]);
      seen.add(c.id);
      const allow = PP.evaluate(original).allow;
      if (!i) assert.ok(allow);
      if (c.returnVisit) {
        checkReturn(game);
        returns.add(allow);
      }
      blind += Number((balance <= 0) === allow);
      balance += allow ? 1 : -1;
      game.inspect('passport');
      game.inspect('bag');
      const decision = game.decide(allow);
      assert.equal(decision.correct, true, c.id);
      assert.equal(decision.caseId, c.id);
      assert.deepEqual({...c.passport}, {...original.passport, serial: replay[i].passport.serial});
      assert.deepEqual(c.baggage, original.baggage);
      game.next();
    }
    assert.equal(game.result().returnVisits, 1);
    assert.equal(game.deck.filter(c => c.returnVisit).length, 1);
    assert.ok(game.result().perfect);
  }
  assert.equal(seen.size, 54);
  assert.equal(returns.size, 2);
  assert.deepEqual(counts.map(s => [...s].sort()), [[2], [0, 1, 2, 3], [0, 1, 2, 3]]);
  assert.ok(blind / 500 < 7.7);
  console.log('500 Schichten, Akten', seen.size, 'Prüfen 12, Zählen', blind / 500);
});

test('Selbst kollidierende Varianten verändern weder Fallstapel noch Eindeutigkeit', t => {
  const reference = PP.makeShift(47000);
  const variation = PP.variationIndex;
  t.after(() => { PP.variationIndex = variation; });
  PP.variationIndex = () => 0;
  const deck = PP.makeShift(47000);
  assert.deepEqual(deck.map(c => c.id), reference.map(c => c.id));
  const numbers = deck.map(c => c.passport.serial);
  assert.equal(new Set(numbers).size, 12);
  // When all draws collide, only the position may break the tie.
  assert.deepEqual(numbers, PP.makeShift(47001).map(c => c.passport.serial));
  assert.deepEqual(deck, PP.makeShift(47000));
});

// Learn the welcome text only during the first ten shifts. As in the original
// probe, the actual player always follows the serial guess (also on returns).
for (const first of [0, 47000]) {
  test('Nummer und Begrüssung ersetzen keine Prüfung · Seeds ' + first + ' bis ' + (first + 499), () => {
    const known = new Map(), lines = new Map(actors.map(actor => [actor, new Map()]));
    const serials = new Map();
    let hits = 0, greetings = 0, covered = 0, total = 0;
    for (let seed = first; seed < first + 500; seed++) {
      const game = new PP.Engine(seed, 'relaxed');
      const numbers = new Set(), spoken = new Set();
      for (let i = 0; i < 12; i++) {
        if (game.phase === 'briefing') game.begin();
        const {id, actor, passport, arrival, returnVisit} = game.current;
        assert.match(passport.serial, /^\d+$/);
        numbers.add(passport.serial);
        if (!serials.has(id)) serials.set(id, new Set());
        serials.get(id).add(passport.serial);
        assert.ok(arrival.trim());
        spoken.add(arrival);
        if (returnVisit) checkReturn(game);
        const choice = !/-(EXPIRED|NAME|PHOTO|SEAL|LIMIT|DECLARATION|DOUBLEFAULT|PERMIT)$/.test(passport.serial);
        const guess = (known.get(arrival) || 0) >= 0;
        const result = game.decide(choice);
        hits += Number(result.correct);
        if (!returnVisit) {
          const pool = lines.get(actor);
          if (!pool.has(arrival)) pool.set(arrival, new Set());
          pool.get(arrival).add(result.expected);
        }
        if (seed < first + 10) known.set(arrival, (known.get(arrival) || 0) + (result.expected ? 1 : -1));
        else {
          total++;
          covered += Number(known.has(arrival));
          greetings += Number(guess === result.expected);
        }
        game.next();
      }
      assert.equal(numbers.size, 12);
      assert.equal(spoken.size, 12);
      assert.equal(game.result().returnVisits, 1);
    }
    for (const [id, numbers] of serials) assert.ok(numbers.size > 1, id);
    for (const [actor, pool] of lines) {
      assert.ok(pool.size >= 6, actor);
      for (const [line, outcomes] of pool) assert.equal(outcomes.size, 2, line);
    }
    console.log({first, hits, greetings, covered, total});
    assert.equal(total, 5880);
    // Loose regression bounds, not a target distribution for the generator.
    assert.ok(Math.abs(hits / 6000 - 0.5) < 0.15);
    assert.ok(Math.abs(greetings / total - 0.5) < 0.15);
  });
}

test('Eine ergebnisoffene Rückfrage pro Akte, Gepäck erst beim Öffnen', () => {
  for (const field of Object.keys(PP.FIELD_LABELS)) {
    const game = new PP.Engine(30, 'relaxed');
    const other = new PP.Engine(30, 'relaxed');
    game.begin();
    other.begin();
    const c = other.current;
    c.passport.seal = 'fake';
    c.baggage.animals = 1;
    assert.ok(!PP.evaluate(c).allow);
    assert.equal(game.ask('unbekannt'), null);
    const reply = game.ask(field);
    assert.ok(reply.text);
    assert.equal(reply.field, field);
    assert.deepEqual(reply, other.ask(field));
    assert.equal(game.ask('name'), null);
    assert.equal(game.inspected.bag, false);
    const events = other.takeEvents();
    assert.equal(events.filter(e => e.type === 'inquiry').length, 1);
    for (const e of events) {
      for (const key of ['burgers', 'hasCat', 'hasPlant', 'hasScarf']) assert.ok(!(key in e));
    }
    assert.ok(other.inspect('bag'));
    assert.equal(other.inspect('bag'), false);
    const [reveal] = other.takeEvents();
    assert.equal(reveal.hasCat, true);
    assert.equal(reveal.burgers, c.baggage.burgers);
    assert.ok(game.decide(true, {marks: [field]}).correct);
    assert.equal(game.ask(field), null);
    game.next();
    assert.ok(game.ask(field));
  }
});

test('Dianas Reisetasche verrät sich vor der Suche weder durch Ton noch Bewegung', () => {
  function probe(id) {
    const game = new PP.Engine(30, 'relaxed');
    // Replay both authored versions in exactly the same position.
    game.deck[0] = byId.get(id);
    game.takeEvents();
    const scene = new PP.Renderer({getContext: () => null});
    const sounds = [], audio = new PP.Audio();
    Object.assign(audio, {ctx: {state: 'running', currentTime: 0}, _unlocked: true});
    for (const name of ['_tone', '_noise', '_sample', '_meow']) {
      audio[name] = (...args) => sounds.push([name, ...args]);
    }
    function capture() {
      for (const event of game.takeEvents()) {
        scene.onEvent(event);
        audio.event(event);
      }
      return {
        sounds: sounds.splice(0), pose: scene._visitorPose(),
        unpack: scene._unpackPose(game.inspected.bag), reply: game.inquiry
      };
    }
    game.begin();
    game.inspect('passport');
    game.ask('catpass');
    const closed = capture();
    assert.equal(scene.hasCat, false);
    assert.equal(closed.unpack.visible, false);
    assert.ok(!closed.sounds.some(([name]) => name === '_meow'));
    game.inspect('bag');
    const open = capture();
    const cat = game.current.baggage.animals === 1;
    assert.equal(open.unpack.items.some(item => item.kind === 'cat'), cat);
    assert.equal(open.sounds.some(([name]) => name === '_meow'), cat);
    return closed;
  }
  assert.deepEqual(probe('3-d-reisetasche-a'), probe('3-d-reisetasche-b'));
});

test('Die Uhr läuft nur beim Prüfen, der erste Stempel vor Ablauf zählt genau einmal', () => {
  const game = new PP.Engine(20, 'timed');
  game.step(200);
  assert.equal(game.remaining, 180);
  game.begin();
  game.step(179.999);
  assert.ok(game.decide(true).correct);
  assert.equal(game.decide(false), null);
  assert.equal(game.decide(true), null);
  assert.equal(game.step(1), false);
  assert.equal(game.score, 100);
  assert.equal(game.history.length, 1);
  game.next();
  game.step(0.001);
  assert.equal(game.decide(true), null);
  assert.equal(game.next(), false);
  assert.equal(game.step(1), false);
  const result = game.result(), events = game.takeEvents();
  assert.equal(result.reason, 'timeout');
  assert.equal(result.processed, 1);
  assert.equal(result.correct, 1);
  assert.equal(result.remaining, 0);
  assert.equal(events.filter(e => e.type === 'decision').length, 1);
  assert.equal(events.filter(e => e.type === 'shiftEnd').length, 1);

  const relaxed = new PP.Engine(20, 'relaxed');
  relaxed.begin();
  relaxed.step(360);
  assert.equal(relaxed.remaining, null);
  assert.ok(relaxed.decide(true).correct);
});

test('Körper, Stimme und Weg folgen dem Entscheid, der Prüfklang folgt der Richtigkeit', () => {
  for (const allowed of [false,true]) {
    for (const correct of [false,true]) {
      const actor = 'lara';
      const reaction = PP.REACTIONS[actor][allowed ? 'allowed' : 'denied'][0];
      const event = {type:'decision', actor, allowed, correct, reaction, at:0};
      const scene = new PP.Renderer({getContext: () => null});
      const audio = new PP.Audio(), sounds = [];
      Object.assign(audio, {
        ctx:{state:'running', currentTime:0}, _unlocked:true,
        _tone(){}, _noise(){},
        _sample: name => sounds.push(name),
        _say: key => sounds.push(key),
        _audit: right => sounds.push(right ? 'richtig' : 'falsch')
      });
      scene.onEvent({type:'arrive', actor});
      scene.onEvent(event);
      audio.event(event);
      assert.equal(scene.advanceStamp(339, false), null);
      assert.equal(scene._visitorPose().route, null);
      assert.deepEqual(sounds, []);
      function frame(ms) {
        const type = scene.advanceStamp(ms, false);
        audio.ctx.currentTime = ms / 1000;
        if (type) audio.event({...event, type});
      }
      frame(340);
      frame(340);
      assert.equal(scene._visitorPose().route, allowed ? 'far-lane' : 'near-queue');
      assert.deepEqual(sounds, [allowed ? 'wood' : 'wood2', 'paper', allowed ? 'lara0' : 'lara4',
        correct ? 'richtig' : 'falsch']);
      frame(431);
      frame(1000);
      assert.equal(sounds.length, 5);
      assert.equal(sounds[4], 'relay');
    }
  }
});

test('Abgebrochene oder zu spät dekodierte Samples starten nicht mehr', async () => {
  for (const action of ['clearCase', 'pauseMusic', 'setMuted', 'late']) {
    const audio = new PP.Audio();
    let complete, starts = 0;
    const pending = new Promise(resolve => { complete = resolve; });
    Object.assign(audio, {
      ctx: {state:'running', currentTime:0, createBufferSource(){ starts++; }},
      _buses:{music:{}, game:{}}, _unlocked:true, _ramp(){}, _decode:()=>pending
    });
    assert.ok(audio._sample('wood', 0, .36, {maxDelay:.008}));
    if (action === 'late') audio.ctx.currentTime = .050;
    else {
      audio[action](true);
      if (action !== 'clearCase') audio[action](false);
    }
    complete({duration:.1});
    await pending;
    assert.equal(starts, 0, action);
  }
});

test('Vorgeladenes Holz und Papier starten im selben Aufruf trotz eines Audiotakts dazwischen', () => {
  const audio = new PP.Audio(), starts = [];
  const node = {connect(){}, gain:{}, playbackRate:{}, start:at => starts.push(at)};
  Object.assign(audio, {
    ctx:{state:'running', currentTime:.012, createBufferSource:()=>({...node}), createGain:()=>({...node})},
    _buses:{game:{}}, _unlocked:true, _decode:()=>({duration:.1}), _tone(){}, _noise(){}
  });
  audio._stamp(true, 0);
  assert.deepEqual(starts, [0, 0]);
  audio.clearCase();
  assert.equal(audio._voices.size, 0);
});

test('Haushalt übernimmt den Kontostand und endet nach fünf Nächten oder bei Schulden',()=>{
  const first=PP.settleNight(PP.household(null),{correct:10,mistakes:2});
  assert.equal(first.total,39);
  const second=PP.settleNight(PP.household(JSON.parse(JSON.stringify(first.next))),{correct:8,mistakes:4});
  assert.equal(second.balance,first.total);
  assert.equal(second.day,2);
  assert.equal(second.total,36);
  assert.equal(PP.settleNight({day:5,balance:50},{correct:12,mistakes:0}).next,null);
  assert.equal(PP.settleNight(first.next,{correct:0,mistakes:12}).next,null);
  assert.equal(PP.household({day:'bad'}).day,1);
});

test('Neue Nachtschicht wählt andere Akten, selbst wenn der Zufall dieselbe Zahl liefert',()=>{
  for(let seed=0;seed<50;seed++){
    const ids=new Set(PP.makeShift(seed).map(c=>c.id));
    const next=PP.makeShift(PP.nextNightSeed(seed,seed));
    assert.equal(next.length,12);
    assert(next.filter(c=>ids.has(c.id)).length<=4);
    for(const stage of [1,2,3])assert.equal(next.filter(c=>c.stage===stage).length,4);
  }
});
