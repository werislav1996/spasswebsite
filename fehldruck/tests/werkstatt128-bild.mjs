// Handmodell, Vorschau und abgelegte Exemplare aus demselben Katalog.
import assert from 'node:assert/strict'
import {probe,W,V,lokal,nah} from './animationsprobe.mjs'
import {config,setConfig,validConfig} from '../ausruestung.js'
import {setRounds} from '../munition.js'
import {newGame} from '../mission.js'
import {laserOffset} from '../arms-punkte.js'
const {createFX,laserKontakte,laserContact}=await import('../fx.js')
const {abgelegt,modellnummer}=await import('../actors.js')
const {benchModel}=await import('../arms.js')

function sichtbar(b,teil,x=0,z=120){
 b.updateWorldMatrix(true,true)
 const teile=[]
 b.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 const start=teil.localToWorld(new V(x,0,z))
 const richtung=teil.getWorldDirection(new V()).multiplyScalar(-Math.sign(z))
 const hit=new THREE.Raycaster(start,richtung).intersectObjects(teile,false)[0]
 assert(hit?.object.parent===teil,teil.name+' verdeckt von '+hit?.object.parent.name)
}

for(const id of ['judge','rsh12','nitro']){
 const w=W.createWeapons(),g=W.makeGun(id)
 const marke=id==='nitro'?'Patronenboden':'Kammer 1'
 const farben=load=>{
  setRounds(g,Array(g.mag).fill(load))
  g.selected=load
  const k=abgelegt(w,g).getObjectByName(marke)
  return k.children.find(o=>o.isMesh).geometry.attributes.paint.array
 }
 const a=farben('normal'),vorher=a.slice(),nummer=modellnummer(w,g)
 const b=farben('fire'),nachher=b.slice()
 assert.notEqual(modellnummer(w,g),nummer,id)
 assert.notDeepEqual(b,vorher,id)
 assert.deepEqual(a,vorher,id)
 assert.deepEqual(farben('normal'),vorher,id)
 assert.deepEqual(b,nachher,id)
}
{
 const g=W.makeGun('rsh12'),w=W.createWeapons()
 setConfig(g,{...config(g),akimbo:true})
 g.selected='fire'
 setRounds(g,['fire','match','normal'])
 setRounds(g,['normal','fire'],true)
 const sorten=hand=>[1,2,3].map(i=>hand.getObjectByName('Kammer '+i)?.userData.ladung)
 const [rechts,links]=abgelegt(w,g).children
 assert.deepEqual(sorten(rechts),['normal','match','fire'])
 assert.deepEqual(sorten(links),['fire','normal',undefined])
}

for(const magazine of ['standard','long','clear','drum','compactDrum'])for(const gehaeuse of ['none','kittaktik','frei112']){
 const p=probe('snake',60,{magazine,gehaeuse,zubehoer:'fenster',...(gehaeuse==='kittaktik'?{detail:'plus'}:{})})
 const max=p.cap/2
 function pruefen(links,rechts){
  for(const [ort,n] of [['links',links],['rechts',rechts]]){
   const band=p.b.getObjectByName('Füllung '+ort),leer=p.b.getObjectByName('Leer '+ort)
   nah(lokal(band.parent,p.b).z,gehaeuse==='frei112'?156:-119)
   assert.equal(band.visible,n>0)
   assert.equal(leer.visible,!n)
   if(n)nah(band.scale.x,n/max)
   sichtbar(p.b,n?band:leer,n?20:0)
  }
 }
 const nummern=new Set()
 for(const [l,r] of [[max,max],[max,0],[0,max],[0,0],[6,max]]){
  p.fill(l+r);p.g.links128=l;p.draw()
  pruefen(l,r)
  nummern.add(modellnummer(p.w,p.g))
 }
 assert.equal(nummern.size,5)
 p.g.reserve=p.cap
 p.step({reload:true})
 const wechsel=p.w.reload
 assert.deepEqual(wechsel.seiten128,[0])
 p.phase(wechsel,.3);pruefen(0,max)
 p.phase(wechsel,.72);pruefen(max,max)
}

