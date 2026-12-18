'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
for(const f of ['world','nav','sim'])require('../left-4-ted/'+f+'.js');

const kinds=['glass','bell','train','wagon','bus','grille','bed','vent','snow','logs','smoke','cabin'];
const points=[[-27,-101],[24,-65],[-22,-110],[19.35,-148],[43,-102],[-38,-82],
  [32,-69],[20.35,-163],[-34,-65],[18,-118],[-9,-151],[6.35,-153]];
const cues=g=>g.state.events.filter(a=>a.kind==='scene').map(a=>a.cue);
function place(g,p,x,z){
  const q=g.nav.nearest(x,z);
  assert.ok(q);
  Object.assign(p,q,{y:g.map.floor(q.x,q.z)});
}
function setup(level,variant={},time=15.1){
  const g=L4.game({level,runSeed:73,variant,humans:[0,1,2,3]});
  const s=g.state,c=g.map.scene;
  s.time=time;s.stage=g.map.tasks.filter(t=>t.z>c.z).length;
  g.nav.invalidate();
  for(const p of s.heroes)place(g,p,...points[level]);
  // Nur hier isolieren wir die Bedienung. Die Schallprobe nutzt dieselben
  // Instanzen wie beim normalen Eintritt in die Karte.
  return g;
}
function trigger(g){
  const {state:s,map}=g;
  if(s.rescue){
    const [offset]=map.rescue.plan.waves[0];
    g.step(1/60,{0:{use:true}});
    assert.equal(s.rescue.phase,'defend');
    s.time=s.rescue.calledAt+Math.min(offset,map.rescue.plan.delay-.2)-map.scene.warning-map.scene.duration;
  }
  g.step(1/60);
}
function next(g){
  const a=g.state.scene;
  assert.ok(a.until>g.state.time);
  g.state.time=a.until-.001;
  g.step(1/60);
}


for(const [level,kind] of kinds.entries()){
  test(kind+' · Vorwarnung, Wirkung und Ende auch nach Koop-Rückkehr',()=>{
    const g=setup(level),{state:s,map,nav}=g;
    s.enemies=[];
    assert.equal(s.scene.kind,kind);
    assert.equal(s.scene.phase,'armed');
    assert.equal(s.scene.rare,L4.runRandom(73,level,'scene')()<.25);
    trigger(g);
    assert.equal(s.scene.phase,'warning');
    assert.ok(s.scene.until-s.time>=2);
    const wave=s.wave;
    next(g);
    assert.equal(s.scene.phase,'active');
    s.time+=map.scene.duration*.5;
    g.step(1/60);
    const {x,z,dx,dz}=map.scene,t=s.scene.progress;
    assert.ok(t>.49&&t<.53);
    const copy=JSON.parse(JSON.stringify(s)),view=L4.nav(L4.map(level,copy.variant),copy);
    for(let u=-4;u<=4;u+=.5){
      const a=x+dx/2+u,b=z+dz/2;
      assert.equal(view.free(a,b),nav.free(a,b));
    }
    if(dx||dz||kind==='grille'){
      const k=t*t*(3-2*t);
      assert.equal(nav.free(x+dx*k,z+dz*k),false);
    }
    next(g);
    assert.deepEqual(cues(g),['warning','active','done']);
    assert.equal(s.scene.progress,1);
    assert.equal(g.map.scene.x,x);
    const before=s.events.filter(e=>e.kind==='scene').length;
    g.setHumans([0,1]);g.setHumans([0,1,2,3]);
    g.step(1/60);
    assert.equal(cues(g).length,before);
    assert.equal(s.events.some(e=>e.kind==='approach'&&e.effect===kind),false);
    // Die bereits terminierte Rettungswelle darf genau einmal eintreffen.
    assert.ok(s.wave<=wave+1);
    if(kind==='train')assert.equal(nav.free(-15,-124),true);
  });
}

