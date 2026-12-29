// Beide Seiten der Handkamera mit der echten Spieluhr und Waffenmechanik.
import assert from 'node:assert/strict'
import {probe,rig,V,hand,nah,lokal,W} from './animationsprobe.mjs'
import {config,paarConfig} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')
const paare='p210 mp40 p90 bizon ppsh thompson vector c96 vp9 cop357 gyrojet calico chronos shockwave double sw500 rhino lemat'.split(' ')
const beide=['R','L'],andere=h=>h==='L'?'R':'L'
const teil=(b,name)=>b.getObjectByName(name)
const licht=b=>teil(b,'Mündungslicht')
const blitze=b=>b.children.filter(o=>o.name==='Mündungslicht'&&o.visible)
let bilder=0
function paar(id,hz=60){
 const p=probe(id,hz,{akimbo:true})
 const {g}=p
 g.handwahl=true
 p.draw()
 p.modell={R:p.b,L:teil(rig.scene,id+'-L')}
 return p
}
function bild(p,bereit=true){
 const vorher=JSON.stringify(p.g)
 p.draw()
 assert.equal(JSON.stringify(p.g),vorher,p.id+' · Zustand durch Darstellung verändert')
 for(const h of beide){
  const b=p.modell[h]
  b.updateWorldMatrix(true,true)
  b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+h+' · '+o.name))
  if(bereit){
   assert(b.visible,p.id+' · fehlt '+h)
   const x=licht(b).getWorldPosition(new V()).x
   assert(h==='L'?x<0:x>0,p.id+' · Mündung über Mitte '+h+' bei '+x)
   assert(lokal(hand(h),b).length()<125,p.id+' · Hand am Griff '+h)
  }
 }
 const namen=[]
 rig.scene.traverseVisible(o=>{if(/^Hand-[LR]$/.test(o.name))namen.push(o.name)})
 assert.deepEqual(namen.sort(),['Hand-L','Hand-R'],p.id+' · Hände')
 bilder++
}
function schuss(p,h){
 const {modell:m,id,g}=p,b=m[h],frei=m[andere(h)],links=h==='L'
 const vorher=links?g.left:g.mag
 const z=id==='shockwave'?teil(b,'Pumpenschlitten').position.z:0
 const w=p.shots().length
 p.step({fire:true,pressed:true,links,linksDruck:links,rechts:!links,rechtsDruck:!links})
 assert.equal(p.shots().length,w+1,id+' · kein Schuss '+h)
 assert.equal(p.shots().at(-1).hand,h)
 bild(p)
 const impuls=p.w.pulses.at(-1)
 assert.equal(impuls.hand,h)
 assert.equal(blitze(frei).length,0,id+' · Licht der Gegenhand')
 const doppel=id==='double'&&g.fireMode==='both'&&vorher===2
 assert.equal(blitze(b).length,impuls.suppress?0:doppel?2:1,id+' · Licht '+h)
 if(doppel){
  const [a,b]=blitze(m[h])
  assert(a.position.x>0&&b.position.x<0)
  assert(teil(m[h],'Schlagstelle-1').visible&&teil(m[h],'Schlagstelle--1').visible)
 }
 if(id==='cop357'){
  const j=vorher-1
  assert.equal(impuls.fromChamber,j)
  nah(licht(b).position.x,j%2?10:-10)
  nah(licht(b).position.y,j>1?24:4)
 }
 if(id==='lemat'&&g.alt)assert(!teil(b,'Zentralpatrone').visible)
 if(id==='sw500')assert(!teil(teil(b,'Hülse '+impuls.fromChamber),'Geschoss').visible)
 p.step({},.026)
 bild(p)
 assert(Math.abs(b.rotation.x-frei.rotation.x)>.0001,id+' · Rückstoss '+h)
 if(id==='shockwave'||id==='vp9'){
  p.step({},impuls.rate*(id==='shockwave'?.5:.4)-.026)
  bild(p)
  if(id==='shockwave'){
   nah(teil(b,'Pumpenschlitten').position.z,z+99)
   nah(teil(frei,'Pumpenschlitten').position.z,z)
   assert(Math.abs(b.rotation.z)>Math.abs(frei.rotation.z)+.2)
  }else{
   nah(teil(b,'slide').position.z,43)
   nah(teil(frei,'slide').position.z,0)
  }
 }
 p.step({},1.4)
 bild(p)
}
function laden(p){
 p.step({reload:true})
 const {id,modell:m}=p,r=p.w.reload
 assert(r,id+' · Laden fehlt')
 let start=0
 for(const [i,h] of r.hands.entries()){
  const b=m[h],dauer=r.dauern?.[i]??r.duration/r.hands.length
  const zeit=new Set([.21,.49,.72].map(u=>start+dauer*u))
  for(const [t,k,seite] of r.marks)if(seite===h){
   zeit.add(t)
   if(k==='shell')zeit.add(t-.003)
  }
  for(const sek of [...zeit].sort((a,b)=>a-b)){
   p.phase(r,sek/r.duration)
   bild(p,false)
   const u=(sek-start)/dauer
   if(u>.2&&u<.78){
    assert(b.visible,id+' · aktive Hand '+h)
    assert(!m[andere(h)].visible,id+' · freie Hand hält zweite Waffe')
   }
   if(Math.abs(u-.49)<1e-6){
    if(id==='cop357')assert(teil(b,'Kippachse').rotation.x<-.8)
    if(id==='double')assert(teil(b,'Kipplauf').rotation.x<-.7)
    if(id==='sw500')assert(teil(b,'Fünfertrommel').position.x<-70)
   }
   if(r.marks.some(([t,k,seite])=>seite===h&&k==='shell'&&Math.abs(t-sek-.003)<1e-6)){
    const name=id==='c96'?'Ladestreifen':id==='sw500'?'Fünffachlader':r.kind==='zentral'?'Schrotladung':'Ladepatrone'
    assert(teil(b,name)?.visible,id+' · '+name+' fehlt '+h)
   }
  }
  start+=dauer
 }
 p.phase(r,1.01)
 bild(p)
 assert(!p.w.reload)
 assert.equal(p.g.left,p.cap)
 assert.equal(p.g.mag,p.cap)
 for(const b of Object.values(m)){
  for(const name of ['Ladestreifen','Ladepatrone','Fünffachlader','Schrotladung','Ersatzmagazin'])assert(!teil(b,name)?.visible,id+' · '+name+' nach Laden')
  if(id==='lemat')assert(teil(b,'Zentralpatrone').visible)
 }
}
for(const id of paare){
 const p=probe(id)
 const ziel=paarConfig(id,{...config(p.g),akimbo:true})
 assert(W.commitConfig(p.w,ziel,p.s.t),id+' · Einbau')
 const einbau=p.w.install
 assert(einbau.loadLeft)
 p.phase(einbau,.5)
 p.modell={R:p.b,L:teil(rig.scene,id+'-L')}
 bild(p,false)
 assert.equal(p.g.left,0)
 if(['sw500','c96','cop357','lemat','rhino','shockwave','double'].includes(id)){
  assert(!p.modell.L.visible&&p.b.visible,id+' · Ziehen aus dem Koffer')
 }
 p.phase(einbau,.69)
 bild(p,false)
 assert.equal(p.g.left,p.cap)
 p.phase(einbau,1.01)
 p.g.handwahl=true
 bild(p)
 p.w.near=1;p.w.wallSide=1;bild(p)
 p.w.wallSide=-1;bild(p)
 p.w.near=p.w.wallSide=0;p.w.sprint=1;bild(p)
 p.w.sprint=0;p.w.aim=1;bild(p)
 p.w.aim=0
 schuss(p,'L')
 if(['sw500','cop357','c96','double'].includes(id))schuss(p,'L')
 if(id==='cop357'){schuss(p,'L');schuss(p,'L')}
 schuss(p,'R')
 laden(p)
 p.step({inspect:true})
 const pruefung=p.w.inspect
 assert(pruefung,id+' · Inspektion')
 for(const u of [.29,.63,1.01]){
  p.phase(pruefung,u)
  bild(p,false)
  for(const h of beide)assert(lokal(hand(h),p.modell[h]).length()<125,id+' · Inspektion '+h)
  if(u<1){
   const [oben,unten]=u<.5?['R','L']:['L','R']
   const aktiv=p.modell[oben],wartet=p.modell[unten]
   if(id==='double')assert(teil(aktiv,'Kipplauf').rotation.x<-.7&&teil(wartet,'Kipplauf').rotation.x===0)
   if(id==='sw500')assert(teil(aktiv,'Fünfertrommel').position.x<-70&&teil(wartet,'Fünfertrommel').position.x===0)
  }
 }
 p.step({fire:true,pressed:true,links:true,linksDruck:true,rechts:true,rechtsDruck:true})
 bild(p)
 assert.deepEqual(p.shots().slice(-2).map(e=>e.hand),['L','R'],id+' · beide Abzüge')
 for(const b of Object.values(p.modell))assert.equal(blitze(b).length,id==='vp9'?0:1,id+' · beide Mündungen')
 const modell=benchModel(id,{},false,false,p.g)
 assert.equal(modell.children.length,2,id+' · Ablage')
 p.s.montage={time:.75,gun:p.g}
 bild(p,false)
 const punkte=rig.anchors()
 assert(punkte.grip&&punkte.L?.grip,id+' · Anker in Montage')
}
for(const id of ['double','lemat']){
 const p=paar(id,30)
 if(id==='double')p.g.fireMode='both'
 else p.g.alt=true
 schuss(p,'L')
 if(id==='lemat')assert(teil(p.b,'Zentralpatrone').visible)
 assert.equal(p.g.mag,p.cap)
 schuss(p,'R')
 laden(p)
}
console.log(paare.length+' neue Akimbo-Paare · '+bilder+' geprüfte Handkamerabilder mit Rückstoss, Mündungen, Ladephasen und Montage.')