const s=newGame()
s.mode='play';s.t=10;s.energy=0;s.flags.shot=s.flags.call=true;s.vanAt=0
const w=s.w=W.createWeapons(),g=w.slots[0]=W.makeGun('af2011')
// Auch die wirklich gezeichneten Punkte und Strahlen im Rauch zählen.
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const scene=new THREE.Scene(),fx=createFX(scene)
function licht(punkte,strahlen){
 fx.update(s)
 const c=new THREE.Color()
 let rot=0,linien=0
 scene.traverseVisible(m=>{
  if(!m.isInstancedMesh||!m.instanceColor)return
  for(let i=0;i<m.count;i++){
   m.getColorAt(i,c)
   if(c.getHex()===0xff2929)rot++
   if(c.getHex()===0xb33736)linien++
  }
 })
 assert.deepEqual([rot,linien],[punkte,strahlen])
}
function an(extra={}){
 const c={...config({id:g.id}),laser:'on',beschlag:'doppelpunkt',...extra}
 assert(validConfig(g,null,c))
 setConfig(g,c)
 return c
}
Object.assign(s.p,{x:32,y:0,z:80.5,yaw:0,pitch:0,eye:1.65})
s.clouds=[{x:32,y:1,z:75,until:s.t+3}]
for(const akimbo of [false,true])for(const laser of ['none','light','on','combo']){
 const anzahl=['on','combo'].includes(laser)?(akimbo?2:1):0
 an({akimbo,laser,beschlag:'none'})
 const vorher=W.laserRay(s)
 assert.equal(laserKontakte(s).length,anzahl)
 licht(anzahl,anzahl)
 assert.equal(W.laserRay(s,'R',true),null)
 an({akimbo,laser})
 assert.deepEqual(W.laserRay(s),vorher)
 const punkte=laserKontakte(s)
 assert.equal(punkte.length,anzahl*2)
 licht(anzahl*2,anzahl*2)
 for(let i=0;i<punkte.length;i+=2){
  assert.notDeepEqual(punkte[i].origin,punkte[i+1].origin)
  assert(Math.abs(punkte[i].pos.x-punkte[i+1].pos.x)>.05)
 }
}
s.clouds=[]
licht(4,0)
for(const muzzle of ['standard','suppressor','brake']){
 const c=an({akimbo:true,muzzle,gehaeuse:'kittaktik'})
 const b=benchModel(g.id,{config:c})
 for(const [i,hand] of ['R','L'].entries()){
  const teil=b.children[i].getObjectByName('Zweite Laserdiode')
  sichtbar(b.children[i],teil,0,-240)
  const ort=lokal(teil,b.children[i])
  const {right,up,back}=laserOffset(g,hand,null,true)
  nah(ort.x,right*1000);nah(ort.y,-13);nah(ort.z,-176)
  const m=W.muzzle(s,hand,true),o=W.laserRay(s,hand,true).origin
  nah(o.x-m.x,right);nah(o.y-m.y,up);nah(o.z-m.z,back)
 }
}
// Hinter der Kante verdeckt die Wand nur den äusseren Strahl.
an()
Object.assign(s.p,{x:24.83,z:66.56})
assert(laserContact(s))
assert.equal(laserContact(s,'R',true),null)
assert.equal(laserKontakte(s).length,1)
licht(1,0)
an({akimbo:true})
s.p.x=24.76
assert.equal(laserKontakte(s).length,3)
licht(3,0)
for(const key of ['inspect','reload','outgoing','install']){
 w[key]={}
 assert.equal(laserKontakte(s).length,0)
 w[key]=null
}
console.log('Getrennte Munitionsfarben, 15 Magazinfenster-Konfigurationen, AF2011 mit bis zu vier Strahlen und getrennter Deckung geprüft.')
