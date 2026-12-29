// Werkbank, Schiessstand und Einsatz müssen dasselbe Modell behalten.
import assert from 'node:assert/strict'
import {pruefeKatalog} from './werkstatt-auswahl.mjs'
import {neu12,alle112} from './arsenal112-liste.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {applyDefault,makeGun,current,updateWeapons,commitConfig,supplies} from '../weapons.js'
import {config,validConfig,fitsSlot,groups} from '../ausruestung.js'
import {validAmmo} from '../munition.js'
import {auswahl29bc,ids29b,ids29c} from '../werkstatt-29bc.js'
import {entwurf,freieUmbauten,modernisiert,runde28} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'
import {patronen} from '../beute.js'
import {acht,neu29a,neu29b,neu29c} from './werkstatt29a-liste.mjs'

assert.deepEqual(ids29b,neu29b)
assert.deepEqual(ids29c,neu29c)
assert.deepEqual(runde28,acht)
const alle=[...acht,...neu29a,...neu29b,...neu29c,...neu12]
assert.deepEqual(alle.sort(),[...alle112].sort())
pruefeKatalog()
pruefeKatalog(Object.keys(modernisiert))
pruefeKatalog(Object.keys(freieUmbauten))
const alleNamen=Object.keys(freieUmbauten).flatMap(id=>[modernisiert[id].name,freieUmbauten[id].name])
assert.equal(new Set(alleNamen).size,2*modelle.length)
for(const [runde,ids] of [['2.8',acht],['2.9a',neu29a],['2.9b',neu29b],['2.9c',neu29c]]){
 const auswahl=modelle.filter(id=>ids.includes(id))
 assert.deepEqual(treffer('',runde.replace('.','')),auswahl)
 assert.deepEqual(treffer(runde),auswahl)
}
const namen=new Set()
let schuesse=0,staende=0
for(const id of [...neu29b,...neu29c])for(const art of [true,'frei']){
 const z=art==='frei'?freieUmbauten[id]:modernisiert[id],name=id+' '+z.name
 assert(!namen.has(z.name),name)
 namen.add(z.name)
 const profil=entwurf(id,null,art),mods={[id]:profil}
 const c=profil.config
 assert.equal(c.gehaeuse,(art==='frei'?'frei':'modern')+(ids29b.includes(id)?'29b':'29c'))
 assert.equal(auswahl29bc[id][Number(art==='frei')].name,z.name)
 assert(validConfig({id},null,c),name)
 assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods,name)
 assert.deepEqual(config(current(schiessstand(id,mods).w)),c,name)
 for(const {key,options} of groups({id,...c})){
  assert(options.some(o=>o.value===c[key]&&!o.disabled),name+' '+key)
 }
 const s=newGame(false,'tower'),w=s.w
 s.t=3;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp',id==='lever'?'carbine':'lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),events=[]
 w.mods=mods
 applyDefault(w,g)
 assert.deepEqual(config(g),c,name)
 if(profil.load)assert.equal(g.selected,profil.load,name)
 function lesen(){
  assert(validAmmo(g),name)
  const q=restore(JSON.stringify(s),s.op)
  assert(q,name+' bei '+s.t)
  assert.deepEqual(current(q.w),g,name)
  for(const k of ['reload','install'])assert.deepEqual(q.w[k],w[k],name)
  staende++
 }
 function tick(input={},dt=1/60){
  s.t+=dt;updateWeapons(s,input,dt,e=>events.push(e))
 }
 function warten(sek){
  for(let i=0;i<sek*60;i++)tick()
 }
 lesen()
 const vorher=patronen(g)

 warten(3)
 tick({inspect:true})
 assert(w.inspect,name)
 warten(5)
 assert(!w.inspect&&events.some(e=>e.inspection),name)
 assert.equal(patronen(g),vorher,name)
 tick({fire:true,pressed:true})
 if(id==='gatling'||id==='flamer')for(let i=0;i<90&&!events.some(e=>e.type==='shot');i++)tick({fire:true})
 for(let i=0;i<240&&!w.reload;i++)tick()
 const n=events.filter(e=>e.type==='shot').length
 assert(n>0,name)
 schuesse+=n
 assert.equal(patronen(g),vorher-(id==='bar'?0:n),name)
 lesen()
 supplies(w,true)
 const bestand=patronen(g)
 if(id!=='bar'){
  if(!w.reload)tick({reload:true})
  assert(w.reload,name)
  tick({},w.reload.duration*.43)
  lesen()
  warten(10)
  assert(!w.reload,name)
  assert.equal(patronen(g),bestand,name)
  lesen()
 }
 for(const ziel of [{...c,gehaeuse:config({id}).gehaeuse},c]){
  assert(commitConfig(w,ziel,s.t),name)
  tick({},w.install.duration*.55)
  lesen()
  warten(4)
  assert.deepEqual(config(current(w)),ziel,name)
  assert.equal(patronen(current(w)),bestand,name)
  lesen()
 }
}
assert.equal(namen.size,128)
console.log(namen.size,'Entwürfe,',schuesse,'Schüsse,',staende,'gespeicherte Zwischenstände')