for(const level of [0,5,9]){
  test(kinds[level]+' · Abschalten per E, Umgehen und einmalige Rückkehr',()=>{
    const g=setup(level),{state:s,map:{scene:c}}=g;
    s.enemies=[];trigger(g);
    const p=s.heroes[0];
    place(g,p,c.control.x,c.control.z+1.2);
    g.step(1/60);
    assert.equal(p.prompt,'E · '+c.control.label);
    g.step(1/60,{0:{use:true}});
    assert.equal(s.scene.reason,'switch');
    assert.equal(s.scene.progress,0);
    assert.ok(s.events.some(e=>e.kind==='scene'&&e.cue==='cancelled'&&e.stopped));
    if(level===5)assert.ok(g.nav.free(c.x,c.z));
    g.step(1/60);
    assert.deepEqual(cues(g),['warning','cancelled']);
    const h=setup(level);
    h.state.enemies=[];
    for(const p of h.state.heroes)place(h,p,c.x,c.z-8);
    h.step(1/60);
    assert.equal(h.state.scene.phase,'skipped');
    for(const p of h.state.heroes)place(h,p,...points[level]);
    h.step(1/60);
    assert.deepEqual(cues(h),['skipped']);
  });
}

for(const level of [0,1,9]){
  test(kinds[level]+' · Schall lenkt existierende Gewöhnliche um, keine neue Gruppe',()=>{
    const g=setup(level),{state:s,map,nav}=g;
    const e=s.enemies.find(q=>q.kind==='common'&&!q.gear);
    const [x,z]=level===0?[-24,-116.4]:level===1?[18,-74]:[16.1,-131];
    place(g,e,x,z);s.enemies=[e];
    trigger(g);
    assert.equal(s.scene.phase,'warning');
    next(g);
    assert.equal(s.scene.drawn,1);
    const c=map.scene.control||map.scene,source=nav.nearest(c.x,c.z);
    const distance=()=>Math.hypot(e.x-source.x,e.z-source.z);
    const before=distance();
    for(let i=0;i<20;i++)g.step(1/30);
    assert.ok(distance()<before-.3);
    assert.ok(s.enemies.includes(e));
    assert.ok(s.enemies.filter(q=>q.id===e.id).length===1);
    assert.equal(s.alarm,0);
  });
}


test('Schutzzeit, Markierung, Griff, Verband und Vorrang eines Alarms',()=>{
  for(const condition of ['start','alarm','mark','pin','heal','other']){
    const g=setup(5),s=g.state;
    s.enemies=[];
    const p=s.heroes[1];
    if(condition==='start')s.time=14.8;
    if(condition==='alarm')s.alarm=3;
    if(condition==='mark')p.marked=3;
    if(condition==='pin')p.pinned=42;
    if(condition==='heal'){p.kit=true;p.hp=40;p.slot=4;}
    if(condition==='other')s.warning={kind:'flank',x:2,z:4,until:s.time+2};
    g.step(1/60,{1:{fire:condition==='heal'}});
    assert.equal(s.scene.phase,'armed',condition);
  }
});

test('Gitter · Körper im Fahrweg verhindern die Schliessung, auch nach der Warnung',()=>{
  for(const during of [false,true]){
    const g=setup(5),s=g.state,c=g.map.scene;
    s.enemies=[];
    if(during){trigger(g);next(g);}
    place(g,s.heroes[2],c.x,c.z);
    g.step(1/60);
    assert.equal(s.scene.phase,during?'cancelled':'skipped');
    assert.equal(s.scene.progress,0);
    assert.ok(g.nav.free(c.x,c.z));
    assert.ok(g.nav.sight({x:c.x,z:c.z-1},{x:c.x,z:c.z+1}));
  }
});

