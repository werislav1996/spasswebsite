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

function dragControl(g, x, y) {
  const ctl = new TedLayout.TouchControl();
  ctl.begin(7, {x:100,y:300}, g.player, 'drag');
  ctl.move(7, {x:100+x,y:300+y});
  return ctl;
}

test('Ziehen und sofortiger Boost oder acht Schritte Anlauf enden ohne Rückflug', () => {
  for (const wait of [0,8]) {
    const g = new TedGame({seed:17}), p = g.player;
    const ctl = dragControl(g,0,-40);
    const step = () => g.update(dt,ctl.input());
    for (let i=0;i<wait;i++) step();
    const start = p.y;
    assert.ok(g.dash(ctl.input()));
    assert.deepEqual([p.dashTime,p.dashCd,p.invulnerable],[.19,2.8,.30]);
    for (let n=1;n<=36;n++) {
      step();
      assert.equal(p.x,192);
      assert.equal(p.y,Math.max(190,start-20.5*n));
    }
    ctl.move(7,{x:100,y:263});
    step();
    assert.ok(Math.abs(p.y-193.36)<1e-8);
  }
});

test('Freier Boost, alle vier Ränder, Fingerbewegung während des Schubs und gesperrter Boost', () => {
  for (const [dx,dy,atRight] of [[1,0],[1,0,true],[-1,0],[0,1],[0,-1]]) {
    const g = new TedGame({seed:17}), p = g.player, b = g.bounds;
    if (atRight) p.x=b.xMax-30;
    const ctl = dragControl(g,40*dx,40*dy);
    const x=p.x, y=p.y;
    assert.ok(g.dash(ctl.input()));
    for(let n=1;n<=11;n++) {
      if (n===4) ctl.move(7,{x:122,y:317});
      g.update(dt,ctl.input());
      assert.equal(p.x, Math.min(b.xMax,Math.max(b.xMin,x+20.5*n*dx)));
      assert.equal(p.y, Math.min(b.yMax,Math.max(b.yMin,y+20.5*n*dy)));
    }
    const endX=p.x, endY=p.y;
    if(dx===1) assert.equal(endX,atRight?b.xMax:417.5);
    for(let i=0;i<25;i++) g.update(dt,ctl.input());
    assert.deepEqual([p.x,p.y],[endX,endY]);
    ctl.move(7,{x:122-4*dx,y:317-4*dy});
    const target={...ctl.input().target};
    assert.equal(g.dash(ctl.input()),false);
    assert.deepEqual({...ctl.input().target},target);
    g.update(dt,ctl.input());
    assert.deepEqual([p.x,p.y],[endX-4.48*dx,endY-4.48*dy]);
  }
});

test('Tasten, Fokus und relativer Stick liefern schon vor dem ersten Tick die Richtung', () => {
  const ctl = new TedLayout.TouchControl(), g = new TedGame({seed:7});
  g.dash(ctl.input());
  g.update(dt);
  assert.equal(g.player.x,212.5);
  g.reset();
  const keys=new Set(['KeyW','ControlLeft']);
  assert.ok(ctl.input(keys).focus);
  g.rememberDirection(ctl.input(keys));
  keys.clear();
  g.dash(ctl.input(keys));
  g.update(dt);
  assert.equal(g.player.y,367.2-20.5);
  g.reset();
  g.dash(ctl.input(new Set(['ArrowDown'])));
  g.update(dt);
  assert.equal(g.player.y,367.2+20.5);
  g.reset();
  ctl.begin(7,{x:0,y:0},g.player,'stick');
  ctl.move(7,{x:0,y:-42});
  assert.ok(g.dash(ctl.input()));
  ctl.move(7,{x:42,y:0});
  assert.equal(ctl.end(8),false);
  for(let i=0;i<11;i++) g.update(dt,ctl.input());
  assert.deepEqual([g.player.x,g.player.y],[192,190]);
  g.update(dt,ctl.input());
  assert.ok(Math.abs(g.player.x-192-410*dt)<1e-8);
  ctl.end(7);
  const x=g.player.x;
  g.update(dt,ctl.input());
  assert.equal(g.player.x,x);
});

test('Im Hochformat zählt die letzte Fingerbewegung, auch quer zum alten Ziehziel', () => {
  const g = new TedGame({seed:17});
  g.setViewport(900,1180,{portrait:true});
  const p = g.player, ctl=dragControl(g,0,150);
  ctl.move(7,{x:107,y:443});
  g.update(dt,ctl.input());
  const x=p.x,y=p.y;
  assert.ok(g.dash(ctl.input()));
  g.update(dt,ctl.input());
  assert.ok(p.x>x && p.y<y);
  assert.ok(Math.abs((p.x-x)+(p.y-y))<1e-8);
  for(let i=0;i<172;i++) g.update(dt,ctl.input());
  ctl.end(7);
  const x2=p.x,y2=p.y;
  assert.ok(g.dash());
  g.update(dt);
  assert.ok(p.x>x2 && p.y<y2);
});

