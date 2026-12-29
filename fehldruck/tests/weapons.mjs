import {alt47} from './arsenal63-liste.mjs'
import assert from 'node:assert/strict';
import {config,setConfig} from '../ausruestung.js';
import {uebung} from '../trageplan.js';
import { commitConfig, VARIANTS, weaponSpec, GUNS, current, createWeapons, pickup, resetTrigger, select, cancelReload, updateWeapons, zoom, muzzle, breath, weaponKick, weaponView, supplies } from '../weapons.js';
import { timeline,weaponChoices } from '../controls.js';
import { newGame,step } from '../mission.js';
const dt = 1/120;
function testRig(id){
  const state={t:0,p:{x:0,y:0,z:0,eye:1.65,yaw:0,pitch:0,speed:0,ground:true},w:createWeapons()};
  if(id!=='pistol')pickup(state.w,id,-1);
  if(id==='dual'){
    // Die Paarfolge selbst wird in paar.mjs ab dem ersten Einsetzen gespielt.
    const g=current(state.w);
    g.leftLoaded=true;g.left=12;g.reserve-=12;
  }
  const events=[];
  function tick(input={}){
    state.t+=dt;
    updateWeapons(state,input,dt,e=>events.push(e));
  }
  function advance(frames,input){for(let i=0;i<frames;i++)tick(input);}
  return {state,w:state.w,g:current(state.w),events,tick,advance,shots:()=>events.filter(e=>e.type==='shot')};
}
function laden(g,mag){
  g.mag=mag;g.left=0;
  if(g.id==='quad'){g.tubes=g.tubes.map((_,i)=>i<mag);g.tube=0;}
  if(g.id==='sechser'){
    g.chambers=g.chambers.map((_,j)=>j<mag?'live':'empty');
    g.chamber=0;
  }
}
function passage(id,fps){
  const {state,tick,events}=testRig(id);
  let i=0;
  for(let frame=0; frame<9*fps;frame++){
    for(;i<Math.floor((frame+1)*120/fps);i++){
      tick({fire:i<265||i>=650&&i<=882,pressed:i===0||i===96||i===166||i===218||i===650,
         aim:i>21&&i<200,reload:i===300,alt:i===603});
    }
  }
  return {events,g:current(state.w)};
}
for(const id of Object.keys(GUNS).filter(k=>alt47.includes(k))){
  const run=passage(id,120);
  for(const fps of [30,60,144])assert.deepEqual(passage(id,fps),run,id+' @ '+fps);
  const shots=run.events.filter(e=>e.type==='shot');
  assert.ok(shots.length>=1);
  assert.deepEqual(shots.map(s=>s.serial),shots.map((_,i)=>i+1));
  const interval=id==='lever'?.425:id==='compact'?.084:id==='b93'?.067:id==='vector'?.049:id==='spas'?.307:GUNS[id].rate;
  for(let i=1;i<shots.length;i++)assert.ok(shots[i].time-shots[i-1].time>=interval-1e-6,id+' Schussfolge');
  for(const e of shots){
    assert.equal(e.pellets,GUNS[id].pellets*(id==='double'&&e.alt?2:1));
    assert.ok(Number.isFinite(e.seed+e.time+e.spread+e.origin.x+e.origin.y+e.origin.z));
  }
  console.log(id,shots.length,'Schüsse,',run.events.length,'Ereignisse, Rest',run.g.mag,run.g.left,run.g.reserve);
  if(id==='bar'){
    const r=testRig(id);supplies(r.w);r.tick({reload:true});
    assert.equal(r.g.reserve,0);assert.equal(r.g.mag,1);assert.equal(r.w.reload,null);
    continue;
  }
  // Die Ladeanimation an beiden Seiten jeder Marke unterbrechen und serialisieren.
  for(const rounds of [0,Math.floor(GUNS[id].cap/2)]){
    const first=testRig(id);
    laden(first.g,rounds);
    first.tick({reload:true});
    const marks=first.w.reload.marks;
    for(const [delay] of marks)for(const offset of [-1,1]){
      const {g,tick,advance,w}=testRig(id);
      laden(g,rounds);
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
      tick({reload:true}); advance(Math.max(420,Math.ceil((w.reload?.duration??0)*120)+3));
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
  tick();advance(20);setConfig(g,{...config(g),fireMode:'burst'});g.mag=2;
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
  for(let i=0;i<5;i++){tick({pressed:true});advance(14);}
  assert.deepEqual(shots().map(e=>e.hand),['R','L','R','L','R']);
  assert.equal(g.mag,9);assert.equal(g.left,10);
  assert.equal(zoom(w),1);
  assert.ok(muzzle(state,'L').x<muzzle(state,'R').x);
  advance(12);assert(commitConfig(w,{...config(g),akimbo:false},state.t));advance(60);assert.equal(current(w).mag,9);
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
// Die Kampagne zeigt auch den vierten Platz für taktische Geräte. Die Direktwahl im Stand verwendet
// eine explizite Tabelle, damit ein neuer Katalogeintrag nie eine Taste verschiebt.
for(const practice of [false,true]){
  const s=newGame(practice);
  if(!practice){
    const key=q=>[q.slot,q.id];
    assert.deepEqual(weaponChoices(s).map(key),[[1,null],[2,null],[0,'pistol'],[3,null]]);
    for(const id of ['dual','carbine','rifle'])s.items[id]=pickup(s.w,s.items[id],s.t);
    assert.deepEqual(weaponChoices(s).map(key),[[1,'carbine'],[2,'rifle'],[0,'pistol'],[3,null]]);
  }else{
    assert.deepEqual(weaponChoices(s).map(q=>q.slot),uebung.map((_,i)=>i));
    assert.deepEqual(new Set(uebung),new Set(Object.keys(GUNS)));
  }
  for(const {id,slot} of weaponChoices(s)){
    const vorher=current(s.w)
    step(s,{slot},dt)
    if(!id){assert.equal(current(s.w),vorher);continue}
    assert.equal(current(s.w).id,id==='dual'?'pistol':id);
    if(id==='dual')assert(current(s.w).akimbo);
  }
}
for(const id of Object.keys(GUNS).filter(k=>alt47.includes(k))){
  const reference=testRig(id);
  if(id==='gatling')reference.advance(49,{fire:true});else if(id==='flamer')reference.advance(13,{fire:true});else reference.tick({pressed:true});reference.advance(150);
  const needed=reference.events.filter(e=>!['senken','switch','anlegen'].includes(e.action)&&e.id===id&&e.type!=='shot'&&id!=='bow');
  for(const delay of [0,1,12,24,48,70,95]){
    const r=testRig(id);
    if(id==='gatling')r.advance(49,{fire:true});else if(id==='flamer')r.advance(13,{fire:true});else r.tick({pressed:true});r.advance(delay);
    const slot=id==='pistol'?'mp':'pistol';
    pickup(r.w,slot,r.state.t);
    assert.equal(current(r.w).id,slot);
    assert.equal(current(weaponView(r.w)).id,id);
    const cut=r.events.length;
    r.advance(id==='fern'?190:162);
    const actual=r.events.filter(e=>!['senken','switch','anlegen'].includes(e.action)&&e.id===id&&e.type!=='shot'&&id!=='bow');
    assert.deepEqual(actual,needed,id+' Mechanik nach Wechsel bei '+delay);
    assert.equal(r.events.slice(cut).filter(e=>e.action==='switch').length,1);
    assert.equal(current(weaponView(r.w)).id,slot);
    assert.equal(r.shots().length,(id==='bar'&&delay<17)?0:1);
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
  const before=weaponKick({...r.state,t:r.state.t+dt},.5,false);
  r.tick({fire:true,impulse:.8});
  assert.ok(before>0);assert.equal(r.shots()[1].pitch,before);
}
// Das Bild darf zur Ruhe kommen, ohne dass sich in der Simulation der
// Haltepunkt, die Streuung oder die Zielrichtung des nächsten Schusses ändert.
for(const id of Object.keys(GUNS).filter(k=>alt47.includes(k))){
  const fire=(motion,impulse)=>{
    const r=testRig(id);
    for(let n=0;n<182;n++)r.tick({aim:true,fire:n>=70,pressed:n===70||n===115||n===166,motion,impulse});
    return r.shots();
  };
  const reference=fire(false,.5);
  assert.ok(reference.length>0);
  for(const motion of [false,true])for(const impulse of [0,.4,1]){
    assert.deepEqual(fire(motion,impulse),reference,id+' Blickoption verändert Ballistik');
  }
}
// Die Zweitfunktionen werden über die normale Eingabe geschaltet. Bei
// zu wenig Munition darf der zweite Lauf keinen zusätzlichen Treffer erzeugen.
function alternate(id,mag=GUNS[id].cap){
  const r=testRig(id);r.g.mag=mag;r.tick({alt:true});r.advance(30);
  assert.equal(r.g.alt,true);return r;
}
for(const id of ['double','nail'])for(const mag of [1,2]){
  const r=alternate(id,mag);
  r.tick({pressed:true});
  const [shot]=r.shots();
  assert.equal(shot.alt,mag===2);assert.equal(r.g.mag,0);
  if(id==='double'){
    assert.equal(shot.pellets,mag*9);assert.equal(r.g.spent,mag);
    r.advance(30);r.tick({reload:true});r.advance(230);
    assert.equal(r.g.mag,2);assert.equal(r.g.spent,0);
    assert.equal(r.events.filter(e=>e.type==='case').length,mag);
  }else{
    assert.equal(shot.damage,mag===2?145:68);assert.equal(shot.silent,mag===1);
    assert.ok(!r.events.some(e=>e.type==='case'));
  }
}
for(const [id,n,interval] of [['compact',2,.084],['lmg',5,.094]]){
  for(const count of [1,n,n+1]){
    const r=alternate(id,count);r.tick({pressed:true});r.advance(80);
    assert.equal(r.shots().length,Math.min(count,n));
    assert.equal(r.g.mag,Math.max(0,count-n));
    assert.equal(r.w.burst,0);
    for(let i=1;i<r.shots().length;i++)assert(Math.abs(r.shots()[i].time-r.shots()[0].time-interval*i)<1e-6);
  }
}
{
  const r=testRig('lmg'),s=testRig('lmg');s.state.p.crouch=true;
  for(const rig of [r,s])rig.advance(188,{fire:true,aim:true});
  assert(s.shots().at(-1).spread<r.shots().at(-1).spread*.35);
  assert.equal(s.events.filter(e=>e.action==='belt').length,s.shots().length);
}
{
  const r=alternate('lever');r.advance(120,{fire:true,aim:true});
  assert.equal(r.shots().length,3);assert.equal(r.w.aim,0);assert.equal(r.g.mag,4);
  r.advance(83);r.tick({reload:true});r.advance(86);
  assert.equal(r.g.mag,5);r.tick({pressed:true});r.advance(43);
  assert.equal(r.g.mag,4);assert.equal(r.w.reload,null);assert.equal(r.shots().length,4);
}
{
  const r=alternate('flamer');r.advance(9,{fire:true});assert(!r.shots().length);r.tick({fire:true});r.advance(69);
  assert.equal(r.shots()[0].damage,12);assert(!r.shots()[0].silent&&r.shots()[0].alt);
  assert.equal(r.g.mag,78);assert.equal(r.events.filter(e=>e.type==='case').length,0);
}
// Eine Restmenge von eins bleibt im Fächer erhalten. Nach Umstellen und
// neuem Abzugsdruck ist genau ein schmaler Stoss möglich.
{
  const r=alternate('flamer');r.g.mag=1;
  r.advance(49,{fire:true});assert.equal(r.g.mag,1);assert.equal(r.w.ignite,undefined);
  assert.equal(r.events.filter(e=>e.type==='dry').length,1);
  r.tick({alt:true});r.advance(21);
  r.advance(5,{fire:true});assert(Number.isFinite(r.w.ignite));
  r.tick({fire:true,inputLocked:true});r.advance(19);assert.equal(r.w.ignite,undefined);
  r.advance(10,{fire:true});assert.equal(r.shots().length,1);assert.equal(r.g.mag,0);
  assert.equal(r.w.ignite,undefined);
}
for(const heavy of [false,true]){
  const r=heavy?alternate('bar'):testRig('bar');
  r.tick({pressed:true});const swing=r.w.swing;
  assert(!r.shots().length&&r.events.some(e=>e.action==='swing'));
  r.advance(Math.floor(swing.duration*.34/dt));assert.equal(r.shots().length,0);
  r.tick();assert.equal(r.shots()[0].time,swing.start+swing.duration*.34);
  assert.equal(r.shots()[0].damage,heavy?135:67);
  r.advance(100);assert(!r.w.swing&&r.shots().length===1&&r.g.mag===1&&!r.g.reserve);
}
// Keine Prüfmarke darf einen Schuss, Auswurf, Ladestand oder eine
// Waffenfunktion ändern. Vor und nach jedem Handkontakt erneut abbrechen.
let inspectionCuts=0;
for(const id of Object.keys(GUNS).filter(k=>alt47.includes(k))){
  const full=testRig(id),initial=structuredClone(full.g);
  full.tick({inspect:true});
  const check=full.w.inspect;
  assert.equal(check.id,id);
  full.advance(360);
  assert.ok(!full.w.inspect);
  assert.deepEqual(full.g,initial);
  const marks=full.events.filter(e=>e.inspection);
  assert.ok(marks.length>=3&&marks.length<=4);
  assert.ok(marks.every(e=>e.type==='mechanic'&&e.id===id));
  assert.ok(!full.events.some(e=>e.type==='case'||e.type==='shot'));
  for(const mark of marks)for(const delta of [-1,1]){
    const delay=Math.floor((mark.time-check.start)/dt)+delta;
    for(const stop of ['fire','aim','switch','repeat','pause','blocked','reload']){
      const r=testRig(id);
      if(stop==='reload'&&id!=='bar')laden(r.g,r.g.mag-1);
      const before=structuredClone(r.g);
      r.tick({inspect:true});r.advance(delay);
      const heard=r.events.filter(e=>e.inspection).length;
      if(stop==='switch')pickup(r.w,id==='pistol'?'mp':'pistol',r.state.t);
      if(stop==='pause')resetTrigger(r.w);
      r.tick({pressed:stop==='fire',fire:stop==='fire',aim:stop==='aim',inspect:stop==='repeat',
        blocked:stop==='blocked',reload:stop==='reload'});
      assert.ok(!r.w.inspect,stop+' wurde bei '+id+' ignoriert');
      if(stop==='reload'&&id!=='bar'){
        assert.ok(r.w.reload);
        const reload=structuredClone(r.w.reload);
        r.tick({inspect:true});assert.deepEqual(r.w.reload,reload);
        cancelReload(r.w);
      }
      if(stop==='aim'&&!['dual','bar'].includes(id))assert.ok(r.w.aim>0);
      if(stop==='fire'){
        if(id==='bar'){assert.ok(r.w.swing);assert.equal(r.shots().length,0);}
        else{
          if(id==='gatling'){assert.equal(r.shots().length,0);r.advance(48,{fire:true})}
          if(id==='flamer'){assert.equal(r.shots().length,0);r.advance(9,{fire:true})}
          assert.equal(r.shots().length,1);
          assert.equal(r.shots()[0].time,r.state.t);
          assert.equal(r.g.mag+r.g.left,before.mag+before.left-1);
        }
      }else{
        assert.equal(r.shots().length,0);
        assert.equal(r.g.mag+r.g.left+r.g.reserve,before.mag+before.left+before.reserve);
      }
      r.advance(350);
      assert.equal(r.shots().length,+(stop==='fire'));
      assert.equal(r.events.filter(e=>e.inspection).length,heard);
      inspectionCuts++;
    }
  }
  // Gleichzeitig gedrückter Abzug hat Vorrang. Ein leeres Patronenlager
  // bleibt bei der Prüfung leer, auch der vorgespannte Hahn bleibt gespannt.
  const r=testRig(id);
  r.tick({inspect:true,pressed:true,fire:id==='flamer'});if(id==='bar')r.advance(17);if(id==='flamer')r.advance(12,{fire:true});if(id==='gatling')r.advance(48,{fire:true});
  assert.equal(r.shots().length,1);assert.ok(!r.w.inspect);
  const empty=testRig(id);
  laden(empty.g,0);
  if(id==='revolver')empty.g.spent=6;
  const saved=structuredClone(empty.g);
  empty.tick({inspect:true});empty.advance(350);assert.deepEqual(empty.g,saved);
  const alt=testRig(id);
  if(['pistol','mp','revolver','bow','rifle','carbine'].includes(id)){
    alt.g.alt=true;alt.tick({inspect:true});alt.advance(350);assert.equal(alt.g.alt,true);
  }
}
// Beim Umbau bleibt die reale Waffe in ihrem Platz. Die Doppel-Korrex
// verwendet weiterhin den normalen Takt, selbst nach einer Inspektion.
for(const [variant,definition] of Object.entries(VARIANTS)){
  const base=testRig(definition.id),tuned=testRig(definition.id);
  tuned.w.variant=variant;
  Object.assign(tuned.g,config(tuned.g,variant),{silencer:variant==='kurier'});
  assert.equal(weaponSpec(tuned.w),definition);
  for(const rig of [base,tuned]){
    rig.advance(12,{aim:true});rig.tick({pressed:true,impulse:1,aim:true});
    assert.equal(rig.shots().length,1);
  }
  const [stock,changed]=[base,tuned].map(r=>r.shots()[0]);
  assert.equal(changed.variant,variant);
  assert.equal(stock.variant,null);
  if(variant==='match'){
    assert.ok(weaponKick(tuned.state)<weaponKick(base.state));
    assert.ok(changed.spread<stock.spread&&tuned.g.fireAt>base.g.fireAt);
    tuned.advance(40);
    assert(commitConfig(tuned.w,{...config(tuned.g),akimbo:true},tuned.state.t));
    tuned.advance(110);
    assert.equal(weaponSpec(tuned.w).name,definition.name+' · Akimbo');
    assert.equal(weaponSpec(tuned.w).damage,definition.damage);
    assert(commitConfig(tuned.w,{...config(tuned.g),akimbo:false},tuned.state.t));
    tuned.advance(60);
    assert.equal(weaponSpec(tuned.w),definition);
  }else if(variant==='kurz'){
    assert.ok(tuned.w.aim>base.w.aim);
    assert.ok(changed.origin.z>stock.origin.z);
    for(const rig of [base,tuned]){rig.advance(30);rig.tick({pressed:true});}
    assert.ok(tuned.shots().at(-1).spread>base.shots().at(-1).spread);
    select(tuned.w,'pistol',tuned.state.t);
    assert.equal(weaponSpec(tuned.w),GUNS.pistol);
  }else if(variant==='sturm'){
    assert.ok(tuned.w.aim<base.w.aim);
    assert.ok(changed.origin.z<stock.origin.z);
    assert.ok(weaponKick(tuned.state)<weaponKick(base.state));
    for(const rig of [base,tuned]){rig.advance(30);rig.tick({pressed:true});}
    assert.ok(tuned.shots().at(-1).spread<base.shots().at(-1).spread);
  }else if(variant==='sehne'){
    assert.ok(changed.damage<stock.damage&&changed.silent);
    for(const rig of [base,tuned])rig.advance(12);
    assert.ok(tuned.w.reload.duration<base.w.reload.duration);
    const marks=rig=>rig.w.reload.marks.map(([t,name])=>[Math.round(t*1e5/rig.w.reload.duration),name]);
    assert.deepEqual(marks(tuned),marks(base));
    for(const rig of [base,tuned])rig.advance(108);
    assert.ok(!tuned.w.reload&&base.w.reload);
    assert.equal(tuned.g.mag,1);
    assert.equal(tuned.g.reserve,8);
    assert.ok(tuned.events.some(e=>e.action==='string'&&e.empty&&e.variant===variant));
  }else if(variant==='prisma'){
    assert.ok(changed.damage>stock.damage&&changed.spread<stock.spread);
    assert.equal(changed.load,'hard');assert.ok(tuned.g.fireAt>base.g.fireAt);
  }else if(variant==='kurier'){
    assert.ok(changed.silent&&!stock.silent&&changed.damage<stock.damage);
    assert.ok(changed.origin.z<stock.origin.z&&tuned.g.fireAt<base.g.fireAt);
  }else assert.fail('Ungeprüfter Umbau '+variant);
}
// Die Leermeldung hängt bei der Doppel-Korrex von der jeweiligen Hand ab.
for(const [mag,left] of [[0,5],[5,0],[2,3],[0,0]]){
  const r=testRig('dual');
  Object.assign(r.g,{mag,left});r.tick({reload:true});r.advance(320);
  const order=mag&&!left?[['L',true],['R',false]]:[['R',!mag],['L',!left]];
  assert.deepEqual(r.events.filter(e=>e.action==='out').map(e=>[e.hand,e.empty]),order);
  assert.deepEqual(r.events.filter(e=>e.action==='slide').map(e=>e.hand),[...(!mag?['R']:[]),...(!left?['L']:[])]);
}
{
  const r=testRig('carbine');r.advance(90);
  const middle=muzzle(r.state);
  r.w.wallSide=1;const right=muzzle(r.state);
  r.w.wallSide=-1;const left=muzzle(r.state);
  assert.ok(right.x<middle.x&&middle.x<left.x);
  r.w.aim=1;
  assert.equal(muzzle(r.state).x,0);
  r.w.aim=0;r.w.near=1;
  assert.ok(muzzle(r.state).z>middle.z&&muzzle(r.state).y<middle.y);
}
console.log('Waffentests bestanden, inklusive Nachholschritten, Auswurf beim Wechsel, Direktwahl, Atemstabilisierung und',inspectionCuts,'Inspektionsabbrüchen.');
