import {sdLauf} from '../werkstatt-sd.js'
import {neu12} from './arsenal112-liste.mjs'
import assert from 'node:assert/strict'
import {neu16,alle63,alt47} from './arsenal63-liste.mjs'
import {neu63,arsenal63} from '../arsenal63-profile.js'
import {alle100,neu37} from './arsenal100-liste.mjs'
// Die 16 ursprünglichen Einzelprofile unten bleiben unabhängig von der
// fortlaufend erweiterten Liste des Archivs und des Übungsstands.
const ab113=[
 'corner','compound','tvrocket','sticky','throwing','blade','saw','mortar',
 'luchs','nitro','rsh12','judge','alien','axe','af2011','snake',
 'chronos','gaemse','javelin','intervention','tomahawk','billard','hornisse','m2',
 'murmeltier','gotthard','steinwaechter','gletscher','metalstorm','alpenblick'
]
assert.deepEqual(neu63,[...neu16,...neu37,...neu12,...ab113])
assert.equal(new Set(alle63).size,63)
assert.equal(alt47.length,47)
const preise=[3200,2400,950,1450,1550,1700,1600,1000,1150,1350,900,1500,1750,1000,1850,650]
const groessen=[[5,10],[4,6,8,4],[20,30,42],[10,15,24,36],[20,25,40],[10,20,30,45],[10,20,10,30],[10,20],[6,12],[24,12,36],[15,30,45],[7],[45,45],[5],[100,50,150],[10,20]]
for(const [i,id] of neu16.entries()){
 const p=arsenal63[id]
 assert.equal(p.preis,preise[i]);assert.deepEqual(Object.values(p.magazine),groessen[i])
 assert.equal(p.gun.cap,groessen[i][0])
}
console.log('16 Preise, 16 Serienprofile und 63 eindeutige IDs')

import * as W from '../weapons.js'
import {config,canLaser,canPair,validConfig,groups,fireModes,fitsSlot,sperrgrund} from '../ausruestung.js'
import {neu47,laeufe,muendungen} from '../werkstatt-teile.js'
import {uebung,klassen} from '../trageplan.js'
import {loadTypes,validAmmo,validLoad} from '../munition.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {werkhofStart} from '../werkhof.js'
import {angebot,buchen} from '../werkhof-handel.js'
import {newGame} from '../mission.js'

assert.deepEqual(new Set(Object.keys(W.GUNS)),new Set([...alle100,...neu12,...ab113,'dual']))
assert(neu47.every(id=>alt47.includes(id)))
assert.equal(new Set(uebung).size,143)
assert.deepEqual(new Set(klassen.flatMap(k=>k[1])),new Set(uebung))
const automatik=['fmg9','m14ebr','stgw57','mp9'],kurz=['sw500','c96'],paar=['mp9','fmg9']
// Alle Laufarten einschliesslich SD-Läufen und der Varianten aus 7.9.
const lauf={
 s18:'standard heavy bund79',xm25:'compact61 short standard long sleeve',
 fmg9:'standard flach79 sdShort',svd:'short standard long precision sleeve sd sdLong',
 m14ebr:'short standard long heavy precision sleeve sd sdLong sdHeavy',
 g28:'short standard heavy precision sleeve sdShort sd sdLong',
 sg550sn:'standard long precision sleeve sd sdLong',sks:'standard long sleeve sd sdLong',
 k31:'standard precision sleeve sd sdLong',stgw57:'standard heavy sleeve sd sdLong sdHeavy',
 mp9:'short standard long sdShort sd',ksg:'standard flach79 sdShort',
 g11:'standard kanal79 flach79 sd',sw500:'short standard long heavy',
 pkm:'standard heavy sleeve sdHeavy',c96:'standard long sd sdLong'
}
const optiken=['scope prism thermal','scope thermal','iron dot panorama','scope iron prism side variable thermal',
 'prism iron holo scope side panorama variable thermal','scope prism side thermal panorama variable',
 'scope iron prism variable thermal','iron scope reflex panorama variable','iron diopter scope dot diopterGold variable','iron prism scope dot panorama variable',
 'iron dot holo panorama','iron dot holo panorama','carry reflex panorama','iron dot prism panorama','iron dot prism panorama variable','iron ladder dot reflex panorama']