function closePass() {
  const events=[];
  const g = new TedGame({seed:17,onEvent:e=>events.push(e)});
  g.player.shield=0;
  const fire = (x,y,speed=240) => {
    g._fan(g.player.x+x,g.player.y+52+y,Math.PI,1,0,speed,'#fff');
    return g.threats.at(-1);
  };
  return {g,p:g.player,fire,events};
}

test('Relativbewegung von Kern und Kugel entscheidet über Treffer und Wut', () => {
  for (const [x,y,input,min,hit] of [[-21,-20,{y:-1},28.227,false],[3,25.15,{x:1},25.150,true]]) {
    const {g,p,fire,events}=closePass();
    const shot=fire(x,y), hp=p.hp;
    g.update(dt,input);
    const dx=shot.x-p.x-x, dy=shot.y-(p.y+52)-y;
    const t=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy)));
    assert.equal(+Math.hypot(x+dx*t,y+dy*t).toFixed(3),min);
    assert.equal(18+shot.r,25.3);
    assert.equal(hp-p.hp,Number(hit));
    assert.equal(!!shot.grazed,!hit);
    assert.equal(p.rage,hit?12:4);
    const feedback=events.filter(e=>['graze','playerhit'].includes(e.type));
    assert.deepEqual(feedback.map(e=>e.type),[hit?'playerhit':'graze']);
    assert.deepEqual([feedback[0].x,feedback[0].y],[p.x,p.y+52]);
    assert.ok(hit ? feedback[0].direction>0 : feedback[0].direction<0);
  }
});

test('Kein rückwirkender Treffer bei Entstehung nach dem Flug, auch bei direkter Kollisionsprüfung', () => {
  const {g,p,fire}=closePass();
  const oldX=p.x;
  g._updateEnemies=()=>fire(oldX-p.x-23,0);
  g.update(dt,{x:1});
  assert.equal(p.hp,p.maxHp);
  assert.equal(p.rage,4);
  g.threats.length=0;
  fire(-28,0);
  g._collisions();
  assert.equal(p.hp,p.maxHp);
  for(const reset of [()=>g.reset(),()=>{g.status='won';g.continueEndless();},()=>g.setViewport(900,1180)]) {
    reset();
    g.player.invulnerable=g.player.shield=0;
    g.threats.length=0;
    fire(0,0);
    g._collisions();
    assert.equal(g.player.invulnerable,1.15);
  }
});

test('Treffer haben in jeder Reihenfolge Vorrang, auch bei Kontakt mit einem Rumpf', () => {
  for(const cause of ['first','last','drone','shield','protected']) {
    const {g,p,fire,events}=closePass();
    if(cause==='first') fire(0,0);
    const near=fire(0,31);
    if(cause==='last') fire(0,0);
    if(cause==='drone') drone(g,'scout',p.x,p.y+52);
    if(cause==='shield') p.shield=2;
    if(cause==='protected') p.invulnerable=.1;
    g._collisions();
    const safe=['shield','protected'].includes(cause);
    assert.equal(p.hp,p.maxHp-Number(!safe));
    assert.equal(p.rage,safe?0:12);
    assert.ok(!near.grazed && !events.some(e=>e.type==='graze'));
  }
});

test('Frontale Annäherung löst vor dem Treffer weder Ausweichton noch Bonus aus', () => {
  const {g,p,fire,events}=closePass();
  fire(34,0,360);
  g.update(dt);
  assert.equal(p.rage,0);
  g.update(dt);
  assert.equal(p.rage,12);
  assert.deepEqual(events.filter(e=>['graze','playerhit'].includes(e.type)).map(e=>e.type),['playerhit']);
});

test('Exakte Tangente zählt einmal als knapp. Der Rückweg derselben Kugel kann treffen', () => {
  const {g,p,fire,events}=closePass();
  const shot=fire(-25,0);
  Object.assign(shot,{r:7,motion:'boomerang',turnAt:.1,returnSpeed:240});
  g.update(dt);
  assert.ok(shot.grazed && p.rage===4);
  assert.ok(shot.x<p.x-25);
  for(let i=0;i<120 && !shot.dead;i++) g.update(dt);
  assert.ok(shot.vx>0 && shot.dead);
  assert.equal(p.hp,p.maxHp-1);
  assert.equal(p.rage,16);
  assert.deepEqual(events.filter(e=>['graze','playerhit'].includes(e.type)).map(e=>e.type),['graze','playerhit']);
});

