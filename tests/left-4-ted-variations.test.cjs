'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
for(const script of ['world','nav','sim'])require('../left-4-ted/'+script+'.js');
const humans=[0,1,2,3];
const alarms=[2,3,4,5,8,11],outages=[0,2,3,4,5,6,8,9,10,11];
const move=(g,p,a)=>Object.assign(p,{x:a.x,y:g.map.floor(a.x,a.z),z:a.z});
function atSite(level,incident){
  const g=L4.game({level,seed:158,humans,variant:{incident}});
  const {state:s,map}=g,a=s.incident;
  assert.equal(a?.kind,incident);
  const q=map.zones[a.zone],pos=incident==='alarm'?map.sensor:g.nav.nearest(q.x,q.z);
  s.enemies=[];s.time=15;
  s.stage=map.tasks.filter(t=>pos.z<t.z).length;
  for(const p of s.heroes)move(g,p,pos);
  const step=g.step;
  let last=0;
  g.log=[];
  g.step=(dt,inputs)=>{
    step(dt,inputs);
    for(const e of s.events)if(e.id>last){last=e.id;g.log.push(e);}
  };
  return g;
}
const advance=(g,hz,seconds,controls={})=>{
  for(let i=0;i<Math.round(hz*seconds);i++)g.step(1/hz,controls);
};
const phases=g=>g.log.filter(e=>e.kind==='incident').map(e=>e.phase);
test('3 × 1000 Kampagnen · Häufigkeiten, Ausschlüsse und getrennte Zufallsfolgen',()=>{
  for(let campaign=0;campaign<3;campaign++){
    const counts={cache:0,lane:0,alarm:0,blackout:0,eligible:0,ambush:0};
    for(let seed=0;seed<1000;seed++){
      const rows=Array.from({length:4},(_,i)=>L4.variation(seed,campaign*4+i));
      for(const key of ['cache','incident','lane'])assert.ok(rows.filter(r=>r[key]!=null).length<=1);
      rows.forEach((v,i)=>{
        const level=campaign*4+i;
        if(v.cache)counts.cache++;
        if(v.lane!=null){counts.lane++;assert.ok([0,1].includes(v.lane));}
        if(v.incident){
          assert.ok(!v.ambush);
          assert.ok((v.incident==='alarm'?alarms:outages).includes(level));
          counts[v.incident]++;
        }else if(level!==7)counts.eligible++;
        if(v.ambush){assert.notEqual(level,7);counts.ambush++;}
        assert.deepEqual(v,L4.variation(seed,level));
      });
    }
    for(const [key,expected] of Object.entries({cache:.65,lane:.60,alarm:.20,blackout:.20,ambush:.35})){
      assert.ok(Math.abs(counts[key]/(key==='ambush'?counts.eligible:1000)-expected)<=.05,key);
    }
    console.log('Ziehungen',campaign+1,JSON.stringify(counts));
  }
});
test('Wiederholung, Schussfolge und 30/60 Hz erhalten dieselbe Karte',()=>{
  const level=2,runSeed=Array.from({length:2000},(_,i)=>i).find(seed=>{
    const v=L4.variation(seed,level);return v.lane!=null && v.cache;
  });
  assert.ok(Number.isInteger(runSeed));
  function play(hz,fire){
    const g=L4.game({level,runSeed,humans}),events=[];
    let id=0;
    for(let i=0;i<24*hz;i++){
      g.step(1/hz,{0:{fire:fire && i%hz<hz/2}});
      for(const e of g.state.events)if(e.id>id){events.push(e);id=e.id;}
    }
    return {variant:g.state.variant,items:g.map.items,blocks:g.map.blocks,events};
  }
  const first=play(30,true),second=play(30,true),other=play(60,false);
  assert.deepEqual(first,second);
  for(const key of ['variant','items','blocks'])assert.deepEqual(other[key],first[key]);
  assert.notDeepEqual(first.events,other.events);
  for(const opts of [{variant:null},{mode:'survival'}]){
    const g=L4.game({level,runSeed,...opts});
    assert.equal(g.state.variant,null);assert.equal(g.state.incident,null);
    for(const key of ['blocks','items','route'])assert.deepEqual(g.map[key],L4.map(level)[key]);
  }
});
for(const hz of [30,60]){
  for(const level of alarms)test('Alarmfeld '+level+' · zwei Personen schalten gleichzeitig ab · '+hz+' Hz',()=>{
    const g=atSite(level,'alarm'),s=g.state,a=s.incident,inputs={0:{use:true},1:{use:true}};
    g.step(1/hz);assert.equal(a.phase,'warning');
    assert.equal(a.until,a.at+3);
    advance(g,hz,.8,inputs);
    for(const p of s.heroes.slice(0,2))assert.ok(p.progress>.65 && p.progress<.68);
    assert.equal(a.phase,'warning');
    advance(g,hz,.4,inputs);
    assert.equal(a.phase,'cancelled');
    assert.ok(s.heroes.every(p=>p.progress===0));
    advance(g,hz,14.9);
    assert.deepEqual(phases(g),['warning','cancelled']);
    assert.equal(s.wave,0);
  });
  test('Einmalige Sirene, eine Gruppe, keine Spezialrolle · '+hz+' Hz',()=>{
    const g=atSite(5,'alarm'),s=g.state,a=s.incident;
    g.step(1/hz);advance(g,hz,3);
    assert.equal(a.phase,'active');assert.equal(a.until,a.at+8);
    const e=s.events.filter(e=>e.kind==='horde');
    assert.equal(e.length,1);assert.equal(e[0].form,'alarm');
    assert.ok(e[0].count>=6 && e[0].count<=8);
    advance(g,hz,9);
    assert.equal(a.phase,'done');assert.equal(s.wave,1);
    assert.ok(s.enemies.every(e=>e.kind==='common'));
    assert.deepEqual(phases(g),['warning','active','done']);
  });
  for(const level of outages)test('Notstrom '+level+' · Dauer und Rückkehr ohne Horde · '+hz+' Hz',()=>{
    const g=atSite(level,'blackout'),s=g.state,a=s.incident;
    g.step(1/hz);assert.equal(a.phase,'warning');assert.equal(a.until,a.at+2);
    advance(g,hz,2);assert.equal(a.phase,'active');
    const duration=Math.round(a.until-a.at);
    assert.ok(duration>=10 && duration<=15);
    advance(g,hz,duration);assert.equal(a.phase,'done');
    assert.equal(s.wave,0);assert.deepEqual(phases(g),['warning','active','done']);
  });
}
test('Loslassen, Treffer und Bot-Übernahme löschen den Abschaltfortschritt',()=>{
  const g=atSite(8,'alarm'),s=g.state,p=s.heroes[0],hold={0:{use:true}};
  for(const cause of ['release','hit','disconnect']){
    advance(g,60,.4,hold);assert.ok(p.progress>0);
    if(cause==='release')g.step(1/60);
    if(cause==='hit'){p.hit=.1;g.step(1/60,hold);}
    if(cause==='disconnect'){g.setHumans([1,2,3]);g.setHumans(humans);}
    assert.equal(p.progress,0);assert.equal(s.incident.phase,'warning');
  }
});
test('Schutzfrist, Markierung, Alarm, Verteidigung und Hilfe am Boden unterdrücken die Gefahr',()=>{
  for(const trigger of [s=>s.time=10,s=>s.heroes[2].marked=2,s=>s.alarm=2,
                         s=>{s.stage=0;s.defend=5;},s=>{s.heroes[2].down=true;s.heroes[2].bleed=12;}]){
    const g=atSite(4,'alarm'),s=g.state;
    trigger(s);g.step(1/30);assert.deepEqual(phases(g),[]);
  }
  for(const cause of ['alarm','marked','down']){
    const g=atSite(4,'alarm'),s=g.state;
    g.step(1/30);
    if(cause==='alarm')s.alarm=6;
    if(cause==='marked')s.heroes[1].marked=6;
    if(cause==='down'){s.heroes[2].down=true;s.heroes[2].bleed=12;}
    advance(g,30,3.2);assert.equal(s.wave,0);
    assert.equal(s.incident.phase,cause==='down'?'active':'done');
  }
});
test('Zusatzwaffe bei gleichzeitiger Aktion genau einmal vergeben',()=>{
  const g=L4.game({level:6,seed:99,humans,variant:{cache:'auto',medical:'kit',throwable:'pipe'}});
  const {state:s}=g;s.enemies=[];
  const gun=s.items.find(a=>a.bonus && a.kind==='auto');
  assert.ok(gun);
  for(const p of s.heroes.slice(0,2)){move(g,p,gun);}
  g.step(1/30,{0:{use:true},1:{use:true}});
  assert.equal(s.heroes.filter(p=>p.primary==='auto').length,1);
  assert.ok(!s.items.some(a=>a.id===gun.id));
  assert.equal(s.events.filter(e=>e.kind==='pickup' && e.weapon==='auto').length,1);
});