const mund=['b','s','sd','sdbfl','sdbfl','sdbfl','sdbfl','sbfld','sd','sbfld','sdbfl','sbfld','s','sbfl','sbfld','sd']
let kombis=0
for(const [i,id] of neu16.entries()){
 const g=W.makeGun(id),c=config(g),w=W.createWeapons(),rows=groups(g)
 const werte=key=>rows.find(r=>r.key===key)?.options.map(o=>o.value)??[c[key]]
 assert(validConfig(g,null,c)&&validAmmo(g),id)
 assert.deepEqual(c,config({id}))
 const hof=werkhofStart(newGame(),31)
 Object.assign(hof.hof,{geld:preise[i],shop:'schrank'})
 const a=angebot(hof,id)
 assert.equal(a.preis,preise[i]);assert(buchen(hof,id));assert.equal(hof.hof.geld,0)
 // Die Werkhofkasse speichert den Kaufpreis auch für den Wiederverkauf.
 assert.deepEqual(hof.w.slots[a.slot],{...g,einkauf80:preise[i]})
 assert.equal(hof.hof.quittungen80[id],preise[i])
 assert.deepEqual([0,1,2].map(j=>fitsSlot(id,j)),[paar.includes(id)||kurz.includes(id),!kurz.includes(id),!kurz.includes(id)])
 assert.equal(canPair(id),paar.includes(id)||kurz.includes(id))
 assert.equal(canLaser(id),[...paar,'svd','c96','ksg','g28','m14ebr'].includes(id))
 assert.deepEqual(fireModes(id),id==='pkm'?['auto']:id==='ksg'?['pump']:id==='g11'?['single','burst','auto']:automatik.includes(id)?['single','auto']:['single'])
 assert.equal(g.fireMode,fireModes(id)[0])
 assert.equal(g.support,id==='s18'?'bipod':'none')
 assert.equal(c.optic,optiken[i].split(' ')[0])
 assert.deepEqual(werte('optic'),optiken[i].split(' '))
 const zusaetze={s18:[5],sks:[15],k31:[9],c96:[15],xm25:[12,7],fmg9:[36,60,20],svd:[10],m14ebr:[60,20],g28:[10],sg550sn:[50],stgw57:[50,24],mp9:[40,64,15,42],g11:[30,54],pkm:[75]}
 assert.deepEqual(werte('magazine').map(magazine=>W.capacity({id,magazine})),[...groessen[i],...zusaetze[id]??[]],id)
 assert.deepEqual(laeufe(id),lauf[id].split(' '),id+' Laufwahl')
 assert.equal(muendungen(id).map(q=>q==='suppressor'?'d':q[0]).join(''),mund[i]+(['g11','sw500'].includes(id)?'d':''))
 for(const row of rows)assert(row.options.length>1,id+' Einzeloption '+row.key)
 const universal=[...automatik,'g11','pkm','c96'].includes(id)
 const zusatz={svd:'match',m14ebr:'match',sg550sn:'match',g28:'match',pkm:'tracer'}[id]
 assert.deepEqual(loadTypes(id),id==='ksg'?['normal','slug','dragon','explosive','bird']:id==='xm25'?['normal','flash','gas','smoke','signal']:
  ['normal','hard',...(universal?['soft']:[]),'fire','explosive',...(zusatz?[zusatz]:[])])
 assert(!validLoad(id,null,'air')&&validLoad(id,null,'tracer')===(id==='pkm'))
 for(const load of loadTypes(id)){
  const mods={[id]:{config:c,variant:'',load}}
  assert(!decodeProfiles({version:8,mods}))
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  w.mods=mods
  const q=W.applyDefault(w,W.makeGun(id))
  assert(validAmmo(q),id+' '+load);assert.equal(W.cartridge(w,q),load)
 }
 w.mods={}
 for(const key of ['support','grip','optic','magazine','muzzle','slide','barrel','schaft','extra','vorderschaft']){
  assert(!validConfig(g,null,{...c,[key]:'unbekannt'}))
 }
 for(const bad of [{support:'werfer'},...(!canPair(id)?[{akimbo:true}]:[]),...(!canLaser(id)?[{laser:'on'}]:[])]){
  const v={...c,...bad}
  assert(sperrgrund(id,v)&&!validConfig(g,null,v))
 }
 const teile=rows.flatMap(r=>r.options.filter(o=>!o.disabled).map(o=>[r.key,o.value]))
 for(const [k,x] of teile)for(const [j,y] of teile){
  if(k===j&&x!==y)continue
  const t={...c,[k]:x,[j]:y}
  const ok=validConfig(g,null,t)
  if(!ok){
   assert(sdLauf(t.barrel)&&t.muzzle!=='standard'||t.akimbo&&t.beschlag==='schlaufe'||t.geklappt&&!['fold','wire'].includes(t.schaft)||t.zoom&& !['scope','side','thermal','variable'].includes(t.optic),id+' '+JSON.stringify(t))
   continue
  }
  w.slots[0]=W.makeGun(id);w.slot=0
  const plan=W.planConfig(w,t)
  assert(plan.ok,id+' '+plan.reason)
  assert.deepEqual(config(plan.gun),t)
  assert(validAmmo(plan.gun))
  w.slots[0]=plan.gun
  const back=W.planConfig(w,c)
  assert(back.ok);assert.deepEqual(config(back.gun),c)
  kombis++
 }
}
assert.deepEqual([W.GUNS.s18.damage,W.GUNS.s18.rate,W.GUNS.s18.empty],[550,1.25,4.8])
assert(W.GUNS.m82.rate<1.25&&W.GUNS.m82.ads<W.GUNS.s18.ads)
assert(W.GUNS.mg42.rate<W.GUNS.pkm.rate&&W.GUNS.pkm.rate<W.GUNS.m60.rate)
assert(W.GUNS.m14ebr.kick>W.GUNS.scar.kick)
assert(W.GUNS.sw500.kick>W.GUNS.revolver.kick)
console.log(kombis,'Teilpaare und Rückbauten, Werkhofpreise, Slots und Ladungsprofile geprüft.')
