import assert from 'node:assert/strict';
import { GUNS, current, createWeapons, pickup, resetTrigger, select, cancelReload, updateWeapons, zoom, muzzle, breath, weaponKick, weaponView } from '../weapons.js';
import { timeline,weaponChoices } from '../controls.js';
import { newGame,step } from '../mission.js';
const dt = 1/120;
function testRig(id){
  const state={t:0,p:{x:0,y:0,z:0,eye:1.65,yaw:0,pitch:0},w:createWeapons()};
  if(id!=='pistol')pickup(state.w,id,-.5);
  const events=[];
  function tick(input={}){
    state.t+=dt;
    updateWeapons(state,input,dt,e=>events.push(e));
  }
  function advance(frames,input){for(let i=0;i<frames;i++)tick(input);}
  return {state,w:state.w,g:current(state.w),events,tick,advance,shots:()=>events.filter(e=>e.type==='shot')};
}
function passage(id,fps){
  const {state,tick,events}=testRig(id);
  let i=0;
  for(let frame=0; frame<9*fps;frame++){
    for(let j=0;j<120/fps;j++,i++){
      tick({fire:i<265||i>=650&&i<=882,pressed:i===0||i===96||i===166||i===218||i===650,
         aim:i>21&&i<200,reload:i===300,alt:i===603});
    }
  }
  return {events,g:current(state.w)};
}
for(const id of Object.keys(GUNS)){
  const run=passage(id,120);
  for(const fps of [30,60])assert.deepEqual(passage(id,fps),run,id+' @ '+fps);
  const shots=run.events.filter(e=>e.type==='shot');
  assert.ok(shots.length>=1);
  assert.deepEqual(shots.map(s=>s.serial),shots.map((_,i)=>i+1));
  for(let i=1;i<shots.length;i++)assert.ok(shots[i].time-shots[i-1].time>=GUNS[id].rate-1e-6);
  for(const e of shots){
    assert.equal(e.pellets,id==='pump'?10:1);
    assert.ok(Number.isFinite(e.seed+e.time+e.spread+e.origin.x+e.origin.y+e.origin.z));
  }
  console.log(id,shots.length,'Schüsse,',run.events.length,'Ereignisse, Rest',run.g.mag,run.g.left,run.g.reserve);
  // Die Ladeanimation an beiden Seiten jeder Marke unterbrechen und serialisieren.
  for(const rounds of [0,Math.floor(GUNS[id].cap/2)]){
    const first=testRig(id);
    first.g.mag=rounds;first.g.left=0;
    first.tick({reload:true});
    const marks=first.w.reload.marks;
    for(const [delay] of marks)for(const offset of [-1,1]){
      const {g,tick,advance,w}=testRig(id);
      g.mag=rounds;g.left=0;
      const total=g.mag+g.reserve;
      tick({reload:true});
      advance(Math.floor(delay*120)+offset);
      cancelReload(w);
      const restored=JSON.parse(JSON.stringify(w));
      assert.deepEqual(restored,w);
      assert.equal(g.mag+g.left+g.reserve,total);
      const saved=g.mag;
      advance(200);
      assert.equal(g.mag,saved);
      tick({reload:true}); advance(420);
      assert.equal(g.mag,GUNS[id].cap);
      assert.equal(g.mag+g.left+g.reserve,total);
    }
  }
}
{
  const {g,advance,tick,shots}=testRig('mp');
  advance(240,{fire:true});
  const n=shots().length;
  assert.equal(n,26);
  assert.ok(Math.abs(shots().at(-1).time-shots()[0].time-.078*(n-1))<1e-6);
  tick();advance(20);g.alt=true;g.mag=2;
  tick({pressed:true});advance(50);
  assert.equal(shots().length,n+2);
  assert.equal(g.mag,0);
}
{
  const {g,tick,advance,shots,w}=testRig('pistol');
  advance(120,{fire:true});assert.equal(shots().length,1);
  tick();tick({pressed:true});advance(16);tick({pressed:true});advance(10);
  assert.equal(shots().length,3);
  advance(16);tick({pressed:true});resetTrigger(w);advance(20);
  assert.equal(shots().length,3);assert.equal(g.mag,9);
}
{
  const {g,tick,advance,events,shots}=testRig('pump');
  g.mag=0;tick({reload:true});advance(96);assert.equal(g.mag,1);
  tick({pressed:true});advance(150);
  assert.equal(shots().length,1);assert.equal(g.mag,0);
  assert.equal(events.filter(e=>e.type==='case').length,1);
}
{
  const {tick,events,advance}=testRig('revolver');
  tick({pressed:true});advance(60);tick({pressed:true});advance(60);
  assert.equal(events.filter(e=>e.type==='case').length,0);
  tick({reload:true});advance(280);
  assert.equal(events.filter(e=>e.type==='case').length,2);
}
{
  const {g,tick,advance,shots,w,state}=testRig('dual');
  advance(55,{fire:true});
  assert.deepEqual(shots().map(e=>e.hand),['R','L','R','L','R']);
  assert.equal(g.mag,9);assert.equal(g.left,10);
  assert.equal(zoom(w),1);
  assert.ok(muzzle(state,'L').x<muzzle(state,'R').x);
  tick(); select(w,'pistol',state.t);assert.equal(current(w).mag,9);
  pickup(w,'mp',state.t);const mp=current(w);mp.mag=7;pickup(w,'bow',state.t);
  select(w,1,state.t);const dropped=pickup(w,'carbine',state.t);
  assert.equal(dropped,mp);assert.equal(dropped.mag,7);
  pickup(w,dropped,state.t);assert.equal(current(w).mag,7);
}
{
  const {tick,advance,shots,events}=testRig('bow');
  tick({pressed:true});advance(190);
  assert.ok(shots()[0].silent);
  assert.equal(events.filter(e=>e.type==='case').length,0);
}
// Je Rendering-Frame kommen auch Ereignisse an, die zu einem späteren
// Nachholschritt gehören. Deren Haltezustand darf nicht rückwärts wirken.
function stalled(periods){
  const queue=timeline(),r=testRig('mp'),log=[];
  const input=[[13,'KeyW',true],[18,'mouseAim',true],[21,'mouseDown',true],[21,'pressed',true,false],
    [53,'KeyW',false],[67,'dx',.2,false],[68,'dx',-.035,false],[72,'mouseAim',false],
    [83,'stickX',.74],[112,'left',true],[114,'sprint',true],[157,'stickX',0],[167,'left',false],
    [167,'sprint',false],[190,'mouseDown',false],[241,'fire',true],[241,'pressed',true,false],
    [269,'fire',false],[305,'hold',true],[321,'drag',.232,false],[370,'hold',false]];
  let frame=0,tick=0;
  for(let now=0;tick<60;){
    now+=periods[frame++%periods.length];
    while(input.length&&input[0][0]<=now){
      const [t,k,v,persistent=true]=input.shift();
      queue.put(t,k,v,persistent);
    }
    while(tick<60&&(tick+1)*1000/120<=now+1e-7){
      const i=queue.sample(++tick*1000/120);
      r.tick(i);log.push(i);
    }
  }
  return {log,events:r.events,mag:r.g.mag};
}
{
  const first=stalled([1000/120]);
  for(const periods of [[1000/60],[1000/30],[94,47,17,83,22,68]])assert.deepEqual(stalled(periods),first);
  assert.equal(first.log[0].z,0);assert.equal(first.log[1].z,1);assert.equal(first.log[6].z,0);
  assert.equal(first.log[1].fire,false);assert.equal(first.log[2].fire,true);
  assert.equal(first.log[8].dx,.165);assert.equal(first.log[13].lean,-1);
  assert.equal(first.events.filter(e=>e.type==='shot').length,4);
  const queue=timeline();
  queue.put(100,'mouseDown',false,true);queue.put(15,'mouseDown',true,true);
  assert.equal(queue.sample(50).fire,true);queue.put(105,'pressed');queue.flush();
  const after=queue.sample(133);assert.ok(!after.fire&&!after.pressed);
}
// Direktwahl nutzt im Schiessstand die Katalognummer, in der Kampagne
// ausschliesslich belegte Plätze und die tatsächlich gefundene zweite Korrex.
for(const practice of [false,true]){
  const s=newGame(practice);
  if(!practice){
    assert.deepEqual(weaponChoices(s),[{id:'pistol',slot:'pistol'}]);
    for(const key of ['dual','carbine','rifle'])s.items[key]=pickup(s.w,s.items[key],s.t);
    assert.deepEqual(weaponChoices(s).map(q=>q.slot),['pistol','dual',1,2]);
  }else assert.deepEqual(weaponChoices(s).map(q=>q.slot),[0,1,2,3,4,5,6,7]);
  for(const {id,slot} of weaponChoices(s)){
    step(s,{slot},dt);assert.equal(current(s.w).id,id);
  }
}
for(const id of Object.keys(GUNS)){
  const reference=testRig(id);
  reference.tick({pressed:true});reference.advance(150);
  const needed=reference.events.filter(e=>e.action!=='switch'&&e.id===id&&e.type!=='shot'&&id!=='bow');
  for(const delay of [0,1,12,24,48,70,95]){
    const r=testRig(id);
    r.tick({pressed:true});r.advance(delay);
    const slot=id==='pistol'?'mp':'pistol';
    pickup(r.w,slot,r.state.t);
    assert.equal(current(r.w).id,slot);
    assert.equal(current(weaponView(r.w)).id,id);
    const cut=r.events.length;
    r.advance(162);
    const actual=r.events.filter(e=>e.action!=='switch'&&e.id===id&&e.type!=='shot'&&id!=='bow');
    assert.deepEqual(actual,needed,id+' Mechanik nach Wechsel bei '+delay);
    assert.equal(r.events.slice(cut).filter(e=>e.action==='switch').length,1);
    assert.equal(current(weaponView(r.w)).id,slot);
    assert.equal(r.shots().length,1);
    assert.equal(r.w.pulses.length,0);
  }
}
{
  const r=testRig('rifle');
  r.advance(65,{aim:true});assert.equal(zoom(r.w),2.4);
  r.tick({aim:true,alt:true});
  let previous=zoom(r.w);
  for(let n=0;n<55;n++){
    r.tick({aim:true});
    const z=zoom(r.w);
    assert.ok(z>=previous&&z-previous<.14,'Sprung beim Optikwechsel');
    previous=z;
  }
  assert.equal(previous,4.8);
  const normal=structuredClone(r.state);normal.w.focus=0;
  const deviation=s=>Math.hypot(...Object.values(breath(s)));
  assert.ok(deviation(r.state)<deviation(normal)*.07);
  let shot;
  updateWeapons(normal,{aim:true,pressed:true},dt,e=>{if(e.type==='shot')shot=e;});
  r.tick({pressed:true,aim:true});
  assert.ok(r.shots()[0].spread<shot.spread*.25);
  const drift=breath(r.state);
  assert.equal(r.shots()[0].yaw,drift.yaw);assert.equal(r.shots()[0].pitch,drift.pitch);
  r.state.p.speed=2;r.advance(35,{aim:true});assert.equal(r.w.focus,0);
  r.tick({aim:true,motion:true});assert.equal(deviation(r.state),0);
}
{
  const r=testRig('mp');
  r.advance(10,{fire:true,impulse:.8});
  const before=weaponKick({...r.state,t:r.state.t+dt});
  r.tick({fire:true,impulse:.8});
  assert.ok(before>0);assert.equal(r.shots()[1].pitch,before);
}
console.log('Waffentests bestanden, inklusive Nachholschritten, Auswurf beim Wechsel, Direktwahl und Atemstabilisierung.');
