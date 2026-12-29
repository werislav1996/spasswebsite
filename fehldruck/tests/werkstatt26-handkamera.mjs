// Das Vorführen darf keine Buchung auslösen. Prüft auch die
// Materialpuffer der im Spiel sichtbaren, fertig gebackenen Teile.
import assert from 'node:assert/strict'
import {probe,rig,hand,nah,lokal,matrix,nearMatrix} from './animationsprobe.mjs'
import {alle100} from './arsenal100-liste.mjs'
import {canPair,waehleTeil} from '../ausruestung.js'
const {plateLight}=await import('../arms-mesh.js')
const materialien=new Set()
const werkstoffe=new Set()
let paare=0,bewegungen=0
for(const id of alle100){
 for(const akimbo of canPair(id)?[false,true]:[false]){
  const p=probe(id,60,waehleTeil({id},'akimbo',akimbo))
  if(akimbo)paare++
  p.draw()
  const rechts=p.b,links=akimbo?rig.scene.getObjectByName(id+'-L'):null
  const baugruppen=[rechts,links,hand('L'),hand('R')].filter(Boolean)
  rechts.traverseVisible(teil=>{
   const farbe=teil.geometry?.attributes.paint
   if(!farbe)return
   assert(farbe.normalized&&farbe.itemSize===4)
   assert(farbe.array instanceof Uint8Array)
   assert.equal(farbe.count,teil.geometry.attributes.position.count)
   for(let i=3;i<farbe.array.length;i+=4)werkstoffe.add(farbe.array[i])
   materialien.add(teil.material)
  })
  const stand=JSON.stringify(p.g)
  const anfang=matrix(hand('R'),rechts)
  p.step({inspect:true})
  assert(p.w.inspect,id)
  const aktion=p.w.inspect
  for(const u of [.16,.28,.39,.54,.63,.79,.92]){
   p.phase(aktion,u)
   for(const k of baugruppen){
    k.updateWorldMatrix(true,true)
    k.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' '+o.name))
   }
   const vorher=rechts.matrix.clone()
   p.draw()
   nearMatrix(rechts.matrix,vorher)
   assert.equal(JSON.stringify(p.g),stand)
   bewegungen++
  }
  p.phase(aktion,1.06)
  nearMatrix(matrix(hand('R'),rechts),anfang)
  if(akimbo){
   const linksGriff=lokal(hand('L'),links)
   nah(linksGriff.x,-3);nah(linksGriff.y,-66);nah(linksGriff.z,8)
  }
 }
}
assert.equal(paare,33)
assert.equal(materialien.size,2,'Farbpass und Kontur')
for(const kennung of [0,1,2,3,4,5])assert(werkstoffe.has(kennung))
assert([...werkstoffe].some(x=>x>16),'keine Schrammen')
for(const m of materialien){
 const abnutzung=state=>{
  plateLight(1920,1080,0,state)
  return m.uniforms.patina.value
 }
 nah(abnutzung({patina:-1}),0)
 nah(abnutzung({patina:2}),1)
 nah(abnutzung({patina:.32}),.32)
 const w={slots:[{count:0},{count:40}],slot:0}
 const neu=abnutzung(w)
 w.slot++
 const alt=abnutzung(w)
 assert(alt>neu)
 assert(abnutzung({...w,dust:1})>alt)
 nah(abnutzung(),neu)
}
// Knickgelenk und Repetierer werden geprüft, ohne gleichzeitig
// ein unberührtes Magazin aus dem Schacht rutschen zu lassen.
for(const id of ['p08','m95','vp9','g3','garand']){
 const p=probe(id)
 p.draw()
 const magazin=p.b.getObjectByName('mag'),sitz=magazin.position.clone()
 p.step({inspect:true})
 p.phase(p.w.inspect,.44)
 nah(magazin.position.distanceTo(sitz),0)
 const knick=p.b.getObjectByName('Kniegelenk')
 if(knick)assert(knick.rotation.x>.3)
 else assert(p.b.getObjectByName('slide').position.z>10,id)
}
// Auch beim grossen Bügel bleibt der ruhende Griff an der Waffe.
// Beim Repetieren wandert die Hand auf der Kreisbahn des Unterhebels.
for(const gehaeuse of ['none','kurzrahmen','langrahmen','langbuegel']){
 const p=probe('w1887',60,{gehaeuse})
 p.draw()
 const hebel=p.b.getObjectByName('Unterhebel')
 const ort=lokal(hand('R'),hebel)
 nah(lokal(hand('R'),p.b).z,8)
 p.step({pressed:true})
 p.step({},.51*p.w.pulses[0].rate)
 assert(hebel.rotation.x>.8)
 nah(lokal(hand('R'),hebel).distanceTo(ort),0)
}
console.log(alle100.length+' Modelle, '+paare+' Paare, '+bewegungen+' Inspektionsphasen und beide Materialpässe geprüft.')