test('Gitter · Sicht und Geschosse folgen der Endlage, Umweg bleibt in beiden Richtungen begehbar',()=>{
  const g=setup(5),s=g.state,c=g.map.scene;
  const a={x:c.x,z:c.z+2},b={x:c.x,z:c.z-2};
  s.enemies=[];
  assert.ok(g.nav.sight(a,b));
  trigger(g);next(g);next(g);
  assert.equal(g.nav.sight(a,b),false);
  assert.equal(g.nav.ray({...a,y:c.y+1.4},{x:0,z:-1,y:0},4)?.index,c.index);
  assert.ok(g.nav.path(a,b).length>1);
  assert.ok(g.nav.path(b,a).length>1);
});

function reach(nav,a,b){
  const path=nav.path(a,b);
  assert.ok(path.length && Math.hypot(path.at(-1).x-b.x,path.at(-1).z-b.z)<.6,
    JSON.stringify([a,b]));
}
for(const [level,kind] of kinds.entries()){
  test(kind+' · Hinweg und Rückweg vor, nach und ohne Auslösung mit Lager und Sperre',()=>{
    for(const lane of [null,0,1]){
      const variant={seed:73,lane,cache:'mini',medical:'kit',throwable:'pipe'};
      for(const phase of ['off','armed','done']){
        const m=L4.map(level,{...variant,scene:phase!=='off'});
        const s={stage:0,open:{},scene:{phase,progress:phase==='done'?1:0}};
        const nav=L4.nav(m,s);
        assert.equal(!!m.scene,phase!=='off');
        assert.ok(m.cache);
        if(m.exit.doorIndex!=null)s.open[m.exit.doorIndex]=true;
        let prev=m.start;
        for(const t of m.tasks){
          reach(nav,prev,t);
          if(t.relay){
            reach(nav,t,t.relay);
            reach(nav,t.relay,t);
          }
          prev=t;
          s.stage++;
          nav.invalidate();
        }
        if(m.rescue){
          reach(nav,prev,m.rescue.point);
          reach(nav,m.rescue.point,m.exit);
        }
        reach(nav,prev,m.exit);
        reach(nav,m.exit,m.start);
        reach(nav,m.start,m.cache);
        if(m.scene?.control){
          const q=nav.nearest(m.scene.control.x,m.scene.control.z);
          assert.ok(q);
          reach(nav,m.start,q);
          reach(nav,q,m.exit);
        }
      }
    }
  });
}

test('Rücknahme pro Kapitel und Überleben ohne neue Spielregie',()=>{
  for(let level=0;level<12;level++){
    for(const opts of [{variant:null},{variant:{scene:false}},{mode:'survival'}]){
      const g=L4.game({level,runSeed:73,...opts});
      assert.equal(g.map.scene,null);
      assert.equal(g.state.scene,undefined);
      g.step(1/30);
      assert.deepEqual(cues(g),[]);
    }
  }
});


for(const level of [3,7,11]){
  for(const late of [false,true]){
    test(kinds[level]+' · '+(late?'späte':'frühe')+' Bedienung ändert die Szene und die Rettung nicht doppelt',()=>{
      const g=setup(level),{map,state:s}=g,r=s.rescue;
      s.enemies=[];
      trigger(g);
      const called=r.calledAt;
      next(g);next(g);
      assert.equal(r.phase,'defend');
      assert.equal(s.scene.phase,'done');
      assert.ok(s.time-called<map.rescue.plan.delay);
      const end=s.scene.at;
      s.time=called+map.rescue.plan.delay;
      g.step(1/30);
      assert.equal(r.phase,'action');
      if(late)s.time=called+50;
      place(g,s.heroes[0],map.rescue.point.x,map.rescue.point.z);
      for(let i=0;i<245&&r.phase==='action';i++){
        s.enemies=[];
        g.step(1/30,{0:{use:true}});
      }
      assert.equal(r.phase,'approach');
      assert.ok(r.arrivalAt-r.phaseAt>=8-1e-6);
      if(level===3)assert.equal(!!r.trackClear,!late);
      if(level===11)assert.equal(!!r.express,!late);
      assert.equal(s.scene.at,end);
      assert.equal(s.scene.phase,'done');
      assert.ok(cues(g).filter(c=>c==='active').length<=1);
    });
  }
}
