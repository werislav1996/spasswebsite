'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for(const part of ['world','nav','sim']) require('../left-4-ted/'+part+'.js');

const all=[0,1,2,3], kit={slot:4,shove:true}, use={use:true};
function scene(hz=60,level=0){
  const g=L4.game({seed:418,humans:all,level});
  const s=g.state,[p,q,r]=s.heroes,enemy=s.enemies.find(e=>e.kind==='common');
  s.enemies=[];s.items=[];s.projectiles=[];
  Object.assign(p,{x:0,y:0,z:0,yaw:0});
  Object.assign(q,{x:0,y:0,z:-1,hp:1});
  Object.assign(r,{x:-1,y:0,z:-1,yaw:Math.PI/2});
  const tick=(input={},count=1,other={})=>{
    for(let j=0;j<count;j++)g.step(1/hz,{0:input,...other});
  };
  const fire=(a,life=.04)=>s.projectiles.push({id:955,kind:'fire',owner:3,x:a.x,y:a.y,z:a.z,life,radius:.35});
  const events=kind=>s.events.filter(e=>e.kind===kind);
  return {g,s,p,q,r,tick,fire,events,enemy};
}

for(const prior of [0,3.5])test('Feuer nach '+prior+' s Verband · volle Rettungszeit und einmaliger Schutz',()=>{
  const {p,q,tick,fire,events}=scene();
  tick(kit,prior*60);
  if(prior)assert.ok(p.progress>.93 && p.aidTarget===q.id);
  fire(q);tick(kit);
  assert.ok(q.down);
  let frames=0;
  while(q.down && frames<240){tick(use);frames++;}
  assert.ok(frames>=186 && frames<=187,frames+' Schritte');
  assert.ok(p.kit && p.revives===1 && !q.down && q.hp===1 && q.temp>33.99 && q.temp<=34);
  assert.equal(q.bleed,0);
  assert.equal(events('heal').length,0);
  assert.deepEqual(events('revive').map(e=>[e.who,e.helper]),[[1,0]]);
  tick({},96);fire(q);tick();assert.ok(q.temp>33);
  tick({},18);fire(q);tick();assert.ok(q.temp<32);
});

test('Sturz bricht die Versorgung bereits im Trefferbild ab',()=>{
  const {p,q,tick,fire}=scene();
  tick(kit,210);fire(q);tick(kit);
  assert.ok(q.down && p.kit);
  assert.equal(p.aidTarget,null);assert.equal(p.progress,0);
  assert.equal(p.healTarget,null);assert.equal(p.useKind,'revive');
});

test('Eine zweite Person beendet die Rettung · anschliessender Verband beginnt bei null',()=>{
  const {p,q,r,tick,events}=scene();
  Object.assign(q,{hp:0,down:true,bleed:120,downs:2});
  // Platz 4 bleibt gewählt. Ein Waffenwechsel darf keinen alten Fortschritt verdecken.
  tick({slot:4},4,{2:use});
  for(let j=0;j<190 && q.down;j++)tick(use,1,{2:use});
  assert.deepEqual([p.revives,r.revives,events('revive').length],[0,1,1]);
  assert.equal(p.aidTarget,null);assert.equal(p.progress,0);
  tick(kit);assert.equal(p.useKind,'heal');assert.equal(p.aidTarget,q.id);
  assert.ok(p.progress>0 && p.progress<.005);
  tick(kit,223);assert.ok(p.kit && q.hp===1);
  tick(kit);assert.ok(!p.kit && q.hp===86 && q.temp===0 && q.downs===0);
  assert.equal(events('heal').length,1);
});

test('Wechsel der Person und der Steuerung löscht Fortschritt in beide Richtungen',()=>{
  const {g,p,q,r,tick}=scene();
  tick(kit,100);r.hp=20;
  tick({...kit,yaw:-Math.PI/4});
  assert.equal(p.aidTarget,r.id);assert.ok(p.progress<.005);
  Object.assign(q,{down:true,hp:0,bleed:120});
  tick(use,125);assert.ok(p.progress>.65);
  g.setHumans([1,2,3]);assert.equal(p.progress,0);assert.equal(p.aidTarget,null);
  tick({},35);assert.ok(p.progress>.1 && p.progress<.2);
  g.setHumans(all);assert.equal(p.progress,0);assert.equal(p.aidTarget,null);
  tick(use);assert.ok(p.kit && p.progress>0 && p.progress<.006);
});

