// node --test tests/teddlings-forecast.test.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
require('../teddlings/levels.js');
const source=fs.readFileSync(path.join(__dirname,'../teddlings.html'),'utf8');
new Function(source.slice(source.indexOf('/* @TD:ENGINE'),source.indexOf('/* @TD:RENDER')))();
const {Engine,LEVELS,STAGES,RULES}=globalThis.TD;
const open=id=>new Engine(LEVELS.find(l=>l.id===id)).start();
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' ≠ '+b);
const samePoint=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<=.01,
  '('+a.x+', '+a.y+') ≠ ('+b.x+', '+b.y+')');

function order(e,time,id,skill){
  e.step(time-e.time);
  const result=e.assign(id,skill);
  assert.ok(result.ok,[e.levelId,time,id,skill,result.reason].join(' '));
}
function result(e,saved,lost,stars,challenges){
  e.step(e.duration);
  assert.deepEqual([e.phase,e.saved,e.lost,e.stars],['won',saved,lost,stars]);
  assert.deepEqual(e.challenges,challenges);
}
function rewind(e,shot){
  assert.ok(e.restore(shot));
  assert.deepEqual(e.takeEvents().map(v=>v.type),['rewind']);
  assert.deepEqual(e.snapshot(),shot);
}

// Observe real events one tick at a time. In particular, digging ends in
// 'walk' before the fall starts, and a deck landing ends in 'ride'.
function flight(e,id,skill,outcome,tick){
  const plan=e.preview(id,skill);
  assert.ok(plan.valid,plan.reason);
  const first=e.events.length;
  order(e,e.time,id,skill);
  const cat=e.cats.find(c=>c.id===id);
  let event;
  for(let i=0;i<2400 && !event;i++){
    const cursor=e.events.length;
    e.step(RULES.tick);
    for(let j=cursor;j<e.events.length;j++){
      const v=e.events[j];
      if(v.catId===id && ['land','lose','save'].includes(v.type)){event=v;break;}
    }
  }
  assert.equal(event?.type,({land:'land',lost:'lose',saved:'save',open:undefined})[outcome]);
  assert.equal(e._ticks,tick);
  assert.equal(plan.tick,tick);
  assert.equal(plan.outcome,outcome);
  assert.equal(plan.unsafe,outcome==='lost');
  samePoint(plan.path.at(-1),cat);
  return {plan,cat,event,events:e.events.slice(first)};
}

test('Die drei Lektionen und 30 Räume starten mit dem vollen Vorrat und behalten den Resttick',()=>{
  assert.equal(STAGES.length,33);
  for(const level of STAGES){
    const e=new Engine(level).start();
    const start=e.snapshot();
    assert.deepEqual(e.inventory,level.skills);
    assert.notEqual(e.inventory,level.skills);
    assert.equal(e.released,level.queue.filter(v=>v.at===0).length);
    e.step(1.004);
    const shot=e.snapshot();
    close(e._pending,.004);
    e.step(2);
    const later=e.snapshot();
    rewind(e,shot);
    e.step(2);
    assert.deepEqual(e.snapshot(),later,level.id);
    assert.deepEqual(e.start().snapshot(),start,level.id);
  }
});

test('Diagnose 1 · Baustelle, erster Kontakt, spätere Gefahr und Freigabe',()=>{
  for(const stop of [false,true]){
    const e=open('staffel');
    order(e,6.5,2,'bridge');
    assert.equal(e.bridges.length,1);
    assert.ok(e._solids().includes(e.bridges[0]));
    e.step(.5);
    const before=e.snapshot(),queue=structuredClone(e.events);
    for(const id of [4,1,4])assert.ok(e.preview(id,'jump').valid);
    assert.deepEqual(e.snapshot(),before);
    assert.deepEqual(e.events,queue);
    const {plan,cat}=flight(e,4,'jump','land',956);
    assert.equal(e.bridges.length,3);
    assert.equal(cat.state,'walk');
    samePoint(cat,{x:417.73,y:487});
    assert.deepEqual(cat.bridgeContact,{groupId:e.bridges[1].groupId,steps:3});
    assert.ok(plan.warning.length>1);
    samePoint(plan.warning[0],cat);
    assert.deepEqual(e.challenges,[]);
    if(stop){
      order(e,8.4,4,'stop');
      assert.equal(e.blockers,1);
      order(e,12,4,'stop');
      assert.equal(e.blockers,0);
    }
    order(e,15,1,'dig');
    assert.equal(e.inventory.stop,1);
    if(stop)result(e,9,0,3,['Alle neun über die Ziellinie']);
    else result(e,8,1,2,[]);
    assert.equal(cat.state,stop?'saved':'lost');
    if(!stop){
      assert.equal(cat.lossReason,'water');
      samePoint(plan.warning.at(-1),cat);
    }
    const boards=e.events.filter(v=>v.type==='buildstep');
    assert.equal(boards.length,12);
    for(const [i,{index,segment}] of boards.entries()){
      assert.equal(index,i);
      assert.equal(segment,e.bridges[i]);
      close(segment.x,e.bridges[0].x+i*16);
      close(segment.y,e.bridges[0].y-i*4);
    }
  }
});

