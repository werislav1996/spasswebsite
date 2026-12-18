'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
const point=(g,p,x,z)=>Object.assign(p,{x,z,y:g.map.floor(x,z)});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function scene(kind,hz=60,level=4,x=0,z=-9,live=false){
  const g=L4.game({level,seed:9137,humans:[0,1,2,3],variant:live?undefined:null});
  const {state:s,map}=g,p=s.heroes[0],e=s.enemies.find(a=>a.kind==='common');
  s.enemies=[e];s.items=[];s.projectiles=[];s.time=15.01;
  point(g,p,x,z);p.light=true;
  for(const q of s.heroes.slice(1))point(g,q,-.5+q.id*.5,0);
  point(g,e,x,z-(kind==='rammer'?10.5:8.6));
  Object.assign(e,{kind:kind==='shield'?'common':kind,hp:kind==='rammer'?240:kind==='acid'?115:58,yaw:Math.PI});
  if(kind==='shield')Object.assign(e,{gear:'shield',shield:100,shieldOpen:0});
  let last=0;const events=[];
  function step(input={},count=1){
    for(let n=0;n<count;n++){
      g.step(1/hz,{0:input});
      for(const event of s.events)if(event.id>last){last=event.id;events.push(event);}
    }
  }
  function until(ready,max=4,input={}){
    for(let i=0;i<max*hz&&!ready();i++)step(input);
    assert.ok(ready(),JSON.stringify([level,kind,e.action,e.x,e.z,e.wind,s.time,events.slice(-5)]));
  }
  return {g,s,map,p,e,events,step,until,hz};
}

const shot=(h=1.12,d=3,x=0)=>({yaw:Math.atan2(x,d),pitch:Math.atan2(h-1.62,d),fire:true});
test('Die Suche lässt den letzten Ausweg frei und benutzt keine geschlossene Tür',()=>{
  const a={x:0,z:3},b={x:0,z:-3},hazard={x:0,z:0,y:0,radius:1.92};
  const graph=(w,blocks=[])=>{
    const map={bounds:{x1:-w,x2:w,z1:-5,z2:5},blocks,floor:()=>0};
    const state={stage:0,open:{}};
    return {state,nav:L4.nav(map,state)};
  };
  const corridor=graph(1.65);
  assert.deepEqual(corridor.nav.path(a,b,hazard),[]);
  assert.equal(corridor.nav.path(a,b).length,1);
  const open=graph(4);
  const route=open.nav.path(a,b,hazard);
  assert.ok(route.length>1 && route.every(q=>gap(q,hazard)>=hazard.radius));
  const {nav,state}=graph(4,[{x:0,z:0,w:8,d:.5,h:3,door:true}]);
  assert.deepEqual(nav.path(a,b,hazard),[]);
  state.open[0]=true;
  assert.ok(nav.path(a,b,hazard).length>1);
});
test('Der Bot verlässt die markierte Fläche vor dem ersten Schaden',()=>{
  const {s,g,until,step}=scene('acid',60,4,0,-9,true);
  until(()=>s.projectiles.some(q=>q.kind==='canister'));
  const mark=s.projectiles.find(q=>q.kind==='acidTarget'),bot=s.heroes[2];
  point(g,bot,mark.x+.38,mark.z);
  g.setHumans([0,1,3]);
  until(()=>s.projectiles.some(q=>q.kind==='acid'));
  step({},45);
  assert.ok(gap(mark,bot)>1.5 && bot.hp===100,JSON.stringify([bot.x,bot.z,bot.hp]));
});
test('Bei einem Anlauf über eine neue Feuerfläche endet die Bewegung vor dem Gefahrenkreis',()=>{
  const {s,e,until,events}=scene('rammer');
  until(()=>e.charge>0);
  const fire={kind:'fire',x:e.x,y:e.y,z:e.z+4,radius:1.3,life:3,id:9999};
  s.projectiles.push(fire);
  until(()=>!e.charge);
  assert.ok(gap(fire,e)>1.3 && events.some(q=>q.cue==='wall'));
});
test('Die Teamzählung überlebt einen Kapitelwechsel und bleibt vom gespeicherten Start getrennt',()=>{
  const old=L4.game({level:0,runSeed:8}).carry();
  delete old[0].teamPlan;
  const first=L4.game({level:1,runSeed:8,carry:old});
  assert.deepEqual(first.carry()[0].teamPlan,{shields:0,extras:0,cooldown:0,seen:[]});
  const previous=first.carry();
  previous[0].teamPlan={shields:1,extras:1,seen:['acid'],cooldown:25};
  const next=L4.game({level:2,runSeed:8,carry:previous});
  const save=next.carry();
  assert.deepEqual(save[0].teamPlan,previous[0].teamPlan);
  save[0].teamPlan.seen.push('rammer');
  next.step(1/30,{});
  assert.deepEqual(next.carry()[0].teamPlan.seen,['acid']);
  assert.ok(next.carry()[0].teamPlan.cooldown<25 && previous[0].teamPlan.cooldown===25);
  assert.equal(L4.game({mode:'survival',carry:previous}).carry()[0].teamPlan,undefined);
});

