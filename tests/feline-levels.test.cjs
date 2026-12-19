// node --test tests/feline-levels.test.cjs
// Teststriche für Browserläufe lassen sich auch mit --solutions als JSON ausgeben.
// [x1, y1, x2, y2] ist blau. Eine fünfte Zahl 1 steht für einen roten Strich.
const solutions = [
  [[110,0,390,85]],
  [[113,0,465,-112,1]],
  [[-406,96,-135,0]],
  [[110,0,195,22],[375,22,465,44]],
  [[85,0,415,155],[415,155,750,117]],
  [[118,0,355,88],[355,88,599,0,1]],
  [[140,0,440,0,1]],
  [[127,0,266,0]],
  [[140,0,596,-87]],
  [[100,0,323,178],[323,178,560,178],[560,178,715,70,1]],
  [[386,204,622,300]],
  [[120,0,975,0,1]],
  [[110,0,186,0]],
  [[120,0,485,90,1],[665,90,990,33,1]],
  [[200,0,972,0,1],[1534,289,1704,275]]
];
const masteries = {
  11:[[350,170,592,250]],
  12:[[120,0,380,0],[380,0,975,0,1]],
  13:[[35,0,95,-28],[95,-28,213,-28]]
};
if (process.argv.includes("--masteries")) {
  console.log(JSON.stringify(masteries));
  return;
}
if (process.argv.includes("--solutions")) {
  console.log(JSON.stringify(solutions));
  return;
}

const test = require("node:test");
const assert = require("node:assert/strict");
require("../feline-rider/physics.js");
require("../feline-rider/levels.js");
require("../feline-rider/model.js");
require("../feline-rider/editor.js");
const F = globalThis.FR;

// Benutzt nur die öffentlichen Bausteine des Editors und verändert keine Vorlage.
function draw(number, strokes = solutions[number-1]) {
  const track = structuredClone(F.challenges[number-1]);
  let group = Math.max(...track.lines.map(l => l.group));
  for (const [x1,y1,x2,y2,red] of strokes) {
    track.lines.push(...F.stroke([{x:x1,y:y1}, {x:x2,y:y2}], red ? "red" : "blue", ++group));
  }
  return track;
}

function race(track) {
  const ride = new F.Ride(track);
  let atGoal, reason, maxSpeed = 0;
  for (let i = 0; i < 1800; i++) {
    const s = ride.step();
    assert.ok(Number.isFinite(s.box.x + s.box.y + s.box.a + s.cat.x + s.cat.y), track.name);
    maxSpeed = Math.max(maxSpeed, Math.hypot(s.box.vx, s.box.vy));
    if (s.detached || s.box.y > 2000) break;
    if (s.wonAt === s.tick) atGoal = structuredClone(s);
    if (!reason && s.flags.length && !s.wonAt) reason = F.missing(track,s);
    if (s.tick === s.wonAt + 48) break;
  }
  return {ride, atGoal, reason, maxSpeed};
}

function finished(track) {
  const copy = F.decode(JSON.parse(JSON.stringify(F.encode(track))));
  assert.deepEqual(copy.lines, track.lines);
  const result = race(copy);
  const {ride, atGoal} = result;
  assert.ok(atGoal?.flags.length, track.name + " hat das Ziel verfehlt");
  assert.equal(atGoal.detached, false, track.name);
  assert.equal(ride.state.tick, atGoal.tick + 48, "0,4 s Auslauf");
  assert.ok(ride.state.grounded && !ride.state.detached && Math.cos(ride.state.box.a) > .9,
    track.name + " endet nicht aufrecht auf der Bahn");
  // Nach dem Zurückspulen müssen Gegenstände, Gelenke und Ziele erneut stimmen.
  const end = structuredClone(ride.state);
  ride.seek(Math.floor(atGoal.tick * .43));
  assert.ok(!ride.state.wonAt);
  while (ride.state.tick < end.tick) ride.step();
  assert.deepEqual(ride.state, end);
  return result;
}

test("Acht Demostrecken und fünfzehn unabhängige Rätsel", () => {
  assert.equal(F.demos.length, 8);
  assert.equal(F.challenges.length, 15);
  assert.equal(new Set([...F.demos, ...F.challenges].map(t => t.name)).size, 23);
  assert.equal(solutions.length, F.challenges.length);
});

for (const track of F.demos) {
  test("Vorführung · " + track.name, () => {
    const {atGoal:s, maxSpeed} = finished(track);
    const count = track.objects.filter(o => ["can","food"].includes(o.type)).length;
    assert.equal(s.collected.length, count);
    assert.equal(s.carrots.length, 0);
    if (track.demo === 2) assert.ok(s.airtime > 1);
    if (track.demo === 3) assert.equal(count, 8);
    if ([4,7].includes(track.demo)) assert.ok(s.usedSpring && s.airtime > 1);
    if (track.demo === 5) assert.equal(s.turns, 2);
    if (track.demo === 6) assert.ok(track.start.dir < 0 && s.box.vx > 0);
    if (track.demo === 8) assert.ok(s.turns === 1 && s.airtime > 1.4 && maxSpeed > 1200);
  });
}

