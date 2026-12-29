import {modul33} from '../werkstatt-33.js'
// Standbilder aus der echten Handkamera, je nach Aktion auch nach Zeitsprüngen.
// node tests/werkstatt29d-bewegung.mjs
import assert from 'node:assert/strict'
import {W,probe,rig,nah,lokal,matrix,nearMatrix,hand} from './animationsprobe.mjs'
import {kitIds,kitTraeger} from '../werkstatt-kits.js'
import {config,canPair,waehleTeil,groups,traeger,canLight,canLaser} from '../ausruestung.js'
import {laserOffset,unterlaufPunkt,schienenSitz} from '../arms-punkte.js'
import {moduleNamen} from '../unterlauf.js'

function sichtbar(b,name){
 const teile=[]
 b.traverseVisible(k=>{if(k.name===name)teile.push(k)})
 assert.equal(teile.length,1,b.name+' · '+name)
 return teile[0]
}
function stand(p){
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(q=>assert(q.matrixWorld.elements.every(Number.isFinite),p.id+' '+q.name))
 const bild=p.b.matrix.clone(),links=hand('L').matrix.clone(),rechts=hand('R').matrix.clone()
 p.draw()
 nearMatrix(p.b.matrix,bild)
 nearMatrix(hand('L').matrix,links)
 nearMatrix(hand('R').matrix,rechts)
}
function schiene(p,b=p.b,seite='R'){
 const v=laserOffset(p.g,seite)
 const led=p.g.laser==='combo'?sichtbar(b,'Laserdiode'):null
 if(led)sichtbar(b,'Kombimodul')
 const licht=sichtbar(b,'Taschenlampe')
 if(led)nah(lokal(led,b).x,v.right*1000)
 // Unter der Schale muss der Austritt von Lampe und Diode frei bleiben.
 const eigene=new Set(),umfeld=[]
 licht.parent.traverse(o=>eigene.add(o))
 b.traverseVisible(o=>{if(!eigene.has(o)&&o.geometry?.attributes.paint)umfeld.push(o)})
 for(const [teil,d] of [[led,4],[licht,21]]){
  if(!teil)continue
  const start=teil.localToWorld(new THREE.Vector3(0,0,-d))
  const achse=teil.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
  const hit=new THREE.Raycaster(start,achse).intersectObjects(umfeld)[0]
  assert(!hit,p.id+' '+teil.name+' verdeckt durch '+hit?.object.parent.name)
 }
}
let paare=0,angebote=0,wechsel=0
for(const id of kitIds){
 for(const gehaeuse of ['kitmodern','kittaktik']){
  const p=probe(id)
  const basis=config(p.g)
  const teile=groups({...p.g,gehaeuse})
  const auswahl=k=>teile.find(q=>q.key===k)?.options.map(o=>o.value)??[]
  const support=auswahl('support').find(k=>['kurz','angled','vertical'].includes(k))??'none'
  const c={...basis,gehaeuse,...(id==='rsh12'?{schaft:'factory'}:{}),support,laser:canLaser(id,gehaeuse)?'combo':canLight(id,gehaeuse)?'light':'none'}
  assert(W.commitConfig(p.w,c,p.s.t),id)
  const m=p.w.install
  p.phase(m,.42)
  assert.equal(p.g.gehaeuse,'none')
  const r=sichtbar(p.b,'Kit-Riegel')
  assert(r.position.z>2,id)
  stand(p)
  p.phase(m,.71)
  assert.equal(p.g.gehaeuse,gehaeuse)
  p.phase(m,1.04)
  nah(r.position.z,0)
  if(c.laser!=='none'&&id!=='shield')schiene(p)
  const unveraendert=structuredClone(p.g)
  p.step({inspect:true})
  const i=p.w.inspect
  assert(i,id)
  p.phase(i,.73)
  nah(r.position.z,gehaeuse==='kittaktik'?12:9)
  stand(p)
  p.phase(i,1.1)
  assert.deepEqual(p.g,unveraendert,id+' Sichtprobe')
  nah(r.position.z,0)
  if(id!=='bar'){
   p.fill(0)
   p.step({reload:true})
   const l=p.w.reload
   assert(l,id)
   for(const t of [.14,.35,.64,.83]){
    p.phase(l,t)
    stand(p)
   }
   p.phase(l,1.02)
   assert(p.g.mag>0,id)
  }
  // Ein Rückbau darf auch ohne die Zwischenbilder keine Hand versetzen.
  assert(W.commitConfig(p.w,basis,p.s.t),id)
  p.phase(p.w.install,1.1)
  assert.deepEqual(config(p.g),basis)
  p.b.traverseVisible(q=>assert.notEqual(q.name,'Kit-Riegel'))
  angebote++
 }
 if(canPair(id)){
  const p=probe(id,60,waehleTeil({id,gehaeuse:'kittaktik',support:'none',laser:'combo',optic:'dot'},'akimbo',true))
  const links=rig.scene.getObjectByName(id+'-L')
  p.draw()
  schiene(p)
  schiene(p,links,'L')
  const r=sichtbar(p.b,'Kit-Riegel'),l=sichtbar(links,'Kit-Riegel')
  p.step({inspect:true})
  const i=p.w.inspect
  p.phase(i,.27);nah(r.position.z,12);nah(l.position.z,0)
  p.phase(i,.62);nah(l.position.z,12);nah(r.position.z,0)
  p.phase(i,1.1);nah(l.position.z,0)
  paare++
 }
 if(!traeger(id))continue
 for(const gehaeuse of kitTraeger(id)?['kittaktik']:['kitmodern','kittaktik'])for(const support of Object.keys(moduleNamen)){
  if(modul33[id]&&modul33[id]!==support)continue
  const p=probe(id)
  const c={...config(p.g),gehaeuse,support,laser:'combo'}
  assert(W.commitConfig(p.w,c,p.s.t),id)
  const m=p.w.install
  p.phase(m,.59)
  const gruppe=sichtbar(p.b,'Unterlauf · '+support),anfang=gruppe.position.y
  p.phase(m,1.1)
  assert(gruppe.position.y>anfang,id+' Einsetzen')
  const auslass=sichtbar(p.b,'Unterlaufmündung'),v=unterlaufPunkt(p.g),schiene=schienenSitz[id]
  const ort=lokal(auslass,p.b)
  nah(ort.z,v.back*1000-schiene.front)
  nah(ort.y,schiene.axis-v.down*1000)
  p.step({under:true})
  const um=p.w.switchUnder
  assert(um,id)
  p.phase(um,.5)
  assert(sichtbar(p.b,'Kit-Riegel').position.z>1,id+' Schwenk')
  stand(p)
  p.phase(um,1.1)
  assert(p.g.under.active,id)
  if(p.g.under.rounds.length){
   p.step({fire:true,pressed:true})
   p.step({},2)
  }
  p.step({reload:true})
  const laden=p.w.reload
  assert.equal(laden?.kind,'under',id+' '+support)
  for(const t of [.2,.5,.7,.84]){p.phase(laden,t);stand(p)}
  p.phase(laden,1.07)
  const alt=p.g.mag
  p.step({fire:true,pressed:true})
  assert.equal(p.shots().at(-1)?.id,support)
  assert.equal(p.g.mag,alt)
  if(support!=='flamme'){
   const blitz=p.b.getObjectByName('Mündungslicht')
   nah(blitz.position.z,ort.z-4)
   nah(blitz.position.y,ort.y)
   p.step({},.023)
   assert(sichtbar(p.b,'Kit-Riegel').position.z>0,id+' Riegelfeder')
  }
  wechsel++
 }
}
// Beim Repetieren behalten Griff und Hand ihre Lage zum Pumpenschlitten.
// Die Positionsmarken des Aktionsrads werden im Waffenraum ausgewertet.
for(const id of ['pump','w1897']){
 const p=probe(id,60,{gehaeuse:'kittaktik',laser:'combo',support:'vertical'})
 p.draw()
 const griff=sichtbar(p.b,'Vordergriff')
 const vorher=matrix(hand('L'),griff),z=lokal(griff,p.b).z
 p.step({fire:true,pressed:true})
 p.step({},.4)
 assert(lokal(griff,p.b).z>z+45,id+' Pumpbewegung')
 nearMatrix(matrix(hand('L'),griff),vorher)
 nah(lokal(griff,p.b).z,sichtbar(p.b,'Anker · Stütze').position.z)
 nah(lokal(sichtbar(p.b,'Laserdiode'),p.b).z,sichtbar(p.b,'Anker · Laser').position.z)
}
assert.equal(angebote,284)
assert.equal(wechsel,84)
assert.equal(paare,43)
console.log(angebote,'Kitwechsel, Inspektionen und Ladungen,',paare,'Paare,',wechsel,'Unterlaufabläufe')
