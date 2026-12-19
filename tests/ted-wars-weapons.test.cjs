// node tests/ted-wars-weapons.test.cjs
// Echte Spielskripte und Kollisionsmaske, keine nachgebaute Waffenlogik.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
for (const [, file, code] of read('ted-wars.html').matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)) {
  const src = file ? read(file) : code;
  if (!src.includes('window.WAR_ASSETS=')) new Function(src)();
  if (globalThis.WarGame) break;
}

const tick = 1/60;
const step = (g, n=1, input={}) => {
  for (let i=0; i<n; i++) g.update(tick, input);
};
function arena(w) {
  const g = new WarGame({seed:92}).start({mode:'hotseat', rules:{wind:0, rise:0}});
  const events = [];
  g.onEvent = event => events.push(event);
  g.props = [];
  g.time = 125;
  g._supplyAt = Infinity;
  g.terrain._fillRect(0,0,1600,900,0);
  g.terrain._fillRect(0,500,1600,400);
  g.units.forEach((a,i) => Object.assign(a, {x:1300+i*70, y:500}));
  if (w.owner !== 'all') g._activeIndex = g.units.findIndex(a => a.character === w.owner);
  const u = g.active, v = g.units.find(a => a.team !== u.team);
  u.x = 300;
  v.x = w.type === 'melee' ? 356 : 500;
  u.hp = 85;
  g.setAim(0);
  if (w.id === 'rope') g.terrain._fillRect(180,285,240,12,3);
  if (w.id === 'torch') g.terrain._fillRect(360,388,68,112,2);
  if (w.id === 'bridge') g.terrain._fillRect(348,500,118,400,0);
  if (w.id === 'chute') Object.assign(u, {y:238, grounded:false, vy:545});
  return {g,u,v,events};
}

// Die vier Läufe je Definition teilen dieselbe Startaufstellung. Nahe Ziele,
// ein Schacht, eine Decke und ein Hindernis erzwingen die jeweilige Wirkung.
function prepare(w, scenario) {
  const test = arena(w);
  const {g,u,v} = test, id = w.id;
  const edge = scenario === 'left' || scenario === 'right';
  if (edge) {
    // Keine zweite Figur in der Zielzone des Laserpointers am rechten Rand.
    g.units.forEach((a,i) => { if (a !== v) a.x = 900+i*70; });
    u.x = scenario === 'left' ? 30 : 1570;
  }
  if (w.fuse && w.charge) v.x = 530;
  if (id === 'seeker') v.x = 830;
  if (id === 'bot') v.x = 160;
  if (id === 'mine' || id === 'dynamite') v.x = 362;
  if (id === 'magnet') test.crate = g._addProp('crate',661,500);
  if (id === 'officechair') {
    test.ally = g.units.find(a => a !== u && a.team === u.team);
    test.ally.x = 680;
  }

  const entry = () => g.inventory().find(i => i.id === id);
  assert.equal(entry().remaining, w.ammo);
  if (w.owner !== 'all') assert(!Object.hasOwn(v.ammo, id));
  if (w.unlock) {
    g.time = w.unlock - tick;
    assert(entry().locked && !g.selectWeapon(id));
    g.time = w.unlock;
  }
  assert(g.canAct && g.selectWeapon(id));
  assert.equal(g.selectedWeapon, w);
  if (Number.isFinite(w.ammo)) {
    u.ammo[id] = 0;
    assert(!entry().available && !g.selectWeapon(id) && !g.fire());
    u.ammo[id] = w.ammo;
  }
  assert(g.setAim(edge ? (scenario === 'left' ? 180 : 0) : id === 'rope' ? 90 : id === 'seeker' ? 27 : 0));
  if (w.fuse) {
    for (const seconds of [0,8,1]) {
      assert(g.setFuse(seconds));
      assert.equal(g.fuse, seconds === 8 ? 5 : 1);
    }
  }
  if (w.targeted) {
    const x = {teleport:750, pointer:586, afterwork:440, magnet:550, tornado:565, supply:300}[id] ?? v.x;
    assert(!g.setTarget(NaN,100));
    const valid = g.setTarget(edge ? (scenario === 'left' ? -70 : 1670) : x,475);
    assert.equal(valid, !(edge && id === 'pointer'));
    assert.deepEqual(g.target,{x:edge ? u.x : x, y:475});
  }
  return test;
}

