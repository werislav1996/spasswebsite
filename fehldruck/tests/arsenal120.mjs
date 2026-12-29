import assert from 'node:assert/strict'
import {kennung,folge} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {lesen} from '../swiss-lauf.js'
import {waffenAktion} from '../aktionen.js'
import {newGame,step} from '../mission.js'
import {shot,fly} from '../combat.js'
import {makeGun,current,updateWeapons} from '../weapons.js'
import {fitsSlot,config,validConfig} from '../ausruestung.js'
import {validProjectiles} from '../flugbahn.js'
import {setRounds,loadTypes} from '../munition.js'
import {restore} from '../save.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {neu120} from '../arsenal120.js'
import {sensor,lenke} from '../spezial120.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {alle112} from './arsenal112-liste.mjs'
const ids='corner compound tvrocket sticky throwing blade saw mortar'.split(' ')
assert.deepEqual(neu120,ids)
assert.deepEqual(modelle.slice(112,120),ids)
assert.deepEqual(modelle.slice(0,112).sort(),[...alle112].sort())
assert.deepEqual(treffer('Spezial 8'),ids)
function spiel(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'mp':id,'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w),alle=[],emit=a=>alle.push(a)
 function tick(i={},n=1){
  for(let j=0;j<n;j++){
   s.t+=1/120;s.uiTime=s.t
   updateWeapons(s,j?{fire:i.fire,aim:i.aim}:i,1/120,e=>e.type==='shot'?shot(s,e,emit):emit(e))
   fly(s,1/120,emit)
  }
 }
 function pruefen(){
  const art=id+' '+g.selected+' '+s.t+' '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),'Waffe '+art)
  assert(pruefeMontage(s),'Montage '+art)
  assert(validProjectiles(s),'Flug '+art)
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,'Kontrollpunkt '+art)
  assert.deepEqual(current(kopie.w),g)
 }
 return {s,w,g,alle,tick,pruefen}
}
for(const id of ids){
 assert(validConfig({id},null,config({id})))
 for(const k of [true,false,'frei','kitmodern','kittaktik']){
  const mods={[id]:entwurf(id,null,k)}
  assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods)
 }
 for(const load of loadTypes(id)){
  const {s,w,g,alle,tick,pruefen}=spiel(id)
  pruefen()
  if(load!=='normal'){
   g.selected=load
   setRounds(g,[load])
   g.stock[load]--
  }
  s.p.pitch=-.12
  tick({fire:true,pressed:true},id==='compound'?62:id==='saw'?38:1)
  if(id==='compound')assert.equal(g.mag,1)
  tick()
  assert.equal(alle.filter(e=>e.type==='shot').length,1,id+' '+load)
  if(id==='tvrocket'){
   assert(sensor(s))
   const q=sensor(s)
   lenke(s,{dx:.09,dy:.05})
   assert(sensor(s).yaw>q.yaw)
  }
  pruefen()
  tick({},165)
  pruefen()
  if(id==='sticky'){
   assert.equal(s.haft120?.length,1)
   tick({alt:true})
   assert.equal(s.haft120.length,0)
  }
  tick({reload:true},35)
  pruefen()
  tick({},395)
  assert(g.mag>0,'Nachladen '+id+' '+load)
  pruefen()
 }
 console.log(id,loadTypes(id).length,'Ladungen')
}
{
 const {s,w,g,tick,alle}=spiel('compound')
 tick({fire:true},31);tick({cancel:true});tick()
 assert.equal(g.mag,1)
 assert(!alle.some(e=>e.type==='shot'))
}
for(const id of ['throwing','blade']){
 const {w,g,tick}=spiel(id),n=g.mag
 tick({alt:true},22)
 assert(w.hieb120&&w.kontakt120===w.hieb120)
 assert.equal(g.mag,n)
}
{
 const {s,w,tick}=spiel('corner')
 tick({alt:true},34);assert.equal(w.winkel120,1)
 tick({alt:true},34);assert.equal(w.winkel120,2)
 tick({alt:true},34);assert.equal(w.winkel120,0)
}
// Führung in der echten Missionsschleife und Freigabe per Touch-Aktion.
{
 const {s}=spiel('tvrocket')
 s.mode='play'
 step(s,{pressed:true,fire:true},1/120)
 const p=sensor(s),yaw=s.p.yaw
 assert.equal(p.art,'tv')
 step(s,{dx:.07,dy:.04},1/120)
 assert(sensor(s).yaw>p.yaw&&sensor(s).pitch>p.pitch)
 assert.equal(s.p.yaw,yaw)
 const a=waffenAktion(s)
 assert.equal(a.key,'alt')
 assert(!a.locked)
 step(s,{[a.key]:true},1/120)
 assert(!sensor(s))
 assert(s.projectiles.some(q=>q.item==='tvrocket'&&q.frei))
}
{
 const {tick,w,g,alle}=spiel('saw'),vor=g.mag
 tick({alt:true},88)
 assert(w.motor120&&alle.some(e=>e.action==='idle'))
 assert.equal(g.mag,vor)
 tick({fire:true,pressed:true},10)
 assert(g.mag<vor)
}
{
 const {s,tick,alle}=spiel('corner')
 tick({alt:true},36)
 tick({pressed:true,fire:true})
 assert(!alle.some(e=>e.type==='shot'))
 tick({aim:true},70)
 assert.equal(sensor(s)?.art,'ecke')
 tick({aim:true,pressed:true,fire:true})
 assert(alle.some(e=>e.type==='shot'&&e.yaw<-.8))
}
{
 const funde=[]
 for(const n of folge){
  const op=kennung(n),alt=newGame(false,op),m=karte(op)
  alt.difficulty='normal'
  const neu=m.auslagen.filter(f=>f.ausgabe===6)
  for(const f of m.auslagen.filter(f=>f.ausgabe>5))delete alt.items[f.id]
  alt.sw.auslagen=5
  const jetzt=lesen(JSON.stringify(alt))
  assert.equal(jetzt?.sw.auslagen,10,op)
  for(const [k,g] of Object.entries(alt.items))assert.deepEqual(jetzt.items[k],g)
  for(const f of neu){
   assert.equal(jetzt.items[f.id].id,f.waffe)
   funde.push(f.waffe)
  }
  assert.deepEqual(lesen(JSON.stringify(jetzt))?.items,jetzt.items)
 }
 assert.deepEqual(funde.sort(),ids.slice().sort())
}
console.log('Arsenal 120 · Modelle, Profile, Flug, Eingabe und Speicherstände geprüft')
