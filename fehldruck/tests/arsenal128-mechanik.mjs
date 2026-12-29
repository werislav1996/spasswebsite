import assert from 'node:assert/strict'
import {neu128} from '../arsenal128.js'
import {kammern128,seiten128} from '../mechanik128.js'
import {makeGun,applyDefault,current,updateWeapons,commitConfig,weaponSpec,planGun,transfer,cartridge} from '../weapons.js'
import {canPair,capacity,config,fitsSlot} from '../ausruestung.js'
import {loadTypes,roundsOf,reserveOf,validAmmo,setRounds,initialAmmo} from '../munition.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {radSeiten} from '../controls.js'
import {waffenAktion} from '../aktionen.js'

let stände=0
function probe(id){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 s.t=2
 function tick(i={},dt=1/120){
  s.t+=dt;updateWeapons(s,i,dt,e=>events.push(e))
 }
 const typ=k=>events.filter(e=>e.type===k)
 function lesen(){
  const ort=id+' bei '+s.t+' / '+w.reload?.at
  assert(pruefeWaffe(g,s,w.slot),ort+' Exemplar')
  assert(pruefeMontage(s),ort+' Montage')
  const q=restore(JSON.stringify(s),s.op)
  assert(q,ort+' Speicherstand')
  assert.deepEqual(current(q.w),g);assert.deepEqual(q.w.reload,w.reload)
  stände++
 }
 function laden(){
  if(!w.reload)tick({reload:true})
  const r=w.reload
  assert(r,id+' Ladebeginn')
  lesen()
  for(const [zeit] of r.marks){
   tick({},Math.max(0,r.start+zeit+.000001-s.t))
   lesen()
  }
  assert(!w.reload)
  return r
 }
 function umbau(c,load){
  assert(commitConfig(w,{...config(g),...c},s.t,undefined,load),id+' Umbau')
  if(w.install){
   const d=w.install.duration
   lesen();tick({},d*.75);lesen();tick({},d*.25+.001)
  }
  lesen()
 }
 return {s,g,w,typ,tick,lesen,laden,umbau}
}
const belegung=g=>Object.fromEntries(loadTypes(g.id).map(k=>[k,reserveOf(g,k)+[...roundsOf(g),...roundsOf(g,true)].filter(q=>q===k).length]))
const feuer={pressed:true,fire:true}
const beide={...feuer,links:true,rechts:true}
for(const id of neu128){
 assert.equal(radSeiten.flatMap(([,liste])=>liste).filter(v=>v===id).length,1)
 for(const k of loadTypes(id)){
  const {s,g,tick,typ,lesen}=probe(id)
  initialAmmo(g,k);lesen()
  const start=g.mag
  tick(feuer)
  const schuss=typ('shot')
  assert(schuss.length,id+' '+k+' Schuss')
  assert(schuss.every(e=>e.load===k&&e.damage>0&&e.range>0&&e.pellets>=1))
  assert.equal(g.mag,start-schuss.length,id+' Verbrauch '+k)
  assert(pruefeWaffe(g,s))
 }
 for(const akimbo of canPair(id)?[false,true]:[false]){
  const {w,g,s,tick,typ,laden,lesen,umbau}=probe(id)
  if(akimbo){
   umbau({akimbo:true})
   tick({optik:true});tick({},.2)
   assert(g.handwahl)
   assert.equal(g.left,g.mag)
  }
  const start=g.mag+g.left
  tick(akimbo?beide:feuer)
  lesen()
  const n=(id==='af2011'?2:1)*(akimbo?2:1)
  assert.equal(typ('shot').length,n,id)
  assert.equal(g.mag+g.left,start-n)
  if(akimbo)assert.deepEqual([...new Set(typ('shot').map(e=>e.hand))],['L','R'])
  if(id==='af2011')assert.equal(new Set(typ('shot').map(q=>q.origin.x)).size,n)
  tick({},1.1)
  const stand=belegung(g)
  laden()
  assert.deepEqual(belegung(g),stand)
  assert.equal(g.mag+g.left,start)
  assert.equal(typ('case').length,id==='luchs'?0:n)
  assert(pruefeMontage(s))
  if(id==='luchs'){
   const a=weaponSpec(w)
   tick({alt:true});tick({},.2)
   assert(weaponSpec(w).rate<a.rate)
   assert.deepEqual(typ('mechanic').slice(0,2).map(e=>e.action),['lever','lock'])
  }
 }
}
{
 const {g,w,tick,typ,lesen,laden}=probe('nitro')
 tick({alt:true});tick({},.23);tick(feuer)
 assert.equal(g.spent,2);assert.equal(w.pulses.at(-1).lauf,2)
 const [a,b]=typ('shot')
 assert.equal(a.serialPair,b.serialPair);assert.notEqual(a.serial,b.serial)
 assert(a.origin.x!==b.origin.x);assert(!a.zweit128&&b.zweit128)
 lesen();tick({},1)
 const r=laden()
 assert.deepEqual(r.marks.filter(m=>m[1]==='shell').map(m=>m[3]),[1,0])
 assert.deepEqual(typ('case').map(e=>e.lauf),[0,1])
}
{
 const {g,w,tick,typ,lesen,umbau,laden}=probe('rsh12')
 umbau({akimbo:true,zubehoer:'speedloader'})
 const spread=weaponSpec(w).spread
 tick({alt:true});tick({},.3)
 assert(g.alt);assert(weaponSpec(w).spread<spread*.5)
 tick(feuer);lesen();assert(!g.alt&&w.pulses.at(-1).cocked)
 tick({},.6);tick(feuer);assert(!w.pulses.at(-1).cocked)
 tick({},.6)
 assert.equal(typ('shot')[0].action,'cocked')
 assert(laden().duration<4)
}
{
 const {g,w,tick,typ,lesen,umbau,laden,s}=probe('judge')
 const start=belegung(g)
 const c={kammer1:'hard',kammer2:'buck',kammer3:'slug',kammer4:'explosive',kammer5:'dragon'}
 umbau(c);laden()
 assert.deepEqual(kammern128(g),Object.values(c))
 assert.deepEqual(belegung(g),start)
 assert.equal(waffenAktion(s).text,'Kammer')
 tick({alt:true});tick({},.22)
 assert.equal(cartridge(w),'buck')
 tick(feuer);lesen()
 assert.equal(typ('shot')[0].pellets,7)
 assert.deepEqual(kammern128(g),['hard',null,'slug','explosive','dragon'])
 tick({},.4);tick(feuer);tick({},.5)
 assert.equal(typ('shot')[1].pellets,1)
 assert.equal(g.chamber128,3)
 assert(!validAmmo({...g,live128:31}))
 assert(!validAmmo({...g,chamber128:2}))
 laden()
 assert.deepEqual(kammern128(g),Object.values(c))
 assert.equal(cartridge(w),'explosive')
}
{
 const {g,w,umbau,tick,typ,laden,lesen}=probe('snake')
 const start=belegung(g)
 umbau({links:'tracer',rechts:'match'});laden()
 assert.deepEqual(belegung(g),start)
 assert.deepEqual(seiten128(g),[{n:30,load:'tracer'},{n:30,load:'match'}])
 tick(feuer);tick({},.2)
 assert.equal(cartridge(w),'match')
 tick({alt:true});tick({},.2);tick(feuer)
 assert.deepEqual(typ('shot').map(e=>[e.lauf,e.load,!!e.zweit128]),[[0,'tracer',false],[1,'match',false],[0,'tracer',true]])
 assert.equal(w.pulses.at(-1).lauf,2)
 tick({},.2)
 assert.deepEqual(typ('case').map(e=>e.lauf),[0,1,0])
 lesen()
 assert(!validAmmo({...g,links128:30}))
 tick({alt:true});tick({},.2)
 assert.equal(g.fireMode,'auto')
 tick(feuer);tick({fire:true},.1);tick({},.2)
 assert.deepEqual(typ('shot').slice(-2).map(e=>e.lauf),[0,1])
 tick({alt:true});tick({},.2)
 assert.equal(g.fireMode,'dualauto')
 const n=g.mag;tick(feuer);tick({fire:true},.13);tick({},.2);assert.equal(g.mag,n-4)
 tick({alt:true});tick({},.2)
 assert.equal(g.fireMode,'burst')
 tick(feuer);tick({},.13);tick({},.13);tick({},.4)
 assert.equal(g.mag,n-10)
 laden()
 umbau({links:'normal'})
 assert.deepEqual(w.reload.seiten128,[0]);laden()
 assert.deepEqual(seiten128(g),[{n:30,load:'normal'},{n:30,load:'match'}])
 const d=makeGun('snake');d.reserve=0
 transfer(w,d,g);assert(validAmmo(g))
}
{
 const {g,w,tick,umbau,laden}=probe('axe')
 umbau({akimbo:true,magazine:'long',zubehoer:'spin'})
 setRounds(g,[]);setRounds(g,[],true);g.reserve=14
 laden()
 assert.equal(g.mag,7);assert.equal(g.left,7)
 tick(feuer);tick({},1);tick({reload:true});tick(feuer)
 assert(!w.reload)
}
{
 const {g,w,tick,typ,laden}=probe('snake')
 tick(feuer);tick({},.22);tick({reload:true});tick({reload:true},.06)
 assert.equal(w.reload.fast,true)
 assert.deepEqual(w.reload.seiten128,[0])
 laden()
 assert.deepEqual(typ('spentMag').map(e=>[e.lauf,e.remaining]),[[0,29]])
 assert.equal(g.reserve,90)
 assert.equal(g.mag,60)
}
{
 const {g,w,tick,typ,umbau}=probe('snake')
 umbau({fireMode:'burst'})
 setRounds(g,['tracer','normal'])
 tick(feuer);tick({},.5)
 assert.equal(typ('shot').length,2)
 assert.equal(w.burst,0);assert(!w.reload)
}
for(const id of ['judge','snake']){
 const c=id==='judge'?{kammer2:'buck',kammer3:'slug'}:{links:'match',rechts:'tracer'}
 const w={mods:{[id]:{config:{...config({id}),...c}}}}
 const g=applyDefault(w,makeGun(id))
 assert(validAmmo(g))
 if(id==='snake'){
  assert.equal(seiten128(g)[0].load,'match')
  const gross=planGun(g,null,{...config(g),magazine:'long'})
  assert(gross.ok&&capacity(gross.gun)===90)
 }else assert.equal(kammern128(g)[1],'buck')
}
{
 // Bei knappem Sondervorrat nicht die ganze Ladung rechts einlegen.
 const {g,w,tick,lesen}=probe('axe')
 w.mods={axe:{load:'dragon',config:{...config(g),akimbo:true,zubehoer:'spin'}}}
 applyDefault(w,g);tick();tick({},1)
 assert(g.left&&g.mag);assert.equal(g.left,g.mag);lesen()
}
console.log('Arsenal 128 · Schussfolgen, Einsetzen, Kammern, Vorräte und '+stände+' Speicherstände geprüft')