for (const track of F.challenges) {
  test("Rätsel " + track.challenge + " · " + track.name, () => {
    const {ride} = race(track);
    assert.equal(ride.state.flags.length, 0, "Fahne schon ohne Eingabe erreichbar");
    assert.ok(!ride.state.wonAt);
    const path = draw(track.challenge);
    assert.ok(F.cost(path) <= (track.budget ?? Infinity));
    const {atGoal:s} = finished(path);
    assert.equal(s.collected.length, track.objects.filter(o => ["can","food"].includes(o.type)).length);
    assert.deepEqual(s.carrots, []);
    if ([12,15].includes(track.challenge)) assert.equal(s.turns, 1);
    if ([7,15].includes(track.challenge)) assert.ok(s.airtime >= .65);
    if (track.challenge === 8) assert.ok(s.usedSpring);
    if (track.challenge === 9) assert.ok(Math.hypot(s.box.vx,s.box.vy) <= 180);
    if (track.challenge === 13) assert.ok(s.supports.some(h=>h.type==="pillow"));
    if (track.challenge === 14) assert.ok(s.tick <= 336);
  });
}

test("Katzenlift · nur der Impuls zählt, auch wenn die rote Umfahrung die Fahne erreicht",()=>{
  for(const [strokes,first,jump,win] of [
    [solutions[7],161,174,370],
    [[[127,0,266,0,1],[304,0,366,-24,1],[366,-24,468,-123,1]],120,undefined,undefined]
  ]){
    const track=F.decode(JSON.parse(JSON.stringify(F.encode(draw(8,strokes)))));
    const ride=new F.Ride(track);
    let contact;
    for(let i=0;i<450;i++){
      const s=ride.step();
      if(s.hitObject===0)contact??=s.tick;
      assert.equal(!!s.usedSpring,jump!=null && s.tick>=jump);
      if(s.wonAt || s.detached)break;
    }
    const s=ride.state;
    assert.equal(contact,first);
    assert.equal(s.springTick,jump);
    assert.equal(s.wonAt,win);
    assert.deepEqual(s.flags,[1]);
    if(!win)assert.equal(F.missing(track,ride.seek(297)),"Die Feder hat Ted verpasst.");
  }
});

function lift(y,extra=[]){
  if(y==null)return draw(8);
  const t=draw(8,extra);
  const arc=F.arcPoints({a:{x:127,y:0},b:{x:266,y:0},mid:{x:196.5,y}},1);
  t.lines.push(...F.stroke(arc,"blue",1+Math.max(...t.lines.map(l=>l.group))));
  return t;
}

test("Katzenlift · erster Aufsetzpunkt nach dem Absprung, Stern erst bei der Fahne",()=>{
  for(const [y,x,earned,detail] of [
    [null,533.5,false,"19 px zu weit"],[-12,501,true,"1 px von der Mitte"],[10,497.4,true],
    [-8,518.1,false,"4 px zu weit"],[-15,482.8,false,"3 px zu kurz"]
  ]){
    const {ride,atGoal:s}=finished(lift(y));
    assert.ok(Math.abs(s.touchdown-x)<.1);
    assert.equal(s.mastery.earned,earned);
    if(detail)assert.equal(s.mastery.detail,detail);
    const before=ride.seek(s.wonAt-1);
    assert.equal(before.touchdown,s.touchdown);
    assert.equal(before.mastery,undefined);
  }
});

test("Katzenlift · Hilfslinie im Goldfeld und zweiter Hüpfer geben keinen Stern",()=>{
  for(const helper of [[440,-128,506,-128],[365,-180,427,-180]]){
    const {atGoal:s}=finished(lift(-12,[helper]));
    assert.ok(Math.abs(s.landing.boxX-500)<=14);
    assert.equal(s.mastery.earned,false);
  }
});

test("Kissenpost · gleichzeitige Fahne, Dose oder Ballstoss verdecken die Landung nicht",()=>{
  const flag=finished(draw(13,[[110,0,141,0]])).atGoal;
  assert.equal(flag.wonAt,179);
  assert.equal(flag.hitObject,3);
  assert.ok(flag.landed && flag.touchdown===flag.box.x);
  for(const item of [{type:"can",x:484,y:310},{type:"ball",x:505,y:-530}]){
    const track=draw(13);
    track.objects.push(item);
    const s=race(track).atGoal;
    assert.equal(s.hitObject,4);
    assert.ok(s.landed && s.touchdown===s.box.x);
  }
});

