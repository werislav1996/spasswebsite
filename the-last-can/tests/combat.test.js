import test from 'node:test';
import assert from 'node:assert/strict';
import {combat,strike,weapons,passives,buildings,offers,take,rollRarity,build,sell,repair,
  cost,repairCost,power,improve,improveCost,placeReason,weaponDamage} from '../combat.js';
import {indexEnemies} from '../common.js';
import {initMap} from '../maps.js';

function arena(type=0) {
  const s={map:0,seed:173,phase:'fight',time:0,wave:1,level:1,uid:1,char:0,silent:true,
    mods:{artillery:1,hangar:1},scrap:9999,cores:1,xp:0,fx:[],passives:[],weapons:[{type,level:1,cd:0}],
    hero:{id:-1,x:100,y:70,r:15,angle:0,moveAngle:0,max:100,hp:100,shield:0,maxShield:0,priority:0},
    core:{id:0,x:0,y:0,r:63,max:850,hp:850,shield:0,priority:3,level:1},
    buildings:[],enemies:[],shots:[],hazards:[],banned:[],
    stats:{damage:{},built:0,lost:0,spent:0,earned:0,evolutions:[]}};
  initMap(s);
  return s;
}
function enemy(s,x=168,y=70) {
  const e={id:s.uid++,type:0,boss:null,x,y,angle:Math.PI,r:17,max:1e6,hp:1e6,armor:0,shield:0};
  s.enemies.push(e);return e;
}
function run(s,n=90) {
  for(let i=0;i<n;i++){s.time+=1/30;indexEnemies(s);combat(s,1/30);}
  for(const shot of s.shots)for(const val of Object.values(shot))if(typeof val==='number')assert.ok(Number.isFinite(val));
}
test('Richtung, Schutzschild, Rüstung, Abschuss und kritischer Treffer',()=>{
  const s=arena(),e=enemy(s);
  s.mods.crit=-1;e.armor=.25;e.front=.5;e.shield=10;
  assert.equal(strike(s,e,80,'w0'),30);
  assert.equal(e.hp,1e6-20);assert.equal(e.shield,0);
  e.rear=.5;assert.equal(strike(s,e,80,'w0',{x:320,y:70}),90);
  e.front=e.armor=0;s.seed=1;s.mods.crit=1;s.mods.critDamage=.25;
  assert.equal(strike(s,e,80,'w0'),160);
  e.hp=5;assert.equal(strike(s,e,80,'w0'),5);
  assert.equal(strike(s,e,80,'w0'),0);assert.equal(s.stats.damage.w0,285);
});
test('Seltenheitsgewichte, Glück und feste Startzahl',()=>{
  const a=arena(),b=arena(),n=60000,counts=[0,0,0,0,0];
  for(let i=0;i<n;i++){const q=rollRarity(a);counts[q]++;assert.equal(q,rollRarity(b));}
  [.5,.28,.15,.06,.01].forEach((p,i)=>assert.ok(Math.abs(counts[i]/n-p)<.006));
  b.mods.luck=.05;
  let upgrades=0;
  for(let i=0;i<n;i++)upgrades+=Number(rollRarity(b)>rollRarity(a));
  assert.ok(upgrades>0);
});
test('Angebote berücksichtigen Plätze, Sperren, Stufen und Evolutionen',()=>{
  const s=arena();
  assert.equal(offers(s).length,3);
  s.mods.choice=1;
  s.banned=['passive:0','weapon:3'];
  for(let i=0;i<150;i++) {
    s.level=i+1;const cards=offers(s);if(!cards.length)break;
    assert.ok(cards.length<=4);
    const ids=cards.map(c=>c.kind+':'+c.type);
    assert.equal(ids.length,new Set(ids).size);
    assert.ok(!ids.some(id=>s.banned.includes(id)));
    assert.equal(take(s,cards[i%cards.length]),true);
    assert.ok(s.weapons.length<=6&&s.passives.length<=6);
    assert.ok(s.weapons.every(w=>w.level<=8)&&s.passives.every(p=>p.level<=passives[p.type].max));
  }
});
test('Alle passiven Ausrüstungen wenden ihren Wert an und respektieren ihre Obergrenze',()=>{
  assert.ok(passives.length>=80);
  passives.forEach((p,type)=>{
    const s=arena();const card={kind:'passive',type,rarity:0};
    for(let i=0;i<p.max;i++)assert.ok(take(s,card),p.name);
    assert.ok(Math.abs(s.mods[p.key]-p.value*p.max)<1e-6,p.name);
    assert.equal(take(s,card),false,p.name);
    if(p.key==='hp')assert.ok(s.hero.max>100);
    if(p.key==='shield')assert.ok(s.hero.shield>0);
  });
});
function trial(type,evolved) {
  const s=arena(type),w=s.weapons[0];
  const evo={kind:'evo',type,rarity:4};
  assert.equal(take(s,evo),false);
  for(let i=1;i<8;i++){const before=weaponDamage(w);assert.ok(take(s,{kind:'weapon',type,rarity:1}));assert.ok(weaponDamage(w)>before);}
  assert.equal(take(s,evo),false);
  assert.ok(take(s,{kind:'passive',type,rarity:1}));
  s.cores=0;assert.equal(take(s,evo),false);s.cores=1;
  assert.ok(offers(s).some(c=>c.kind==='evo'&&c.type===type));
  if(evolved) {
    assert.ok(take(s,evo));assert.equal(take(s,evo),false);
    assert.deepEqual(s.stats.evolutions,[type]);assert.equal(s.cores,0);
  }
  const formation=type===20?[-33,44,80,115,135,175]:[-176,83,111,137,165,181,218,245,280];
  for(const dx of formation)enemy(s,100+dx,70);
  s.hazards.push({projectile:true,x:125,y:71,vx:50,vy:0});
  const signatures=new Set();
  for(let i=0;i<105;i++){
    run(s,1);
    signatures.add([s.shots.length,s.drones.length,s.hero.shield,s.enemies.filter(e=>e.hp<e.max).length,
      s.enemies.some(e=>e.stun),s.enemies.map(e=>Math.round(e.x)),s.shots.map(a=>a.kind+Math.round(a.r))].join('|'));
  }
  assert.ok(s.stats.damage['w'+type]>0,weapons[type].name);
  if(type===19)assert.equal(s.hazards.length,0);
  return [...signatures];
}
for(const [type,w] of weapons.entries())test(w.name+' → '+w.evo+' verändert den Kampfablauf',()=>{
  const normal=trial(type,false),evolved=trial(type,true);
  assert.notDeepEqual(normal,evolved);
});
test('Ressourcen, Kollisionen, Verkauf, Stromausfall und Kernstufen',()=>{
  const s=arena(),before=s.scrap;
  const generator=build(s,12,0,128),laser=build(s,7,-128,0);
  assert.ok(generator&&laser);assert.equal(s.power,0);assert.equal(s.used,4);
  assert.ok(placeReason(s,0,0,128));assert.ok(placeReason(s,0,0,0));assert.ok(placeReason(s,0,100,70));
  assert.equal(s.scrap,before-cost(s,12)-cost(s,7));run(s,120);
  assert.equal(s.power,8);assert.ok(laser.powered);
  s.blackout=1;power(s);assert.ok(!laser.powered);
  s.blackout=0;generator.disabled=2;power(s);assert.ok(!laser.powered);
  generator.disabled=0;power(s);assert.ok(laser.powered);
  for(let i=0;i<4;i++)assert.ok(improve(s,s.core));
  assert.equal(s.core.level,5);assert.ok(!improve(s,s.core));assert.ok(!sell(s,s.core));
  const old=s.scrap;assert.ok(sell(s,laser));assert.equal(s.scrap,old+Math.floor(laser.invested*.7));
  assert.ok(!sell(s,laser));assert.ok(!repair(s,laser));assert.ok(!improve(s,laser));
  s.scrap=0;assert.ok(!build(s,2,-128,0));
});
test('Mauerring lässt einen Durchgang für den Spieler frei',()=>{
  const s=arena();s.hero.x=192;s.hero.y=0;
  for(const [x,y] of [[128,0],[256,0],[192,64]])assert.ok(build(s,0,x,y));
  assert.match(placeReason(s,0,192,-64),/Tor/);
  assert.ok(build(s,1,192,-64));
});
for(const [type,d] of buildings.entries())test('Bau und Betrieb · '+d.name,()=>{
  const s=arena();s.weapons=[];s.mapPower=24;
  const b=build(s,type,0,128);
  assert.ok(b);assert.equal(b.ready,d.time);
  for(let i=0;i<3;i++){
    const old=s.scrap,n=improveCost(s,b),max=b.max;
    assert.ok(improve(s,b));assert.equal(s.scrap,old-n);assert.ok(b.max>max);
  }
  assert.equal(b.level,4);assert.ok(!improve(s,b));
  b.hp-=105;const old=s.scrap,n=repairCost(s,b);assert.ok(repair(s,b));
  assert.equal(s.scrap,old-n);assert.equal(b.hp,b.max);
  const e=enemy(s,74,128);
  s.core.hp-=100;b.hp-=50;
  run(s,360);
  assert.ok(b.powered);assert.equal(b.ready,0);
  if(d.weapon!==null)assert.ok(s.stats.damage['b'+type]>0&&b.damage>0);
  if(type===0)assert.equal(b.hp,b.max-50);
  if(type===1)assert.ok(b.hp>b.max-50);
  if(type===11)assert.ok(s.core.hp>750);
  if(type===12)assert.equal(s.power,44);
  if(type===13)assert.ok(s.core.shield>0);
  if(type===15)assert.ok(s.stats.earned>0);
  if(type===16)assert.ok(s.xp>0);
  if(type===17)assert.ok(e.marked>0);
});
test('Kein Schiessen bei der Bauvorbereitung und keine unbeschränkte Produktion',()=>{
  const s=arena(20);s.mapPower=8;
  const collector=build(s,15,0,128);
  const research=build(s,16,-128,0);
  enemy(s,125,70);s.phase='build';run(s,650);
  assert.equal(s.shots.length,0);assert.equal(s.stats.earned,0);assert.equal(s.xp,0);
  s.phase='fight';run(s,700);
  assert.ok(s.stats.earned>0 && s.xp>0);
  assert.equal(collector.deliveries,3);assert.equal(research.deliveries,3);
  const earned=s.stats.earned,xp=s.xp;
  run(s,500);assert.equal(s.stats.earned,earned);assert.equal(s.xp,xp);
  s.wave++;run(s,200);
  assert.ok(s.stats.earned>earned&&s.xp>xp);
});
test('Zielpriorität, Sichtlinie und manuelle Richtung',()=>{
  const s=arena();
  const left=enemy(s,-50,70),right=enemy(s,250,70);
  right.boss=2;s.hero.priority=4;
  run(s,10);
  assert.ok(right.hp<right.max);assert.equal(left.hp,left.max);
  s.aim=Math.PI;run(s,18);assert.ok(left.hp<left.max);
  const a=arena();const hidden=enemy(a,300,70);a.props=[{x:200,y:70,r:40}];
  run(a,34);assert.equal(hidden.hp,hidden.max);
  a.weapons[0].type=9;
  run(a,36);assert.ok(hidden.hp<hidden.max);
});
test('Aktive Projektile und Zufallsfolge bleiben nach JSON-Rückkehr gleich',()=>{
  const s=arena(12);
  s.weapons.push(...[1,2,8,16,23].map(type=>({type,level:6,evolved:false,cd:0})));
  for(let i=0;i<36;i++)enemy(s,190+i*3,80+i);
  run(s,6);assert.ok(s.shots.length>2);
  const copy=JSON.parse(JSON.stringify(s));
  run(s,180);run(copy,180);
  assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(copy)));
});
test('Ohne Forschung bleiben Artillerie und Hangar gesperrt',()=>{
  const s=arena();s.mods={};
  assert.match(placeReason(s,9,0,128),/Feuerleitung/);
  assert.match(placeReason(s,14,0,128),/Landerecht/);
  assert.ok(!build(s,9,0,128)&&!build(s,14,0,128));
  s.mods.artillery=1;s.mods.hangar=1;
  assert.ok(build(s,9,0,128)&&build(s,14,-128,0));
});
test('Manuelle Feuerfreigabe lässt die unabhängigen Drohnen und Geschütze laufen',()=>{
  const s=arena();s.auto=false;
  enemy(s,210,72);
  s.weapons.push({type:18,level:1,cd:0,evolved:false});
  const turret=build(s,2,0,128);
  run(s,120);
  assert.ok(!s.stats.damage.w0);
  assert.ok(s.stats.damage.w18>0&&turret.damage>0);
  s.aim=0;run(s,15);
  assert.ok(s.stats.damage.w0>0);
});
test('Synergien brauchen eine Grundlage und beeinflussen den Eingriff im Gefecht',()=>{
  const s=arena(6);
  const e=enemy(s);
  s.mods.crit=-1;
  let last=e.hp;
  run(s,1);
  const normal=last-e.hp;
  s.mods.thermal=.36;e.slow=1;
  last=e.hp;s.weapons[0].cd=0;run(s,1);
  assert.ok(Math.abs((last-e.hp)/normal-1.36)<.001);
  s.weapons=[{type:10,cd:0,level:1}];s.mods.conduction=.38;
  e.poison=2;last=e.hp;run(s,1);
  assert.ok(Math.abs((last-e.hp)/weapons[10].damage-1.38)<.001);
  const a=arena(0);
  for(let i=0;i<100;i++)for(const c of offers(a)){
    if(c.kind==='passive')assert.ok(!['thermal','conduction','shatter','laser','plasma','crossfire','mine'].includes(passives[c.type].key));
  }
});
test('Beim sechsten Platz stehen nur tragbare Karten und ein einziger Evolutionskern zur Wahl',()=>{
  const s=arena();
  s.weapons=Array.from({length:6},(_,type)=>({type,level:8,cd:0,evolved:false}));
  s.passives=Array.from({length:6},(_,type)=>({type,level:passives[type].max}));
  let deck=offers(s);
  assert.ok(deck.length>0&&deck.every(c=>c.kind==='evo'));
  assert.ok(!take(s,{kind:'weapon',type:6,rarity:0}));
  assert.ok(!take(s,{kind:'passive',type:6,rarity:0}));
  assert.ok(take(s,deck[0]));
  assert.equal(offers(s).length,0);
  assert.equal(s.cores,0);
  s.weapons[1].level=7;
  deck=offers(s);
  assert.equal(deck.length,1);assert.equal(deck[0].kind,'weapon');assert.equal(deck[0].type,1);
});
test('Versorgung priorisiert fertige Verbraucher und reagiert auf den Verkauf',()=>{
  const s=arena();s.mapPower=5;
  const first=build(s,7,0,128), second=build(s,5,-128,0), small=build(s,17,0,-128);
  assert.equal(s.used,8);assert.ok(!first.powered&&!second.powered&&!small.powered);
  run(s,135);
  assert.ok(first.powered&&!second.powered&&small.powered);
  sell(s,first);assert.ok(second.powered&&small.powered);
  assert.equal(s.used,4);
  s.mods.efficiency=.25;
  power(s);assert.equal(s.used,3.1);
});
test('Verletzte Gebäude können weder mehrfach verkauft noch nach Zerstörung wiederhergestellt werden',()=>{
  const s=arena();const b=build(s,2,0,128);
  b.hp=0;const old=s.scrap;
  assert.ok(!sell(s,b)&&!repair(s,b)&&!improve(s,b));
  assert.equal(s.scrap,old);
  const intact=build(s,0,-128,0);
  intact.hp-=30;const bill=repairCost(s,intact);
  s.scrap=bill-1;assert.ok(!repair(s,intact));
  assert.equal(intact.hp,intact.max-30);
  s.scrap=bill;assert.ok(repair(s,intact));assert.equal(s.scrap,0);
  assert.ok(!repair(s,intact));
});
test('Ressourcenvergünstigungen sind endlich und eine scharfe Mine verschwindet wieder',()=>{
  const s=arena(20);Object.assign(s.mods,{cost:9,upgradeCost:12,repairCost:4,efficiency:99});
  const b=build(s,3,0,128);
  assert.ok(cost(s,3)>0&&improveCost(s,b)>0);
  b.hp--;assert.ok(repairCost(s,b)>0);
  run(s,125);assert.ok(s.shots.length>=1&&s.used>0);
  s.auto=false;run(s,320);assert.equal(s.shots.length,0);
});
test('Flächen- und Splittereffekte enden und verursachen keine unbegrenzten Folgetreffer',()=>{
  const s=arena(8);s.weapons[0].evolved=true;s.mods.shards=8;
  for(let i=0;i<7;i++)enemy(s,210+i*20,70);
  run(s,1);s.auto=false;
  run(s,105);assert.equal(s.shots.length,0);
  const dealt=s.stats.damage.w8;assert.ok(dealt>0);
  run(s,75);assert.equal(s.stats.damage.w8,dealt);
});
test('Nachbrennen zählt auch für die Statistik der einzelnen Anlage',()=>{
  const s=arena();s.weapons=[];
  const b=build(s,4,0,128);b.ready=0;
  const e=enemy(s,85,128);run(s,1);
  assert.ok(e.burn>0&&e.burnOwner===b.id);
  const direct=b.damage;
  const tick=strike(s,e,e.burnDmg,e.burnSource,e);
  assert.ok(tick>0);assert.equal(b.damage,direct+tick);
  assert.equal(s.stats.damage.b4,b.damage);
});
