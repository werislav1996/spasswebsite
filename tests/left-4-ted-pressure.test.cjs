'use strict';
// Isolierte Aufstellung am Pult. Für die Folge der Eintritte werden
// bereits gelesene Angreifer entfernt, damit kein Treffer die Messung
// unterbricht. Vollständige Kämpfe prüft left-4-ted-balance.cjs.
const assert=require('node:assert/strict'),test=require('node:test');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
function setup(level,difficulty=1,opt={}){
 const g=L4.game({level,runSeed:73,variant:{},difficulty,humans:[0,1,2,3],...opt});
 const {state:s,map:m,nav}=g;
 s.time=16;s.stage=m.tasks.length-1;s.enemies=[];s.items=s.items.filter(q=>q.kind==='rescue');
 const a=m.tasks.at(-1),p=nav.nearest(a.x,a.z);
 nav.invalidate();
 for(const h of s.heroes)Object.assign(h,{x:p.x,z:p.z,y:m.floor(p.x,p.z)});
 return g;
}

function inspect({level=7,hz=30,difficulty=1,shots=0,markAt,blockAt,variant={},hp,injure,balanceRound=4}={}){
  const g=setup(level,difficulty,{variant,balanceRound}),s=g.state;
  s.heroes[0].shots=shots;
  function teamHealth(value){
    for(const p of s.heroes)Object.assign(p,{hp:value,kit:value===100,pills:false});
  }
  if(hp){
    teamHealth(hp);
    g.step(1/hz); // Der Regisseur bewertet die Gruppe vor dem Ruf am Pult.
  }
  const pushes=[],arrivals=[],events=[];
  let last=0;
  for(let i=0;i<hz*7;i++){
    if(i===markAt)s.heroes[1].marked=5;
    if(i===blockAt)s.heroes[1].down=true;
    if(injure && i===1){teamHealth(60);s.time+=.7;}
    if(injure && i===hz)teamHealth(100);
    g.step(1/hz,{0:{use:i===0}});
    for(const e of s.events){
      if(e.id<=last)continue;
      last=e.id;
      if(e.kind==='horde')events.push(e);
      if(e.kind!=='push'||e.form!=='objective')continue;
      const a=s.enemies.find(q=>q.id===e.who);
      assert.ok(a && g.nav.free(a.x,a.z,.38));
      for(const p of s.heroes){
        assert.ok(Math.hypot(p.x-a.x,p.z-a.z)>8);
        assert.ok(!g.nav.sight(p,a) && !g.nav.sight(p,{...a,eye:2.56}));
      }
      const end=g.nav.path(s.heroes[0],a).at(-1);
      assert.ok(end && Math.hypot(end.x-a.x,end.z-a.z)<.55);
      pushes.push(e);
    }
    for(const a of s.enemies)arrivals.push({kind:a.kind,x:a.x,z:a.z,at:i});
    s.enemies=[];
  }
  assert.equal(events.length,1);
  return {wave:events[0],pushes,arrivals};
}

for(const hz of [30,60]){
  test('Spitaldach · zwei verdeckte Seiten und versetzte Rollen · '+hz+' Hz',()=>{
    const {wave,pushes,arrivals}=inspect({hz});
    assert.equal(wave.form,'objective');
    assert.equal(wave.lanes,2);assert.equal(wave.reserve,6);
    assert.equal(arrivals.length,wave.count);
    assert.deepEqual(pushes.map(q=>q.index),[1,2]);
    assert.ok(pushes.every(e=>e.wave===wave.wave));
    const difference=pushes[0].angle-pushes[1].angle;
    assert.ok(Math.acos(Math.cos(difference))>=70*Math.PI/180);
    assert.ok(arrivals.slice(0,3).every(q=>q.kind==='common'));
    const roles=arrivals.filter(q=>q.kind!=='common');
    assert.deepEqual(roles.map(q=>q.kind),['springer','blaeh']);
    assert.ok(roles[0].at<roles[1].at);
  });

  test('Auftragswelle · bei Markierung oder Ausfall verfällt die Reserve · '+hz+' Hz',()=>{
    for(const fault of ['markAt','blockAt']){
      const {wave,arrivals}=inspect({hz,[fault]:Math.floor(hz/3)});
      assert.equal(wave.form,'objective');
      assert.equal(arrivals.length,wave.count-wave.reserve);
    }
    assert.notEqual(inspect({hz,markAt:0}).wave.form,'objective');
  });

  test('Spitaldach · angeschlagenes Team erhält zwei Zugänge ohne Zusatzgegner · '+hz+' Hz',()=>{
    const {wave,pushes,arrivals}=inspect({hz,hp:60});
    assert.equal(wave.reserve,0);
    assert.deepEqual(pushes.map(e=>e.index),[1,2]);
    assert.equal(arrivals.length,wave.count);
    const regular=inspect({hz,hp:60,balanceRound:3});
    assert.deepEqual(arrivals.map(a=>a.kind),regular.arrivals.map(a=>a.kind));
    assert.notEqual(inspect({hz,hp:25}).wave.form,'objective');
    assert.notEqual(inspect({hz,hp:60,level:3}).wave.form,'objective');
  });

  test('Spitaldach · nach Verletzung bleibt die Flanke, verlorene Reserve kehrt nicht zurück · '+hz+' Hz',()=>{
    const {wave,pushes,arrivals}=inspect({hz,injure:true});
    assert.equal(wave.reserve,6);
    assert.equal(arrivals.length,wave.count-wave.reserve);
    assert.deepEqual(pushes.map(e=>e.index),[1,2]);
  });
}

