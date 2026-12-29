// node tests/kit32c-kurz.mjs
// Die Sonderproben im echten Takt des Spiels ausführen und rückwärts
// abtasten. Jeder Beschlag muss der Mechanik seiner eigenen Waffe folgen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {current,capacity} from '../weapons.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {schiessstand} from '../progress.js'
import {detailsKurz,probenKurz} from '../werkstatt-32c-kurz.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const nah=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,a+' statt '+b)
const ids='pistol compact eagle g18 b93 c96 p08 vp9 m92 p210 revolver sw500 saa rhino'.split(' ')
assert.deepEqual(Object.keys(detailsKurz),ids)
for(const id of ids){
 const p=entwurf(id,null,'kittaktik'),g=current(schiessstand(id,{[id]:p}).w)
 const vorher=structuredClone(g),probe=probenKurz[id]
 assert.deepEqual(sonderproben(g),[probe],id)
 assert.deepEqual(sonderproben({...g,detail:'standard'}),[],id)
 const film=vorfuehrung(g,p,probe.art,probe.wechsel)
 const {anfang,marken}=film.ablauf(),start=current(anfang.w)
 const bild=t=>rig.probe(renderer,film.zeige(t),{})[0]
 const beschlag='Detail · '+detailsKurz[id].options[1].label
 function teil(t,name=beschlag,a=bild(t)){
  const gefunden=[]
  a.body.traverseVisible(o=>{if(o.name===name)gefunden.push(o)})
  assert.equal(gefunden.length,1,[id,name,t].join(' · '))
  return gefunden[0]
 }
 function lage(t,name){
  const a=bild(t)
  return a.body.matrixWorld.clone().invert().multiply(teil(t,name,a).matrixWorld)
 }
 const vorherige=lage(0)
 const schuesse=marken.filter(m=>m.art==='shot')
 const huelsen=marken.filter(m=>m.art==='shell')
 switch(id){
  case 'pistol':
  case 'eagle':
  case 'p210':{
   const steg=id==='pistol'?'Detail · Brückenindex':id==='p210'?beschlag:null
   const spur=id==='p210'?'Detail · Sportmarken':beschlag
   const t=id==='eagle'?.2:.17
   assert.equal(probe.tempo,.125)
   const weg=lage(t,spur).elements[14]-lage(0,spur).elements[14]
   nah(weg,id==='pistol'?37:id==='eagle'?66:36)
   if(steg)nah(lage(t,steg).elements[14],lage(0,steg).elements[14])
   break
  }
  case 'compact':{
   const wert=t=>teil(t,'Magazinraste').rotation.x
   assert(start.mag>0&&start.mag<capacity(start))
   assert(wert(.51)>.5)
   nah(wert(.75),0)
   nah(wert(0),0)
   break
  }
  case 'g18':{
   const wert=t=>teil(t).parent.rotation.x
   assert.equal(start.fireMode,'single')
   assert.equal(schuesse.length,4)
   nah(wert(.57),.35)
   assert(Math.abs(wert(.31))<.1)
   nah(wert(.25),-.35)
   break
  }
  case 'b93':{
   const griff=t=>bild(t).hands.fold.rotation.x
   const anzahl=t=>teil(t).children.filter(o=>o.visible&&o.name.startsWith('Salvenfeld')).length
   assert.equal(schuesse.length,3)
   assert.equal(start.laser,'none')
   nah(griff(.55),0)
   nah(griff(1.4),1.36)
   assert(griff(.22)>.4&&griff(.22)<1)
   for(const i of [2,0,1])assert.equal(anzahl(schuesse[i].zeit),i+1)
   assert.equal(anzahl(0),0)
   break
  }
  case 'c96':
   assert.equal(start.schaft,'wood')
   assert.equal(start.optic,'iron')
   assert.equal(start.magazine,'standard')
   assert.equal(huelsen.length,capacity(start))
   assert(bild(.88).neu.streifen.visible)
   nah(lage(.88,'Detail · Verschlussring').elements[14],48)
   break
  case 'p08':{
   const {knie,gelenk}=bild(.17).neu
   assert(knie.rotation.x>.9)
   nah(gelenk.rotation.x,-2*knie.rotation.x)
   assert.equal(teil(.17).parent.parent,knie)
   assert.equal(teil(.17,'Detail · Vorderband').parent.parent,gelenk)
   nah(bild(.28).neu.knie.rotation.x,0)
   break
  }
  case 'vp9':
   nah(teil(.5).parent.parent.rotation.z,.92)
   nah(lage(.5).elements[14],43)
   break
  case 'm92':
   assert(teil(.19).parent.parent.rotation.x>1.3)
   nah(bild(.31).neu.hahn.rotation.x,0)
   break
  case 'revolver':
   assert(teil(.44).parent.parent.position.z>28)
   nah(bild(.65).ejector.position.z,0)
   break
  case 'sw500':
   nah(lage(.45).elements[12],-76)
   nah(teil(.45,'Detail · Druckstück').parent.parent.position.z,32)
   assert.equal(capacity(start),5)
   break
  case 'saa':{
   assert(teil(.9).parent.parent.rotation.y<-1.2)
   assert(Math.abs(teil(.9,'Detail · Hahnauflage').parent.parent.rotation.x)>.35)
   const winkel=i=>bild(huelsen[i].zeit).neu.walze.rotation.z
   nah(winkel(0)-winkel(1),Math.PI/3,.015)
   assert.equal(huelsen.length,capacity(start)*(start.akimbo?2:1))
   break
  }
  case 'rhino':{
   const anzahl=t=>teil(t).children.filter(o=>o.name.startsWith('Kammerfenster')&&o.children.some(m=>m.isGroup&&m.visible)).length
   for(const i of [5,1,4,0])assert.equal(anzahl(huelsen[i].zeit),i+1)
   assert.equal(anzahl(0),0)
   break
  }
 }
 // Auch in der gewöhnlichen Prüfung mit montiertem Kombimodul und
 // beim langen Ladeablauf mit Prisma brauchen die Teile freien Weg.
 if(id==='b93'||id==='c96'){
  const normal=vorfuehrung(g,p,id==='b93'?'inspect':'reload')
  for(const zeit of [.26,.32,.4,.56]){
   const a=rig.probe(renderer,normal.zeige(zeit*normal.dauer),{})[0]
   a.body.updateWorldMatrix(true,true)
   const lokal=a.body.matrixWorld.clone().invert()
   const grenzen=teil=>{
    const box=new THREE.Box3()
    teil.traverseVisible(o=>{
     if(!o.isMesh||!o.geometry.attributes.paint||o.material.defines?.INK)return
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
     box.union(o.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(lokal,o.matrixWorld)))
    })
    assert(!box.isEmpty())
    return box
   }
   const [beweglich,fest]=id==='b93'?[a.hands.fold,a.laser]:[a.neu.streifen,a.optik]
   assert(!grenzen(beweglich).intersectsBox(grenzen(fest)),id+' · Kollision bei '+zeit)
  }
 }
 const ende=current(film.zeige(film.dauer).w)
 if(probe.art==='reload')assert.equal(ende.mag,capacity(ende),id)
 const neu=lage(0)
 vorherige.elements.forEach((v,i)=>nah(neu.elements[i],v))
 assert.deepEqual(g,vorher,id)
}
console.log('3.2c · 14 Kurzwaffen mit bewegten Beschlägen und rückwärts abspielbaren Sonderproben geprüft.')
