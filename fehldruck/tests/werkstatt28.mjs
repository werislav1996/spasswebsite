import {sdLauf} from '../werkstatt-sd.js'
// node tests/werkstatt28.mjs
// Nicht nur Anker vergleichen. Hier zählen die tatsächlich gezeichneten
// Flächen der Handkamera, einschliesslich der beweglichen Anbauteile.
import assert from 'node:assert/strict'
import {probe,V,rig,nah,hand} from './animationsprobe.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {treffer} from '../werkstatt-suche.js'
import {config,groups} from '../ausruestung.js'
import {laeufe,muendungen} from '../werkstatt-teile.js'
const werte=(id,k)=>groups({id}).find(f=>f.key===k)?.options.map(o=>o.value)
const {imHeck}=await import('../arms-rahmen.js')

let laeufeGeprueft=0
const huellen=[],klarsicht=[]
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
 // Bei Uzi und USAS-12 ist der Klarsichtkasten erst im Kit verfügbar.
 const gehaeuse=werte(id,'magazine')?.includes('clear')?'none':'kitmodern'
 const row=groups({id,...config({id}),gehaeuse}).find(r=>r.key==='magazine')
 const option=row?.options.find(o=>o.value==='clear'&&!o.disabled)
 if(!option)continue
 if(option.label.startsWith('Klarsicht'))klarsicht.push(id)
 const p=probe(id,60,{magazine:'clear',gehaeuse})
 // Beim Nagler sitzt der Kasten an der beweglichen Schiene.
 const traeger=p.b.getObjectByName(id==='nail'?'Nagelschiene':'mag')
 const mag=traeger?.getObjectByName('Magazin · clear')
 assert(mag,id)
 const glas=mag.getObjectByName('Klarsichthülle')
 assert(glas?.material.transparent&&glas.material.opacity<1,id)
 const reihe=mag.getObjectByName('Sichtpatronen')
 for(const n of [0,3,p.cap]){
  p.fill(n);p.draw()
  assert(traeger.visible&&mag.visible&&glas.visible,id)
  const ist=reihe.children[0].geometry.drawRange.count/reihe.userData.indices
  assert.equal(ist,n,id)
 }
 huellen.push(id)
}
// Die 17 neuen Kästen aus 5.6 und 6.1 heissen „Klarsicht…“. Bei der
// SIX12 ist die Klarsichtkassette ein Extra für die bestehende Trommel.
const transparent=treffer('Transparent').filter(id=>alle100.includes(id))
assert.equal(transparent.length,37)
assert.equal(klarsicht.length,17)
assert.deepEqual(huellen.sort(),[...transparent,...klarsicht].sort())
// Die Fenster von Trommel und Gurtkasten gehören zu eigenen Magazinen.
for(const [id,k] of [['ppsh','rad75'],['m1919','gurt75']]){
 const row=groups({id,...config({id})}).find(r=>r.key==='magazine')
 assert(row.options.some(o=>o.value===k&&!o.disabled&&o.label.startsWith('Klarsicht')),id)
}
assert.deepEqual(treffer('Klarsicht').filter(id=>alle100.includes(id)).sort(),[...klarsicht,'six12','ppsh','m1919'].sort())
console.log(laeufeGeprueft,'Mündungspositionen und',huellen.length,'Klarsichtmagazine geprüft')

