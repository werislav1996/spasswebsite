import test from 'node:test';
import assert from 'node:assert/strict';
import {Game,heroes} from '../combat/game.js';
import {dist,state,angle} from '../combat/rules.js';
import {preview,sample,trajectory,carryPosition,openArc,offerFourth} from '../combat/throws.js';
import {tickRailway} from '../combat/railway.js';
import {damagePlayer} from '../combat/opponents.js';

const dt=1/60;
const position=({x,y,z})=>({x,y,z});
const near=(a,b,margin=1e-8)=>assert.ok(Math.abs(a-b)<=margin,a+' ≠ '+b);
const move=(deg,stick=1)=>({x:stick*Math.sin(deg*Math.PI/180),z:stick*Math.cos(deg*Math.PI/180)});
function scene(hero=0,autoAim=false,heavy=false){
 const hits=[];
 const g=new Game({mode:'arena',hero,level:0,autoAim},(key,d)=>{
  if(key==='roomHit'||key==='trap')hits.push(d);
 });
 const p=g.player,e=heavy?g.spawn(2,[0,7]):g.enemies[0];
 g.enemies=[e];
 Object.assign(e,{x:0,y:0,z:7,inv:0});
 if(heavy)e.hp=Math.floor(e.maxHp*.64);
 return {g,p,e,hits};
}
function take({g,e},input={},n=14){
 g.step(dt,{grab:true});
 for(let i=0;i<n;i++)g.step(dt,input);
 assert.equal(g.held,e);
 const v=preview(g);
 assert.deepEqual(v.from,position(e));
 return v;
}
function measured(s,input,v){
 const {g,e}=s,frames=[position(e)];
 for(let step=1;step<=Math.ceil(v.flight.time/dt);step++){
  g.step(dt,step===1?{...input,grab:true}:{});
  if(step===1)assert.equal(e.trapTarget,v.target);
  if(s.hits.length)break;
  frames.push(position(e));
 }
 near(dist(frames[0],frames[1])/dt,v.flight.speed);
 // Unabhängige lineare Interpolation der tatsächlich simulierten Körper.
 let checked=0;
 for(const [i,q] of v.points.entries()){
  const u=v.flight.time*(i+1)/20/dt,n=Math.floor(u),a=frames[n],b=frames[n+1];
  if(!b)break;
  const blend=k=>a[k]+(b[k]-a[k])*(u-n);
  assert.ok(Math.hypot(blend('x')-q.x,blend('z')-q.z)<.02);
  near(blend('y'),q.y,.001);
  checked++;
 }
 assert.ok(checked>=9);
 return frames;
}

for(const [hero,h] of heroes.entries()){
 test(h.name+' · freier Wurf im Stand, bei halbem und vollem Anlauf, auch mit Schwergewicht',()=>{
  for(const heavy of [false,true])for(const stick of [0,.5,1]){
   const s=scene(hero,false,heavy),input=move(180,stick),v=take(s,input);
   assert.equal(v.target,null);
   assert.equal(s.g.context,'Werfen');
   near(v.flight.speed,(13+stick*h.speed*.61*.4)*h.grip/Math.sqrt(s.e.mass));
   near(dist(s.p,v.from),.92);
   near(v.from.y,s.p.y+.6);
   const frames=measured(s,input,v);
   const d1=dist(v.from,frames[25]),d2=dist(v.from,frames[26]);
   const actual=d1+(d2-d1)*(.42/dt-25);
   near(dist(v.points[9],v.from),actual);
   if(!hero&&!heavy&&stick===1){near(v.flight.speed,18.70804);near(actual,6.993598425);}
   assert.equal(s.hits.length,0);
  }
 });
 test(h.name+' · 55° mit 0,20 bis 0,26 trifft das angezeigte Möbel',()=>{
  for(const stick of [.20,.24,.25,.26]){
   const s=scene(hero,true),{g,e,hits}=s,input=move(55,stick);
   const v=take(s,input),goal=g.roomProps.find(o=>o.name==='Schirmständer');
   assert.equal(v.target,goal);assert.equal(g.context,goal.name);
   assert.equal(g.throwAim,v.target);assert.equal(g.score,0);
   measured(s,input,v);
   assert.equal(e.aimedId,goal.id);
   for(let i=0;i<60;i++)g.step(dt);
   assert.deepEqual(hits.map(h=>[h.id,h.aimed]),[[goal.id,true]]);
   assert.equal(g.stats.roomHits,1);
  }
 });
}

