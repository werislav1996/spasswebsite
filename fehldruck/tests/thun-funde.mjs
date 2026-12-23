// Einzelne Arbeitsplätze und Kontrollpunkte. Als Argument kann das mit
// thun-bestand.mjs vorher erzeugte Verzeichnis der alten Fahrten dienen.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {newGame,step,focus} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,eyes,face,dist,clear} from '../space.js'
import {greifbar,patronen} from '../beute.js'
import {fitsSlot} from '../ausruestung.js'
import {hurt} from '../combat.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {fundorte,fundziel} from '../swiss-versorgung.js'

globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillText(){}})})}
await import('../../assets/cast/three.min.js')
const {createPickups}=await import('../pickups.js')
const welt=new THREE.Scene(),bilder=createPickups(new THREE.Group(),welt)
const m=karte('swiss11')
const koffer={'swiss11/Werkzeug/waffe':['double',2],'swiss11/Fundus/waffe':['uzi',32]}
const tick=(s,i={})=>step(s,{autoAmmo:false,autoCare:false,...i},1/120)
const benutzen=s=>tick(s,{use:true})
function neu(difficulty='normal'){
 const s=newGame(false,m.id)
 s.difficulty=difficulty
 fundorte(s)
 return s
}
function stelle(s,f,y,d=1.2){
 const p=s.p
 Object.assign(p,{x:f.x+Math.sin(f.winkel)*d,z:f.z+Math.cos(f.winkel)*d,y:f.boden})
 assert(stand(s,p.x,p.y,p.z),f.raum+' Standplatz '+d)
 p.yaw=face(p,f)
 p.pitch=Math.atan2(y-eyes(p).y,dist(p,f))
}
const nahe=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' statt '+b)
function auflage(s,key){
 bilder.update(s)
 const f=m.waffenorte[key],id=s.items[key].id,modelle=[]
 welt.traverseVisible(o=>{if(o.name==='Exemplar · '+id)modelle.push(o)})
 assert.equal(modelle.length,1,id)
 const obj=modelle[0]
 obj.updateWorldMatrix(true,true)
 const box=new THREE.Box3().setFromObject(obj),mitte=box.getCenter(new THREE.Vector3())
 nahe(mitte.x,f.x);nahe(mitte.z,f.z);nahe(box.min.y,f.y+.046)
 assert(box.max.x-box.min.x<=1.83&&box.max.z-box.min.z<=.92)
 return obj
}
function bestand(s){
 return [...s.w.slots,...Object.values(s.items)].filter(Boolean).map(g=>[g.id,patronen(g)]).sort()
}
function kontrollpunkt(s){
 const db=new Map(),speicher={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)}
 const laufend=lauf(speicher)
 assert(laufend.schreibe(s))
 hurt(s,999,{x:s.p.x+1,z:s.p.z},()=>{})
 assert.equal(s.mode,'dead')
 assert.equal(lesen(JSON.stringify(s)),null)
 laufend.schreibe(s)
 const wieder=lauf(speicher),q=wieder.weiter()
 assert(q)
 assert.deepEqual(q.items,s.items)
 assert.deepEqual(q.w.slots,s.w.slots)
 assert.deepEqual(q.sw.vorrat,s.sw.vorrat)
 const start=wieder.start(11,false,s.difficulty)
 assert.deepEqual(start.items,neu(s.difficulty).items)
 assert.deepEqual(start.w.slots.map(g=>g.id),['pistol','mp5','sg550'])
 return q
}
function munition(s,raum){
 const ort=raum==='Werkzeug'?'Werkzeug':'Malersaal'
 const f=fundorte(s).find(q=>q.typ==='ammo'&&q.raum===ort)
 stelle(s,f,fundziel(f).y)
 tick(s)
 assert.equal(focus(s)?.extra,f.id)
 const v=s.sw.ride.flotte[0],g=s.w.slots[s.w.slot],bord=structuredClone(v)
 assert.equal(g.reserve,0)
 benutzen(s)
 const n=s.sw.vorrat.funde[f.id].genommen
 assert(n>0)
 assert.equal(g.reserve,n)
 assert.deepEqual(v,bord)
 if(raum!=='Werkzeug')return
 const hand=bestand(s)
 Object.assign(s.p,{x:36,y:6,z:26.7,yaw:0,pitch:0})
 assert.equal(focus(s)?.key,'fahrt')
 benutzen(s)
 for(let j=0;j<140;j++)tick(s)
 assert.equal(s.sw.seat,'tank')
 assert.equal(v.state,'fahrt')
 assert.equal(v.reload,0)
 tick(s,{fire:true,pressed:true})
 assert(v.reload>0)
 benutzen(s)
 for(let j=0;j<150;j++)tick(s)
 assert.equal(s.sw.seat,null)
 assert.deepEqual(bestand(s),hand)
}