// Der Mittelpunkt der linken Hand kann im Bild liegen, während die rechte
// Manschette mitten durch das Magazin geht. Beide Ärmelteile lokal prüfen.
// Die Stoffbahn hat normierte Länge, die Manschette feste Modellmasse.
const bund=rig.scene.getObjectByName('Manschette-R')
const teile=bund.parent.children,stoff=teile[teile.indexOf(bund)-1]
assert.equal(stoff.name,'Arbeitsärmel')
// Die Hüllzylinder schliessen an den schmalen Ärmelenden Luft ein.
// Bei einem Verdacht die sichtbaren Flächen beider Teile schneiden.
function flaechen(teil){
 const netze=[]
 teil.updateWorldMatrix(true,true)
 teil.traverseVisible(o=>{
  if(!o.isMesh||!o.geometry.attributes.paint||o.material.defines?.INK)return
  const {index,attributes,drawRange}=o.geometry
  const ende=Math.min(index.count,drawRange.start+drawRange.count)
  const punkte=[],dreiecke=[],box=new THREE.Box3()
  function ecke(j){
   const i=index.getX(j)
   if(!punkte[i]){
    punkte[i]=new V().fromBufferAttribute(attributes.position,i).applyMatrix4(o.matrixWorld)
    box.expandByPoint(punkte[i])
   }
   return punkte[i]
  }
  for(let j=drawRange.start;j<ende;j+=3)dreiecke.push([ecke(j),ecke(j+1),ecke(j+2)])
  if(dreiecke.length)netze.push({box,dreiecke})
 })
 assert(netze.length,teil.name+' ohne Prüfflächen')
 return netze
}
const strahl=new THREE.Ray(),schnitt=new V()
function kreuzt(a,b,dreieck){
 strahl.origin.copy(a)
 strahl.direction.subVectors(b,a).normalize()
 return strahl.intersectTriangle(...dreieck,false,schnitt)&&schnitt.distanceToSquared(a)<=a.distanceToSquared(b)
}
function schneidet(teil,arm){
 const seiten=flaechen(arm).flatMap(n=>n.dreiecke.map(d=>({d,box:new THREE.Box3().setFromPoints(d)})))
 const kasten=new THREE.Box3()
 for(const netz of flaechen(teil)){
  const nah=seiten.filter(s=>s.box.intersectsBox(netz.box))
  if(!nah.length)continue
  for(const t of netz.dreiecke){
   kasten.setFromPoints(t)
   for(const {d,box} of nah)if(box.intersectsBox(kasten)){
    for(let i=0;i<3;i++)if(kreuzt(t[i],t[(i+1)%3],d)||kreuzt(d[i],d[(i+1)%3],t))return true
   }
  }
 }
 return false
}
const punkt=new V(),lokal=new THREE.Matrix4(),inverse=new THREE.Matrix4()
function frei(teil,arm,info){
 inverse.copy(arm.matrixWorld).invert()
 const stoffbahn=arm===stoff
 const unten=stoffbahn?-.62:-63,oben=stoffbahn?.48:2
 let verdacht=false
 teil.traverseVisible(o=>{
  if(verdacht||!o.isMesh||!o.geometry.attributes.paint)return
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
   if(punkt.x**2+punkt.z**2<r*r){verdacht=true;break}
  }
 })
 if(verdacht&&schneidet(teil,arm))assert.fail(info+' · '+arm.name+' · '+teil.name)
}
let umbauten=0,fest=0,posen=0
const heck80={thompson:[],m1918:[]},kassetten=[]
for(const id of alle100){
 if(id==='pump')continue // Röhrenmagazin ohne herausnehmbaren Kasten
 const rahmen=(werte(id,'gehaeuse')??[]).filter(k=>imHeck(id,k))
 if(['aug','famas','xm25','wa2000','m95','six12'].includes(id))rahmen.push('none')
 for(const gehaeuse of rahmen)for(const magazine of werte(id,'magazine')??['standard']){
  const p=probe(id,60,{gehaeuse,magazine})
  const mag=p.b.getObjectByName('mag'),ersatz=p.b.getObjectByName('Ersatzmagazin')
  assert(mag&&ersatz,id)
  if(gehaeuse==='heck80')heck80[id].push(magazine)
  if(id==='six12'&&gehaeuse==='none')kassetten.push(magazine)
  if(gehaeuse==='none')fest++
  else umbauten++
  const repetierer=id==='rifle'&&gehaeuse==='heck61'
  function bild(phase,griff=false){
   p.b.updateWorldMatrix(true,true)
   for(const arm of [stoff,bund]){
    arm.updateWorldMatrix(true,false)
    for(const teil of [mag,ersatz])if(teil.visible)frei(teil,arm,id+' '+magazine+' '+phase)
   }
   if(griff)for(const teil of [mag,ersatz])if(teil.visible){
    assert(!schneidet(teil,hand('R')),id+' '+magazine+' '+phase+' · Hand-R · '+teil.name)
   }
   posen++
  }
  p.fill(0);p.g.reserve=p.cap;p.draw()
  bild('Haltung')
  p.step({reload:true})
  const r=p.w.reload
  assert(r,id)
  const phasen=[.05,.15,.2,.22,.25,.29,.32,.36,.42,.48,.53,.56,.59,.60,.61,.62,.625,.63,.64,.65,.66,.67,.68,.69,.70,.74,.78,.8,.9,.95]
  if(repetierer)phasen.push(.675,.685,.695,.705,.945,.955,.96,.965,.97,.975)
  for(const u of phasen.sort((a,b)=>a-b)){
   p.phase(r,u);bild(u,repetierer&&(u>=.67&&u<=.71||u>=.94))
   if(id==='svd'&&gehaeuse==='heck46'&&magazine==='twin'&&u===.74){
    // Gegenprobe: 10 mm Richtung Mündung schneiden wirklich in die Manschette.
    const z=mag.position.z
    mag.position.z-=10;mag.updateWorldMatrix(true,true)
    assert.throws(()=>frei(mag,bund,'Gegenprobe'),/Gegenprobe · Manschette-R · mag/)
    mag.position.z=z;mag.updateWorldMatrix(true,true)
   }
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
  if(repetierer){
   p.step({fire:true,pressed:true})
   assert.equal(p.shots().length,1)
   const t=p.shots()[0].time
   for(const dt of [.115,.133,.145,.91,.92,.93]){
    p.step({},t+dt-p.s.t);bild('Repetieren '+dt,true)
   }
  }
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
// Für die neuen Heckschächte alle Varianten einschliesslich Speichen-
// und Fächermagazin durchlaufen. Die SIX12 hat eine weitere Kassette.
for(const [id,magazin] of [['thompson','speiche80'],['m1918','faecher80']]){
 assert(heck80[id].includes(magazin),id)
 assert.deepEqual(heck80[id],werte(id,'magazine'))
}
assert(kassetten.includes('wabe80'))
assert.deepEqual(kassetten,werte('six12','magazine'))
assert.equal(umbauten-heck80.thompson.length-heck80.m1918.length,159)
assert.equal(fest-kassetten.length,23)
console.log(umbauten,'Heckumbauten,',fest,'fest eingebaute Varianten,',posen,'Armhaltungen geprüft')
