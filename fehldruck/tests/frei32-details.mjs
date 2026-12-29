// node tests/frei32-details.mjs
// Dieselben Körper und Gelenke wie in der Handkamera und beim Anprobieren.
import assert from 'node:assert/strict'
import {W,probe,rig,lokal,nah} from './animationsprobe.mjs'
const {benchModel}=await import('../arms.js')
import {entwurf} from '../werkstatt-vorschlag.js'
import {frei32} from '../werkstatt-32a.js'

const ids=['double','w1887','hs10','m1911','mp40','garand','stg44','mg34']
assert.deepEqual(Object.keys(frei32).sort(),[...ids].sort())
const beschlag={
 double:'Auszieher links',w1887:'Bügelsperre',hs10:'Lichtschalter',m1911:'Schlittenfang',
 mp40:'Blankes Schaftgelenk',garand:'Clipverriegelung',stg44:'Sicherungsflügel',mg34:'Gurtklinke'
}
function sichtbar(b,name){
 const teile=[]
 b.traverseVisible(n=>{if(n.name===name)teile.push(n)})
 return teile
}
function teil(b,name){
 const liste=sichtbar(b,name)
 assert.equal(liste.length,1,b.name+' · '+name)
 return liste[0]
}
function muster(id,extra={}){
 const plan=entwurf(id,null,'frei')
 const p=probe(id,120,{...plan.config,...extra})
 p.g.selected=plan.load
 p.fill(p.cap)
 p.draw()
 return p
}
function schuss(p){
 p.step({fire:true,pressed:true})
 assert.equal(p.shots().length,1,p.id)
 p.step({},.022)
}
for(const id of ids){
 const p=muster(id),b=p.b,name=beschlag[id]
 const teil32=id==='mp40'?teil(b,name).parent:teil(b,name)
 const pos=lokal(teil32,b),winkel=teil32.quaternion.clone()
 const sitz=['m1911','stg44','mp40'].includes(id)?teil(b,'mag').position.clone():null
 p.step({inspect:true})
 const i=p.w.inspect
 assert(i,id+' Prüfen')
 if(id==='hs10'){
  p.phase(i,W.pruefmarke(p.g,2)-.01)
  assert.equal(sichtbar(b,'Lichtkegel').length,0)
 }
 p.phase(i,.38)
 const inHand=lokal(teil32,b)
 if(sitz)nah(teil(b,'mag').position.distanceTo(sitz),0)
 assert(inHand.distanceTo(pos)>3||winkel.angleTo(teil32.quaternion)>.2,id+' Beschlag')
 if(id==='mp40'){
  assert.equal(p.g.geklappt,true)
  nah(teil(b,'Schaft · wire').rotation.y,0)
 }
 if(id==='hs10')assert(teil(b,'Lichtkegel').scale.z>.96)
 if(id==='m1911'){
  assert(teil(b,'slide').position.z>30)
  assert.equal(teil(b,'Kontrastkimme').parent.parent,teil(b,'slide'))
 }
 if(id==='w1887')assert(teil(b,'Lederwicklung am Bügel').parent.rotation.x>.4)
 if(id==='mg34')assert(teil(b,'Zuführdeckel').parent.rotation.x<-.8)
 b.updateWorldMatrix(true,true)
 b.traverseVisible(n=>assert(n.matrixWorld.elements.every(Number.isFinite),id+' · '+n.name))
 if(id==='hs10'){
  p.phase(i,W.pruefmarke(p.g,3)-.01)
  teil(b,'Lichtkegel')
  p.phase(i,W.pruefmarke(p.g,3)+.01)
  assert.equal(sichtbar(b,'Lichtkegel').length,0)
 }
 p.phase(i,.89)
 nah(lokal(teil32,b).distanceTo(pos),0)
 nah(winkel.angleTo(teil32.quaternion),0)
 if(id==='mp40')assert(teil(b,'Schaft · wire').rotation.y>3)
 if(id==='hs10')assert.equal(sichtbar(b,'Lichtkegel').length,0)
 if(id==='m1911'){
  // Am Ende der Kontrolle gleitet der Schlitten noch in die Ruhelage.
  assert(teil(b,'slide').position.z<10)
  p.phase(i,1)
  nah(teil(b,'slide').position.z,0)
 }

 // Vom identischen Körper aus bauen wir zurück und wieder ein. Durch
 // den Katalog dürfen auch ausserhalb der Schale keine Altteile bleiben.
 const ablage=benchModel(id,entwurf(id,null,'frei'))
 teil(ablage,name)
 const serie=benchModel(id)
 assert.equal(sichtbar(serie,name).length,0,id)
 teil(serie,'Seriengehäuse')
 teil(ablage,name)
 const alt=probe(id),ziel=entwurf(id,null,'frei').config
 assert(W.commitConfig(alt.w,ziel,alt.s.t),id+' Einbau')
 const einbau=alt.w.install
 alt.phase(einbau,.21)
 assert.equal(sichtbar(alt.b,name).length,0,id)
 alt.phase(einbau,.48)
 const schale=teil(alt.b,'Gehäuse · '+frei32[id].name)
 assert(schale.position.length()>10,id+' Schalenbewegung')
 alt.phase(einbau,.72)
 nah(schale.position.length(),0)
 alt.phase(einbau,1.1)
 assert.equal(alt.g.gehaeuse,'frei32')
 teil(alt.b,name)
 assert(W.commitConfig(alt.w,entwurf(id,null,'serie').config,alt.s.t))
 alt.phase(alt.w.install,1.1)
 assert.equal(sichtbar(alt.b,name).length,0,id+' Rückbau')
}
{
 const p=muster('double')
 schuss(p)
 p.step({},.91)
 const bestand=p.count()
 p.step({inspect:true})
 p.phase(p.w.inspect,.49)
 assert.equal(p.g.mag,1)
 assert.equal(sichtbar(p.b,'Patrone-1').length,0)
 teil(p.b,'Patrone--1')
 assert(teil(p.b,'Auszieher rechts').position.z>teil(p.b,'Auszieher links').position.z+15)
 assert.equal(p.count(),bestand)
}
{
 const p=muster('m1911')
 p.fill(1)
 schuss(p)
 p.step({},.2)
 assert(teil(p.b,'slide').position.z>30)
 assert(teil(p.b,'Schlittenfang').rotation.x<-.25)
}
{
 const p=muster('garand')
 p.fill(1)
 schuss(p)
 p.step({},.086)
 assert(lokal(teil(p.b,'Clipkanten'),p.b).y>80)
 p.step({},.8)
 assert.equal(sichtbar(p.b,'Clipkanten').length,0)
 const q=muster('garand')
 q.fill(3)
 q.step({reload:true})
 q.phase(q.w.reload,.3)
 assert.equal(sichtbar(q.b,'Clipkanten').length,0)
 assert(teil(q.b,'Clipverriegelung').rotation.x<-.26)
}
{
 const p=muster('mg34')
 const marke=()=>sichtbar(p.b,'Gurtmarke')[0].parent.name
 const start=marke()
 schuss(p)
 assert.notEqual(marke(),start)
 assert(teil(p.b,'Gurtklinke').rotation.x<-.2)
 p.step({},.71)
 p.fill(4)
 p.draw()
 assert.equal(sichtbar(p.b,'Lasche 5').length,0)
 teil(p.b,'Lasche 4')
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.43)
 assert.equal(sichtbar(p.b,'Offene Gurtführung').length,0)
 p.phase(r,.6)
 teil(p.b,'Offene Gurtführung')
 teil(p.b,'Lasche 11')
 assert.equal(marke(),start)
}
for(const id of ['w1887','hs10']){
 const p=muster(id,{akimbo:true})
 const links=rig.scene.getObjectByName(id+'-L')
 const merk=id==='w1887'?'Lederwicklung am Bügel':'Lichtkegel'
 p.step({inspect:true})
 const i=p.w.inspect
 for(const [t,b,still] of [[.27,p.b,links],[.59,links,p.b]]){
  p.phase(i,t)
  if(id==='w1887'){
   assert(teil(b,merk).parent.rotation.x>.4)
   nah(teil(still,merk).parent.rotation.x,0)
  }else{
   teil(b,merk)
   assert.equal(sichtbar(still,merk).length,0)
  }
 }
}
console.log('3.2a · 8 freie Gehäuse, Montage, Rückbau, Prüfung, Kammern, Gurt, Clip, Schlitten und Akimbo')
