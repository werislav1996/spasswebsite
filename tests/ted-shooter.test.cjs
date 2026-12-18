const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const html = readFileSync(join(__dirname, '..', 'ted-shooter.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const scope = {};
for (const name of ['TedGame', 'TouchControl']) {
  const source = scripts.find(s => s.includes('class ' + name));
  runInNewContext(source, scope, {filename:'ted-shooter.html'});
}
const {TedGame, TedLayout} = scope;
const dt = 1/60;

test('TED ’EM UP führt das bestehende Abenteuer unter dem neuen Titel weiter', () => {
  assert.match(html, /<title>TED ’EM UP – Feierabend gestrichen · Nassfutter Studios<\/title>/);
  assert.match(html, /<meta name="description" content="TED ’EM UP – Feierabend gestrichen\./);
  assert.match(html, /id="gameTitle">TED <span>’EM UP<\/span>/);
  assert.match(html, /id="gameSubtitle">.*Feierabend gestrichen</);
  assert.doesNotMatch(html, /invaders/i);
  assert.match(html, /['"]ted-feierabend-arcade-v1['"]/);
});

function drone(game, role, x, y) {
  const e = game._spawnEnemy('drone', 0, 10, {role});
  Object.assign(e, {x, y, baseY:y, invulnerable:0});
  return e;
}
function salvo(id, rage = false, level = 3) {
  const g = new TedGame({seed:17});
  g.setWeapon(id);
  g.player.level = level;
  if (rage) { g._addRage(100); g.activateRage(); }
  for (let i=0; i<100 && !g.shots.length; i++) g._firePlayer(dt);
  return g;
}

test('Reaktionen haben Abklingzeiten und verändern den Zufallsstrom der Mission nicht', () => {
  const events = [];
  const g = new TedGame({seed:81, onEvent:e=>events.push(e)});
  const original = g._randomState;
  const unique = new Set();
  for (const key of ['hurt','danger','boss','weapon','combo','upgrade','rare','rage','triumph','lose','win']) {
    let previous;
    for (let i=0; i<20; i++) {
      const text = g.reactions.line(key, g.time, true);
      assert.ok(text && text!==previous);
      previous = text;
      unique.add(text);
    }
  }
  assert.ok(unique.size>=50);
  g.time=15;
  g._comment('hurt');
  g._comment('weapon');
  assert.equal(events.filter(e=>e.type==='comment').length,1);
  assert.equal(g._randomState, original);
});

test('Eskalation braucht Ladung, gibt keine Unverwundbarkeit und lädt erst nach der Sperre', () => {
  const g = new TedGame({seed:9});
  assert.equal(g.activateRage(),false);
  g.player.shield=0;
  g._hurtPlayer(1);
  const fromDamage=g.player.rage;
  assert.ok(fromDamage>0);
  for (let i=0;i<4;i++) g._killEnemy(drone(g,'scout',600,300));
  assert.ok(g.combo>1 && g.player.rage>fromDamage);
  g._addRage(100);
  const before = g.player.invulnerable;
  assert.ok(g.activateRage());
  assert.equal(g.player.invulnerable,before);
  assert.equal(g.activateRage(),false);
  for(let i=0;i<419;i++) g.update(dt);
  assert.ok(g.player.rageTime>0);
  for(let i=0;i<3;i++) g.update(dt);
  g._addRage(100);
  assert.equal(g.player.rage,0);
  assert.equal(g.player.rageTime,0);
  for(let i=0;i<241;i++) g.update(dt);
  g._addRage(100);
  assert.ok(g.activateRage());
  g.reset();
  assert.equal(g.player.rageTime+g.player.rageLock+g.player.rage,0);
});

test('Alle acht Waffen skalieren mit dem Rang und haben eine eigene Eskalationswirkung', () => {
  const effects = {
    pulse:(a,b)=>b.length>a.length && b[0].pierce>a[0].pierce,
    spread:(a,b)=>b.length>a.length,
    rockets:(a,b)=>b[0].splash>a[0].splash,
    rail:(a,b)=>b.length===3 && b.every(s=>s.stationary),
    wave:(a,b)=>b[0].waveAmplitude>a[0].waveAmplitude,
    arc:(a,b)=>b[0].jumps>a[0].jumps,
    bounce:(a,b)=>b[0].bounces>a[0].bounces,
    charge:(a,b)=>b[0].width>a[0].width
  };
  assert.equal(TedGame.WEAPON_FAMILIES.length,8);
  for(const {id} of TedGame.WEAPON_FAMILIES) {
    const a=salvo(id), b=salvo(id,true);
    assert.ok(effects[id](a.shots,b.shots),id);
    assert.ok(b.shots.every(s=>s.raging && s.damage>0 && s.weapon===id));
    assert.ok(b._shotClock<a._shotClock);
    assert.ok(salvo(id,false,6).shots.reduce((v,s)=>v+s.damage,0)>a.shots.reduce((v,s)=>v+s.damage,0));
  }
});

test('Blitz springt nur einmal pro Ziel, Flummi trifft auf dem Rückweg, Kanone lädt neu', () => {
  const g=salvo('arc');
  const s=g.shots[0];
  const targets=[0,110,205,620].map(dx=>drone(g,'gunship',s.x+dx,s.y));
  g._collisions();
  assert.equal(new Set(s.hitIds).size,3);
  assert.equal(targets[3].hp,targets[3].maxHp);
  const b=salvo('bounce');
  b.shots.length=1;
  const disc=b.shots[0];
  disc.x=1200;disc.vy=0;
  const e=drone(b,'gunship',1200,disc.y);
  b._collisions();
  const hp=e.hp;
  for(let i=0;i<11;i++){b._updateShots(dt);b._collisions();}
  assert.ok(disc.vx<0 && e.hp<hp);
  const c=new TedGame({seed:2});
  c.setWeapon('charge');
  for(let i=0;i<55;i++) c._firePlayer(dt);
  assert.equal(c.shots.length,0);
  assert.ok(c.player.weaponCharge>.5);
  for(let i=0;i<10;i++) c._firePlayer(dt);
  assert.equal(c.shots.length,1);
  assert.ok(c.shots[0].stationary);
});

test('Schild, Sanitäter, Teilung, Diebstahl und Späher reagieren auf den Spieler', () => {
  const g=new TedGame({seed:3});
  const guard=drone(g,'shield',640,270);
  g._updateDrone(guard,dt);
  g._damageEnemy(guard,20);
  assert.ok(guard.hp>guard.maxHp-6);
  const medic=drone(g,'medic',720,240);
  g._fireEnemy(medic);
  assert.ok(guard.armour>0 && guard.hp===guard.maxHp);
  const splitter=drone(g,'splitter',680,320);
  g._damageEnemy(splitter,splitter.hp*.6);
  assert.equal(g.enemies.filter(e=>e.role==='shard').length,2);
  const thief=drone(g,'thief',540,310);
  g._spawnDrop('shield',525,310);
  g._updateDrone(thief,dt);
  assert.equal(thief.stolen,'shield');
  g._killEnemy(thief);
  assert.ok(g.drops.some(d=>!d.dead && d.type==='shield'));
  const scout=drone(g,'scout',430,230);
  g._addRage(100);g.activateRage();g._updateDrone(scout,dt);
  assert.ok(scout.panic>0 && scout.x>430);
});

test('Goldnapf kombiniert Magnet, Overdrive und Bonusenergie. Verpasste Ziele geben keine Prämie', () => {
  const g=new TedGame({seed:27});
  g._collect({type:'gold'});
  assert.ok(g.player.magnet>0 && g.player.overdrive>0);
  const rage=g.player.rage;
  g._collect({type:'energy'});
  assert.equal(g.player.rage,rage+12);
  g.time=5;g._updateContract();
  for(let i=0;i<3;i++)g._progress('kills');
  assert.equal(g.contractsWon,1);
  g.time=35;g._updateContract();g.time+=1;
  g.player.shield=0;g._hurtPlayer(1);g._updateContract();
  assert.equal(g.contract,null);
  assert.equal(g.contractsWon,1);
});

test('Alle neun Bossphasen lassen Zeit und Platz zum Ausweichen, auch im Hochformat', () => {
  for(const [width,height] of [[1280,720],[1280,540],[900,1180]]) {
    for(const style of [3,4,5]) for(const phase of [0,1,2]) {
      const g=new TedGame({seed:8});
      g.setViewport(width,height,{portrait:height>width});
      const e=g._spawnEnemy('boss',3,21,{bossStyle:style});
      Object.assign(e,{x:width*.78,bossPhase:phase,invulnerable:0});
      g.player.shield=0;
      g._fireEnemy(e);
      const danger=g.threats.filter(s=>s.stationary);
      assert.ok(danger.length && danger.every(s=>s.warn>=1.2));
      g._collisions();
      assert.equal(g.player.hp,g.player.maxHp);
      const p=g.player, b=g.bounds;
      const safe=(x,y)=>danger.every(s=>s.kind==='zone'
        ? Math.hypot(x-s.x,y-s.y)>s.r+18 : Math.abs(s.vx?y-s.y:x-s.x)>s.r+18);
      let exits=0;
      for(let x=b.xMin;x<=b.xMax;x+=15)for(let y=b.yMin;y<=b.yMax;y+=15) {
        if(Math.hypot(x-p.x,y-p.y)<210 && safe(x,y+52))exits++;
      }
      assert.ok(exits>0,style+' phase '+phase);
      for(const s of danger)s.warn=0;
      p.x=danger[0].vx?p.x:danger[0].x;
      p.y=danger[0].vy?p.y:danger[0].y-52;
      g._collisions();
      assert.equal(p.hp,p.maxHp-1);
    }
  }
});

test('Mission mit normalem Schaden, Bossfolge, Statistik und Übergang in Endless', () => {
  const bosses=[], phases=new Set();
  const g=new TedGame({seed:1,onEvent:e=>{if(e.type==='boss')bosses.push(e.bossStyle);}});
  for(let i=0;i<10805 && g.status==='playing';i++){
    const target=g.enemies.filter(e=>!e.dead && e.x>320)
      .sort((a,b)=>(b.kind==='boss')-(a.kind==='boss') || a.x-b.x)[0];
    if(target?.kind==='boss')phases.add(target.bossStyle+'-'+target.bossPhase);
    if(g.player.rage===100)g.activateRage();
    if(g.player.hp<=2 && g.threats.length>2)g.activateSpecial();
    g.update(dt,{target:{x:210,y:target?target.y+target.hitOffsetY-44:300}});
  }
  assert.deepEqual(bosses,[3,4,5,2]);
  assert.equal(phases.size,12);
  assert.equal(g.bossKills,4);
  assert.equal(g.status,'won');
  assert.equal(g.favouriteWeapon,'Pulsblaster');
  assert.ok(g.continueEndless());
  assert.equal(g.player.level,6);
  assert.equal(g.status,'playing');
  assert.equal(g.threats.length,0);
});

test('Zweiter Finger übernimmt die Bewegung nicht, Objektgrenzen halten auch im Hochformat', () => {
  const input=new TedLayout.TouchControl();
  assert.ok(input.begin(1,{x:0,y:0},{x:220,y:340},'stick'));
  input.move(1,{x:38,y:5});
  assert.equal(input.end(2),false);
  assert.ok(input.input().x>.8);
  assert.ok(input.end(1));
  const g=new TedGame({seed:9});
  g.setViewport(900,1100,{portrait:true});
  for(let i=0;i<450;i++){
    g._addThreat({x:0,y:0});
    g._addPlayerShot({x:0,y:0});
    g._spawnEnemy('drone');
    g._spawnDrop('energy',240,260);
  }
  assert.deepEqual([g.threats.length,g.shots.length,g.enemies.length,g.drops.length],[108,155,4,16]);
});

test('Geladene Schilde erden den Blitz und schirmen die hintere Drohne vor der Kanone ab',()=>{
  for(const id of ['arc','charge']){
    const g=salvo(id),s=g.shots[0];
    const behind=drone(g,'scout',s.x+180,s.y);
    const shield=drone(g,'shield',s.x,s.y);
    shield.guarding=true;
    g._collisions();
    assert.equal(behind.hp,behind.maxHp);
    assert.ok(shield.hp<shield.maxHp);
    if(id==='charge'){
      assert.equal(s.blocked,shield.id);
      assert.ok(!shield.guarding&&shield.brokenUntil>g.time);
      g._collisions();assert.equal(behind.hp,behind.maxHp);
    }
  }
});
test('Flummi steuert den Winkel und profitiert nur vom ersten Abprall',()=>{
  const g=salvo('bounce'),s=g.shots[0],direct=s.damage;
  const h=new TedGame({seed:2});h.setWeapon('bounce');
  while(!h.shots.length)h.update(dt,{y:-1});
  assert.ok(Math.abs(h.shots[0].vy)>Math.abs(s.vy));
  for(let i=0;i<2;i++){
    s.y=g.bounds.yMin+15;s.vy=-180;g._updateShots(dt);
    assert.equal(s.damage,direct*1.4);
  }
});
test('Fünf Endlosschichten unterscheiden Begleitschutz, Reihenfolge und Zeiten',()=>{
  const g=new TedGame({seed:23});g.reset('endless');
  const observed=[];
  for(let wave=0;wave<5;wave++){
    const log=[],seen=new Set();
    for(let moment=0;moment<40;moment++){
      g.time=wave*40+moment;g._director();
      if(moment===0)log.push(g.enemies.find(e=>e.kind==='drone').formation);
      if(moment===1&&wave===0){
        const ys=g.enemies.filter(e=>e.path==='wide').map(e=>e.baseY);
        assert.equal(ys.length,5);
        assert.ok(Math.max(...ys)-Math.min(...ys)>240);
      }
      for(const e of g.enemies)if(e.kind!=='drone'&&!seen.has(e.id)){
        seen.add(e.id);log.push(e.kind+'@'+moment);
      }
    }
    assert.equal(log[3],'boss@28');
    assert.equal(log.length,4);
    observed.push(log.join(','));
    g.enemies.length=0;g._formationQueue.length=0;
  }
  assert.equal(new Set(observed).size,5);
});
