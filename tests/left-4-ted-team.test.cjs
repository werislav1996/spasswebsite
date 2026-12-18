'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Erst echte Griffe gegen ein menschlich gesteuertes Team entstehen lassen.
// Ein Schuss neben die Gruppe weckt die Angreifer aus zehn Metern Entfernung.
const all=[0,1,2,3];
function at(g,p,x,z,yaw=0){Object.assign(p,{x,z,y:g.map.floor(x,z),yaw});return p}
function grabScene({seed=1,hz=60,kind='faenger',difficulty=1,balanceRound,pair=false}={}){
  const g=L4.game({level:0,difficulty,seed,variant:{seed},humans:all,balanceRound});
  const s=g.state,[p,d,l,t]=s.heroes,[e,second]=s.enemies.filter(e=>e.kind==='common');
  for(const q of s.heroes)at(g,q,q.id?-5-q.id*.8:0,q.id?1:0);
  at(g,e,0,-10,Math.PI);
  Object.assign(e,{kind,hp:135});
  s.enemies=[e];s.items=[];
  if(pair){
    at(g,t,5,0);at(g,second,5,-10,Math.PI);
    Object.assign(second,{kind,hp:135});s.enemies.push(second);
  }
  const tick=(input={})=>g.step(1/hz,input);
  tick({3:{fire:true,yaw:-Math.PI/2}});
  for(let i=0;i<hz*4 && (p.pinned==null||pair&&d.pinned==null);i++)tick();
  assert.equal(p.pinned,e.id);
  if(pair){
    assert.equal(d.pinned,second.id);
    at(g,l,d.x+1.4,d.z,-Math.PI/2);
    at(g,t,p.x+1.4,p.z,-Math.PI/2);
  }else{
    at(g,d,p.x+1.4,p.z,-Math.PI/2);
    at(g,l,p.x-4,p.z,Math.PI/2);
    at(g,t,p.x+5,p.z,-Math.PI/2);
  }
  return {g,s,p,d,l,t,e,tick,hz};
}
const jobs=s=>s.events.filter(e=>e.kind==='responder');
const frees=s=>s.events.filter(e=>e.kind==='release');
function waitFree({s,tick,hz}){
  for(let i=0;i<hz*2 && s.heroes.some(p=>p.pinned!=null);i++)tick();
  assert.ok(s.heroes.every(p=>p.pinned==null));
}
test('Neuer Griff hat einen zuständigen Helfer und eine Reaktionszeit, auch bei 30 Hz',()=>{
  for(const kind of ['springer','faenger'])for(const hz of [30,60]){
    let early=0;
    for(let seed=1;seed<=10;seed++){
      const scene=grabScene({seed,hz,kind}),{s,g,p,d,tick}=scene;
      const begin=s.time;
      g.setHumans([0]);tick();
      assert.notEqual(p.pinned,null);
      assert.equal(jobs(s).length,1);
      const [job]=jobs(s);
      assert.equal(job.who,d.id);
      assert.equal(job.target,p.id);
      assert.ok(job.readyAt-job.time>=.18 && job.readyAt-job.time<=.3);
      waitFree(scene);
      const [free]=frees(s);
      assert.equal(free.reason,'shove');
      assert.equal(free.helper,d.id);
      assert.ok(free.time>=job.readyAt && free.time<job.readyAt+1/hz+1e-7);
      if(free.time-begin<.54)early++;
      assert.equal(s.events.filter(e=>e.kind==='shove').length,1);
    }
    assert.ok(early>=9,kind+' bei '+hz+' Hz');
  }
});
test('Einfach, letzter Helfer, reine Zuteilung und menschlicher Stoss wirken im ersten Schritt',()=>{
  for(const mode of ['easy','last','assign','human']){
    const {s,g,p,d,l,t,tick}=grabScene({difficulty:mode==='easy'?0:1,balanceRound:mode==='assign'?.5:4});
    if(mode==='last')for(const q of [l,t])Object.assign(q,{down:true,bleed:28,hp:0});
    if(mode==='human')tick({1:{shove:true,yaw:-Math.PI/2}});
    else{g.setHumans([0]);tick();}
    assert.equal(p.pinned,null,mode);
    assert.equal(frees(s)[0].helper,d.id);
    assert.equal(frees(s)[0].reason,'shove');
  }
});
test('Zwei gleichzeitig gehaltene Personen erhalten getrennte Helfer',()=>{
  const scene=grabScene({pair:true}),{g,s}=scene;
  g.setHumans([0,1]);
  waitFree(scene);
  assert.deepEqual(jobs(s).map(e=>[e.target,e.who]).sort(),[[0,3],[1,2]]);
  assert.deepEqual(frees(s).map(e=>[e.who,e.helper]).sort(),[[0,3],[1,2]]);
});
test('Nachladen lässt Stoss zu, Wechsel zu menschlicher Steuerung gibt den Auftrag sofort frei',()=>{
  for(const reload of [true,false]){
    const scene=grabScene({kind:'springer'}),{g,s,d,tick}=scene;
    if(reload){
      d.mag-=2;d.loaded-=2;
      tick({1:{reload:true}});assert.ok(d.reload>0);
    }
    g.setHumans([0]);tick();
    if(!reload){g.setHumans([0,1]);tick();assert.equal(jobs(s)[1].who,2);}
    waitFree(scene);
    assert.equal(frees(s)[0].helper,reload?1:2);
    assert.equal(frees(s)[0].reason,'shove');
  }
});
test('Ein verlorener Sichtkontakt an der Betonwand beendet den Auftrag sofort',()=>{
  for(const hidden of [true,false]){
    const scene=grabScene({kind:'springer'}),{s,g,p,d,e,l,t,tick}=scene;
    at(g,p,11,-7);at(g,e,11,-7.55);at(g,d,hidden?9:12.2,-7);
    at(g,l,14,-7);at(g,t,14.1,-9);
    assert.equal(g.nav.sight(d,p),!hidden);
    assert.ok(g.nav.sight(l,p));
    g.setHumans([0]);tick();
    if(!hidden){
      assert.equal(jobs(s)[0].who,d.id);
      at(g,d,9,-7);tick();
    }
    assert.equal(jobs(s).at(-1).who,l.id);
    waitFree(scene);
    assert.equal(frees(s)[0].helper,l.id);
  }
});
test('Über der niedrigen Glasscheibe ist eine freie Schusslinie nutzbar',()=>{
  const scene=grabScene({kind:'springer'}),{s,g,p,d,e,l,t}=scene;
  const b=g.map.blocks.find(q=>q.mat==='glass');
  at(g,p,b.x,b.z-1);at(g,e,b.x,b.z-1.55);at(g,d,b.x,b.z+1.48);
  at(g,l,b.x,b.z-7);at(g,t,b.x,b.z-8);
  assert.ok(g.nav.sight(d,e) && gap(d,p)>2.15);
  g.setHumans([0]);waitFree(scene);
  assert.equal(jobs(s)[0].who,d.id);
  assert.ok(s.events.some(e=>e.kind==='shot' && e.who===d.id));
});
test('Bei ausbleibendem Fortschritt wird nach 0,6 Sekunden ein anderer Helfer eingesetzt',()=>{
  const scene=grabScene({kind:'springer'}),{g,tick,s,d,e,hz}=scene;
  g.setHumans([0]);tick();
  // Die Figur kommt trotz freier Blickrichtung nicht mehr voran.
  for(let i=0;i<hz && jobs(s).length<2;i++){
    at(g,d,e.x+10,e.z+2,-Math.PI/2);tick();
  }
  const [a,b]=jobs(s);
  assert.equal(a.who,d.id);assert.notEqual(b.who,d.id);
  assert.ok(b.time-a.time>=.6-1e-7 && b.time-a.time<=.6+1/hz+1e-7);
  waitFree(scene);assert.equal(frees(s)[0].helper,b.who);
});
test('Erst nach einem eigenen Schildtreffer wechselt der Bot auf die Beine',()=>{
  const g=L4.game({seed:418,humans:[0,2,3],carry:[null,{primary:'m16'}]});
  const s=g.state,e=s.enemies.find(e=>e.kind==='common'),b=s.heroes[1];
  for(const p of s.heroes)at(g,p,-6-p.id*.7,1);
  at(g,b,0,0);at(g,e,0,-5,Math.PI);
  Object.assign(e,{gear:'shield',shield:100,shieldOpen:0});
  s.enemies=[e];s.items=[];
  for(let i=0;i<90;i++)g.step(1/60);
  const [first,second]=s.events.filter(e=>e.kind==='shot' && e.who===b.id);
  const hit=s.events.find(e=>e.kind==='shield' && e.cue==='hit');
  assert.ok(first.id<hit.id && hit.id<second.id);
  assert.ok(first.aimPitch>-.1 && second.aimPitch<-.14);
  assert.ok(s.events.some(e=>e.kind==='blood' && e.zone==='leg' && e.id>hit.id));
});
test('Vorbelegung samt Hinterhalt bleibt erhalten, neue Läufer meiden Einstieg und Pflichtweg',()=>{
  for(const level of Array.from({length:12},(_,i)=>i)){
    const base={level,difficulty:1,seed:9137};
    const before=L4.game({...base,balanceRound:1}).state.enemies;
    const g=L4.game(base),after=g.state.enemies,added=after.slice(before.length);
    assert.deepEqual(after.slice(0,before.length),before);
    assert.equal(added.length,3);
    for(const e of added){
      const z=g.map.zoneAt(e.x,e.z);
      assert.equal(e.kind,'common');assert.equal(e.hp,58);
      assert.ok(!z.bend?.loop && !z.rise && z!==g.map.zones[0]);
      assert.ok(g.nav.free(e.x,e.z) && gap(e,g.map.start)>=20 && gap(e,g.map.exit)>=9);
      assert.ok(g.map.tasks.every(q=>gap(e,q)>=5));
      assert.ok(g.map.route.every(q=>gap(e,q)>=1.7));
    }
  }
  for(const [difficulty,count] of [0,3,4,4].entries()){
    const start=balanceRound=>L4.game({difficulty,seed:9137,level:1,balanceRound}).state.enemies.length;
    assert.equal(start(4)-start(1),count);
  }
});
// Für die isolierte Warteschlangenprüfung räumt die Probe jede eingetretene
// Figur ab. So kann der Druck nur durch die gezielt verletzte Gruppe steigen.
// Der reguläre Kampf mit verbleibenden Gegnern läuft im Kapitelläufer.
function wave(seed,{low=false,difficulty=1,carry,round=4,place,mutate}={}){
  const g=L4.game({level:0,difficulty,seed,variant:{seed},balanceRound:round,carry,humans:all}),s=g.state;
  s.enemies=[];s.time=26.1;
  const start=place||g.map.zones.find(z=>z.bend?.loop).bend.lanes[0][0];
  s.stage=g.map.tasks.filter(q=>q.z>start.z).length;g.nav.invalidate();
  for(const p of s.heroes){
    at(g,p,start.x+(p.id-1.5)*.18,start.z);
    if(low)Object.assign(p,{kit:false,pills:false,hp:75,stock:25});
  }
  const log=[],entries=[];
  for(let i=0;i<360;i++){
    g.step(1/30);
    log.push(...s.events.splice(0));
    for(const e of s.enemies.splice(0))entries.push({...e,at:s.time});
    if(mutate)mutate(g,i);
    const first=log.find(e=>e.kind==='horde');
    if(first && entries.length===first.count)break;
  }
  const horde=log.find(e=>e.kind==='horde');
  assert.ok(horde && horde.count<=55);
  return {s,g,log,entries,horde,plan:g.carry()[0].teamPlan};
}
const special=r=>r.entries.filter(e=>e.kind!=='common');
const shields=r=>r.entries.filter(e=>e.gear==='shield');
test('Form, Grundgrösse und alte Spezialplätze werden vor der zusätzlichen Reihe bestimmt',()=>{
  for(const seed of [1,2,3]){
    const a=wave(seed,{round:1}),b=wave(seed,{round:2});
    for(const key of ['form','base','delay','rest'])assert.equal(a.horde[key],b.horde[key]);
    const n=a.entries.length-special(a).length;
    const expected=a.horde.form==='flank'?0:Math.min(3,Math.round(n*.2));
    assert.equal(a.horde.additional,0);
    assert.equal(b.horde.additional,expected);
    assert.equal(b.entries.length,a.entries.length+expected);
    assert.deepEqual(special(a).map(e=>e.kind),special(b).map(e=>e.kind));
  }
});
test('Verletzungen streichen die Zusatzreihe vollständig, am Einstieg entfällt jede Verstärkung',()=>{
  const r=wave(3,{mutate(g,i){
    if(i===0)for(const p of g.state.heroes)Object.assign(p,{kit:false,pills:false,hp:40,stock:20});
  }});
  assert.equal(r.horde.additional,3);
  assert.equal(r.log.find(e=>e.kind==='skip' && e.reason==='pressure').count,3);
  assert.equal(r.entries.length,r.horde.base);
  assert.equal(r.log.filter(e=>e.kind==='horde').length,1);
  const start=wave(3,{place:{x:0,z:0}});
  assert.equal(start.horde.additional,0);
  assert.equal(start.plan.shields,0);assert.deepEqual(start.plan.seen,[]);
});
test('Tausch und Schild kosten je einen regulären Platz, Flanken bleiben unverändert',()=>{
  const paired=wave(4),base=wave(4,{round:2});
  assert.equal(paired.entries.length,base.entries.length);
  assert.equal(special(paired).length,special(base).length);
  assert.equal(paired.plan.extras,0);
  assert.equal(shields(paired).length,1);
  const [guard]=shields(paired);
  assert.equal(guard.kind,'common');assert.equal(guard.shield,100);
  assert.equal(guard.hp,58);
  assert.equal(paired.plan.shields,1);
  assert.ok(paired.log.some(e=>e.kind==='warn' && e.enemy==='shield' && e.who===guard.id));
  assert.ok(special(paired).some(e=>e.kind==='acid'));
  assert.ok(special(wave(3)).some(e=>e.kind==='rammer'));
  const capped=wave(4,{carry:[{teamPlan:{shields:2}}]});
  assert.equal(shields(capped).length,0);
  const flank=wave(1);
  assert.equal(flank.horde.form,'flank');assert.deepEqual(flank.plan.seen,[]);
  assert.equal(flank.plan.shields+flank.plan.extras,0);
});
test('Zusätzlicher Spezialplatz braucht eine zeitversetzte Gelegenheit und erbt seine Sperrzeit',()=>{
  const old=wave(3,{low:true,round:3}),r=wave(3,{low:true});
  assert.equal(old.horde.form,'staged');
  assert.ok(old.horde.base>=10);assert.equal(old.horde.additional,0);
  assert.equal(special(old).length,1);assert.equal(special(r).length,2);
  assert.equal(r.entries.length,old.entries.length);
  const [a,b]=special(r);
  assert.equal(a.kind,'rammer');assert.equal(b.kind,'acid');
  assert.ok(b.at-a.at>=4);
  assert.equal(r.plan.extras,1);
  assert.deepEqual(r.plan.seen,['rammer','acid']);
  assert.ok(Math.abs(r.plan.cooldown+r.s.time-b.at-45)<1e-6);
  const carry=r.g.carry(),before=JSON.stringify(carry);
  const next=L4.game({level:1,seed:3,carry});
  assert.deepEqual(next.carry()[0].teamPlan,r.plan);
  next.step(1/30);
  assert.equal(JSON.stringify(carry),before);
  for(const opt of [{difficulty:0},{carry:[{teamPlan:{cooldown:15}}]},{carry:[{teamPlan:{extras:2}}]}]){
    const limited=wave(3,{low:true,...opt});
    assert.equal(special(limited).length,1);
    assert.equal(limited.plan.extras,opt.carry?.[0].teamPlan.extras||0);
  }
});
test('Sturz vor dem Folgeschub verwirft den geplanten Sonderplatz ohne Nachholen',()=>{
  const r=wave(3,{low:true,mutate(g,i){
    if(i===5)Object.assign(g.state.heroes[1],{down:true,bleed:60,hp:0});
  }});
  assert.equal(r.horde.form,'staged');
  assert.equal(special(r).length,1);
  assert.equal(r.plan.extras,0);
  assert.ok(r.log.some(e=>e.kind==='skip' && e.reason==='protected'));
  assert.equal(r.log.filter(e=>e.kind==='horde').length,1);
});