const TedPose = runInNewContext(
  html.slice(html.indexOf('const KICK ='),html.indexOf('class TedRenderer {')) + '\nTedPose',
  {clamp:(value,min,max)=>Math.max(min,Math.min(max,value))}
);

test('Haltung bei 30, 60 und 120 Bildern pro Sekunde folgt denselben 30 Flugschritten',()=>{
  for (const hz of [30,60,120]) {
    const g=new TedGame({seed:17}), pose=new TedPose(), probe=new TedPose();
    let sample=pose.step(0,g.player,1,false), ticks=0;
    probe.step(0,g.player,1,false);
    for (let frame=1;frame<=hz/2;frame++) {
      while (ticks<Math.floor(frame*60/hz)) {
        g.update(dt,{x:1});
        sample=pose.step(dt,g.player,1,false);
        ticks++;
      }
      // Die isolierte Diagnose liest die letzte Modellgeschwindigkeit auch zwischen zwei Ticks.
      const measured=probe.step(1/hz,g.player,1,false);
      assert.ok(Math.abs(measured.bodyX-sample.bodyX)<.05,hz+' Hz, Bild '+frame);
    }
    assert.ok(Math.abs(g.player.x-397)<1e-6);
    assert.ok(Math.abs(sample.bodyX-5.975)<.001);
    assert.deepEqual(pose.step(0,g.player,1,false),sample);
  }
});

test('Boost neigt den Sitz, Ohren und Pfoten folgen. An der Wand endet der Schub',()=>{
  const g=new TedGame({seed:17}), pose=new TedPose();
  const p=g.player;
  g.update(dt,{y:-1});
  g.dash();
  g.update(dt);
  const flying=pose.step(dt,p,1,false);
  assert.deepEqual([flying.boostX,flying.boostY],[0,-1]);
  assert.ok(flying.bodyY<0 && flying.sway<0 && flying.fold>0 && flying.raise<0);
  const quiet=pose.step(0,p,1,true);
  assert.deepEqual([quiet.boostX,quiet.boostY],[0,-1]);
  assert.ok(!quiet.bodyY && !quiet.fold && !quiet.raise && !quiet.sway);
  for(let i=0;i<9;i++) g.update(dt);
  assert.ok(p.dashTime>0 && p.y===g.bounds.yMin);
  const stopped=pose.step(dt,p,1,false);
  assert.deepEqual([stopped.boostX,stopped.boostY],[0,0]);
});

test('Alle acht Rückstösse verändern nur die Pose, ein Standbild hält den Impuls',()=>{
  const kicks=new Set();
  for(const {id} of TedGame.WEAPON_FAMILIES) {
    const g=salvo(id), pose=new TedPose();
    const before=JSON.stringify([g.player,g.shots]);
    pose.event({type:'shot',weapon:id});
    const sample=pose.step(dt,g.player,1,false);
    assert.ok(sample.kick>0);
    kicks.add(sample.kick);
    assert.deepEqual(pose.step(0,g.player,1,false),sample);
    assert.equal(JSON.stringify([g.player,g.shots]),before);
  }
  assert.equal(kicks.size,8);
});

const escortViews = [[1280,720],[1280,540],[900,1180],[900,1500]];

// Ab Wellenbeginn mit echtem Direktor, Autofeuer und fälligem Sonderauftrag.
// Der nächste Nachschub kommt erst nach der aufgezeichneten Flugstrecke.
function flyEscort(wave, width, height, steer, observe) {
  const shots=[];
  const g=new TedGame({seed:17,onEvent:e=>{
    if(e.type==='enemyShot') shots.push(e.role || e.kind);
  }});
  g.setViewport(width,height,{portrait:height>width});
  g.reset('endless');
  const start=(wave-1)*40;
  g.time=start;
  g._supplyClock=g._upgradeClock=start+12;
  g.player.shield=0;
  const initialY=g.player.y+52;
  for(let tick=0;tick<630;tick++) {
    g.update(dt,{y:steer(tick)});
    assert.equal(g.player.hp,g.player.maxHp,`Welle ${wave}, ${width} × ${height}, Schritt ${tick}`);
    assert.equal(g.player.shield+g.player.invulnerable+g.player.dashTime,0);
    assert.ok(g._smallCount()<=g._smallCap());
    if(tick<420) assert.equal(g.contract,null);
    observe(g,tick,initialY);
  }
  assert.ok(g.contract && g.contract.start>=start+7);
  return shots;
}

