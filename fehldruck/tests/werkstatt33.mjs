// Montage und Rückbau über dieselben Simulationsschritte wie im Einsatz.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {patronen} from '../beute.js'
import {makeGun,current,commitConfig,updateWeapons,planConfig,maxReserve,cancelReload,supplies} from '../weapons.js'
import {config,capacity,groups,validConfig,waehleTeil,fitsSlot,canPair,hatZoom,festeMündung} from '../ausruestung.js'
import {setRounds,roundsOf,reserveOf} from '../munition.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {teile33,faecher33,lupe33} from '../werkstatt-zubehoer.js'
import {daempferStufe} from '../werkstatt-33.js'
import {montierbar,pruefeKatalog,pruefeSuche} from './werkstatt-auswahl.mjs'
import {sdModelle,sdLauf} from '../werkstatt-sd.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {nachtVisier,waermeVisier} from '../swiss-waerme.js'
import {zufuhr,zusammen} from './werkstatt33-faelle.mjs'
const anzahl={modelle:0,teile:0,kombinationen:0,paare:0,schuesse:0,abbruch:0,staende:0}
assert.deepEqual(Object.keys(teile33).sort(),modelle.slice().sort())
assert.equal(Object.keys(zufuhr).length,32)
pruefeKatalog()
const fest=id=>festeMündung(id)==='suppressor'
const abnehmbar=id=>montierbar(id,'muzzle','suppressor')
for(const text of ['SD-Lauf','SD'])pruefeSuche(text,78,id=>montierbar(id,'barrel',o=>sdLauf(o.value)))
pruefeSuche('Schalldämpfer',102,id=>fest(id)||abnehmbar(id))
pruefeSuche('Dämpfer abnehmbar',100,abnehmbar)
pruefeSuche('fest gedämpft',2,fest)
pruefeSuche('benötigt Kit',8,id=>abnehmbar(id)&&!validConfig({id},null,{...config({id}),muzzle:'suppressor'}))
// Fenster- und Korbtrommel bleiben fest an der Striker. Die Spiraltrommel
// der RPD führt einen Gurt und gehört deshalb zu den Gurttrommeln.
pruefeSuche('Trommelmagazin',59,id=>montierbar(id,'magazine',o=>/trommel/i.test(o.label)&&!/gurt/i.test(o.label)&&!['fenster75','korb80','spiral85'].includes(o.value)))
pruefeSuche('Fenstertrommel',1,id=>montierbar(id,'magazine','fenster75'))
// Die vollständige Beschriftung mit Kapazität ist ebenfalls ein Suchbegriff.
for(const [id,key,name,n] of [
 ['striker','korb80','Korbtrommel',12],['six12','wabe80','Wabenkassette',6],
 ['thompson','speiche80','Speichentrommel',50],['m1918','faecher80','Fächermagazin',30],
 ['c96','bruecke85','Brückenkasten',15],['sks','keil85','Keilkasten',15],
 ['k31','rippe85','Rippenkasten',9],['rpd','spiral85','Spiraltrommel',80]
]){
 const label=name+' · '+n
 assert(montierbar(id,'magazine',o=>o.value===key&&o.label===label),id)
 assert.equal(capacity({id,magazine:key}),n,id)
 for(const text of [name,label])pruefeSuche(text,1,k=>montierbar(k,'magazine',key))
}
pruefeSuche('Gurttrommel',10,id=>montierbar(id,'magazine',o=>o.value==='beltDrum'||/gurttrommel/i.test(o.label)))
pruefeSuche('Koppelmagazin',2,id=>montierbar(id,'magazine','coupled'))
pruefeSuche('Nachtvorsatz',3,id=>montierbar(id,'zubehoer','nacht'))
assert.deepEqual(treffer('XM25 Trommelmagazin'),['xm25'])
const xm25=waehleTeil(makeGun('xm25'),'magazine','drum')
assert(validConfig({id:'xm25'},null,xm25))
assert.equal(capacity({id:'xm25',...xm25}),8)
for(const [id,min] of Object.entries(daempferStufe)){
 for(const [j,gehaeuse] of ['none','kitmodern','kittaktik'].entries()){
  const c={...config({id}),gehaeuse,muzzle:'suppressor'}
  assert.equal(validConfig({id},null,c),j>=min,id)
  const row=groups({id,gehaeuse}).find(r=>r.key==='muzzle')
  assert.equal(!!row.options.find(o=>o.value==='suppressor').disabled,j<min,id)
  if(j>=min)assert.equal(waehleTeil({id,...c},'gehaeuse','none').muzzle,min?'standard':'suppressor')
 }
}
function pruefen(id,c,paar=false){
 const s=newGame(false,'tower'),w=s.w,name=[id,c.barrel,c.magazine,paar?'Paar':'einzeln'].join(' ')
 s.t=5
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='pump'?'carbine':'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),ereignisse=[],serie=config(g)
 const tick=(i={},n=1)=>{
  for(let j=0;j<n;j++){
   s.t+=1/60
   updateWeapons(s,i,1/60,e=>ereignisse.push(e))
  }
 }
 const bis=f=>{
  for(let j=0;j<1100&&!f();j++)tick()
  assert(f(),name+' Zeitlimit '+f)
 }
 function lesen(){
  const r=restore(JSON.stringify(s),s.op)
  assert(r,name+' Kontrollpunkt bei '+s.t)
  for(const k of ['slots','install','reload'])assert.deepEqual(r.w[k],w[k],name+' '+k)
  anzahl.staende++
 }
 function wechseln(ziel){
  const vorher=patronen(g)
  const plan=planConfig(w,ziel)
  assert(plan.ok,name+' '+plan.reason)
  assert(commitConfig(w,ziel,s.t),name+' Montage')
  bis(()=>w.install?.locked);lesen()
  bis(()=>!w.install);tick({},12)
  assert.equal(patronen(g),vorher,name+' Umbau')
  assert.deepEqual(config(g),ziel,name)
 }
 const mods={[id]:{config:c}}
 assert.deepEqual(decodeProfiles({version:9,mods}),mods,name)
 assert(validConfig(g,null,c),name)
 wechseln(c)
 if(zufuhr[id])assert.equal(capacity(g),zufuhr[id].n,name)
 if(c.zubehoer==='nacht'){
  w.aim=1
  assert(nachtVisier(s)&&!waermeVisier(s))
  w.aim=0;assert(!nachtVisier(s))
 }
 if(paar){
  assert(g.leftLoaded&&g.left>0,name)
  anzahl.paare++
 }
 if(id==='alpenblick')s.schaufenster142=true
 tick({pressed:true,fire:true})
 if(id==='alpenblick')tick({fire:true},133)
 if(id==='gatling'||id==='flamer'||id==='saw')tick({fire:true},36)
 tick({},id==='bow'||id==='compound'?25:140)
 const a=ereignisse.find(e=>e.type==='shot'&&e.id===id)
 assert(a,name+' Schuss')
 for(const k of faecher33)assert.equal(a[k],g[k],name)
 if(c.barrel.startsWith('sd')||c.muzzle==='suppressor')assert(a.silencer,name)
 anzahl.schuesse++
 if(id!=='bar'){
  if(!g.reserve)supplies(w,true)
  if(!w.reload)tick({reload:true})
  assert(w.reload,name+' Laden')
  lesen()
  bis(()=>!w.reload);tick({},24)
 }
 if(zufuhr[id]){
  // Leere Hände, Abbruch vor der Übergabe, danach vollständiger Wechsel.
  for(const l of paar?[true,false]:[false])setRounds(g,[],l)
  g.reserve=Math.min(maxReserve(id),capacity(g)*(paar?2:1))
  const vorher=patronen(g)
  tick({reload:true})
  assert(w.reload,name+' leer')
  tick({},3);lesen();cancelReload(w);tick({},10)
  assert.equal(patronen(g),vorher,name+' Abbruch')
  anzahl.abbruch++
  tick({reload:true})
  assert(w.reload,name+' Wiederaufnahme')
  bis(()=>!w.reload);tick({},18)
  assert(g.mag>0&&(!paar||g.left>0),name+' befüllt')
  assert.equal(patronen(g),vorher,name+' Laden')
  lesen()
  if(capacity(g)>capacity({id})){
   const alt=g.reserve
   g.reserve=maxReserve(id)
   const kopie=structuredClone(g)
   const klein=planConfig(w,serie)
   if(g.mag>capacity({id}))assert(!klein.ok&&klein.reason.includes('Reserve voll'),name)
   assert.deepEqual(g,kopie)
   g.reserve=alt
  }
 }
 // Beim Rückbau behalten beide Magazine ihre Ladereihenfolge. Nur die
 // überzähligen Patronen wandern in die gemeinsame Reserve.
 const rechts=roundsOf(g),links=roundsOf(g,true)
 const vorrat=reserveOf(g)+(g.zweitMag??0)
 wechseln(serie);lesen()
 const cap=capacity(g)
 assert.deepEqual(roundsOf(g),rechts.slice(0,cap),name+' rechts')
 assert.deepEqual(roundsOf(g,true),links.slice(0,cap),name+' links')
 const rest=Math.max(0,rechts.length-cap)+Math.max(0,links.length-cap)
 assert.equal(reserveOf(g)+(g.zweitMag??0),vorrat+rest,name+' Reserve')
}
for(const id of modelle){
 const c=zusammen(id),g=makeGun(id)
 for(const key of faecher33){
  const row=groups(g).find(r=>r.key===key)
  assert(row.options.some(o=>o.value===c[key]&&!o.disabled),id)
  for(const {value} of row.options.slice(1)){
   const wahl=waehleTeil(g,key,value)
   assert(validConfig(g,null,wahl),id+' '+value)
   assert.deepEqual(waehleTeil({id,...wahl},key,'none'),config(g))
   anzahl.teile++
  }
  assert(!validConfig(g,null,{...c,[key]:'fremd'}))
 }
 if(lupe33(c)){
  const zoom={...c,zoom:1}
  assert(hatZoom(zoom)&&validConfig(g,null,zoom))
  assert.equal(waehleTeil({id,...zoom},c.zubehoer==='lupe'?'zubehoer':'beschlag','none').zoom,0)
 }
 const basis={...c,gehaeuse:'kittaktik'}
 if(Object.hasOwn(daempferStufe,id))basis.muzzle='suppressor'
 pruefen(id,basis)
 anzahl.modelle++
 if(zufuhr[id]){
  for(const barrel of sdModelle[id]??[]){
   pruefen(id,{...c,barrel})
   anzahl.kombinationen++
  }
  if(canPair(id))pruefen(id,waehleTeil({id,...c,barrel:sdModelle[id]?.[0]??'standard'},'akimbo',true),true)
 }
}
assert.equal(anzahl.modelle,modelle.length)
console.log(anzahl)