function finish(g, input={}, observe=()=>{}) {
  const initialTeam = g.active.team;
  if (g.phase === 'aim' && g.active.alive) assert(g.skipTurn());
  for (let i=0; i<900 && g.turnNumber === 1; i++) {
    step(g,1,input);
    observe();
  }
  assert.equal(g.turnNumber, 2);
  assert(g.active.alive && g.active.team !== initialTeam && g.canAct);
  assert(!g._attackPending() && !g.remainingShots && !g.queuedShots && !g.retreatTime);
  assert.equal(g.gravity, 1);
  for (const a of g.units) {
    assert([a.x,a.y,a.vx,a.vy,a.hp].every(Number.isFinite));
    assert(a.x >= 14 && a.x <= 1586);
  }
}

// Der Randlauf zielt nach aussen. Fehlende Anker, ungültige Bauplätze und
// ein roter Punkt ohne sichtbaren Gegner dürfen keine Ladung kosten.
const placed = ['mine','dynamite','chair','bot','officechair','mouse','vacuum','duck'];
function boundary(w, scenario) {
  const {g,u} = prepare(w,scenario), id = w.id;
  const fired = g.fire(.56);
  if (scenario === 'death') {
    assert(fired);
    g._killUnit(u,'water');
    assert(!g.fire() && !g.jump() && !g.selectWeapon(id));
    assert(!u.rope && !u.jetpack && !g.canMove);
    if (id === 'burger') assert.equal(g.burgerFlight,g.projectiles[0]);
  } else if ([...placed,'rope','bridge','wall','pointer'].includes(id)) {
    assert(!fired && g.canAct);
    assert.equal(u.ammo[id],w.ammo);
  } else {
    assert(fired);
    if (id === 'shotgun') assert(g.fire());
    assert.equal(u.ammo[id],w.ammo-1);
  }
  finish(g,{move:scenario === 'right' ? 1 : -1});
}

const beams = {shotgun:2, scrap:5, fingers:2, doom:2, ufo:3, smg:8, laser:1, pistol:1,
  hammer:1, paw:1, bat:1, firefist:1};
const shots = {bazooka:1, grenade:1, dynamite:1, tuna:1, hairball:6, mouse:1, meteor:1,
  martin9000:4, chair:1, vacuum:1, chaos:1, duck:1, portal:1, airstrike:5, barrage:7,
  seeker:1, holy:1, bot:1, burger:1, litter:9, officechair:1, board:1};
const blasts = {...shots, mine:1, ufo:3, portal:0, litter:0, officechair:0, chaos:4};