for(const why of ['Loslassen','Distanz','Wand','Schaden','Griff','Tod'])test('Aufhelfen abbrechen · '+why,()=>{
  const {g,s,p,q,tick,fire}=scene();
  Object.assign(q,{down:true,hp:0,bleed:120});
  tick(use,156);assert.ok(p.progress>.8);
  if(why==='Distanz')q.z=-3;
  if(why==='Wand'){
    Object.assign(p,{x:9.2,z:-7});Object.assign(q,{x:10.8,z:-7});
    assert.ok(!g.nav.sight(p,q));
  }
  if(why==='Schaden')fire(p);
  if(why==='Griff')p.pinned=999;
  if(why==='Tod')q.bleed=.01;
  tick(why==='Loslassen'?{}:use);
  assert.equal(p.progress,0);assert.equal(p.aidTarget,null);assert.ok(p.kit);
  assert.equal(s.events.filter(e=>e.kind==='revive').length,0);
  if(q.dead)return;
  p.pinned=null;Object.assign(p,{x:0,z:0});Object.assign(q,{x:0,z:-1});
  tick({},20);tick(use);assert.ok(p.progress>0 && p.progress<.006);
});

for(const hz of [30,60,120])for(const hit of [null,.35,.4,.8])test('Flug bei '+hz+' Hz · '+(hit?'Treffer bei '+hit:'Kontrolle'),()=>{
  const {g,s,p,tick,events}=scene(hz);
  if(hit)p.hp=1;
  let peak=0;
  for(let j=0;j<hz*2;j++){
    if(hit && j===Math.floor(hz*hit)-(hit===.8?1:0))
      s.projectiles.push({id:955,kind:'fire',owner:1,x:p.x,y:0,z:p.z,life:.12,radius:.55});
    tick({jump:j===0,forward:j<hz*.7?1:0});
    const h=p.y-g.map.floor(p.x,p.z);
    peak=Math.max(peak,h);
    assert.ok(h>=0);
  }
  assert.equal(p.down,!!hit);assert.equal(p.y,0);assert.equal(p.lift,0);
  assert.ok(Math.abs(peak-1.21)<.02,String(peak));
  assert.deepEqual(events('step').filter(e=>e.who===0),[]);
  const contacts=events('land').filter(e=>e.who===0);
  assert.equal(contacts.length,1);
  assert.ok(contacts[0].impact>5.9 && contacts[0].impact<6.6);
  assert.equal(contacts[0].mat,g.map.surface(p.x,p.z));
  assert.equal(p.landedAt,contacts[0].time);
  assert.equal(p.airborne,false);assert.equal(p.vy,0);
});

test('60 Hz · unveränderte Flugbahn, Hindernisfreiheit, Landestelle und erster Schritt',()=>{
  const {p,tick,events}=scene();
  p.z=-13;
  tick({jump:true,forward:1},24);
  assert.ok(Math.abs(p.y-1-.21)<1e-8);
  tick({forward:1},25);
  assert.equal(p.y,0);assert.ok(Math.abs(p.z+16.9608333333)<1e-6);
  assert.equal(events('step').length,0);
  tick({forward:1},21);assert.equal(events('step').length,1);
});

test('Ein ausgeschiedener Körper landet vor der Kammerrettung · kein alter Sprung beim Wiedereinstieg',()=>{
  const {p,q,s,tick,fire,events}=scene();
  Object.assign(p,{downs:2,hp:1});tick({jump:true},18);fire(p);tick();
  assert.ok(p.dead && p.y>1);
  tick({},50);assert.equal(p.y,0);assert.equal(events('land').length,1);
  s.items.push({id:887,kind:'rescue',x:q.x,y:0,z:q.z-1});
  tick({},1,{1:use});assert.ok(!p.dead && p.hp===45);
  tick({},3);assert.equal(p.y,0);assert.equal(p.landedAt,null);
});

test('Bot übernimmt im Flug auf einer Treppe, danach bleiben beide Füsse am Hang',()=>{
  const {p,q,g,tick,events}=scene();
  Object.assign(p,{x:-33,z:-68,y:g.map.floor(-33,-68)});
  Object.assign(q,{x:-33,z:-72,y:g.map.floor(-33,-72),hp:100});
  tick({jump:true,forward:1},20);
  assert.ok(p.lift>1 && p.y<.4);
  g.setHumans([1,2,3]);tick({},12);
  assert.ok(p.lift>1 && Math.abs(p.y-g.map.floor(p.x,p.z)-p.lift)<1e-8);
  tick({},30);assert.equal(p.lift,0);assert.equal(p.y,g.map.floor(p.x,p.z));
  assert.equal(events('land').length,1);
  g.setHumans(all);tick();assert.equal(p.lift,0);
});