assert.deepEqual(Object.keys(m.waffenorte).sort(),[...Object.keys(koffer),...m.auslagen.map(f=>f.id)].sort())
for(const [key,[id,mag]] of Object.entries(koffer)){
 const f=m.waffenorte[key],ziel={x:f.x,y:f.y+.106,z:f.z}
 assert.deepEqual(m.spots[key],[f.x,ziel.y,f.z])
 nahe(untergrund(m,f.x,f.z,f.y),f.y)
 assert.equal(fitsSlot(id,0),id==='uzi')
 for(const difficulty of ['easy','normal','hard'])for(const slot of [0,1]){
  const s=neu(difficulty),fund=s.items[key]
  assert.equal(fund.id,id)
  assert.equal(fund.mag,mag)
  assert.equal(patronen(fund),mag)
  stelle(s,f,ziel.y,-1)
  tick(s,{slot})
  assert.equal(s.w.slot,slot)
  assert(!clear(s,eyes(s.p),ziel,.025))
  assert(!greifbar(s,ziel))
  assert.notEqual(focus(s)?.key,key)
  benutzen(s)
  assert.equal(s.items[key],fund)
  stelle(s,f,ziel.y)
  tick(s)
  assert(greifbar(s,ziel))
  assert.equal(focus(s)?.key,key)
  assert.match(focus(s).text,/gegen .+ tauschen/)
  const vorher=bestand(s),bild=auflage(s,key)
  const platz=slot===0&&id==='double'?2:slot,abgelegt=s.w.slots[platz]
  benutzen(s)
  assert.equal(s.w.slot,platz)
  assert.equal(s.w.slots[platz],fund)
  assert.equal(s.items[key],abgelegt)
  assert.deepEqual(bestand(s),vorher)
  auflage(s,key)
  assert(!bild.parent)
  const doppelt=structuredClone(s)
  doppelt.items[key]=doppelt.w.slots[platz]
  assert.equal(lesen(JSON.stringify(doppelt)),null)
  if(slot===1&&difficulty==='normal')munition(s,f.raum)
  const q=kontrollpunkt(s),nachher=bestand(q)
  stelle(q,f,ziel.y)
  assert.equal(focus(q)?.key,key)
  benutzen(q)
  assert.equal(q.w.slots[platz].id,abgelegt.id)
  assert.equal(q.items[key].id,id)
  assert.deepEqual(bestand(q),nachher)
  auflage(q,key)
  assert.deepEqual(lesen(JSON.stringify(q))?.items,q.items)
 }
 console.log(f.raum,id,'· drei Schwierigkeitsgrade, Seiten- und Hauptplatz, Rücktausch, Laden, Tod und Neustart')
}

// Beide gleichzeitig tragen. Ein beschädigter Einzelplatz darf den zweiten
// nicht neu befüllen. Das alte leere Objekt gilt nur vor dem ersten Tausch.
const beide=neu()
for(const [key,f] of Object.entries(m.waffenorte)){
 if(f.waffe)continue
 stelle(beide,f,f.y+.106)
 tick(beide,{slot:f.raum==='Werkzeug'?1:0})
 assert.equal(focus(beide)?.key,key)
 benutzen(beide)
}
assert.deepEqual(beide.w.slots.map(g=>g.id),['uzi','double','sg550'])
assert.deepEqual(bestand(lesen(JSON.stringify(beide))),bestand(beide))
delete beide.items['swiss11/Werkzeug/waffe']
assert.equal(lesen(JSON.stringify(beide)),null)
beide.items={}
assert.equal(lesen(JSON.stringify(beide)),null)

const dir=process.argv[2],alt=neu()
alt.items={};delete alt.sw.auslagen
const datei=name=>readFileSync(join(dir,name+'.json'),'utf8')
const namen=dir?JSON.parse(datei('liste')):['Start']
assert(namen.length)
for(const name of namen){
 const raw=dir?datei(name):JSON.stringify(alt)
 assert.deepEqual(JSON.parse(raw).items,{})
 const q=lesen(raw)
 assert.deepEqual(q?.items,neu().items,name)
 assert.deepEqual(lesen(JSON.stringify(q))?.items,q.items,name)
}
console.log('Altstände mit leerem Inventar und erneutem Laden',namen.length)