test('Gegenflug kreuzt aus beiden Richtungen und deckt danach die verlassene Spur',()=>{
  for(const [width,height] of escortViews) {
    let crossed=false, scout=false;
    // Bei der ersten Warnung steigen, dann Martin ausweichen und vor dem Laser kurz korrigieren.
    const steer=i=>i>=115 && i<220 ? -1 : i>=435 && i<535 ? 1 : i>=535 && i<542 ? -1 : 0;
    const shots=flyEscort(6,width,height,steer,(g,tick,initialY)=>{
      const [a,b,c]=g.enemies.filter(e=>e.formation==='GEGENFLUG');
      if(a?.telegraph && b?.telegraph) {
        assert.ok(a.y<b.y && a.targetY>b.targetY && a.age-b.age>.75);
        for(const e of [a,b]) {
          const y=e.y+(e.targetY-e.y)*(g.player.x-e.x)/(e.targetX-e.x);
          assert.ok(y-(g.bounds.yMin+52)>e.radius+18,'Obere Ausweichspur bleibt frei');
        }
        crossed=true;
      }
      if(c && !scout) {
        assert.equal(c.role,'scout');
        assert.equal(b.roleState,'dive');
        assert.ok(Math.abs(c.y-initialY)<1e-6 && Math.abs(c.y-g.player.y-52)>50);
        scout=true;
      }
    });
    assert.ok(crossed && scout);
    assert.deepEqual(shots.slice(0,4),['swooper','swooper','martin','scout']);
  }
});

test('Schichtwechsel lässt sich herauslocken. Laser und Dreiersalve bleiben auf derselben Höhe',()=>{
  for(const [width,height] of escortViews) {
    let lock, markedAt, entry, fired=false;
    const steer=i=>i>=115 && i<124 ? 1 : i>=150 && i<220 ? -1 : 0;
    const shots=flyEscort(7,width,height,steer,(g,tick,initialY)=>{
      const line=g.threats.find(s=>s.kind==='beam' && s.width===12);
      if(line && lock===undefined) {
        lock=line.y;
        markedAt=tick;
        assert.ok(line.warn>=1 && Math.abs(line.vy)<1e-6);
        assert.ok(lock>initialY+35 && Math.abs(lock-g.player.y-52)<1e-6);
      }
      if(line) {
        assert.equal(line.y,lock);
        if(!line.warn) assert.ok(lock-g.player.y-52>line.r+18);
      }
      const gun=g.enemies.find(e=>e.formation==='SCHICHTWECHSEL' && e.role==='gunship');
      if(gun && entry===undefined) {
        assert.ok(tick-markedAt>=30 && line?.warn>0);
        entry=gun.y;
      }
      if(gun?.volley) {
        assert.ok(Math.abs(gun.y-lock)<1e-6 && Math.abs(entry-lock)>50);
        assert.equal(gun.burstAimY,gun.y);
        fired=true;
      }
    });
    assert.ok(fired);
    assert.deepEqual(shots.slice(0,3),['sniper','gunship','diana']);
    assert.equal(shots.filter(s=>s==='gunship').length,1);
  }
});

test('Ersatzverbände warten auf freie Plätze. Die Bosszeit bleibt bei Sekunde 28',()=>{
  for(const wave of [6,7]) {
    const g=new TedGame({seed:17});
    g.setViewport(900,1180,{portrait:true});
    g.reset('endless');
    const start=(wave-1)*40;
    g.time=start;
    const previous=g._spawnEnemy('boss',3,25,{bossStyle:2});
    g._director();
    assert.equal(g._smallCount(),0);
    previous.dead=true;
    g.time+=2;
    g._director();
    assert.equal(g._formationNumber,1);
    assert.equal(g._smallCount()+g._formationQueue.length,wave===6?3:2);
    g.time=start+27.99;
    g._director();
    assert.ok(!g.enemies.some(e=>e.kind==='boss' && !e.dead));
    g.time=start+28;
    g._director();
    assert.equal(g.enemies.filter(e=>e.kind==='boss' && !e.dead).length,1);
  }
});

test('Ersatzschiffe absorbieren genau einen Treffer unabhängig von der Stärke',()=>{
  const g=new TedGame({seed:23});
  g.reset('mission','fleet');
  const p=g.player;
  p.shield=0;
  for(const ships of [2,1,0]){
    p.invulnerable=0;
    g._hurtPlayer(3);
    assert.equal(p.hp,ships);
    if(ships){
      g._hurtPlayer(1);
      assert.equal(p.hp,ships);
    }
  }
  assert.equal(g.status,'lost');
});