test("Kissenpost · frühere Auflage und Nachbarkissen ersetzen die geforderte Fläche nicht",()=>{
  const bridge=draw(13,[[110,0,130,0],[395,294,435,294]]);
  const {ride}=race(bridge);
  const s=ride.seek(190);
  assert.ok(s.pillows.length && s.flags.length && s.grounded && !s.wonAt);
  assert.match(F.missing(bridge,s),/Kissen/);
  assert.equal(ride.seek(195).wonAt,195);

  const side=F.withSpring(draw(13,[[40,0,95,-28],[95,-28,213,-28],[355,211.5,462,265]]),true);
  const goal=race(side).atGoal;
  assert.ok(goal.springTick && Math.abs(goal.touchdown-490)<=23);
  assert.deepEqual(goal.supports.map(h=>h.object),[2]);
  assert.equal(goal.mastery.earned,false);
});

for (const n of [11,12,13]) test("Meisterschaft " + n + " bleibt freiwillig und überlebt den Rücklauf", () => {
  const simple=finished(draw(n)).atGoal;
  assert.ok(simple.delivered && !simple.mastery.earned);
  const track=F.withSpring(draw(n,masteries[n]),true);
  const s=finished(track).atGoal;
  assert.ok(s.mastery.earned,s.mastery.detail);
  assert.ok(s.delivered && s.grounded);
  if(n===11) {
    assert.ok(Math.abs(s.touchdown-790)<=25 && Math.hypot(s.box.vx,s.box.vy)<=475);
    assert.equal(s.collected.length,1);
  }
  if(n===12) {
    assert.ok(s.apex.speed>=390 && s.apex.speed<=480 && s.turns===1);
    assert.ok(Math.hypot(s.box.vx,s.box.vy)<=900);
  }
  if(n===13) {
    assert.ok(s.springTick<s.tick && Math.abs(s.touchdown-490)<=23);
    assert.ok(s.supports.some(h=>h.object===1));
  }
});

test("Einzelne Teilziele geben keinen Meisterstern und sperren die Fahne nicht",()=>{
  for(const [n,strokes] of [
    [11,[[380,230,622,310]]],                       // langsam genug, aber vor dem Goldfeld
    [12,[[120,0,460,0],[460,0,975,0,1]]],           // Zieltempo stimmt, Scheitel zu langsam
    [13,[[38,0,95,-28],[95,-28,213,-28]]]           // echter Absprung, Landung am Kissenrand
  ]){
    const s=finished(F.withSpring(draw(n,strokes),true)).atGoal;
    assert.ok(s.delivered && !s.mastery.earned,s.mastery.detail);
    if(n===13)assert.ok(s.springTick && Math.abs(s.touchdown-490)>23);
    else assert.ok(Math.hypot(s.box.vx,s.box.vy)<=F.masteries[n].limit);
  }
});

test("Federstrecke lässt sich speichern, nur die vorgesehene Feder lässt sich importieren",()=>{
  const legacy=draw(13),extended=F.withSpring(legacy,true);
  const restored=F.decode(JSON.parse(JSON.stringify(F.encode(extended))));
  assert.deepEqual(restored.objects,extended.objects);
  assert.deepEqual(F.withSpring(restored,false).objects,legacy.objects);
  assert.ok(!finished(restored).atGoal.mastery.earned,"An der Feder vorbeifahren gibt keinen Stern");
  restored.objects.at(-1).y+=2;
  assert.throws(()=>F.decode(F.encode(restored)));
  const extra=draw(12);
  extra.objects.push(extended.objects.at(-1));
  assert.throws(()=>F.decode(F.encode(extra)));
});

test("Eine berührte Fahne allein löst kein Rätsel", () => {
  for (const [index, strokes, hint] of [
    [4, [[110,0,195,22]], /Luft/],
    [5, [[85,0,750,117]], /Dose/],
    [6, [[118,0,599,0]], /Karotte/],
    [7, [[140,0,690,158]], /Flugzeit/],
    [8, [[127,0,468,-123,1]], /Feder/],
    [9, [[140,0,596,-87,1]], /schnell/],
    [14, [[120,0,485,90],[665,90,990,33,1]], /Sekunden/]
  ]) {
    const {ride, reason} = race(draw(index,strokes));
    assert.ok(ride.state.flags.length, "Die Gegenprobe muss die Fahne erreichen");
    assert.ok(!ride.state.wonAt);
    assert.match(reason, hint);
  }
});

test("Budget gilt auch im Import, Deko ist frei und der Start bleibt fest", () => {
  const track = draw(4), length = F.cost(track);
  const extra = {x1:0,y1:730,x2:1000,y2:730,type:"green",group:99};
  track.lines.push(extra);
  assert.equal(F.cost(track),length);
  assert.ok(finished(track).atGoal);
  extra.type = "blue";
  assert.throws(() => F.decode(F.encode(track)));
  assert.match(race(track).reason, /Bleistift/);
  const moved = draw(12);
  moved.start.x += 1;
  assert.throws(() => F.decode(F.encode(moved)));
});
