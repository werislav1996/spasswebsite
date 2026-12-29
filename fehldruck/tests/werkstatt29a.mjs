// Werkbank, Schiessstand und Einsatz müssen dasselbe Modell behalten.
import assert from 'node:assert/strict'
import {montierbar,pruefeKatalog,pruefeSuche} from './werkstatt-auswahl.mjs'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {applyDefault,makeGun,current,updateWeapons,commitConfig,supplies} from '../weapons.js'
import {config,validConfig,fitsSlot,groups} from '../ausruestung.js'
import {validAmmo} from '../munition.js'
import {auswahl29a,kurz29a,mp29a} from '../werkstatt-29a.js'
import {entwurf,frei29a,modernisiert} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'
import {patronen} from '../beute.js'
import {kurz,mp,neu29a} from './werkstatt29a-liste.mjs'

assert.deepEqual(kurz29a,kurz)
assert.deepEqual(mp29a,mp)
assert.deepEqual(Object.keys(frei29a),neu29a)
pruefeKatalog()
const auswahl=modelle.filter(id=>neu29a.includes(id))
assert.deepEqual(treffer('','29a'),auswahl)
assert.deepEqual(treffer('2.9a'),auswahl)
assert.deepEqual(treffer('Freier Umbau','29a'),auswahl)
pruefeSuche('Rotpunktvisier',124,id=>montierbar(id,'optic','dot'))
pruefeSuche('Präzisionslauf',26,id=>montierbar(id,'barrel','precision'))
pruefeSuche('Schnelllader',5,id=>montierbar(id,'extra','speedloader')||montierbar(id,'zubehoer','speedloader'))
pruefeSuche('Gurtkasten',7,id=>montierbar(id,'magazine',(o,r)=>r.label==='Gurtkasten'||/gurtkasten/i.test(o.label)))
const namen=new Set()
let schuesse=0,staende=0
for(const id of neu29a)for(const art of [true,'frei']){
 const z=art==='frei'?frei29a[id]:modernisiert[id],name=id+' '+z.name
 assert(!namen.has(z.name),name)
 namen.add(z.name)
 const profil=entwurf(id,null,art),mods={[id]:profil}
 const c=profil.config
 assert.equal(c.gehaeuse,art==='frei'?'frei29':'modern29')
 assert.equal(auswahl29a[id][Number(art==='frei')].name,z.name)
 assert(validConfig({id},null,c),name)
 assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods,name)
 assert.deepEqual(config(current(schiessstand(id,mods).w)),c,name)
 for(const {key,options} of groups({id,...c})){
  assert(options.some(o=>o.value===c[key]&&!o.disabled),name+' '+key)
 }
 const s=newGame(false,'tower'),w=s.w
 s.t=3;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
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
 // Zweite Waffe beim Anlegen des Paars zuerst ausrüsten.
 warten(4)
 tick({inspect:true})
 assert(w.inspect,name)
 warten(4)
 assert(!w.inspect&&events.some(e=>e.inspection),name)
 assert.equal(patronen(g),vorher,name)
 for(const hand of g.akimbo?['R','L']:['R']){
  tick({fire:true,pressed:true})
  warten(2)
  assert.equal(events.filter(e=>e.type==='shot').at(-1)?.hand,hand,name)
 }
 const n=events.filter(e=>e.type==='shot').length
 schuesse+=n
 assert.equal(patronen(g),vorher-n,name)
 lesen()
 // Beim Anlegen eines Paars kann die ganze Sonderladung in den beiden Magazinen liegen.
 supplies(w,true)
 const bestand=patronen(g)
 tick({reload:true})
 assert(w.reload,name)
 tick({},w.reload.duration*.43)
 lesen()
 warten(10)
 assert(!w.reload,name)
 assert.equal(patronen(g),bestand,name)
 lesen()
 // Das Gehäuse lässt sich einzeln entfernen und wieder montieren.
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
assert.equal(namen.size,56)
console.log(namen.size,'Entwürfe,',schuesse,'Schüsse,',staende,'gespeicherte Zwischenstände')