function functional(w) {
  const {g,u,v,ally,crate,events} = prepare(w,'normal');
  const id = w.id;
  const paths = g._paths(.56);
  if (w.charge) {
    assert.equal(paths.length, id === 'martin9000' ? 4 : 1);
    assert.notDeepEqual(g.trajectory(.25)[1], g.trajectory(.88)[1]);
  } else assert.equal(paths.length, 0);
  const before = g.terrain.version;
  assert(g.fire(.56), g.message);
  const queued = {smg:8, ufo:3, airstrike:5, barrage:7, litter:9};
  assert.equal(g.queuedShots,queued[id] || 0);
  assert.equal(u.ammo[id],w.ammo-1);
  if (id === 'shotgun') {
    assert(g.canAct && g.remainingShots === 1 && !g.selectWeapon('pistol'));
    assert(g.setAim(1) && g.fire());
    assert.equal(u.ammo[id],w.ammo-1);
    assert.equal(g.stats.shots[u.team],1);
  }
  if (w.endsTurn) {
    assert(!g.canAct && g.phase === 'resolve' && !g.fire());
    assert.equal(g.canMove,id !== 'burger');
    assert.equal(g.retreatTime, ['teleport','nine','shield'].includes(id) ? .6 : 2);
  } else assert(g.canAct && !g.retreatTime);

  const projectiles = new Set(), rays = new Set();
  const observe = () => {
    for (const p of g.projectiles) {
      assert.equal(p.weapon,id);
      assert([p.x,p.y,p.vx,p.vy,p.life].every(Number.isFinite));
      projectiles.add(p);
    }
    for (const b of g.beams) rays.add(b);
  };
  observe();
  if (w.fuse) assert.equal(g.projectiles[0].life,1);
  if (w.charge) {
    assert.equal(g.lastShot.power,.56);
    step(g,4);
    for (const [i,points] of paths.entries()) {
      assert.equal(g.projectiles[i].x,points[1].x);
      assert.equal(g.projectiles[i].y,points[1].y);
    }
  }

  const p = g.projectiles[0], t = g.terrain;
  switch (id) {
    case 'holy':
      assert(g.units.every(a => a.ammo.holy === (a.team === u.team ? 0 : 1)));
      break;
    case 'dynamite':
      assert.equal(p.fuse,3);
      break;
    case 'mine':
      assert(!g.props[0].armed);
      step(g,91,{move:-1});
      assert(!g.props[0].armed && v.hp === v.maxHp);
      break;
    case 'rope': {
      const length = u.rope.length;
      step(g,18,{move:1,up:true});
      const short = u.rope.length;
      assert(short < length && u.y < 500 && u.x > 300);
      step(g,18,{move:-1,down:true});
      assert(u.rope.length > short && u.vx < 0);
      assert(g.fire() && !u.rope && u.ammo.rope === w.ammo-1);
      break;
    }
    case 'jetpack':
      assert.equal(u.jetpack,4.5);
      step(g,10,{up:true});
      step(g,12,{up:true,move:1});
      assert(u.vy < 0 && u.y < 500 && u.vx > 0);
      step(g,22,{down:true,move:-1});
      assert(u.vy > 0 && u.vx < 0);
      assert(g.fire() && !u.jetpack && g.canAct);
      break;
    case 'teleport':
      assert(u.x === 750 && u.y === 500 && u.grounded && !g._bodyBlocked(u.x,u.y));
      break;
    case 'paw': assert(v.vx > 550 && v.vy < 0); break;
    case 'bat': assert(v.vx > 650 && v.vy > -150); break;
    case 'hammer': assert(v.vy < -400); break;
    case 'firefist': assert(v.vy < -550 && u.vy < -400); break;
    case 'nine':
    case 'shield':
      assert.equal(u.hp,id === 'nine' ? 110 : 85);
      assert.equal(g._damageUnit(u,20,'pistol',null,v.id),10);
      assert.equal(g._damageUnit(u,20,'pistol',null,v.id),20);
      break;
    case 'magnet':
      step(g,10);
      assert(v.x > 500 && crate.x < 661);
      break;
    case 'tornado':
      step(g,40);
      assert(v.y < 450 && v.vy < 0);
      break;
    case 'vacuum':
      step(g,41);
      assert(v.x < 500 && !p.dead);
      break;
    case 'bot':
      assert.equal(p.life,6);
      step(g);
      assert(p.vx < 0);
      break;
    case 'duck': assert(p.vy < 0); break;
    case 'afterwork':
      step(g,40);
      assert.equal(v.hp,140);
      step(g,5);
      assert(v.vx > 0 && u.vx < 0);
      break;
    case 'pointer':
      step(g,40);
      assert(v.x > 550 && v.hp === 140);
      break;
    case 'supply':
      assert(g.props[0].parachute && g.props[0].y < 100);
      break;
    case 'officechair':
      assert.equal(p.life,3);
      step(g,28);
      assert(v.vy < -400);
      break;
    case 'drill':
      assert(!t.solid(300,645) && t.solid(300,680));
      step(g,55);
      assert(u.grounded && u.y > 640);
      break;
    case 'torch':
      assert(!t.solid(399,476) && t.solid(399,402));
      step(g,90,{move:1});
      assert(u.x > 418);
      break;
    case 'chute':
      g.wind = 30;
      step(g);
      assert(u.floating && u.vy <= 108 && u.vx > 0);
      step(g,150);
      assert(u.grounded && !u.floating && !u.chute && u.hp === 85);
      break;
    case 'bridge':
      assert.equal(t.materialAt(390,505),4);
      step(g,90,{move:1});
      assert(u.x > 410 && u.grounded);
      g._carve(390,505,16);
      assert(!t.solid(390,505));
      break;
    case 'wall':
      assert.equal(t.materialAt(350,455),6);
      assert(t.lineHit(300,471,500,471));
      g._carve(348,471,24);
      assert(!t.lineHit(300,471,500,471));
      break;
    case 'costume': {
      const mine = g._addProp('mine',u.x,u.y,{armedAt:0});
      step(g,8);
      assert(u.disguised && mine.alive && mine.armed);
      break;
    }
    case 'artifact':
      assert.equal(g.gravity,.5);
      assert(g.selectWeapon('bazooka') && g.fire(.56));
      step(g,4);
      assert(Math.abs(g.projectiles[0].vy-200*4*tick) < 1e-6);
      break;
  }

  const retreat = id === 'mine' || id === 'dynamite' ? {move:-1} : {};
  finish(g,retreat,id === 'artifact' ? undefined : observe);
  if (id === 'mine' || id === 'dynamite') assert(u.x < 200 && u.hp === 85);
  assert.equal(projectiles.size,shots[id] || 0);
  assert.equal(rays.size,beams[id] || 0);
  const hits = events.filter(e => e.type === 'hit' && e.weapon === id);
  const harm = hits.filter(e => e.unit === v).reduce((sum,e) => sum+e.damage,0);
  assert(w.damage ? harm > 0 && harm <= w.damage : !harm);
  const explosions = events.filter(e => e.type === 'explosion' && e.weapon === id);
  if (Object.hasOwn(blasts,id)) {
    assert.equal(explosions.length,blasts[id]);
    if (blasts[id] && id !== 'board') assert(explosions.some(e => e.removed > 0));
  }
  if (w.fuse) assert(events.some(e => e.type === 'bounce' && e.weapon === id));
  if (id === 'chaos') assert(explosions.at(-1).radius === w.radius && explosions[0].radius < w.radius);
  if (id === 'portal') assert(Math.abs(v.x-500) > 100 && v.grounded && !g._bodyBlocked(v.x,v.y));
  if (id === 'litter') {
    assert(t.version === before+9 && !g._bodyBlocked(v.x,v.y));
    const spot = g._safeSpot(406,500,0,v.id);
    assert(spot && t.materialAt(spot.x,spot.y+1) === 5);
    Object.assign(v,spot);
    step(g,1,{move:1});
    assert(v.grounded && v.vx === 46);
  }
  if (id === 'tornado') assert(v.x > 565);
  if (id === 'officechair') assert.deepEqual(hits.map(e => e.unit.id), [v.id,ally.id]);
  if (id === 'supply') {
    step(g,115);
    const drop = events.find(e => e.type === 'pickup' && e.unit === u);
    assert(u.hp === 115 && WAR_WEAPON_BY_ID[drop.weapon].owner === u.character);
    assert.equal(u.ammo[drop.weapon],WAR_WEAPON_BY_ID[drop.weapon].ammo+(drop.weapon === 'supply' ? 0 : 1));
  }
  if (id === 'shotgun') assert.deepEqual(hits.map(e => e.damage),[25,25]);
  if (['smg','laser','pistol','fingers','doom','hammer','paw','firefist','bat','portal','magnet','tornado'].includes(id))
    assert.equal(harm,w.damage);
}