test('Derselbe Bewegungsstrom und dieselbe Vorschau bei 30, 60 und 120 Hz',()=>{
 function replay(hz){
  const {g,e,hits}=scene(0,true);
  let lag=0,n=0;
  const log=[];
  for(let frame=0;frame<hz;frame++){
   lag+=1/hz;
   while(lag>=dt){
    const i=n++===0?{grab:true}:n<=16?{...move(55,.24),grab:n===16}:{};
    g.step(dt,i);lag-=dt;
    log.push([e.x,e.y,e.z,e.state,g.throwAim?.id,e.trapTarget?.id,g.score,g.stats.throws]);
   }
   preview(g);
  }
  assert.equal(n,60);assert.equal(g.stats.throws,1);assert.equal(hits.length,1);
  return log;
 }
 const baseline=replay(60);
 for(const hz of [30,120])assert.deepEqual(replay(hz),baseline);
});

test('Neutrale Kamera, gleichzeitiger Richtungswechsel und gepufferter Abwurf',()=>{
 for(const autoAim of [true,false]){
  const s=scene(0,autoAim),{g,p,e}=s;
  const v=take(s,move(55,.2)),yaw=p.yaw;
  for(const i of [{aimX:-1,aimZ:0},{aimX:0,aimZ:1},{}])g.step(dt,i);
  near(p.yaw,yaw);assert.equal(g.throwAim,v.target);
  const hand=position(e);
  g.step(dt,{...move(180),grab:true});
  near(dist(hand,e)/dt,Math.hypot(e.vx,e.vz)*Math.exp(.59*dt));
  assert.equal(g.stats.throws,1);
 }
 const s=scene(),{g,e}=s;
 const input=move(180);
 take(s,input,7);
 g.step(dt,{...input,grab:true});
 while(g.held&&g.player.t<.16)g.step(dt,input);
 const v=preview(g);
 assert.ok(v&&v.flight.speed>18);
 g.step(dt,input);
 assert.equal(g.stats.throws,1);near(dist(v.from,e)/dt,v.flight.speed);
});

test('Tab hat Vorrang vor dem Raumplan. Die Vorschau verbraucht keinen Tastendruck',()=>{
 const s=scene(0,true),{g,e}=s;
 take(s);
 g.roomPin=g.roomProps.find(o=>o.name==='Schirmständer');
 g.updateContext();assert.equal(g.throwAim,g.roomPin);
 const before=preview(g);
 g.trapCycle=true;
 for(let i=0;i<5;i++)assert.deepEqual(preview(g),before);
 assert.equal(g.trapCycle,true);assert.equal(g.throwLock,null);
 g.updateContext();
 const selected=g.throwLock;
 assert.ok(selected&&selected!==before.target);
 for(const input of [move(180),move(80,.24),{},move(-90)]){
  g.step(dt,input);
  assert.equal(g.throwLock,selected);assert.equal(preview(g).target,selected);
 }
 g.clearInput();assert.equal(g.throwLock,selected);
 selected.cooldown=1;assert.equal(preview(g).target,g.roomPin);g.step(dt);
 assert.equal(g.throwLock,null);assert.equal(g.throwAim,g.roomPin);
 g.roomPin.spent=true;g.autoAim=false;g.step(dt,move(180));
 assert.equal(g.roomPin,null);assert.equal(g.throwAim,null);
 assert.equal(preview(g).target,null);assert.equal(g.context,'Werfen');
 g.step(dt,{...move(180),grab:true});assert.equal(e.trapTarget,null);
});

test('Bei Treffer und Finisher verschwinden Ziel und Bogen ohne Abwurf',()=>{
 for(const cancel of ['hit','finisher']){
  const s=scene(0,true),{g,p}=s;
  take(s);g.step(dt,{target:true});assert.ok(g.throwLock);
  if(cancel==='hit'){
   p.inv=0;damagePlayer(g,{type:0,pattern:'jab'},6,0);
   for(let i=0;i<5;i++)g.step(dt);
  }else g.step(dt,{heavy:true});
  assert.equal(preview(g),null);assert.equal(g.throwAim,null);assert.equal(g.throwLock,null);
  assert.equal(g.stats.throws,0);
 }
});

