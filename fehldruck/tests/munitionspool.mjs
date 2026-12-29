// Gemeinsamer Vorrat vom Werkstattprofil bis zum laufenden Einsatz.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {restore} from '../save.js'
import {GUNS,makeGun,createWeapons,current,applyDefault,drain,cartridge,commitConfig,cancelReload,
 maxReserve,freieReserve,transfer,updateWeapons} from '../weapons.js'
import {config,fitsSlot} from '../ausruestung.js'
import {takesLoad,loadTypes,reserveOf,validAmmo,setRounds} from '../munition.js'
import {patronen} from '../beute.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {modulVorrat138} from '../arsenal138.js'
import {sperre} from '../montage.js'
import {waffenklassen} from '../werkstatt-klassen.js'
import {fresh} from '../progress.js'
import {saveProfiles} from '../werkstatt-profil.js'
import {lesen as swissLesen} from '../swiss-lauf.js'

const einsatz=newGame(false,'tower')
let varianten=0,wechseltests=0
for(const id of Object.keys(GUNS)){
 if(!takesLoad(id))continue
 const basis=makeGun(id)
 for(const load of loadTypes(id)){
  const g=makeGun(id),w=createWeapons()
  w.mods={[id]:{config:config(g),load,variant:''}}
  applyDefault(w,g)
  const fall=id+' / '+load
  assert.equal(g.selected,load,fall)
  assert.equal(g.mag,basis.mag,fall)
  assert.equal(reserveOf(g),basis.reserve,fall)
  assert.equal(patronen(g),patronen(basis),fall)
  assert(validAmmo(g,null),fall)
  varianten++
  // Der historische Fund „dual“ wird beim Aufheben zur normalen Pistole.
  if(id==='dual'||load==='normal')continue
  for(const reserve of [0,maxReserve(id)]){
   const probe=einsatz.w=createWeapons(),exemplar=makeGun(id)
   probe.slot=fitsSlot(id,0)?0:1
   probe.slots[probe.slot]=exemplar
   exemplar.reserve=reserve
   einsatz.t=einsatz.uiTime=3
   const vorher=patronen(exemplar)
   assert(commitConfig(probe,config(exemplar),einsatz.t,()=>{},load),fall)
   for(let j=0;j<20&&probe.reload;j++){
    einsatz.t+=.5;einsatz.uiTime=einsatz.t
    updateWeapons(einsatz,{},.5)
   }
   assert(!probe.reload,fall)
   assert.equal(cartridge(probe),load,fall)
   assert.equal(exemplar.reserve,reserve,fall)
   assert.equal(patronen(exemplar),vorher,fall)
   assert(validAmmo(exemplar,null),fall)
   wechseltests++
  }
 }
}

// Klassen teilen nur die Tragegrenze. Einen Fund bis zur letzten freien
// Patrone ausschöpfen, danach den vollen Stand mit dem Magazin sichern.
const grenzen={pistolen:200,revolver:200,mp:350,gewehre:400,dmr:150,sniper:150,
 flinten:150,lmg:600,mg:750,werfer:40}
const abweichend={calico:250,corner:200,tomahawk:200,flamer:600,nail:300,saw:800,
 gletscher:600,gaemse:30,hornisse:30,murmeltier:30,alpenblick:30,bar:0}
const dt=1/120
let geprueft=0
for(const {key,ids} of waffenklassen)for(const id of ids){
 const limit=abweichend[id]??grenzen[key]??(key==='spezial'?100:200)
 assert.equal(maxReserve(id),limit,id)
 const {s,w,g,lesen}=probe(id)
 assert.equal(freieReserve(w,g),0,id)
 if(limit){
  const quelle=makeGun(id),vorher=patronen(quelle)
  g.reserve--
  assert.equal(transfer(w,g,quelle),1,id)
  assert.equal(transfer(w,g,quelle),0,id)
  assert.equal(patronen(quelle),vorher-1,id)
  assert.equal(reserveOf(g),limit,id)
 }
 lesen()
 g.reserve++
 assert(!restore(JSON.stringify(s),s.op),id+' über Grenze')
 geprueft++
}
assert.equal(geprueft,142)
{
 const {w,g,lesen}=probe('bow')
 g.altReserve=21
 g.reserve=21
 lesen()
 assert.equal(freieReserve(w,g),maxReserve('bow')-21)
 g.reserve=maxReserve('bow')
 lesen()
}
console.log(geprueft,'Tragegrenzen mit Beute und Kontrollpunkten geprüft.')

function probe(id){
 const s=newGame(false,'tower'),w=s.w
 s.difficulty='normal';s.t=s.uiTime=3
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'lever':id,id==='pump'?'akm':'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w)
 g.reserve=maxReserve(id)
 function lesen(){
  const q=restore(JSON.stringify(s),s.op)
  assert(q,id+' bei '+s.t)
  assert.deepEqual(current(q.w),g)
  assert.deepEqual(q.w.install,w.install)
  assert.deepEqual(q.w.reload,w.reload)
 }
 function wechsel(k,c=config(g)){
  assert(commitConfig(w,c,s.t,()=>{},k),id+' → '+k)
  lesen()
 }
 function fertig(){
  for(let i=0;i<1200&&(w.install||w.reload);i++){
   const mark=w.reload?.at,lock=w.install?.locked
   s.t+=dt;s.uiTime=s.t;updateWeapons(s,{},dt)
   if(w.reload?.at!==mark||w.install?.locked!==lock)lesen()
  }
  assert(!w.install&&!w.reload)
 }
 return {s,w,g,lesen,wechsel,fertig}
}