const exercise = (w, label, fn) => {
  try { fn(); }
  catch (err) {
    throw new Error(w.id+' ('+label+')', {cause:err});
  }
};
assert.equal(WAR_WEAPONS.length,52);
assert.equal(new Set(WAR_WEAPONS.map(w => w.id)).size,52);
const training = new WarGame({seed:92}).start({mode:'training'});
for (const w of WAR_WEAPONS) {
  assert(training.selectWeapon(w.id) && training.active.ammo[w.id] === Infinity);
  exercise(w,'Einsatz',() => functional(w));
  for (const scenario of ['left','right','death']) exercise(w,scenario,() => boundary(w,scenario));
}
console.log('Alle 52 Waffen im Einsatz, an beiden Kartenrändern und beim Tod der aktiven Figur bestanden.');

// Gegenproben mit derselben Aufstellung wie beim erfolgreichen Einsatz.
for (const w of WAR_WEAPONS.filter(w => w.fuse)) {
  const {g,v} = arena(w);
  v.x = 970;
  assert(g.selectWeapon(w.id) && g.setFuse(1) && g.setAim(44) && g.fire(.15));
  const p = g.projectiles[0];
  step(g,59);
  assert(!p.dead && p.fuse > 0, w.id);
  step(g,2);
  assert(p.dead && p.fuse === 0, w.id);
}
for (const id of placed) {
  const {g,u} = arena(WAR_WEAPON_BY_ID[id]);
  g.terrain._fillRect(319,390,40,110,2);
  const ammo = u.ammo[id];
  assert(g.selectWeapon(id) && !g.fire() && g.canAct && u.ammo[id] === ammo, id);
}
for (const id of ['laser','pistol','smg','scrap','shotgun','fingers','doom','afterwork','pointer']) {
  const {g,u,v} = arena(WAR_WEAPON_BY_ID[id]);
  g.terrain._fillRect(367,370,61,130,3);
  assert(g.selectWeapon(id));
  if (id === 'pointer') {
    assert(!g.setTarget(355,475) && !g.fire() && u.ammo.pointer === 1);
    continue;
  }
  if (id === 'afterwork') assert(g.setTarget(355,475));
  assert(g.fire());
  if (id === 'shotgun') assert(g.fire());
  finish(g);
  if (id === 'afterwork') assert(v.hp > 135);
  else if (id === 'fingers' || id === 'doom') assert(!g.terrain.solid(393,465) && v.hp < 140);
  else assert(g.terrain.craters.length && v.hp === 140, id);
}
for (const id of ['airstrike','barrage','meteor','board','ufo']) {
  const {g,v,events} = arena(WAR_WEAPON_BY_ID[id]);
  g.terrain._fillRect(150,217,750,90,3);
  assert(g.selectWeapon(id) && g.setTarget(v.x,475) && g.fire());
  finish(g);
  const impacts = events.filter(e => e.type === 'explosion' && e.weapon === id);
  assert.equal(impacts.length,blasts[id]);
  assert(impacts.every(e => e.y < 307 && e.removed > 0) && v.hp === 140, id);
}
{
  const {g,u} = arena(WAR_WEAPON_BY_ID.teleport);
  g.terrain._fillRect(620,0,310,900,0);
  assert(g.selectWeapon('teleport') && !g.setTarget(750,480) && !g.fire());
  assert(g.canAct && u.ammo.teleport === 1 && u.x === 300);
}
function rocketX(wind) {
  const {g} = arena(WAR_WEAPON_BY_ID.bazooka);
  g.wind = wind;
  assert(g.selectWeapon('bazooka') && g.setAim(47) && g.fire(.6));
  step(g,30);
  return g.projectiles[0].x;
}
assert(rocketX(34) > rocketX(-34));
function seeker(mode) {
  const {g,u,v} = arena(WAR_WEAPON_BY_ID.seeker);
  v.x = 830;
  for (const a of g.units) if (a.team !== u.team) a.disguised = mode === 'hidden' || a !== v;
  if (mode === 'blocked') g.terrain._fillRect(720,100,60,400,3);
  assert(g.selectWeapon('seeker') && g.setAim(27) && g.fire(.56));
  step(g,23);
  const p = g.projectiles[0], before = p.vy;
  step(g,10);
  return [before,p.vy];
}
const visible = seeker('visible'), hidden = seeker('hidden');
assert.equal(visible[0],hidden[0]);
assert(visible[1] > 0 && hidden[1] < 0);
assert.deepEqual(seeker('blocked'),hidden);
{
  const {g,u,events} = arena(WAR_WEAPON_BY_ID.jetpack);
  assert(g.selectWeapon('jetpack') && g.fire());
  step(g,269);
  assert(u.jetpack > 0);
  step(g,2);
  assert(!u.jetpack && g.canAct && !g.selectWeapon('jetpack'));
  assert.deepEqual(events.filter(e => e.type === 'jetpack').map(e => e.action),['start','stop']);
}
{
  const {g,u} = arena(WAR_WEAPON_BY_ID.costume);
  assert(g.selectWeapon('costume') && g.fire());
  const mine = g._addProp('mine',u.x,u.y,{armedAt:0});
  for (let i=0; i<4; i++) {
    const turn = g.turnNumber;
    if (g.canAct) assert(g.skipTurn());
    for (let n=0; n<180 && g.turnNumber === turn; n++) step(g);
    assert.equal(g.turnNumber,turn+1);
    assert(mine.alive && u.hp === 85);
    assert.equal(u.disguised,g.active !== u);
  }
  assert.equal(g.active,u);
  step(g);
  assert(!mine.alive && u.hp < 85);
}
{
  const {g,v,events} = arena(WAR_WEAPON_BY_ID.chair);
  g.terrain._fillRect(385,462,24,38,2);
  v.x = 651;
  assert(g.selectWeapon('chair') && g.fire());
  finish(g);
  assert(events.some(e => e.type === 'bounce' && e.weapon === 'chair') && v.hp < v.maxHp);
}
function lureDuration(cat) {
  const {g,u,v} = arena(WAR_WEAPON_BY_ID.pointer);
  if (cat) g._activeIndex = g.units.indexOf(v);
  const target = cat ? u : v;
  assert(g.selectWeapon('pointer') && g.setTarget(target.x+70,475) && g.fire());
  return target.luredUntil-g.time;
}
assert(lureDuration(true) > lureDuration(false));
console.log('Zünder, Ablage, Deckung, Abwürfe, Ziele, Wind, Suchflug, Jetpack, Verkleidung und Stuhlsprung bestanden.');