test('Bots schützen das Lager bis zum ersten Besuch und zum Verlassen des letzten Menschen',()=>{
  const g=L4.game({level:6,seed:303,humans:[0,1,2],variant:{cache:'auto',medical:'kit',throwable:'pipe'}});
  const {state:s,map}=g,[p,q,,bot]=s.heroes;
  s.enemies=[];
  const gun=s.items.find(a=>a.bonus && a.kind==='auto');
  const away=map.start;
  move(g,bot,gun);g.step(1/60);
  assert.ok(s.items.includes(gun),'Ein Bot kommt vor der Gruppe an');
  const far=g.nav.nearest(map.wing.x,map.wing.back+1);
  assert.ok(Math.hypot(far.x-gun.x,far.z-gun.z)>3);
  move(g,p,gun);move(g,q,far);g.step(1/60);
  move(g,p,away);move(g,bot,gun);g.step(1/60);
  assert.ok(s.items.includes(gun),'Der zweite Mensch ist noch im Lager');
  move(g,q,away);move(g,bot,gun);g.step(1/60);
  assert.equal(bot.primary,'auto');
  assert.ok(!s.items.includes(gun));
});

test('Ein übersprungener Sensor bleibt bei der Rückkehr still',()=>{
  const g=atSite(8,'alarm'),s=g.state,zone=g.map.zones[s.incident.zone];
  for(const p of s.heroes)move(g,p,g.nav.nearest(zone.x,zone.back-3));
  g.step(1/30);
  assert.equal(s.incident.phase,'skipped');
  for(const p of s.heroes)move(g,p,g.map.sensor);
  g.step(1/30);
  assert.equal(s.incident.phase,'skipped');
  assert.deepEqual(phases(g),[]);
  assert.equal(g.log.filter(e=>e.kind==='skip' && e.form==='alarm').length,1);
});