function guard(yaw=Math.PI){
  const c=scene('shield'),{g,p,e}=c;
  point(g,e,p.x,p.z-3);
  e.yaw=yaw;
  return c;
}
test('Der Schild deckt den Rumpf und einen Schützen dahinter, lässt Beine und Flanken frei',()=>{
  for(const [yaw,h,x,blocked] of [[Math.PI,1.12,0,true],[Math.PI,.26,.12,false],[Math.PI/2,1.04,0,false],[0,1.04,0,false]]){
    const {step,e,events}=guard(yaw);
    step(shot(h,3,x));
    assert.equal(e.hp===58,blocked,JSON.stringify([yaw,h,e.hp,events.slice(-3)]));
    assert.equal(e.shield<100,blocked);
    assert.equal(events.filter(o=>o.kind==='shield' && o.cue==='hit').length,+blocked);
  }
  // Ein zweites, von derselben Simulation verwaltetes Ziel hinter dem Rand.
  const original=L4.game({level:4,variant:null,humans:[0,1,2,3]});
  const [front,other]=original.state.enemies.filter(q=>q.kind==='common');
  const a=original.state.heroes[0];
  point(original,a,0,-9);point(original,front,-.38,-12);point(original,other,0,-13);
  Object.assign(front,{yaw:Math.PI,gear:'shield',shield:100,shieldOpen:0});
  original.state.enemies=[front,other];
  const hp=other.hp;
  original.step(1/60,{0:shot()});
  assert.ok(front.shield<100);assert.equal(hp,other.hp);
});
test('Schildbruch und Stoss öffnen den Weg für nachfolgende Treffer',()=>{
  const {e,until,events}=guard();
  until(()=>!e.shield,1.4,shot());
  assert.equal(events.filter(o=>o.kind==='shield' && o.cue==='break').length,1);
  assert.equal(L4.shieldRaised(e),false);
  until(()=>e.hp<58,1,shot());
  const c=guard();
  point(c.g,c.e,c.p.x,c.p.z-1.3);c.step({shove:true});
  assert.ok(c.e.shieldOpen>=1.15 && !L4.shieldRaised(c.e) && c.e.shield===100);
  c.step({},80);
  assert.ok(L4.shieldRaised(c.e));
});
for(const hz of [30,60]){
  test(hz+' Hz · Anlauf mit Vorwarnung, gerader Spur und einmaligem Treffer',()=>{
    const {p,e,until,events,step}=scene('rammer',hz);
    const start=p.z;
    until(()=>e.attackKind==='charge');
    const from=e.wind;
    assert.ok(from>=.95-1/hz);
    until(()=>e.charge>0);
    const old={...e};
    until(()=>p.hp<100);
    step();
    assert.ok(p.z-start>0 && p.z-start<.35,'Der Stoss darf nicht teleportieren');
    until(()=>!e.charge);
    assert.ok(gap(e,old)<=10.001 && gap(e,old)>9.9);
    assert.equal(p.hp,90);
    step({},Math.ceil(hz*.22));
    assert.ok(p.z-start>1 && p.z-start<=1.801);
    assert.equal(events.filter(o=>o.kind==='charge' && o.cue==='hit').length,1);
  });
  test(hz+' Hz · Seitenschritt beim Ausholen genügt, die Richtung bleibt fest',()=>{
    const {p,e,until,step}=scene('rammer',hz);
    until(()=>e.attackKind==='charge');
    const yaw=e.yaw;
    step({right:1},hz*.6);
    until(()=>e.charge>0);
    assert.equal(e.yaw,yaw);
    until(()=>!e.charge);
    assert.equal(p.hp,100);
  });
  test(hz+' Hz · Wurf, sichtbarer Vorlauf, halbe Sekunden und Schadensobergrenze',()=>{
    const {p,e,s,until,step,events}=scene('acid',hz);
    const get=k=>s.projectiles.find(q=>q.kind===k);
    until(()=>e.attackKind==='lob');
    assert.ok(e.wind>=1.1-1/hz && get('acidTarget'));
    until(()=>get('canister'));
    assert.equal(p.hp,100);
    until(()=>get('acid'));
    s.enemies=[];
    assert.equal(s.projectiles.filter(q=>q.kind==='acid').length,1);
    assert.ok(!get('acidTarget') && !get('canister'));
    step({},Math.round(hz*.7)-1);
    assert.equal(p.hp,100);
    step();
    assert.equal(p.hp,97);
    step({},hz/2-1);
    assert.equal(p.hp,97);
    step();assert.equal(p.hp,94);
    until(()=>!get('acid'));
    assert.equal(p.hp,85);
    assert.deepEqual(events.filter(o=>o.kind==='acid').map(o=>o.cue),['throw','land']);
  });
}
test('Eine Wand bremst den Rammbock und macht ihn 1,6 Sekunden verwundbar',()=>{
  const {e,until,events}=scene('rammer',60,4,-2);
  until(()=>e.charge>0);
  until(()=>!e.charge);
  assert.ok(e.stun>=1.59 && events.some(o=>o.cue==='wall'));
});
test('Ein Treffer beim Ausholen unterbricht den Wurf und löscht die Vorschau',()=>{
  const {p,e,s,until,step}=scene('acid');
  until(()=>e.attackKind==='lob');
  step(shot(1.15,gap(e,p)));
  assert.ok(e.hp<115);
  step({},90);
  assert.ok(!s.projectiles.some(q=>['acid','acidTarget','canister'].includes(q.kind)));
});
test('Wenn beim Flug ein Teammitglied fällt, verpufft der Behälter',()=>{
  const {s,e,until,events}=scene('acid');
  until(()=>s.projectiles.some(q=>q.kind==='canister'));
  Object.assign(s.heroes[1],{down:true,bleed:80});
  until(()=>events.some(o=>o.cue==='fizzle'));
  assert.ok(!s.projectiles.some(q=>q.kind==='acid'));
});
for(const level of [2,4,8]){
  for(const kind of ['acid','rammer']){
    test('Kapitel '+level+' · '+kind+' setzt bei Alarm aus und greift danach an',()=>{
      const {s,e,step,until}=scene(kind,60,level);
      s.alarm=5;step({},50);
      assert.ok(e.attackKind!=='charge' && e.attackKind!=='lob');
      s.alarm=0;
      until(()=>e.wind>0 && e.attackKind===(kind==='rammer'?'charge':'lob'));
    });
  }
}
