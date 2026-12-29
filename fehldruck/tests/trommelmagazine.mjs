import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {config,capacity,groups,fitsSlot,canPair,teileAusWaffe} from '../ausruestung.js'
import {current,makeGun,updateWeapons,weaponSpec,hauptSpec,planConfig,commitConfig,maxReserve,cancelReload,applyDefault} from '../weapons.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {roundsOf,validAmmo} from '../munition.js'
const dt=1/120
const daten={pistol:[12,17,32],compact:[9,12,24],eagle:[7,9,15],mp:[30,40,60],mp5:[30,40,50],uzi:[32,40,50],carbine:[20,30,60],sg550:[20,30,60],akm:[30,40,75]}
function stand(id){
 const s=newGame(false,'tower'),w=s.w,seite=!fitsSlot(id,1),shots=[]
 s.startGuns=[seite?'mp':id,'lever'];s.startSide=seite?id:'pistol'
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=seite?0:1;s.t=5
 const g=current(w)
 function tick(i={},n=1){
  while(n--){s.t+=dt;updateWeapons(s,i,dt,a=>{if(a.type==='shot')shots.push(a)})}
 }
 function bis(f){for(let j=0;j<1000&&!f();j++)tick();assert(f(),String(f))}
 const fertig=()=>bis(()=>!w.install&&!w.reload&&!w.queuedReload&&!w.switchUnder&&s.t>=w.ready)
 const probe=()=>{
  const v=restore(JSON.stringify(s),s.op)
  assert(v,id+' '+JSON.stringify(w.reload||w.install||g))
  assert.deepEqual(current(v.w),g)
  return v
 }
 const um=c=>{
  const cfg={...config(g),...c},vor=structuredClone(w)
  assert(planConfig(w,cfg).ok)
  assert.deepEqual(vor,w)
  assert(commitConfig(w,cfg,s.t));tick()
  if(w.install){probe();bis(()=>w.install.locked);probe()}
  fertig()
 }
 return {s,w,g,tick,bis,um,fertig,probe,shots}
}
let schusszahl=0
for(const [id,mag] of Object.entries(daten)){
 let vor
 for(const [j,magazine] of ['standard','long','drum'].entries()){
  const {g,w,s,tick,um,probe,fertig,shots}=stand(id)
  const row=groups(g).find(q=>q.key==='magazine')
  const weitere={mp:['twin','curve','stick','clear'],mp5:['twin','curve','stick','clear'],
   uzi:['twin','stick'],carbine:['curve','clear','compactDrum'],sg550:['clear','coupled','twin','curve'],akm:['twin','curve','clear']}
  assert.deepEqual(row.options.map(o=>o.value),['standard','long','drum',...(weitere[id]??['stick','clear'])])
  assert(row.options[j].label.endsWith(' · '+mag[j]))
  const basis=weaponSpec(w)
  um({magazine});assert.equal(capacity(g),mag[j])
  const spec=weaponSpec(w)
  assert.equal(spec.cap,mag[j])
  assert.equal(spec.rate,basis.rate);assert.equal(spec.damage,basis.damage);assert.equal(spec.spread,basis.spread)
  if(vor)assert(spec.ads>vor.ads&&spec.tactical>vor.tactical&&spec.empty>vor.empty)
  if(j===2){
   const [a,b]=['pistol','compact','eagle'].includes(id)?[1.12,1.25]:canPair(id)?[1.14,1.27]:[1.16,1.30]
   assert.equal(spec.ads,basis.ads*a);assert.equal(spec.empty,basis.empty*b)
  }
  vor=spec
  g.mag=0;g.reserve=mag[j]
  tick({reload:true});assert.equal(w.reload.duration,spec.empty);tick({},50);probe()
  fertig();probe();assert.deepEqual([g.mag,g.reserve],[mag[j],0])
  for(let n=0;n<mag[j];n++){
   tick({fire:true,pressed:true});tick({},Math.ceil(spec.rate/dt)+1)
   assert.equal(g.mag,mag[j]-n-1,id)
  }
  assert.equal(shots.length,mag[j]);tick({fire:true},70);assert.equal(shots.length,mag[j]);probe()
  schusszahl+=shots.length
  const mods=decodeProfiles({version:5,mods:{[id]:{config:teileAusWaffe(g)}}})
  assert(mods)
  const neu=applyDefault({mods},makeGun(id))
  assert.equal(neu.mag,mag[0]);assert.equal(capacity(neu),mag[j])
  assert(validAmmo(neu));assert.equal(neu.magazine,magazine)
 }
 if(!canPair(id))continue
 for(const leer of ['beide','links','rechts']){
  const {w,g,um,probe,tick,fertig}=stand(id)
  um({magazine:'drum',akimbo:true,muzzle:'suppressor'})
  g.mag=leer==='links'?mag[2]:0;g.left=leer==='rechts'?mag[2]:0;g.reserve=mag[2]+2
  tick({reload:true})
  assert.deepEqual(w.reload.hands,leer==='beide'?['R','L']:leer==='links'?['L']:['R'])
  probe();fertig();probe()
  assert.equal(g.mag,mag[2]);assert.equal(g.left,leer==='beide'?2:mag[2])
 }
}
{
 const {g,w,um,tick,fertig,probe}=stand('sg550')
 g.mag=11;g.reserve=60
 um({magazine:'drum'});assert.deepEqual([g.mag,g.reserve],[11,60])
 tick({reload:true});fertig();probe();assert.deepEqual([g.mag,g.reserve],[60,11])
 um({magazine:'standard'});assert.deepEqual([g.mag,g.reserve],[20,51]);probe()
 um({magazine:'drum'});g.mag=60;g.reserve=maxReserve(g.id)
 const before=structuredClone(w),plan=planConfig(w,{...config(g),magazine:'standard'})
 assert(!plan.ok);assert.match(plan.reason,/40 freie/);assert.deepEqual(before,w)
}
for(const nach of [false,true,'fertig','spezial']){
 const {w,g,um,tick,bis,fertig,probe}=stand('pistol')
 um({magazine:'drum',akimbo:true});g.mag=g.left=0;g.reserve=40
 if(nach==='spezial'){g.selected='fire';g.stock.fire=3}
 tick({reload:true})
 const mark=w.reload.start+w.reload.marks.find(m=>m[1]==='lock')[0]
 bis(()=>sicher(w,mark))
 function sicher(w,mark){return w.reload.start+w.reload.marks[w.reload.at][0]===mark}
 if(nach)bis(()=>g.mag!==0)
 const v=probe()
 if(typeof nach==='boolean'){
  cancelReload(v.w);cancelReload(w)
  assert.deepEqual([g.mag,g.left,g.reserve],nach?[32,0,8]:[0,0,40])
 }else{
  fertig()
  for(let i=0;i<700&&v.w.reload;i++){v.t+=dt;updateWeapons(v,{},dt)}
  if(nach==='spezial'){
   assert.deepEqual(roundsOf(g),Array(32).fill('fire'))
   assert.deepEqual(roundsOf(g,true),Array(11).fill('fire'))
   assert.equal(g.stock.fire+g.reserve,0)
  }
  else assert.deepEqual([g.mag,g.left,g.reserve],[32,8,0])
 }
 assert.deepEqual(current(v.w),g)
}
for(const id of ['carbine','sg550','akm'])for(const support of ['werfer','repetier','automatik']){
 const {w,g,um,tick,fertig,probe}=stand(id)
 um({magazine:'drum',support})
 tick({under:true});fertig()
 assert.equal(hauptSpec(w,g).cap,daten[id][2])
 const main=[g.mag,g.reserve];tick({reload:true});fertig();probe()
 assert.deepEqual([g.mag,g.reserve],main)
 const unten=structuredClone([g.under,w.underStock])
 um({magazine:'long'});assert.deepEqual([g.under,w.underStock],unten)
 tick({under:true});fertig();tick({reload:true});fertig()
 assert.equal(g.mag,daten[id][1]);assert.deepEqual(g.under.rounds,unten[0].rounds)
}
for(const id of ['rotation','revolver','pump','sechser']){
 const {s,g,um,probe}=stand(id)
 if(id==='rotation')for(const [magazine,n] of [['box',8],['standard',12],['long',20]]){
  um({magazine});probe();assert.equal(capacity(g),n)
 }
 if(id==='revolver'){um({extra:'speedloader',muzzle:'suppressor'});probe()}
 g.magazine='drum'
 assert.equal(restore(JSON.stringify(s),s.op),null)
}
console.log('27 Magazine,',schusszahl,'Schüsse, 18 Akimbo-Zustände, 9 Unterlaufkombinationen. SG 550 11/60 → 60/11 → 20/51, Korrex 32 + 8.')