test('Diagnose 2 · Jeder zweite Absprung von Tick 780 bis 1260',()=>{
  const start=open('staffel');
  order(start,6.5,2,'bridge');
  const shot=start.snapshot();
  const count={valid:0,land:0,lost:0,falseAlarm:0,missed:0,wrongEnd:0};
  for(let tick=780;tick<=1260;tick+=2){
    const e=new Engine(start.level);
    assert.ok(e.restore(shot));
    e.step((tick-780)/120);
    const cat=e.cats.find(c=>c.id===4),plan=e.preview(4,'jump');
    assert.ok(plan.valid,'Tick '+tick);
    count.valid++;
    order(e,e.time,4,'jump');
    while(cat.state==='fall' && e._ticks<tick+360)e.step(RULES.tick);
    assert.ok(['walk','lost'].includes(cat.state));
    const lost=cat.state==='lost',end=plan.path.at(-1);
    count[lost?'lost':'land']++;
    if(!lost && plan.unsafe)count.falseAlarm++;
    if(lost && !plan.unsafe)count.missed++;
    if(!(Math.hypot(end.x-cat.x,end.y-cat.y)<=.01))count.wrongEnd++;
    assert.equal(plan.tick,e._ticks,'Tick '+tick);
  }
  assert.deepEqual(count,{valid:241,land:167,lost:74,falseAlarm:0,missed:0,wrongEnd:0});
});

test('Der Schacht öffnet im Flug. Die Grabung kann auch vor dem Durchbruch enden',()=>{
  for(const dig of [false,true]){
    const e=open('staffel');
    if(dig)order(e,15,1,'dig');
    e.step(15.5-e.time);
    const {cat,events,event}=flight(e,3,'jump','land',dig?2040:1979);
    assert.equal(cat.y,dig?495:255);
    if(dig)assert.ok(events.some(v=>v.type==='dug' && v.time<event.time));
    if(!dig)assert.equal(event.distance,0);
    assert.ok(event.impact>300);
  }
  const normal=open('abfluss');
  normal.step(6.5);
  const {events,event}=flight(normal,1,'dig','land',1053);
  assert.ok(events.find(v=>v.type==='dug').time>=6.5+1.4);
  assert.ok(event.impact>500);
  const late=open('abfluss');
  order(late,6.5,1,'stop');
  order(late,74.5,1,'stop');
  const lost=flight(late,1,'dig','lost',9000);
  assert.equal(lost.event.reason,'time');
  const part=late.terrain[lost.plan.index];
  assert.equal(part.removed,false);
  assert.equal(part.workerId,null);
});

test('Nachtzug · Köder, späterer Start und Türöffnung durch den anderen Trupp',()=>{
  const e=open('nachtzug');
  order(e,2.5,3,'lure');
  e.step(2.5);
  assert.equal(e.treats.length,1);
  assert.equal(e.nextRelease,7);
  const before=e.snapshot(),queue=structuredClone(e.events);
  assert.ok(e.preview(4,'jump').valid);
  assert.deepEqual(e.snapshot(),before);
  assert.deepEqual(e.events,queue);
  order(e,5,4,'jump');
  order(e,9,5,'jump');
  e.step(13.275-e.time);
  // Ted 4 is pressed against the closed door. Ted 1 hits A in the first
  // tick of flight. A frozen switch would bounce Ted 4 back to x=1120.
  assert.deepEqual(e.devices.filter(d=>d.kind==='key').map(d=>d.active),[false,true]);
  const waiting=e.snapshot();
  assert.ok(e.preview(4,'jump').valid);
  assert.deepEqual(e.snapshot(),waiting);
  const {cat,events}=flight(e,4,'jump','land',1712);
  assert.ok(events.some(v=>v.type==='switch' && v.code==='A' && v.catId===1));
  close(cat.x,788.4);
});

