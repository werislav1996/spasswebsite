import {sdLauf} from '../werkstatt-sd.js'
// node tests/werkstatt28.mjs
// Nicht nur Anker vergleichen. Hier zählen die tatsächlich gezeichneten
// Flächen der Handkamera, einschliesslich der beweglichen Anbauteile.
import assert from 'node:assert/strict'
import {probe,V,rig,nah} from './animationsprobe.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {groups} from '../ausruestung.js'
import {laeufe,muendungen} from '../werkstatt-teile.js'
const werte=(id,k)=>groups({id}).find(f=>f.key===k)?.options.map(o=>o.value)
const {imHeck}=await import('../arms-rahmen.js')

let laeufeGeprueft=0,huellen=0
function muendung(p){
 const b=p.b,m=b.getObjectByName('Mündungslicht').position.clone()
 m.z+=4
 b.updateWorldMatrix(true,true)
 const teile=[]
 b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint)teile.push(o)})
 // Leicht aus der Mitte zielen, damit der Strahl keine Dreiecksecke trifft.
 const vorn=b.localToWorld(new V(.29,m.y+.37,-2000))
 const blick=new V(0,0,1).transformDirection(b.matrixWorld)
 const hit=new THREE.Raycaster(vorn,blick).intersectObjects(teile,false)[0]
 assert(hit,p.id)
 const z=b.worldToLocal(hit.point).z
 assert(Math.abs(m.z-z)<3,p.id+' '+p.g.muzzle+' Δ '+(m.z-z))
 if(p.id==='w1897')assert.notEqual(hit.object.parent.name,'Gehäuse · Hitzeschutz')
 laeufeGeprueft++
 return z
}
for(const id of ['an94','m95','w1897']){
 for(const barrel of laeufe(id))for(const muzzle of muendungen(id)){
  if(sdLauf(barrel)&&muzzle!=='standard')continue
  const gehaeuse=id==='w1897'?'langrahmen':'none'
  const p=probe(id,120,{gehaeuse,barrel,muzzle})
  p.draw()
  const z=muendung(p)
  p.step({pressed:true})
  const t=p.shots()[0].time
  for(const dt of [.013,.041,.066,.143]){
   p.step({},t+dt-p.s.t)
   const weg=muendung(p)-z
   if(id==='an94'){
    nah(weg,p.b.getObjectByName('Rücklaufgruppe').position.z)
    if(dt===.041)nah(weg,21)
   }
   if(dt===.143)nah(weg,0)
  }
 }
}
for(const id of alle100){
 if(!werte(id,'magazine')?.includes('clear'))continue
 const p=probe(id,60,{magazine:'clear'})
 const mag=p.b.getObjectByName('mag').getObjectByName('Magazin · clear')
 const glas=mag.getObjectByName('Klarsichthülle')
 assert(glas?.material.transparent&&glas.material.opacity<1,id)
 const reihe=mag.getObjectByName('Sichtpatronen')
 for(const n of [0,3,p.cap]){
  p.fill(n);p.draw()
  const ist=reihe.children[0].geometry.drawRange.count/reihe.userData.indices
  assert.equal(ist,n,id)
 }
 huellen++
}
assert.equal(huellen,34)
console.log(laeufeGeprueft,'Mündungspositionen und',huellen,'Klarsichtmagazine geprüft')

// Der Mittelpunkt der linken Hand kann im Bild liegen, während die rechte
// Manschette mitten durch das Magazin geht. Beide Ärmelteile lokal prüfen.
// Die Stoffbahn hat normierte Länge, die Manschette feste Modellmasse.
const bund=rig.scene.getObjectByName('Manschette-R')
const teile=bund.parent.children,stoff=teile[teile.indexOf(bund)-1]
assert.equal(stoff.name,'Arbeitsärmel')
const punkt=new V(),lokal=new THREE.Matrix4(),inverse=new THREE.Matrix4()
function frei(teil,arm,info){
 inverse.copy(arm.matrixWorld).invert()
 const stoffbahn=arm===stoff
 const unten=stoffbahn?-.62:-63,oben=stoffbahn?.48:2
 teil.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry.attributes.paint)return
  lokal.multiplyMatrices(inverse,o.matrixWorld)
  const {attributes,index,drawRange}=o.geometry
  // Marken für verbrauchte Patronen können im Puffer verbleiben.
  const begrenzt=Number.isFinite(drawRange.count)
  const n=begrenzt?drawRange.count:attributes.position.count
  for(let j=0;j<n;j++){
   const i=begrenzt?index.getX(drawRange.start+j):j
   punkt.fromBufferAttribute(attributes.position,i).applyMatrix4(lokal)
   if(punkt.y<unten||punkt.y>oben)continue
   const r=stoffbahn?(punkt.y<0?62:55):51
   if(punkt.x**2+punkt.z**2<r*r)assert.fail(info+' · '+arm.name+' · '+teil.name)
  }
 })
}
let umbauten=0,fest=0,posen=0
for(const id of alle100){
 if(id==='pump')continue // Röhrenmagazin ohne herausnehmbaren Kasten
 const rahmen=(werte(id,'gehaeuse')??[]).filter(k=>imHeck(id,k))
 if(['aug','famas','xm25','wa2000','m95','six12'].includes(id))rahmen.push('none')
 for(const gehaeuse of rahmen)for(const magazine of werte(id,'magazine')??['standard']){
  const p=probe(id,60,{gehaeuse,magazine})
  const mag=p.b.getObjectByName('mag'),ersatz=p.b.getObjectByName('Ersatzmagazin')
  assert(mag&&ersatz,id)
  if(gehaeuse==='none')fest++
  else umbauten++
  function bild(phase){
   p.b.updateWorldMatrix(true,true)
   for(const arm of [stoff,bund]){
    arm.updateWorldMatrix(true,false)
    for(const teil of [mag,ersatz])if(teil.visible)frei(teil,arm,id+' '+magazine+' '+phase)
   }
   posen++
  }
  p.fill(0);p.g.reserve=p.cap;p.draw()
  bild('Haltung')
  p.step({reload:true})
  const r=p.w.reload
  assert(r,id)
  for(const u of [.05,.15,.2,.22,.25,.29,.32,.36,.42,.48,.53,.56,.59,.60,.61,.62,.625,.63,.64,.65,.66,.67,.68,.69,.70,.74,.78,.8,.9,.95]){
   p.phase(r,u);bild(u)
  }
  p.phase(r,1.04)
  assert.equal(p.mag(),p.cap,id)
  bild('Verriegelt')
  // Beim Vorzeigen dreht sich die Waffe unabhängig vom Kamerawinkel.
  for(const left of [false,true]){
   p.s.montage={gun:p.g,time:.75,left}
   p.draw();bild('Umbauvorschau')
   delete p.s.montage
  }
  p.step({inspect:true})
  const aktion=p.w.inspect
  for(const u of [.2,.45,.6,.8]){
   p.phase(aktion,u);bild('Inspektion '+u)
  }
  p.phase(aktion,1.05)
  if(id==='akm'){
   p.fill(3);p.g.reserve=p.cap
   p.step({reload:true})
   const rest=p.w.reload
   for(const u of [.22,.53,.65,.675,.69]){
    p.phase(rest,u);bild('Restmagazin '+u)
   }
  }
 }
}
assert.equal(umbauten,127) // Einschliesslich der neuen Zuführungen an den Heckumbauten.
assert.equal(fest,19)
console.log(umbauten,'Heckumbauten,',fest,'fest eingebaute Varianten,',posen,'Armhaltungen geprüft')
