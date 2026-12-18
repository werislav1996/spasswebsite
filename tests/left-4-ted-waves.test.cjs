'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
for(const file of ['world','nav','sim'])require('../left-4-ted/'+file+'.js');
const all=[0,1,2,3],gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angle=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z);
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const point=(g,p,a)=>Object.assign(p,{x:a.x,z:a.z,y:g.map.floor(a.x,a.z)});
function record(g,hz){
  const log=[],s=g.state;
  let last=0;
  function step(inputs={},ticks=1){
    for(let i=0;i<ticks;i++){
      g.step(1/hz,inputs);
      for(const e of s.events)if(e.id>last){
        assert.equal(e.id,last+1);last=e.id;
        log.push(e);
      }
    }
  }
  return {g,s,log,hz,step};
}
function ready({level=0,seed=1,hz=60,atStart=false,difficulty=1,variant={seed}}={}){
  const g=L4.game({level,difficulty,seed,variant,humans:all,carry:all.map(()=>({primary:'m16'}))});
  const bend=g.map.zones.find(z=>z.bend?.loop).bend;
  const entry=atStart?g.map.start:bend.lanes[0][0];
  // Isolierte Aufstellung vor der ersten freien Welle. Der Eingang in die
  // Verzweigung und die dort bereits geöffneten Missionstore sind real.
  g.state.enemies=[];g.state.items=[];
  g.state.stage=g.map.tasks.filter(q=>q.z>entry.z).length;
  g.nav.invalidate();
  for(const p of g.state.heroes)point(g,p,{x:entry.x+(p.id-1.5)*.18,z:entry.z});
  return record(g,hz);
}
function defend(g){
  const inputs={};
  for(const p of g.state.heroes){
    const visible=g.state.enemies.filter(e=>!e.dead && g.nav.sight(p,e)).sort((a,b)=>gap(a,p)-gap(b,p));
    const target=visible[p.id%visible.length];
    inputs[p.id]=target?{yaw:angle(p,target),
      pitch:Math.atan2(target.y+1.58-p.y-p.eye,gap(p,target)),fire:true,reload:!p.mag}:{reload:p.mag<13};
  }
  return inputs;
}
function until(r,predicate,seconds,fight=false){
  for(let i=0;i<seconds*r.hz && r.s.status==='playing' && !predicate();i++)r.step(typeof fight==='function'?fight():fight?defend(r.g):{});
  assert.ok(predicate(),JSON.stringify(r.log.filter(e=>['approach','push','skip','horde'].includes(e.kind))));
}
function flankRun(hz){
  const r=ready({hz}),{g,s,log}=r;
  const arrivals=[];
  for(let i=0;i<hz*31 && s.status==='playing';i++){
    r.step(defend(g));
    for(const e of s.enemies){
      if(arrivals.some(a=>a.id===e.id))continue;
      const first=g.nav.path(s.heroes[0],e).find(q=>gap(q,s.heroes[0])>.32);
      assert.ok(first);
      assert.ok(s.heroes.every(p=>gap(e,p)>8 && !g.nav.sight(p,e) && !g.nav.sight(p,{...e,eye:2.56})));
      arrivals.push({id:e.id,kind:e.kind,x:e.x,z:e.z,at:s.time,angle:angle(s.heroes[0],first)});
    }
    if(arrivals.length===log.find(e=>e.kind==='horde')?.count)break;
  }
  const waves=log.filter(e=>e.kind==='horde'),wave=waves[0];
  assert.equal(waves.length,1);assert.equal(wave.form,'flank');
  assert.ok(wave.time>=16 && wave.time<26+1/hz);
  const pushes=log.filter(e=>e.kind==='push'),[a,b]=pushes;
  assert.deepEqual(pushes.map(e=>e.index),[1,2]);
  assert.ok(b.time-a.time>=3 && b.time-a.time<=5);
  const call=log.find(e=>e.kind==='approach' && e.effect==='flank');
  assert.ok(call && b.time-call.time>=1.2 && gap(call,b)<.01);
  assert.equal(s.warning,null);assert.equal(s.wave,1);
  const one=arrivals.filter(q=>gap(a,q)<.01),two=arrivals.filter(q=>gap(b,q)<.01);
  assert.equal(one.length,Math.ceil(.6*wave.count));
  assert.equal(one.length+two.length,wave.count);
  assert.ok(one.every(e=>two.every(f=>turn(e.angle,f.angle)>=Math.PI*70/180)));
  assert.ok(one.every((q,i)=>i===one.length-1 || q.kind==='common'));
  assert.ok(two.every((q,i)=>i===two.length-1 || q.kind==='common'));
  return {wave,call,pushes,arrivals};
}
test('Flanke erscheint verdeckt in zwei tatsächlich getrennten Zugängen mit Vorlauf und einem Wellenzähler',()=>{
  for(const hz of [30,60]){
    const run=flankRun(hz);
    assert.deepEqual(flankRun(hz),run);
  }
});
test('Ein zweiter Mensch im Zugang, Markierung, Griff und ein Alarm verwerfen die angekündigte Flanke',()=>{
  for(const cause of ['Tür','Markierung','Griff','Auto']){
    const r=ready(),{s,g,log}=r;
    until(r,()=>s.warning?.kind==='flank',31,true);
    const at=s.time,warning=s.warning,v=s.heroes[3],present=s.enemies.filter(e=>!e.dead);
    if(cause==='Tür')point(g,v,warning);
    if(cause==='Markierung')v.marked=7.5;
    if(cause==='Griff'){
      const attacker=present[0];attacker.kind='faenger';
      v.pinned=attacker.id;attacker.victim=v.id;
      point(g,v,{x:attacker.x+.45,z:attacker.z});
    }
    if(cause==='Auto'){
      const p=s.heroes[0],a=g.map.items.find(q=>q.kind==='alarm');
      s.items.push({...a,id:902});
      point(g,p,{x:a.x,z:a.z+4});
      until(r,()=>s.alarm>0,.5,fireAtSensor);
      function fireAtSensor(){return {0:{yaw:0,pitch:Math.atan2(.7-p.eye,4),fire:true}};}
    }else if(cause==='Tür')until(r,()=>!s.warning,1.4);
    else r.step();
    assert.equal(s.warning,null,cause);
    assert.ok(log.some(e=>e.kind==='skip' && e.form==='flank' && e.time>=at),cause);
    assert.ok(present.every(e=>s.enemies.includes(e)),cause);
    if(cause==='Tür')point(g,v,{x:s.heroes[0].x+.2,z:s.heroes[0].z});
    r.step({},60*2);
    assert.equal(log.filter(e=>e.kind==='push' && e.index===2).length,0,cause);
    assert.equal(s.wave,1,cause);
  }
});
test('Eine Sackgasse liefert normale Wellen, getrennte Staffeln und echte Ruhezeiten',()=>{
  const r=ready({atStart:true,hz:30}),{log,g,s}=r,arrivals=new Map();
  for(let i=0;i<30*144 && s.status==='playing';i++){
    r.step(defend(g));
    for(const e of s.enemies)if(!arrivals.has(e.id))arrivals.set(e.id,{time:s.time,wave:s.wave});
    if(s.wave>=4)break;
  }
  const waves=log.filter(e=>e.kind==='horde');
  assert.ok(log.some(e=>e.kind==='skip' && e.form==='flank' && e.reason==='route'));
  assert.deepEqual(waves.slice(0,4).map(q=>q.form),['rush','staged','staged','rush']);
  for(const [i,w] of waves.slice(0,-1).entries()){
    const pushes=log.filter(e=>e.kind==='push' && e.wave===w.wave);
    if(w.form==='rush'){
      assert.equal(pushes.length,1);
      assert.ok(w.rest>=16 && w.rest<=22);
    }else{
      assert.equal(pushes.length,2);
      assert.ok(pushes[1].time-w.time>=4 && pushes[1].time-w.time<=6);
      assert.ok(w.rest>=20 && w.rest<=28);
    }
    const group=[...arrivals.values()].filter(a=>a.wave===w.wave);
    assert.equal(group.length,w.count);
    assert.ok(waves[i+1].time>=group.at(-1).time+w.rest-1e-7);
  }
});
test('Hohe Belastung pausiert acht Sekunden und wird vor der ersten freien Welle neu geprüft',()=>{
  const r=ready(),{s,g,log}=r;
  for(const p of s.heroes)Object.assign(p,{hp:5,stock:0,kit:false,pills:false});
  point(g,s.heroes[3],g.map.start);
  until(r,()=>log.some(e=>e.form==='recovery'),27);
  const first=log.find(e=>e.form==='recovery');
  assert.equal(first.reason,'pressure');
  assert.equal(s.wave,0);
  for(const p of s.heroes){Object.assign(p,{hp:100,stock:240,kit:true});point(g,p,s.heroes[0]);}
  until(r,()=>s.wave>0,8.1);
  const wait=log.find(e=>e.kind==='horde').time-first.time;
  assert.ok(wait>=8-1e-6 && wait<8.04);
});
function roomAt(level=6,hz=60,difficulty=1){
  const options={level,seed:4,difficulty,humans:all};
  const g=L4.game({...options,variant:{seed:4,ambush:true}});
  // Nur für den Vergleich die Grundbelegung ohne Hinterhalt und zusätzliche
  // Läufer heranziehen. Die Spielsituation verwendet die aktuelle Regie.
  const base=L4.game({...options,balanceRound:1,variant:{seed:4,ambush:false}}).state.enemies;
  const {state:s,map,nav}=g;
  const original=s.enemies.slice(0,base.length);
  assert.deepEqual(original.map(e=>[e.id,e.kind]),base.map(e=>[e.id,e.kind]));
  const group=original.filter((e,i)=>gap(e,base[i])>.01);
  assert.ok(group.length>=2 && group.length<=4,'Kapitel '+level);
  assert.ok(group.every(e=>e.kind==='common' && !e.dead));
  const zone=map.zoneAt(group[0].x,group[0].z);
  const entry=map.route.find(p=>p.z<zone.front && p.z>zone.front-4);
  const before=map.route.findLast(p=>p.z>zone.front && p.z<zone.front+6);
  assert.ok(zone.inside && !zone.bend?.loop && entry && before);
  const extra=s.enemies.slice(base.length);
  assert.ok(extra.every(e=>e.kind==='common' && map.zoneAt(e.x,e.z)!==zone && gap(e,entry)>=9));
  assert.ok(group.every(e=>!nav.sight({...entry,eye:1.65},{...e,eye:1.78})));
  s.stage=map.tasks.filter(t=>t.z>zone.front).length;
  nav.invalidate();
  assert.ok(nav.path(entry,before).length);
  const p=s.heroes[0];
  // Sonstige Infizierte aus der Aufstellung entfernen. Keine Figur der
  // vorbereiteten Gruppe wird erzeugt, verschoben oder gelöscht.
  s.enemies=group;
  for(const q of s.heroes)point(g,q,before);
  return {...record(g,hz),p,entry,before,group,zone};
}
test('Elf vorbereitete Innenräume verwenden vorhandene Figuren hinter Deckung und lassen den Rückzug frei',()=>{
  for(const level of [0,1,2,3,4,5,6,8,9,10,11]){
    const r=roomAt(level,30),{g,s,step,p,group,entry,before,log}=r;
    const start=group.map(e=>[e.x,e.z]);
    step({},15*30);
    assert.deepEqual(group.map(e=>[e.x,e.z]),start);
    point(g,p,entry);step();
    const w=s.warning;
    assert.equal(w?.kind,'ambush','Kapitel '+level);
    assert.ok(w.until-s.time>=1.5);
    point(g,p,before);
    while(s.time+1/30<w.until)step();
    assert.deepEqual(group.map(e=>[e.x,e.z]),start);
    step({},30);
    assert.equal(s.warning,null);
    assert.ok(group.some((e,i)=>Math.hypot(e.x-start[i][0],e.z-start[i][1])>.2),level);
    point(g,p,entry);step();
    assert.equal(log.filter(e=>e.kind==='approach' && e.effect==='ambush').length,1);
    assert.ok(!log.some(e=>e.kind==='horde'));
  }
});
test('Früher Eintritt verbraucht den Hinterhalt, ein Bot alleine löst ihn nicht aus',()=>{
  const r=roomAt();
  point(r.g,r.p,r.entry);r.step();
  assert.equal(r.s.warning,null);
  assert.ok(r.log.some(e=>e.kind==='skip' && e.form==='ambush' && e.reason==='protected'));
  point(r.g,r.p,r.before);r.step({},15*60);
  point(r.g,r.p,r.entry);r.step();assert.equal(r.s.warning,null);
  const b=roomAt();
  b.step({},15*60);
  b.g.setHumans([0,1,2]);
  point(b.g,b.s.heroes[3],b.entry);b.step();assert.equal(b.s.warning,null);
  point(b.g,b.p,b.entry);b.step();assert.equal(b.s.warning?.kind,'ambush');
});
test('Gezielter Beschuss löst nur den getroffenen Gegner, ein Notfall stoppt den Rest der Warnung',()=>{
  const r=roomAt(),{g,p,s,group,step,log}=r;
  step({},15*60);
  const target=group[0];
  let spot;
  for(let i=0;i<24;i++){
    const a={x:target.x+Math.cos(i*Math.PI/12)*1.35,z:target.z+Math.sin(i*Math.PI/12)*1.35};
    if(g.nav.free(a.x,a.z,.37) && g.nav.sight(a,target) &&
       group.slice(1).every(q=>gap(a,q)>1.45)){spot=a;break;}
  }
  assert.ok(spot);
  point(g,p,spot);
  const before=group.map(e=>[e.x,e.z]);
  step({0:{yaw:angle(p,target),pitch:Math.atan2(1.14-p.eye,gap(p,target)),fire:true}});
  assert.ok(target.hp>0 && target.hp<58);assert.equal(s.warning?.kind,'ambush');
  step({},12);
  assert.ok(target.speed>0 || target.wind>0 || target.attack>0);
  assert.deepEqual(group.slice(1).map(e=>[e.x,e.z]),before.slice(1));
  s.heroes[1].down=true;s.heroes[1].bleed=100;step();
  assert.equal(s.warning,null);
  assert.ok(log.some(e=>e.kind==='skip' && e.form==='ambush'));
  assert.ok(group.every(e=>s.enemies.includes(e)));
});
test('Eine Verteidigung während des Vorbereitungssignals hat Vorrang und behält ihre eigene Horde',()=>{
  const r=roomAt(4),{p,s,g,entry,step,log}=r;
  step({},15*60);point(g,p,entry);step();
  assert.equal(s.warning?.kind,'ambush');
  point(g,p,g.map.tasks[0]);step({0:{use:true}});
  assert.equal(s.warning,null);assert.ok(s.defend>0);
  assert.ok(log.some(e=>e.kind==='skip' && e.reason==='mission'));
  assert.equal(log.filter(e=>e.kind==='horde').length,1);
  assert.equal(s.wave,1);
});
test('Bei der Mission bleibt die erste Sensorgruppe sichtbar und ihre wartende Reserve entfällt',()=>{
  for(const hz of [30,60]){
    const g=L4.game({level:4,seed:44,variant:{seed:44,incident:'alarm'},humans:all});
    const r=record(g,hz),{s,step,log}=r;
    s.enemies=[];s.items=[];
    const sensor=g.map.sensor;
    for(const p of s.heroes)point(g,p,{x:sensor.x-1,z:sensor.z});
    until(r,()=>s.incident.phase==='active',20);
    const alarm=log.find(e=>e.kind==='horde' && e.form==='alarm'),seen=s.enemies[0];
    assert.ok(alarm.count>=6 && alarm.count<=8);
    assert.equal(s.enemies.length,1);assert.equal(seen.kind,'common');
    point(g,s.heroes[0],g.map.tasks[0]);step({0:{use:true}});
    assert.ok(s.defend>0 && s.incident.phase==='done');
    until(r,()=>s.enemies.length>=2,3);
    assert.equal(s.enemies[0],seen);
    assert.notEqual(s.enemies[1].kind,'common','Die Missionsrolle muss als Nächstes erscheinen');
    assert.equal(log.filter(e=>e.kind==='horde').length,2);
  }
});
test('Beide Sperrrichtungen aller Kapitel halten den freien Wendeweg der Bots von der Trauernden fern',()=>{
  function segmentDistance(e,a,b){
    const x=b.x-a.x,z=b.z-a.z;
    const t=Math.max(0,Math.min(1,((e.x-a.x)*x+(e.z-a.z)*z)/(x*x+z*z||1)));
    return Math.hypot(e.x-a.x-t*x,e.z-a.z-t*z);
  }
  for(let level=0;level<12;level++)for(const lane of [0,1]){
    let checked=false;
    for(let seed=1;seed<=24;seed++){
      const g=L4.game({level,seed,variant:{seed,lane}});
      const bend=g.map.zones.find(q=>q.bend?.loop).bend;
      assert.equal(g.map.barrier.lane,lane);
      const free=bend.lanes[1-lane],start=free[0],end=free.at(-1);
      const path=g.nav.path(start,end);
      assert.ok(path.length && gap(path.at(-1),end)<.55);
      const e=g.state.enemies.find(q=>q.kind==='trauernde');
      if(!e)continue;
      assert.ok(Math.abs(e.z-bend.lanes[lane][2].z)<.25);
      for(const pts of [free,[start,...path]])for(let i=1;i<pts.length;i++){
        assert.ok(segmentDistance(e,pts[i-1],pts[i])>6,level+'/'+lane);
      }
      checked=true;break;
    }
    // Wenn entlang des gesperrten Astes kein Platz mit Abstand bleibt,
    // darf die Gegnerin entfallen. Der reguläre Zugang bleibt Pflicht.
    assert.ok(checked || lane===1 && [2,10].includes(level),'Unerwartet leerer Ast '+level+'/'+lane);
  }
});
test('Überleben und explizite Grundkarte verzichten auf die Kampagnenvarianten',()=>{
  for(const mode of ['survival','campaign']){
    const g=L4.game({level:4,mode,seed:44,variant:mode==='survival'?{seed:44,lane:1,ambush:true,incident:'alarm'}:null});
    assert.ok(!g.map.barrier && !g.state.variant && !g.state.warning && !g.state.incident);
    const r=record(g,30);
    until(r,()=>r.log.some(e=>e.kind==='horde'),35,true);
    assert.ok(!r.log.some(e=>e.kind==='push' || e.kind==='approach'));
    const horde=r.log.find(e=>e.kind==='horde');
    assert.equal(horde.form,undefined);
    if(mode==='survival')assert.ok(horde.time>=6 && horde.time<6.04);
  }
});
