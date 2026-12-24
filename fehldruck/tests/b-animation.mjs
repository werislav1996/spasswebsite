// B07–B12. Echte Uhren, Ereignisse und THREE-Modelle. Ohne GPU oder Ton.
// node tests/b-animation.mjs [--matrix] aus fehldruck/
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {canPair,config,groups,fireModes,validConfig,setConfig} from '../ausruestung.js'
import {neuesModul,unterVorrat} from '../unterlauf.js'
import {reserveOf,setRounds} from '../munition.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,recoil}=await import('../arms.js')
const rig=createArms(),renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const hands={L:rig.scene.getObjectByName('Hand-L'),R:rig.scene.getObjectByName('Hand-R')}
const hand=k=>hands[k]
const V=THREE.Vector3
const lokal=(n,p)=>p.worldToLocal(n.getWorldPosition(new V()))
const nah=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,a+' statt '+b)
const matrix=(node,basis)=>new THREE.Matrix4().copy(basis.matrixWorld).invert().multiply(node.matrixWorld)
const nearMatrix=(a,b)=>a.elements.forEach((v,i)=>nah(v,b.elements[i]))
const zeilen=[]
function probe(key,hz=60,extra={}){
 const variant=W.VARIANTS[key]?key:null,mod=Object.hasOwn(W.MODULE,key)
 const id=mod?'sg550':variant?W.VARIANTS[key].id:key==='dual'?'pistol':key
 const dt=1/hz,w=W.createWeapons(),g=w.slots[0]=W.makeGun(id),events=[]
 const s={t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
 const b=rig.scene.getObjectByName(id+'-R')
 const c={...config(g,variant),...extra}
 if(key==='dual')c.akimbo=true
 if(mod)c.support=key
 assert(validConfig(g,variant,c),key+' Konfiguration')
 setConfig(g,c)
 if(variant){
  if(key==='prisma'){g.selected='hard';setRounds(g,Array(g.mag).fill('hard'))}
  assert(W.fitVariant(w,variant));assert.equal(W.variantFor(w,g),variant)
 }
 if(mod)g.under={...neuesModul(),active:true,rounds:Array(W.MODULE[key].cap).fill('normal')}
 const cap=mod?W.MODULE[key].cap:W.capacity(g)
 function fill(n){
  if(mod)g.under.rounds=Array(n).fill('normal')
  else{
   setRounds(g,Array(n).fill(g.selected??'normal'))
   if(g.akimbo){setRounds(g,Array(n).fill('normal'),true);g.leftLoaded=true}
   if(g.tubes)g.tubes=g.tubes.map((_,j)=>j<n)
   if(g.chambers){
    g.chambers=g.chambers.map((_,j)=>j<n?'live':'empty')
    g.chamberLoads=g.chamberLoads.map((_,j)=>j<n?'normal':null)
   }
  }
 }
 fill(cap)
 const mag=()=>mod?g.under.rounds.length:g.mag+g.left
 const count=()=>mag()+(mod?unterVorrat(w,g):reserveOf(g,g.selected??'normal'))
 const draw=()=>{
  rig.render(renderer,s,dt)
  for(const node of [b,hand('L'),hand('R')]){
   node.updateWorldMatrix(true,false)
   assert(node.matrixWorld.elements.every(Number.isFinite),key+' ungültige Pose bei '+s.t)
  }
 }
 function step(i={},delta=dt){
  s.t+=delta
  W.updateWeapons(s,i,delta,e=>events.push(e))
  draw()
 }
 function until(test,input={},sec=10){
  for(let j=0;j<Math.ceil(sec*hz)&&!test();j++)step(input)
  assert(test(),key+' '+hz+' Hz '+test)
 }
 const shots=()=>events.filter(e=>e.type==='shot')
 const cases=()=>events.filter(e=>e.type==='case')
 const phase=(r,u)=>step({},Math.max(0,r.start+u*r.duration-s.t))
 return {s,b,w,g,mod,id,events,step,draw,until,shots,cases,mag,count,cap,fill,phase,dt}
}
// Die geschlossene Matrix stammt aus 43e11465. Die Bauteile bleiben auch
// beim Öffnen und unter der Inspektionspose im richtigen lokalen Raum.
for(const hz of [30,60,120]){
 const {s,b,w,g,step,phase,draw,until,shots,cases}=probe('gl',hz)
 const h=b.getObjectByName('Kipplauf'),k=b.getObjectByName('Korn'),kimme=b.getObjectByName('Kimme')
 const shell=b.getObjectByName('Leerhülse'),round=b.getObjectByName('Wurfpatrone')
 let n=0;b.traverse(o=>{if(o.name==='Korn')n++});assert.equal(n,1)
 draw()
 const front=matrix(k,h),rear=matrix(kimme,b)
 nearMatrix(front,new THREE.Matrix4().makeTranslation(0,104,-218))
 nearMatrix(rear,new THREE.Matrix4().makeTranslation(0,76,24))
 const check=()=>{nearMatrix(matrix(k,h),front);nearMatrix(matrix(kimme,b),rear)}
 const geschlossen=()=>{check();nah(h.rotation.x,0);nearMatrix(matrix(k,b),new THREE.Matrix4().makeTranslation(0,76,-366))}
 geschlossen()
 step({inspect:true});phase(w.inspect,.45);check();nah(h.rotation.x,-.85)
 until(()=>!w.inspect);geschlossen()
 step({pressed:true});assert.equal(shots().length,1)
 step({reload:true});until(()=>w.reload)
 const r=w.reload
 for(const u of [0,.08,.1455,.211,.269,.271,.45,.55,.67,.78,.86,1]){
  phase(r,u);check()
  if(u===.1455)nah(h.rotation.x,-.425)
  if(u>=.211&&u<=.67)nah(h.rotation.x,-.85)
  if(u===.269)assert(shell.visible&&!round.visible)
  if(u>=.271)assert(!shell.visible)
  if(u>=.45)assert(round.visible)
 }
 geschlossen();assert.equal(g.mag,1);assert.equal(cases().length,1)
 g.optic='dot';draw();assert(!k.parent.visible&&!kimme.parent.visible)
 g.optic='iron';draw();assert(k.parent.visible&&kimme.parent.visible)
 // Nie abgefeuert, Abbruch vor und nach dem Einrasten.
 for(const u of [.24,.69]){
  const p=probe('gl',hz);p.fill(0);p.step({reload:true});const r=p.w.reload
  p.phase(r,.21);assert(!shell.visible);p.phase(r,u)
  assert.equal(p.cases().length,0);const sum=p.count()
  p.w.slots[1]=W.makeGun('mp');assert(W.select(p.w,1,p.s.t))
  p.until(()=>!p.w.outgoing);assert(!b.visible);assert.equal(p.count(),sum)
  assert.equal(p.g.mag,+(u>.67))
  W.select(p.w,0,p.s.t);p.until(()=>!p.w.outgoing);geschlossen()
  assert.equal(round.visible,!!p.g.mag)
 }
}
// Höchste lokale Bewegung zwischen zwei aufeinanderfolgenden Tausendsteln.
// Für die Rückkehr zum Griff auch die rechte Hand am Kammerstängel erfassen.
const abstand={}
for(const id of ['akm','sg550','mp5','uzi','rotation','m82','carbine','rifle','eagle','fern','lmg']){
 for(const magazine of ['standard','long','drum','box']){
  if(!validConfig({id},null,{...config({id}),magazine}))continue
  for(const n of [0,2]){
   const p=probe(id,60,{magazine});p.fill(n);p.step({reload:true})
   const {b,w,phase}=p,r=w.reload
   let max=0,l=null,h=null
   for(let i=0;i<=1000;i++){
    phase(r,i/1000)
    const L=lokal(hand('L'),b),R=lokal(hand('R'),b)
    if(l)max=Math.max(max,l.distanceTo(L),h.distanceTo(R))
    l=L;h=R
   }
   assert(max<13,id+' '+magazine+' '+n+' Sprung '+max)
   if(magazine==='standard'&&!n)abstand[id]=+max.toFixed(2)
  }
 }
}
// Tatsächliche Lademarken. Restbestand, Schnellwechsel, Trommel und
// Ladung nach einem Abbruch bleiben dieselben wie ohne Rendering.
for(const id of ['akm','sg550','mp5','uzi','rotation','m82','carbine','rifle','eagle','fern']){
 for(const fast of [false,true])for(const delta of [-.001,.001]){
  const p=probe(id),{g,w,step,count,mag,draw}=p;p.fill(2)
  const before=count(),time=W.ladezeit(w)
  step({reload:true});if(fast)step({reload:true},.06)
  const r=w.reload;nah(r.duration,time*(fast?.68:1))
  const lock=r.marks.find(m=>m[1]==='lock')[0]
  step({},r.start+lock+delta-p.s.t)
  const expected=delta<0?(fast?0:2):p.cap
  assert.equal(mag(),expected,id+' lock')
  const snapshot=JSON.stringify(g);draw();draw()
  W.cancelReload(w);step({})
  assert.equal(JSON.stringify(g),snapshot);assert.equal(count(),before-(fast?2:0))
 }
}
// Auch beim gemischten Akimbo-Wechsel gehört der Spannhebel nur zur leeren Seite.
{
 const p=probe('mp5',60,{akimbo:true,magazine:'drum'})
 p.g.mag=5;p.g.left=0;p.g.reserve=90;p.step({reload:true})
 const r=p.w.reload;assert.deepEqual(r.hands,['L','R'])
 p.phase(r,.15)
 assert.equal(rig.scene.getObjectByName('mp5-L').getObjectByName('Spannhebel').position.z,72)
 p.phase(r,.65);assert.equal(p.b.getObjectByName('Spannhebel').position.z,0)
 p.phase(r,1);assert.equal(p.g.left,50);assert.equal(p.g.mag,45)
}
// Greifpunkte der bewegten Teile, Abzugsfinger, Kontrolle nach Abbruch
// sowie der M82-Lauf mit angehängter und freier Mündung.
for(const [id,k,ort,u] of [
 ['akm','Kammerstengel',[18,-8,5],.84],['sg550','Kammerstengel',[18,-8,5],.84],
 ['m82','Kammerstengel',[18,-8,5],.84],['mp5','Spannhebel',[-56,13,-218],.15],
 ['uzi','slide',[-12,37,-57],.81],['rotation','slide',[53,0,-122],.82],
 ['rifle','bolt',[57,-16,15],.82],['fern','bolt',[70,-25,19],.82],
 ['lmg','Zugstange',[76,-14,-132],.891]
]){
 const {b,w,step,phase,fill}=probe(id);fill(0);step({reload:true})
 const r=w.reload,arm=['rifle','fern','lmg'].includes(id)?'R':'L'
 phase(r,u)
 nah(lokal(hand(arm),b.getObjectByName(k)).distanceTo(new V(...ort)),0)
 assert(hand('R').getObjectByName('Zeigefinger').rotation.y<-.6,id+' Abzugsfinger')
 phase(r,1);nah(hand('R').getObjectByName('Zeigefinger').rotation.y,0)
}
for(const id of ['akm','sg550','carbine']){
 const p=probe(id,60,{magazine:'drum',support:'werfer',laser:'on',muzzle:'suppressor'})
 p.fill(0);p.step({reload:true})
 const {b,w,phase}=p,r=w.reload
 const griff={akm:[-82,-128,9],sg550:[-76,-126,9],carbine:[-107,-98,9]}[id]
 for(const [u,k] of [[.24,'mag'],[.52,'Ersatzmagazin'],[id==='akm'?.723:.692,'mag']]){
  phase(r,u)
  const part=b.getObjectByName(k)
  assert(part.visible,id+' '+u+' '+k)
  nah(lokal(hand('L'),part).distanceTo(new V(...griff)),0)
 }
 phase(r,1);assert(!b.getObjectByName('Ersatzmagazin').visible)
}
for(const silencer of [false,true]){
 const {b,step,g,s,draw}=probe('m82',60,{muzzle:silencer?'suppressor':'standard'})
 g.heat=.94;g.heatedAt=s.t
 step({fire:true})
 const teil=k=>b.getObjectByName(k)
 const front=teil('Mündungslicht').position.z
 assert.equal(teil('Mündungslicht').visible,!silencer)
 const can=teil('Schalldämpfer'),start=can.position.z
 for(const delta of [.08,.04,.13]){
  step({},delta)
  const weg=teil('Rücklauf').position.z
  nah(teil('Mündungslicht').position.z-front,weg)
  if(silencer)nah(can.position.z-start,weg)
  assert(teil('Laufrauch').visible)
  nah(teil('Laufrauch').position.z-front,weg)
  const alt=teil('Rücklauf').position.z;draw();nah(teil('Rücklauf').position.z,alt)
 }
 nah(teil('Rücklauf').position.z,0)
}
{
 const p=probe('gl');p.g.selected='gas';p.step({reload:true})
 const r=p.w.reload;assert(r.initial===1)
 p.phase(r,.24);assert(p.b.getObjectByName('Wurfpatrone').visible)
 assert(!p.b.getObjectByName('Leerhülse').visible)
 p.phase(r,1);assert.equal(p.cases().length,0)
 assert.equal(W.cartridge(p.w),'gas')
}
// Je Zeile die tatsächlich verfügbaren Aktionen probieren. Die Matrix
// entsteht nur aus aktuellen Definitionen und den bestandenen Assertions.
function arsenal(key,hz){
 const p=probe(key,hz),{id,g,w,b,step,s,mod,cap,until}=p
 const paar=!mod&&canPair(id)
 const feuer=id!=='bar'
 const auto=mod?['automatik','flamme'].includes(key):fireModes(id).includes('auto')||['flamer','nail','lever'].includes(id)
 const huelse=feuer&&key!=='flamme'&&!['harpoon','flamer','taser','rocket','quad','nail','rivet','bow'].includes(id)
 // Wegstecken und Ziehen mit echter Wechselphase.
 p.draw()
 w.slots[1]=W.makeGun(id==='pistol'?'mp':'pistol')
 assert(W.select(w,1,s.t));step();assert(b.visible&&w.outgoing)
 until(()=>!w.outgoing);assert(!b.visible)
 assert(W.select(w,0,s.t));until(()=>!w.outgoing);assert(b.visible)
 until(()=>s.t>=w.ready+.16)
 if(feuer){until(()=>w.aim===1,{aim:true});until(()=>w.aim===0)}
 step({sprint:true});assert(w.sprint>0);until(()=>w.sprint===0)
 step({inspect:true});assert(w.inspect);until(()=>!w.inspect)
 const options={}
 for(const row of groups(g,W.variantFor(w,g))){
  if(!['optic','muzzle','laser','magazine','support','extra'].includes(row.key)||mod&&row.key==='support')continue
  const v=row.options.find(q=>q.value!==g[row.key]&&validConfig(g,W.variantFor(w,g),{...config(g),[row.key]:q.value}))
  if(v)options[row.key]=v.value
 }
 if(Object.keys(options).length){
  const f=probe(key,hz,options);f.draw()
  f.step({inspect:true});f.phase(f.w.inspect,.5)
  f.step({aim:true});if(feuer)f.until(()=>f.w.aim===1,{aim:true});else assert.equal(f.w.aim,0)
 }
 if(feuer){
  const shot=probe(key,hz)
  shot.until(()=>shot.shots().length,{fire:true})
  assert.equal(shot.shots()[0].id,mod?key:id)
  const event=shot.shots()[0]
  const frame=shot.b.position.clone()
  shot.step({},.032)
  assert(shot.b.position.distanceTo(frame)>.01,key+' Rückstoss')
  assert(shot.w.pulses.some(a=>a.serial===event.serial))
  for(let j=0;j<hz*1.6;j++)shot.step()
  if(['revolver','double','flare','gl','sechser','werfer'].includes(key)){
   shot.step({reload:true});shot.until(()=>!shot.w.reload)
  }
  assert.equal(shot.cases().length,+huelse,key+' Auswurf')
  if(auto){
   const a=probe(key,hz,!mod&&fireModes(id).includes('auto')?{fireMode:'auto'}:{})
   if(id==='lever')a.g.alt=true
   a.until(()=>a.shots().length>=2,{fire:true})
   assert(a.shots()[1].time>a.shots()[0].time)
  }
  for(const n of cap>1?[0,1]:[0]){
   const q=probe(key,hz);q.fill(n)
   const sum=q.count()
   q.step({reload:true});assert(q.w.reload,key+' Ladebeginn')
   q.until(()=>!q.w.reload)
   assert(q.mag()>n&&q.count()===sum,key+' Übergabe')
  }
  for(const delta of [-.001,.001]){
   const q=probe(key,hz);q.fill(0)
   const sum=q.count()
   q.step({reload:true})
   const r=q.w.reload,mark=r.marks.find(m=>id==='bow'?m[1]==='insert':['shell','lock','underInsert','underMag'].includes(m[1]))
   q.step({},mark[0]+delta)
   W.cancelReload(q.w);q.step()
   assert.equal(q.count(),sum,key+' Abbruch')
   assert.equal(q.mag()>0,delta>0,key+' Übergabemarke')
  }
 }
 if(paar){
  const a=probe(key,hz,{akimbo:true})
  for(let j=0;j<2;j++){
   a.step({fire:true});a.step({})
   a.until(()=>a.s.t>=Math.max(a.g.fireAt,a.g.leftFireAt,a.g.nextAt))
  }
  assert.deepEqual(a.shots().map(e=>e.hand),['R','L'],key+' beide Hände')
  a.step({reload:true});a.until(()=>!a.w.reload)
  for(const [h,side] of [['L',-1],['R',1]]){
   const gun=rig.scene.getObjectByName(id+'-'+h)
   assert(gun.visible);nah(lokal(hand(h),gun).distanceTo(new V(3*side,-66,8)),0)
  }
 }
 return [key,...[true,true,feuer,feuer,auto,feuer,feuer,feuer&&cap>1,feuer,true,Object.keys(options).length,true,paar,huelse].map(ok=>ok?'B':'–')]
}
const katalog=[...Object.keys(W.GUNS),...Object.keys(W.VARIANTS),...Object.keys(W.MODULE)]
for(const key of katalog){
 const zeile=arsenal(key,30)
 for(const hz of [60,120])assert.deepEqual(arsenal(key,hz),zeile)
 zeilen.push('| '+zeile.join(' | ')+' |')
}
for(const id of Object.keys(W.GUNS)){
 const t=W.GUNS[id].settle
 for(const u of [0,.25,.5,.75,1])assert(Number.isFinite(recoil(id,t*u)))
 nah(recoil(id,0),0);nah(recoil(id,t),0)
}
if(process.argv.includes('--matrix')){
 console.log('| ID | Z | W | H | V | D | R | L | T | A | I | M | S | P | E |')
 console.log('|---|'+'---|'.repeat(14))
 console.log(zeilen.join('\n'))
}
console.log(katalog.length,'Einträge bei 30/60/120 Hz. Grösster Handversatz bei leerer Serienwaffe pro 1/1000 Ladezeit',JSON.stringify(abstand))