test('Der Einsatz richtet sich nach dem Teamzustand und ist unabhängig vom Schusszähler',()=>{
  const plain=inspect({level:3});
  assert.equal(plain.wave.reserve,3);
  assert.deepEqual(inspect({level:3,shots:700}),plain);
});

test('Einfach und die Grundkarte behalten die bisherige Pflichtwelle',()=>{
  for(const options of [{difficulty:0},{variant:null}]){
    const {wave,pushes}=inspect(options);
    assert.notEqual(wave.form,'objective');
    assert.equal(pushes.length,0);
  }
});

test('Getrennte Menschen am Werkhof erhalten den gewöhnlichen gedeckten Angriff',()=>{
  const g=setup(4),s=g.state;
  const a=g.nav.nearest(g.map.start.x,g.map.start.z);
  Object.assign(s.heroes[1],{x:a.x,z:a.z,y:g.map.floor(a.x,a.z)});
  g.step(1/30,{0:{use:true}});
  const wave=s.events.find(e=>e.kind==='horde');
  assert.ok(wave && !wave.reserve && !wave.lanes);
});

test('Eine Flanke wird verworfen, wenn eine zweite Person die Deckung erreicht',()=>{
  const {pushes}=inspect();
  const side=pushes[1];
  const g=setup(7),s=g.state;
  g.step(1/30,{0:{use:true}});
  const first=s.events.find(q=>q.kind==='push');
  assert.ok(first && first.index===1);
  Object.assign(s.heroes[1],{x:side.x,y:side.y,z:side.z});
  const seen=new Set(s.enemies.map(e=>e.id));
  for(let i=0;i<90;i++){
    g.step(1/30);
    for(const e of s.enemies){
      if(seen.has(e.id))continue;
      seen.add(e.id);
      assert.ok(Math.hypot(e.x-side.x,e.z-side.z)>7.9);
    }
  }
  assert.ok(seen.size>1);
  assert.equal(s.events.some(e=>e.kind==='push' && e.index===2),false);
});

test('Neue Pflichtwelle ersetzt einen noch wartenden Nachschub nur durch die reguläre Besetzung',()=>{
  const g=setup(11),s=g.state;
  g.step(1/30,{0:{use:true}});
  const wave=s.events.find(a=>a.kind==='horde');
  const kinds=s.enemies.map(q=>q.kind);
  s.enemies=[];
  // Kontrollierter Rückstau, die zweite Welle wird vor dem vollständigen
  // Eintritt der ersten fällig. Der Koloss eröffnet die zweite Welle.
  s.time=s.rescue.calledAt+g.map.rescue.plan.waves[0][0];
  for(let i=0;i<360 && !kinds.includes('koloss');i++){
    g.step(1/30);
    kinds.push(...s.enemies.map(e=>e.kind));
    s.enemies=[];
  }
  assert.equal(s.wave,2);
  assert.ok(wave.reserve>0 && wave.count<=55);
  assert.equal(kinds.indexOf('koloss'),wave.count-wave.reserve);
});

for(const hz of [30,60]){
  test('Bergstation · nur eine angekündigte späte Horde und zwei Gegenmittel · '+hz+' Hz',()=>{
    function brake(action,difficulty=1){
      const g=setup(11,difficulty),{state:s,map}=g;
      const step=input=>{
        g.step(1/hz,{0:input || {}});
        s.enemies=[];
        assert.equal(s.status,'playing');
      };
      step({use:true});
      const t=s.rescue.calledAt;
      assert.ok(t>0);
      while(s.time-t<45.9)step();
      assert.equal(s.rescue.phase,'action');
      assert.ok(!s.objective.includes('Horde'));
      const initial=s.wave;
      for(let i=0;i<hz/2;i++)step();
      const expected=difficulty===1 || difficulty===2;
      assert.equal(s.objective.includes('Horde in 5 s'),expected);
      if(action==='mark')s.heroes[1].marked=.5;
      if(action==='brake'){
        const a=map.rescue.point;
        Object.assign(s.heroes[0],{x:a.x,y:map.floor(a.x,a.z),z:a.z});
      }
      for(let i=0;i<hz*10;i++){
        step({use:action==='brake'});
        if(s.time-t<51)assert.equal(s.wave,initial);
      }
      if(action==='brake')assert.equal(s.rescue.phase,'approach');
      assert.ok(!s.objective.includes('Horde'));
      return s.wave-initial;
    }
    assert.equal(brake('wait'),1);
    assert.equal(brake('brake'),0);
    assert.equal(brake('mark'),0);
    assert.equal(brake('wait',0),0);
    assert.equal(brake('wait',2),1);
    assert.equal(brake('wait',3),0);
  });
}