function setup(x,z,y,yaw){
 const s=scene(),{g,p,e}=s;
 g.props=[];g.floor.machines=g.props;
 Object.assign(p,{x,y,z,yaw});state(p,'carry');g.held=e;state(e,'held');
 Object.assign(e,carryPosition(g));g.updateContext();
 return s;
}
const press=(g,x,z,y=0)=>g.item({x,z,y,kind:'prop',trap:true,trapStyle:'press',type:5});
test('Die vordere Maschine begrenzt die Linie. Erst Kontakt löst sie aus',()=>{
 const {g,e,hits}=setup(0,8,0,Math.PI);
 const far=press(g,0,-1),first=press(g,0,4);
 g.throwLock=far;g.updateContext();
 const v=preview(g);
 assert.equal(g.throwLock,null);assert.equal(v.target,first);
 assert.ok(v.points.at(-1).z>first.z);
 assert.equal(g.stats.trapHits,0);assert.equal(g.score,0);
 g.step(dt,{grab:true});
 assert.equal(e.trapTarget,first);assert.equal(first.cooldown,0);
 for(let i=0;i<45&&!hits.length;i++)g.step(dt);
 assert.deepEqual(hits.map(d=>d.id),[first.id]);assert.equal(far.cooldown,0);
});

test('Geschlossene und nachträglich auftauchende Blende, keine Kurskorrektur',()=>{
 for(const close of ['before','after','move']){
  const {g,e,hits}=setup(-8.2,-20.5,0,Math.PI/2),f=g.floor,c=f.cover[0];
  const goal=press(g,-1.6,c.z);
  c.active=close==='before';f.rebuild();g.throwLock=goal;g.updateContext();
  const v=preview(g);
  assert.ok(!c.struck);assert.ok(v.points.length);
  if(close==='before'){
   assert.equal(v.target,null);assert.ok(v.points.every(p=>p.x<c.x));continue;
  }
  assert.equal(v.target,goal);g.step(dt,{grab:true});
  assert.equal(e.trapTarget,goal);assert.equal(g.score,0);
  if(close==='after'){c.active=true;f.rebuild();}
  else goal.z+=4;
  for(let i=0;i<45&&e.state==='thrown';i++){
   g.step(dt);near(e.z,c.z);
  }
  assert.ok(!hits.some(h=>h.id===goal.id));assert.equal(g.stats.aimedTrapHits||0,0);
  assert.equal(goal.cooldown,0);
  if(close==='after')assert.ok(c.broken);
 }
});

test('Unterführung, Galerie und Trambahn begrenzen den Bogen auf der richtigen Ebene',()=>{
 const {g,p,e}=setup(0,26,0,0),top=g.floor.bridge[4];
 const upper=press(g,0,29,top);
 assert.equal(openArc(g,p,upper,e.radius),false);
 g.throwLock=upper;g.updateContext();
 assert.equal(preview(g).target,null);
 assert.ok(preview(g).points.every(q=>q.y+.94<=top));
 p.y=top;g.throwLock=upper;g.updateContext();
 assert.equal(preview(g).target,upper);
 assert.ok(preview(g).points.every(q=>q.y>=top));
 const s=setup(7,-3,0,Math.PI/2),r=s.g.railway;
 for(let i=0;i<1200&&r.phase!=='halt';i++)tickRailway(s.g,dt);
 assert.equal(r.phase,'halt');
 const across=press(s.g,15,-3);
 s.g.throwLock=across;s.g.updateContext();
 const v=preview(s.g);
 assert.equal(v.target,null);assert.ok(v.points.length>0&&v.points.length<20);
 assert.ok(v.points.every(q=>q.x<11.1-s.e.radius));
});

test('Kurze und lange Zielbögen treffen einschliesslich angebrochener Schritte die richtige Höhe',()=>{
 for(const goal of [{x:1.45,y:0,z:.2},{x:-3.72,y:1,z:5.41},{x:6.81,y:.33,z:9.5}]){
  const origin={x:.2,y:.6,z:0},arc=trajectory(origin,goal),q=sample(origin,arc,arc.time);
  near(q.y,goal.y+.46);near(dist(q,goal),0);near(angle(origin,goal),arc.yaw);
 }
});

test('Vierter Kontakt wechselt bei Sperre und endet ohne freies Ziel',()=>{
 const {g,e,hits}=setup(0,8,0,Math.PI);
 const source=press(g,0,4),left=press(g,-4,2),right=press(g,4,2);
 g.held=g.throwPlan=g.throwAim=null;
 Object.assign(e,{...position(source),trapHistory:new Set([source.id]),trapChain:3});
 offerFourth(g,e,source,[left,right]);
 assert.equal(preview(g).target,left);
 left.cooldown=3;
 g.step(dt);
 assert.equal(g.chainChoice.target,right);assert.equal(preview(g).target,right);
 right.cooldown=3;
 g.step(dt);
 assert.equal(g.chainChoice.target,null);assert.equal(preview(g),null);
 for(let i=0;i<80;i++)g.step(dt,{x:1});
 assert.equal(g.chainChoice,null);assert.equal(e.caught,null);
 assert.equal(g.stats.throws,0);assert.equal(hits.length,0);
});
