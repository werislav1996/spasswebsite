import assert from 'node:assert/strict';
import { GUNS, current, createWeapons, pickup, resetTrigger, select, cancelReload, updateWeapons, zoom, muzzle } from '../weapons.js';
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
console.log('Waffentests bestanden.');