test('Landung auf dem fahrenden Schwamm und auf dem sinkenden Lift',()=>{
  const e=open('schaumbad');
  e.step(6.25);
  const {cat}=flight(e,1,'jump','land',869);
  assert.equal(cat.state,'ride');
  const deck=e.devices[cat.job.index],offset=cat.job.offset,px=deck.px,feet=cat.stride;
  e.step(.5);
  assert.ok(deck.px<px);
  assert.equal(cat.job.offset,offset);
  assert.equal(cat.stride,feet);
  assert.equal(cat.moving,false);
  const lift=open('lastenlift');
  order(lift,1,1,'stop');
  order(lift,3,1,'stop');
  lift.step(3.9);
  const landing=flight(lift,1,'jump','land',938);
  assert.equal(landing.cat.state,'ride');
  const d=lift.devices[landing.cat.job.index];
  assert.ok(d.py>d.previousY);
  close(landing.event.impact,-320+640*(lift.time-6.9)-(d.py-d.previousY)/RULES.tick);
});

test('Wind mit Schirm vor und nach der Kante, Rettung zu Fuss und offener Horizont',()=>{
  for(const [time,tick,x] of [[2,1372,938.79],[6,1339,923.05]]){
    const e=open('loewenzahn');
    e.step(time);
    assert.equal(e.cats[0].state,time===2?'walk':'fall');
    const {cat,event}=flight(e,1,'glide','land',tick);
    samePoint(cat,{x,y:650});
    assert.equal(event.glide,true);
    close(event.impact,76);
    if(time===2){
      e.step(12-e.time);
      flight(e,1,'glide','saved',2231);
    }
  }
  const e=open('spiegel');
  e.step(2);
  const {cat}=flight(e,2,'glide','open',2640);
  assert.equal(cat.state,'walk');
});

test('Diagnose 3 · Die Laufphase folgt dem Weg auf dem Boden und relativ zum Deck',()=>{
  const e=open('lastenlift');
  let stood,aboard;
  for(const [time,state,x,y,stack] of [
    [12.5,'walk',500,625,[2]], [15,'walk',500,625,[2,3]], [15.9,'walk',500,625,[2,3]],
    [16.5,'ride',500,625,[2,3]], [17.25,'ride',500,625,[2,3]],
    [18,'ride',519.921875,556.09375,[2,3]], [19,'ride',555.078125,433.046875,[2,3]],
    [20,'walk',590,310,[2,3]], [20.5,'walk',610,310,[2,3]], [28,'walk',590,310,[4,5,6]]
  ]){
    e.step(time-e.time);
    const cat=e.cats[stack[0]-1];
    assert.equal(cat.state,state);
    samePoint(cat,{x,y});
    assert.deepEqual(e.cats.filter(c=>c.state===state && Math.hypot(c.x-x,c.y-y)<.01).map(c=>c.id),stack);
    if(time===12.5)stood=cat.stride;
    if(time<=17.25){
      assert.equal(cat.stride,stood);
      assert.equal(cat.moving,false);
    }
    if(time===16.5)aboard=e.snapshot();
    if(state==='ride'){
      close(cat.stride-stood,cat.job.offset);
      assert.equal(cat.moving,time>=18);
    }
    if(time===20.5)close(cat.stride-stood,110);
  }
  const exits=e.takeEvents().filter(v=>v.type==='land');
  assert.deepEqual(exits.map(v=>[v.time,v.catId]),[[12,1],[20,2],[20,3],[28,4],[28,5],[28,6]]);
  assert.ok(exits.every(v=>v.distance===0 && v.impact===0));
  rewind(e,aboard);
  e.step(11.5);
  assert.deepEqual(e.takeEvents().filter(v=>v.type==='land'),exits.slice(1));
});