for(const id of ['pistol','mp','double','pump','murmeltier']){
 const {g,w,wechsel,fertig}=probe(id)
 const vorher=patronen(g)
 wechsel('explosive');assert(w.reload);fertig()
 assert.equal(cartridge(w),'explosive',id)
 assert.equal(patronen(g),vorher)
 assert.equal(g.reserve,maxReserve(id))
 g.reserve=0
 wechsel('normal');fertig()
 assert.equal(cartridge(w),'normal',id)
 assert.equal(g.reserve,0)
 setRounds(g,[])
 wechsel('explosive');fertig()
 assert.equal(patronen(g),0,id)
}
{
 const {g,wechsel,fertig}=probe('lemat')
 g.reserve=0;g.schrotReserve=3;setRounds(g,[])
 const vorher=patronen(g)
 wechsel('hard');fertig()
 assert.equal(g.mag,3)
 assert.equal(reserveOf(g),0)
 assert.equal(patronen(g),vorher)
}
{
 const {g,w,wechsel,fertig}=probe('mp')
 g.reserve=0;g.stock.explosive=3;setRounds(g,[])
 wechsel('fire');fertig()
 assert.equal(g.mag,3);assert.equal(cartridge(w),'fire')
 assert.equal(reserveOf(g),0)
 assert.equal(drain(g,2),2)
 assert.equal(patronen(g),1)
}
{
 const {g,s,wechsel,fertig,lesen}=probe('murmeltier')
 g.geraet142={rest:{normal:79,emp:9,explosive:8},schaden:0,kamera:100,antrieb:100,verbraucht:8}
 lesen()
 assert.equal(modulVorrat138(g,'normal'),71)
 wechsel('explosive');fertig()
 step(s,{fire:true,pressed:true},dt)
 assert.equal(s.boden138.vorrat,7)
 assert.equal(g.geraet142.munition,71)
 lesen()
}
{
 const {s,w,g,wechsel,fertig,lesen}=probe('murmeltier')
 g.geraet142={munition:79,schaden:15,kamera:91,antrieb:93,verbraucht:14}
 const alt=structuredClone(g.geraet142)
 wechsel('explosive');cancelReload(w)
 assert.equal(cartridge(w),'normal')
 wechsel('explosive');assert(w.reload);fertig()
 assert.equal(cartridge(w),'explosive')
 wechsel('normal');fertig()
 const kit=entwurf('murmeltier',null,'kittaktik')
 wechsel(kit.load,kit.config);assert(w.install);fertig()
 assert.deepEqual(config(g),kit.config)
 assert.deepEqual(g.geraet142,alt)
 assert.equal(g.reserve,maxReserve(g.id))
 assert.equal(modulVorrat138(g,'explosive'),7)
 const feuer={pressed:true,fire:true},tick=(i={},n=1)=>{while(n--)step(s,i,dt)}
 tick(feuer);tick({},36)
 const d=s.boden138
 assert.equal(d.load,'explosive');assert.equal(d.vorrat,7)
 assert.equal(d.hp,135);assert.equal(d.limit,105);assert.equal(d.verbraucht142,14)
 assert.match(sperre(s),/zurückrufen/);lesen()
 tick(feuer);tick({reload:true});tick({},180)
 assert(!s.boden138);lesen()
 assert.equal(g.geraet142.munition,69)
 wechsel('normal');fertig()
 tick(feuer);assert.equal(s.boden138.vorrat,69)
 lesen()
}
{
 // Auch eine neu ausgelegte Raupe übernimmt das gespeicherte Profil. Beim
 // Laden gilt anschliessend das konkrete Exemplar des Kontrollpunkts.
 const daten=new Map()
 globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
 const kit=entwurf('murmeltier',null,'kittaktik')
 assert(saveProfiles({murmeltier:kit}))
 const s=fresh('swiss03'),g=Object.values(s.items).find(q=>q?.id==='murmeltier')
 assert(g)
 assert.deepEqual(config(g),kit.config)
 assert.equal(g.reserve,0)
 assert.equal(g.rounds[0],'explosive')
 assert(saveProfiles({murmeltier:entwurf('murmeltier',null,'kitmodern')}))
 const kopie=swissLesen(JSON.stringify(s))
 assert.deepEqual(kopie?.items,s.items)
 delete globalThis.localStorage
}
console.log(varianten,'Ladungen,',wechseltests,'Wechsel bei voller und leerer Reserve, alte Vorräte, Modulwechsel, Abbruch, Werkstatt-Kit und Rückruf geprüft.')
