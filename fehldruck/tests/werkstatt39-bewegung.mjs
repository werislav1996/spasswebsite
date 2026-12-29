// node tests/werkstatt39-bewegung.mjs
// Bewegliche Modelle und beide Handschuhe im selben THREE-Kameraraum.
import assert from 'node:assert/strict'
import {probe,rig,hand,lokal,V,nah} from './animationsprobe.mjs'
import {neu128} from '../arsenal128.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const feuer={pressed:true,fire:true}
const gun=(p,h)=>h==='L'?rig.scene.getObjectByName(p.id+'-L'):p.b
const teil=(p,name,h='R')=>gun(p,h).getObjectByName(name)
const griff=(h,q,...ort)=>nah(lokal(hand(h),q).distanceTo(new V(...ort)),0)
const sichtbar=(p,name)=>{
 const list=[]
 p.b.traverseVisible(o=>{if(o.name===name)list.push(o)})
 return list
}
const sekunde=(p,r,t)=>p.phase(r,t/r.duration)
let marken=0
for(const id of ['rsh12','judge','axe']){
 for(const schnell of id==='axe'?[false]:[false,true]){
  const p=probe(id,120,{akimbo:true,...(schnell?{zubehoer:'speedloader'}:{})})
  p.fill(0);p.step({reload:true})
  const r=p.w.reload
  assert.deepEqual(r.hands,['R','L'])
  for(const [t,k,h] of r.marks){
   if(k!=='shell')continue
   const s=h==='L'?-1:1,off=h==='L'?'R':'L'
   const q=teil(p,id==='axe'?'Schrotpatrone':'Lader',h)
   sekunde(p,r,t-.001)
   assert(q.visible,id+' '+h+' vor dem Einsetzen')
   const ziel=id==='axe'||schnell?q:q.children.find(o=>o.name==='Patrone'&&o.visible)
   griff(off,ziel,-17*s,-21,schnell?49:23)
   if(id==='axe'){
    assert(teil(p,'Ladeklappe',h).rotation.x<-.4)
    griff(h,teil(p,'Unterhebel',h),3*s,-43,67)
   }else{
    const z=teil(p,'Fünfschusstrommel',h)
    for(const patrone of q.children.filter(m=>m.name==='Patrone'&&m.visible)){
     const ort=lokal(patrone,z)
     assert(z.children.some(o=>o.name.startsWith('Kammer ')&&Math.hypot(o.position.x-ort.x,o.position.y-ort.y)<.01))
    }
   }
   const vorher=lokal(hand(off),gun(p,h))
   sekunde(p,r,t+.001)
   assert.equal(q.visible,schnell)
   assert(lokal(hand(off),gun(p,h)).distanceTo(vorher)<1,id+' '+h+' Hand springt an der Marke')
   assert(hand(off).getObjectByName('Daumenkuppe').rotation.x<-.24)
   marken++
  }
  p.phase(r,1)
  for(const h of ['R','L'])griff(h,gun(p,h),h==='L'?-3:3,-66,8)
 }
}
// Einschieben und Anheben, auch bei unterschiedlichen Abständen der Rollen.
for(const [barrel,breite] of [['short',189],['standard',233],['heavy',262]]){
 const p=probe('luchs',120,{barrel,fireMode:'pump'})
 p.step(feuer)
 const [e]=p.w.pulses
 const bolzen=teil(p,'Aufgelegter Bolzen'),heber=teil(p,'Bolzenheber')
 assert(!bolzen.visible)
 for(const u of [.4,.71,.79,1]){
  p.step({},e.time+u*e.rate-p.s.t)
  const arme=sichtbar(p,'Federarm'),sehnen=sichtbar(p,'Zugsehne')
  assert.equal(arme.length,2)
  for(const [j,q] of sehnen.entries()){
   const spitze=q.localToWorld(new V(0,0,-1))
   const rolle=arme[j].localToWorld(new V((j?1:-1)*(breite-34),0,92))
   nah(spitze.distanceTo(rolle),0)
   if(u===1)nah(q.getWorldPosition(new V()).distanceTo(bolzen.localToWorld(new V(0,0,73))),0)
  }
  if(u===.4)griff('L',teil(p,'Spannhebel'),-19,-19,135)
  if(u===.71){
   assert(bolzen.visible&&bolzen.position.y>-17&&bolzen.position.y<29)
   nah(bolzen.position.y-heber.position.y,6)
  }
 }
}
{
 const p=probe('luchs',120,{fireMode:'pump'})
 p.fill(0);p.step({reload:true})
 const r=p.w.reload,q=teil(p,'Aufgelegter Bolzen')
 p.phase(r,.69)
 assert(!q.visible)
 p.phase(r,.81)
 assert(q.visible&&q.position.y<10)
 griff('L',teil(p,'Spannhebel'),-19,-19,135)
 p.phase(r,.92)
 nah(q.position.y,29)
}
for(const fireMode of ['single','both']){
 const p=probe('nitro',120,{fireMode})
 p.step(feuer);p.step({},1.1);p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.246)
 const auszug=sichtbar(p,'Auszieherklaue')
 assert.equal(auszug.filter(o=>o.position.z>4).length,p.shots().length)
 for(const [t,k,,lauf] of r.marks){
  if(k!=='shell')continue
  sekunde(p,r,t-.001)
  const q=teil(p,'Expresspatrone')
  nah(q.position.x,lauf?17:-17)
  griff('L',q,-17,-21,23)
 }
}
for(const id of ['alien','af2011']){
 const p=probe(id,120,{akimbo:true})
 p.step({optik:true});p.step({},.2);p.step({...feuer,links:true,rechts:true})
 assert.equal(p.shots().length,id==='alien'?2:4)
 p.step({},.019)
 for(const h of ['R','L']){
  assert(teil(p,'slide',h).position.z>14)
  assert(teil(p,'Ladefenster links',h).visible)
  if(id==='af2011')assert(teil(p,'Ladefenster rechts',h).visible)
 }
 p.step({},.5)
 for(const h of ['R','L'])assert(!teil(p,'Ladefenster links',h).visible)
 p.step({...feuer,rechts:true})
 p.step({},.019)
 assert(teil(p,'Ladefenster links').visible&&!teil(p,'Ladefenster links','L').visible)
}
for(const [id,magazine,x,y] of [['af2011','twin',36,76],['alien','drum',14,72]]){
 const p=probe(id,120,{akimbo:true,magazine})
 p.fill(0);p.g.reserve=p.cap*2
 p.step({reload:true})
 const r=p.w.reload
 for(const [j,h] of r.hands.entries()){
  const rechts=h==='R',q=teil(p,'Ersatzmagazin',h)
  p.phase(r,(j+.54)/2)
  assert(q.visible)
  griff(rechts?'L':'R',q,rechts?-x:x,-.73*y,6)
 }
}
for(const magazine of ['drum','compactDrum']){
 const p=probe('snake',120,{...entwurf('snake',null,'frei').config,magazine,fireMode:'both',zubehoer:'fenster'})
 p.step(feuer);p.step({},.019)
 for(const s of ['links','rechts'])nah(lokal(teil(p,'Ladefenster '+s),p.b).z,156)
 p.step({},1.1);p.step({reload:true})
 const r=p.w.reload
 assert.equal(r.seiten128.length,2)
 for(const [j,i] of r.seiten128.entries()){
  for(const t of [.25,.34,.51,.65,.71]){
   p.phase(r,(j+t)*.5)
   const fest=sichtbar(p,i?'Zuführung links':'Zuführung rechts')
   assert.equal(fest.length,1)
   nah(lokal(fest[0],p.b).distanceTo(new V(i?-24:24,-42,156)),0)
   const frei=sichtbar(p,i?'Zuführung rechts':'Zuführung links')
   assert.equal(frei.length,1)
   const fenster=sichtbar(p,'Sichtpatrone')
   assert.equal(fenster.filter(q=>i?q.position.x<0:q.position.x>0).length,4)
   if(t===.34||t===.51)assert.equal(fenster.length,4)
   if(t===.71)assert.equal(fenster.length,8)
   if(t===.51)assert(lokal(frei[0],p.b).y<-200)
  }
 }
}
for(const id of neu128){
 const p=probe(id,60,entwurf(id,null,'kittaktik').config)
 p.step({inspect:true})
 const r=p.w.inspect
 assert(r,id+' Inspektion')
 for(const u of [.14,.31,.46,.62,.79,.98]){
  p.phase(r,u)
  const vor=structuredClone(p.g)
  p.draw()
  assert.deepEqual(p.g,vor,id+' Inspektion verändert Ladung')
  p.b.updateWorldMatrix(true,true)
  p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' '+o.name))
 }
}
console.log({waffen:neu128.length,marken})