test('Diagnose 4 · Ein Steg oder sieben Federn, mit Rücksprung vor den ersten Auftrag',()=>{
  const e=open('lastenlift');
  const jumps=[12,20,20.3,28,28.3,28.6,36];
  for(const bridge of [true,false]){
    e.start();
    e.step(12);
    const dock=e.snapshot();
    if(bridge)order(e,16.5,1,'bridge');
    else {
      const {plan,cat}=flight(e,1,'jump','land',1528);
      samePoint(cat,{x:713.2,y:249});
      assert.ok(plan.spring.length>1);
      for(let i=1;i<jumps.length;i++)order(e,jumps[i],i+1,'jump');
      const rebound=e.events.find(v=>v.type==='land' && v.catId===1 && v.time>13);
      samePoint(plan.spring.at(-1),rebound);
    }
    result(e,7,0,3,[bridge?'Ein einziger Auftrag':'Ohne Brücke']);
    assert.deepEqual(e.events.filter(v=>v.type==='spring').map(v=>v.catId),bridge?[]:[1,2,3,4,5,6,7]);
    assert.deepEqual(e.events.filter(v=>v.type==='land' && v.distance===0 && v.x===590).map(v=>v.time),[12,20,20,28,28,28,36]);
    assert.equal(e.inventory.bridge,bridge?0:1);
    assert.equal(e.inventory.jump,bridge?7:0);
    rewind(e,dock);
    assert.deepEqual(e.challenges,[]);
    if(bridge){
      order(e,12,1,'stop');
      order(e,12,1,'stop');
      order(e,16.5,1,'bridge');
      result(e,7,0,3,[]);
    } else {
      for(let i=0;i<6;i++)order(e,jumps[i],i+1,'jump');
      result(e,6,1,2,[]);
    }
  }
});

test('Neun Rettungen allein, eine Landung neben der Baustelle oder auf dem fertigen Steg genügen nicht',()=>{
  for(const route of ['normal','oben','fertig']){
    const e=open('staffel');
    order(e,6.5,2,'bridge');
    if(route==='oben')order(e,7,1,'jump');
    order(e,route==='oben'?12:15,1,'dig');
    if(route==='fertig')order(e,17,8,'jump');
    result(e,9,0,3,[]);
    const done=e.events.find(v=>v.type==='bridgeDone');
    const lands=e.events.filter(v=>v.type==='land');
    if(route==='normal')assert.ok(lands.every(v=>v.time>done.time));
    if(route==='oben')assert.ok(lands.some(v=>v.time<done.time && v.y===255));
    if(route==='fertig')assert.ok(lands.some(v=>v.time>done.time && v.catId===8 && v.y===471));
  }
});

test('Rücksprung in den Bau und wechselnde Bildraten behalten den ersten Kontakt und die Aufgabe',()=>{
  const frames=(e,duration)=>{
    const rates=[24,144,30,60,37,120];
    for(let i=0;duration>1e-10;i++){
      const dt=Math.min(duration,1/rates[i%rates.length]);
      e.step(dt);
      duration-=dt;
    }
  };
  const e=open('staffel');
  frames(e,6.5);
  order(e,e.time,2,'bridge');
  frames(e,.504);
  close(e._pending,.004);
  const build=e.snapshot();
  const plan=e.preview(4,'jump');
  order(e,e.time,4,'jump');
  frames(e,116/120);
  assert.equal(e._ticks,956);
  assert.equal(plan.tick,e._ticks);
  samePoint(plan.path.at(-1),e.cats[3]);
  const landed=e.snapshot();
  e.step(5);
  rewind(e,landed);
  order(e,8.4,4,'stop');
  order(e,12,4,'stop');
  order(e,15,1,'dig');
  result(e,9,0,3,['Alle neun über die Ziellinie']);
  assert.deepEqual(e.events.filter(v=>v.type==='buildstep').map(v=>v.index),[3,4,5,6,7,8,9,10,11]);
  rewind(e,build);
  assert.deepEqual(e.preview(4,'jump'),plan);
  order(e,15,1,'dig');
  result(e,9,0,3,[]);
});
