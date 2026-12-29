// Sichtlinie und Bewegungen direkt an der Handkamera messen.
import assert from 'node:assert/strict'
import {probe,rig,lokal,nah} from './animationsprobe.mjs'
import {groups} from '../ausruestung.js'

for(const hz of [30,60,120]){
 const p=probe('striker',hz)
 p.draw()
 const teil=name=>p.b.getObjectByName(name)
 const trommel=teil('Trommel'),anfang=trommel.rotation.z
 assert.equal(trommel.children.filter(o=>o.name.startsWith('Kammer ')).length,12)
 p.step({fire:true,pressed:true})
 p.step({},.21)
 nah(trommel.rotation.z,anfang-Math.PI/6)
 assert.equal(p.cases().length,0)
 p.step({},.5)
 p.step({fire:true,pressed:true})
 p.step({},.75)
 assert.equal(p.g.mag,10)
 assert.equal(p.g.spent,2)
 const bestand=p.count()
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.32/r.duration)
 assert.deepEqual(p.cases().map(e=>e.chamber),[10,11])
 assert(teil('Ladeklappe').rotation.y<-1.5)
 for(const [zeit,aktion] of r.marks){
  if(aktion!=='shell')continue
  p.phase(r,(zeit-.001)/r.duration)
  const kammer=teil('Kammer '+p.g.mag),weg=lokal(kammer,p.b)
  const patrone=teil('Ladepatrone'),einsatz=lokal(patrone,p.b)
  assert(!kammer.visible&&patrone.visible)
  nah(weg.x,-47);nah(weg.y,0)
  nah(einsatz.x,weg.x);nah(einsatz.y,weg.y)
  nah(einsatz.z,-104,.1)
  p.phase(r,(zeit+.001)/r.duration)
  assert(kammer.visible)
  nah(lokal(kammer,p.b).x,weg.x,.01)
 }
 p.phase(r,1.01)
 nah(teil('Ladeklappe').rotation.y,0)
 nah(trommel.rotation.z,anfang)
 assert.equal(p.g.mag,12)
 assert.equal(p.count(),bestand)
}
{
 const p=probe('striker',60,{geklappt:true})
 p.draw()
 const gelenk=p.b.getObjectByName('Schaft · fold').getObjectByName('Scharnier')
 const ort=lokal(gelenk,p.b)
 assert(ort.x>100,'Der eingeklappte Schaft muss seitlich an der Trommel vorbeiführen')
}
{
 const p=probe('an94',120)
 p.draw()
 const fenster=p.b.getObjectByName('Auswurffenster')
 const z=()=>lokal(fenster,p.b).z,ruhe=z()
 p.step({fire:true,pressed:true})
 p.step({},.04)
 nah(z()-ruhe,21)
 p.step({},.25)
 nah(z(),ruhe)
}
const alle='striker benelli shockwave six12 spas aa12 rotation ksg vp9 m92 rhino an94 sg553 wa2000 m95 mag58'.split(' ')
let anzahl=0
for(const id of alle){
 const optionen=groups({id}).find(r=>r.key==='gehaeuse').options
 for(const {value,disabled} of optionen){
  if(disabled)continue
  const p=probe(id,60,{gehaeuse:value})
  p.w.aim=1
  p.draw()
  p.b.updateWorldMatrix(true,true)
  const teile=[]
  p.b.traverseVisible(m=>{if(m.isMesh&&m.geometry.attributes.paint&&m.material.visible)teile.push(m)})
  assert(teile.length,id)
  const strahl=new THREE.Raycaster()
  strahl.setFromCamera({x:0,y:0},rig.camera)
  const treffer=strahl.intersectObjects(teile)[0]?.object.parent.name
  if(p.g.optic==='scope')assert.match(treffer,/^(Fernrohr|Wechselglas)/,id+' '+value)
  else assert.equal(treffer,undefined,id+' '+value)
  anzahl++
 }
}
console.log(anzahl+' Sichtlinien, Striker bei 30/60/120 Hz, Klappschaft und Rücklauf der AN-94 geprüft.')