test('Fänger zieht im Sprung weiter, ohne Höhe oder Landung zu verschlucken',()=>{
  const {p,s,tick,enemy,events}=scene();
  for(const q of s.heroes.slice(1))Object.assign(q,{x:-6.2-q.id*.72,z:1});
  Object.assign(enemy,{kind:'faenger',x:0,z:-7,y:0,yaw:Math.PI,hp:300});s.enemies=[enemy];
  tick({},60);tick({jump:true},22);
  assert.equal(p.pinned,enemy.id);assert.ok(p.y>1);
  const z=p.z;tick({},40);
  assert.ok(p.z<z-1);assert.equal(p.y,0);assert.equal(p.lift,0);
  assert.equal(events('land').length,1);assert.equal(events('step').length,0);
});

test('Sturz auf eine erhöhte Kiste, Hilfe, Absprung von der Kante und Glas',()=>{
  const {p,q,tick,fire,events,g}=scene(60,6);
  // Mit Anlauf erreicht Martin die Oberkante erst nahe dem Scheitel.
  Object.assign(p,{x:-9.5,z:-147.45,y:3.3});
  Object.assign(q,{x:-9.5,z:-148.6,y:3.3,hp:100});
  tick({jump:true,forward:1},24);
  p.hp=1;fire(p);tick();assert.ok(p.down && p.y>4.42);
  tick({},40);assert.equal(p.y,4.42);assert.equal(p.airborne,false);
  assert.equal(events('land').length,1);
  tick({},190,{1:use});assert.ok(!p.down && q.revives===1);
  assert.equal(p.y,4.42);assert.equal(p.vy,0);
  tick({forward:1},60);assert.equal(p.y,g.map.floor(p.x,p.z));assert.equal(events('land').length,2);
  const b=scene();Object.assign(b.p,{x:-34.35,z:-53.4});
  b.tick({jump:true,forward:1},60);
  assert.equal(b.events('glass').length,1);assert.equal(b.events('land').length,1);
  assert.ok(b.p.z<-57 && b.p.y===0);
});

test('Am MG endet der Flug ohne weiteren Sprung oder Schritt',()=>{
  const {s,p,tick,events}=scene();
  s.items.push({id:811,kind:'turret',x:0,y:0,z:-1,yaw:0});
  tick({jump:true},15);tick(use);
  assert.equal(p.mounted,811);const pos=[p.x,p.y,p.z];
  tick({jump:true,forward:1},60);
  assert.deepEqual([p.x,p.y,p.z],pos);assert.equal(p.y,0);
  assert.equal(p.airborne,false);assert.equal(events('land').length+events('step').length,0);
});

test('Zwei Helfer starten gleichzeitig · ein Abschluss, beide Hände frei',()=>{
  const {p,q,r,tick,events}=scene();
  Object.assign(q,{hp:0,down:true,bleed:120});
  tick(use,185,{2:use});assert.ok(p.progress>.99 && r.progress>.99);
  tick(use,1,{2:use});
  assert.equal(events('revive').length,1);
  assert.equal(p.revives+r.revives,1);
  for(const a of [p,r])assert.ok(!a.progress && a.aidTarget===null && a.kit);
});

test('Ein Stoss im Flug verschiebt den Körper und lässt ihn genau einmal landen',()=>{
  const {s,p,tick,events}=scene();
  p.hp=1;
  tick({jump:true},20);
  s.projectiles.push({id:956,kind:'rock',x:-.45,y:1.85,z:0,vx:12,vy:0,vz:0,yaw:0,life:1});
  tick();assert.ok(p.down && p.airborne);
  tick({},3);assert.ok(p.x>.5 && Math.abs(p.y-1.21)<1e-8);
  tick({},60);assert.ok(p.x>1 && p.y===0 && p.down);
  assert.equal(events('land').length,1);assert.equal(events('step').length,0);
});

test('Zeitgleicher Sturz eines Partners und Landung haben getrennte Quellen',()=>{
  const {p,q,tick,fire,events}=scene();
  tick({jump:true},48);fire(q);tick();
  assert.ok(q.down && !p.down);
  assert.deepEqual(events('land').map(e=>e.who),[0]);
  assert.deepEqual(events('down').map(e=>e.who),[1]);
  assert.equal(events('land')[0].time,events('down')[0].time);
  assert.equal(events('step').length,0);
});

test('Pistole am Boden bleibt sofort nach dem Abbruch verfügbar',()=>{
  const {p,q,tick,events}=scene();
  Object.assign(q,{hp:0,down:true,bleed:120,slot:2,weapon:'pistol'});
  tick(use,42);assert.equal(p.aidTarget,q.id);
  tick({},1,{1:{fire:true}});
  assert.ok(q.down && p.progress===0 && p.aidTarget===null);
  assert.equal(events('shot').filter(e=>e.who===q.id && e.weapon==='pistol').length,1);
});
