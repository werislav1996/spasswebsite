import {alt47} from './arsenal63-liste.mjs'
// Echte Waffen mit 120-Hz-Spieluhr. Keine Profil- oder Speicherattrappen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {makeGun,commitConfig,updateWeapons,current,cancelReload,weaponSpec,GUNS,zoom,planConfig,heatAt} from '../weapons.js'
import {config,canPair,groups,fitsSlot,fireModes,waehleTeil} from '../ausruestung.js'
import {setRounds,roundsOf} from '../munition.js'
import {patronen} from '../beute.js'
import {schalldaempfer as alleDaempfer} from '../werkstatt-teile.js'
import {dampedKey} from '../arsenalklang.js'
import {radAktionen} from '../aktionen.js'
import {suppressorSize,suppressorLength} from '../arms-punkte.js'
const dt=1/120
let laden=0
function stand(id){
 const s=newGame(false,'tower'),w=s.w,j=fitsSlot(id,1)?1:0
 s.t=3;s.startGuns=[j?id:'mp',id==='pump'?'lever':'pump'];s.startSide=j?'pistol':id
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=j
 const g=current(w),events=[]
 const tick=(n=1,q={})=>{for(let i=0;i<n;i++){
  s.t+=dt;updateWeapons(s,q,dt,e=>events.push(e))
 }}
 const check=()=>{
  const raw=JSON.stringify(s),r=restore(raw,s.op)
  assert(r,id+' Laden bei '+s.t+' '+JSON.stringify(w.install||w.reload||g))
  assert.deepEqual(current(r.w),g);laden++
  return r
 }
 const ende=(save=false)=>{
  let count=0
  while(w.reload||w.install||w.queuedReload||w.burst||s.t<Math.max(w.ready,g.fireAt,g.leftFireAt,g.nextAt)){
   if(save&&count%11===0)check()
   tick();assert(++count<940,id+' Mechanik läuft nicht aus')
  }
  if(save)check()
 }
 const umbau=(p,save=false)=>{
  const vor=patronen(g)
  assert(commitConfig(w,{...config(g),...p},s.t),id+' '+JSON.stringify(p))
  ende(save)
  assert.equal(patronen(g),vor,id+' Bestand beim Umbau')
 }
 const druck=k=>tick(1,{[k]:true})
 return {s,w,g,tick,check,ende,umbau,druck,events,shots:()=>events.filter(e=>e.type==='shot')}
}
const schalldaempfer=alleDaempfer.filter(id=>alt47.includes(id))
const ids=Object.keys(GUNS).filter(id=>alt47.includes(id))
assert.equal(ids.length,47)
for(const id of ids){
 const r=stand(id),{w,g}=r
 r.check()
 assert.equal(g.mag,GUNS[id].cap)
 for(const key of ['schaft','geklappt','optic','muzzle','barrel','slide','carrier','support','extra','grip','magazine']){
  const row=groups(g).find(q=>q.key===key)
  if(!row)continue
  for(const o of row.options)if(!o.disabled){
   const p=planConfig(w,waehleTeil(g,key,o.value))
   assert(p.ok,id+' '+key+' '+o.value)
   assert.equal(patronen(p.gun),patronen(g))
  }
 }
 if(canPair(id)){
  r.umbau({akimbo:true})
  assert.equal(g.left,g.mag)
  r.check()
  r.umbau({akimbo:false})
 }
 for(const mode of fireModes(id)){
  r.umbau({fireMode:mode})
  const start=r.shots().length
  if(id==='gatling'||id==='flamer')r.tick(70,{fire:true})
  else r.druck('pressed')
  r.tick(100)
  const delta=r.shots().slice(start)
  assert(delta.length,id+' '+mode)
  for(const q of delta)assert(Number.isFinite(q.damage)&&q.range>0)
  r.ende();r.check()
  r.druck('reload');r.ende();r.check()
 }
}
for(const [id,n] of [['vector',2],['b93',3],['famas',3],['g36c',3]]){
 const r=stand(id);r.umbau({fireMode:'burst',akimbo:id==='b93'})
 for(let j=0;j<2;j++){r.druck('pressed');r.tick(90);r.check()}
 assert.equal(r.shots().length,2*n)
 if(id==='b93'){
  assert.deepEqual(r.shots().map(q=>q.hand),['R','R','R','L','L','L'])
  setRounds(r.g,['normal','normal']);r.druck('pressed');r.tick(90)
  assert.equal(r.shots().length,8);assert.equal(r.g.left,12)
 }
}
for(const mode of ['pump','single']){
 const r=stand('spas')
 r.umbau({fireMode:mode})
 r.tick(160,{fire:true});assert.equal(r.shots().length,1)
 assert.equal(r.events.filter(e=>e.action==='pumpBack').length,+(mode==='pump'))
 r.druck('reload');r.ende(true);assert.equal(r.g.mag,6)
}
for(const id of ['g36c','sg550']){
 const r=stand(id),{g,w}=r,reserve=g.reserve-30,erste=g.mag-1
 r.umbau({magazine:'coupled'},true);assert.equal(g.zweitMag,30)
 assert.equal(g.reserve,reserve)
 r.tick(1,{pressed:true});r.ende()
 r.druck('reload');assert.equal(w.reload.kind,'koppeln');r.ende(true)
 assert.deepEqual([g.mag,g.zweitMag,g.reserve],[30,erste,reserve])
 // Zwei ungleiche Restbestände, unterschiedliche Sorten, Abbruch auf beiden Seiten der Rastmarke.
 setRounds(g,Array(7).fill('fire'));g.zweitMag=19
 for(const stop of [25,62]){
  r.druck('koppeln');r.tick(stop);r.check();cancelReload(w);r.check()
  assert.deepEqual([g.mag,g.zweitMag,g.reserve],stop<50?[7,19,reserve]:[19,7,reserve])
 }
 r.druck('koppeln');r.ende(true)
 assert.deepEqual([g.mag,g.zweitMag,g.reserve],[7,19,reserve])
 assert.deepEqual(roundsOf(g),Array(7).fill('fire'))
 r.umbau({magazine:'standard'},true);assert.equal(g.reserve,reserve+19)
 assert(!('zweitMag' in g))
}
{
 const r=stand('mp5')
 r.umbau({schaft:'telescopic',geklappt:true,optic:'hybrid',support:'vertical'})
 r.druck('optik');r.tick(80,{aim:true});assert(zoom(r.w)>2.95)
 const v=config(r.g)
 r.umbau({akimbo:true});r.tick(80,{aim:true});assert.equal(zoom(r.w),1)
 r.umbau({akimbo:false});assert.deepEqual(config(r.g),v)
 assert(radAktionen(r.s).some(x=>x.key==='optik'))
}
{
 const r=stand('revolver')
 r.umbau({muzzle:'suppressor',akimbo:true},true)
 assert.equal(suppressorLength('revolver'),204)
 const size=suppressorSize('revolver');assert.equal(size.height/2+size.offsetY,16)
 r.umbau({muzzle:'standard'});assert(!r.g.silencer)
}
assert.equal(schalldaempfer.length,33)
for(const id of ids){
 const r=stand(id),{g,w}=r
 assert(!groups(g).some(o=>o.key==='daempfer'))
 assert(!Object.hasOwn(config(g),'daempfer'))
 const option=groups(g).find(o=>o.key==='muzzle')?.options.find(o=>o.value==='suppressor'&&!o.disabled)
 assert.equal(!!option,schalldaempfer.includes(id),id)
 if(!option)continue
 const basis=weaponSpec(w,g).reach
 r.umbau({muzzle:'suppressor'});r.check()
 assert(Math.abs(weaponSpec(w,g).reach-basis-suppressorLength(id)/1000)<1e-8,id)
 assert(dampedKey(id),id)
 r.druck('pressed');r.tick(40)
 const shot=r.shots()[0]
 assert(shot?.silent&&shot.silencer&&shot.action==='silenced',id)
 r.ende();r.umbau({muzzle:'standard'});r.check()
 assert.equal(weaponSpec(w,g).reach,basis,id)
}
{
 const r=stand('sechser');r.g.chamberLoads[1]='gas'
 r.druck('alt');r.tick(35);assert.equal(r.g.chamber,1);assert.equal(r.g.mag,6);assert(!r.shots().length)
 r.check();r.druck('pressed');assert.equal(r.shots()[0].load,'gas');assert.equal(r.g.mag,5)
}
{
 const r=stand('vss');r.umbau({optic:'scope'});r.druck('optik');r.tick(85,{aim:true});assert.equal(zoom(r.w),5)
 r.druck('alt');r.tick(40);assert.equal(r.g.fireMode,'auto');r.druck('pressed')
 assert(r.shots()[0].silent);assert.equal(r.g.zoom,1)
}
{
 const r=stand('mg42')
 r.tick(287,{fire:true});assert(heatAt(r.g,r.s.t)>.85);assert(r.shots().length<47)
 const n=r.shots().length;r.tick(55,{fire:true});assert.equal(r.shots().length,n)
 r.tick(180);r.check();assert(heatAt(r.g,r.s.t)<.8)
}
console.log(ids.length,'Profile geprüft,',laden,'Ladeproben, Salven, SPAS, Koppelmagazine, Optik, Kammern und Hitze.')
