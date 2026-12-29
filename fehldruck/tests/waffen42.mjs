// Mechanik und Darstellung derselben Aktionen, ohne Audiogerät oder GPU.
import assert from 'node:assert/strict'
import {probe,rig,W,recoil,hand,lokal,V,nah} from './animationsprobe.mjs'
import {neu16} from './arsenal63-liste.mjs'
import {pruefung63} from '../arsenal63-profile.js'
import {arsenal42} from '../audio/arsenal42.js'
import {griff42} from '../audio/waffen42.js'

const profile=new Set(),pruefungen=new Set()
const aermel=rig.scene.getObjectsByProperty('name','Arbeitsärmel')
assert.equal(aermel.length,2)
function bildprobe(p,pruefen){
 for(const [width,height] of [[390,844],[1280,720]]){
  const renderer={domElement:{width,height},compile(){},clearDepth(){},render(){}}
  rig.render(renderer,p.s,p.dt)
  rig.camera.updateMatrixWorld(true)
  const punkt=p.b.getWorldPosition(new V()).project(rig.camera)
  assert(Math.abs(punkt.x)<1&&Math.abs(punkt.y)<1&&Math.abs(punkt.z)<1,p.id+' Griff am Bildrand')
  if(pruefen)for(const arm of aermel){
   const saum=arm.localToWorld(new V(0,-.65,0)).project(rig.camera)
   // Im Hochformat kann der Ärmel auch seitlich aus dem Bild laufen.
   assert(Math.abs(saum.x)>1||Math.abs(saum.y)>1||Math.abs(saum.z)>1,p.id+' Ärmelende im Bild '+width+'×'+height)
  }
 }
}
const mechanik=p=>p.events.filter(e=>e.type==='mechanic'&&e.action!=='ready')
const klang=e=>{
 const v=griff42(e)
 assert(v&&arsenal42[v.clip],e.id+' '+e.action)
 return v.clip
}
for(const id of neu16){
 const p=probe(id),g=p.g
 p.draw()
 const stand=JSON.stringify(g)
 const finger=lokal(hand('L'),p.b)
 const weg=Array.from({length:101},(_,i)=>recoil(id,W.GUNS[id].settle*i/100))
 assert(weg.every(Number.isFinite))
 assert.equal(weg[0],0);assert.equal(weg.at(-1),0)
 profile.add(weg.map(k=>k.toFixed(3)).join())
 p.step({inspect:true})
 const ins=p.w.inspect
 const [dauer,...marken]=pruefung63[id]
 pruefungen.add(JSON.stringify(marken))
 p.phase(ins,.459)
 const teile=[]
 p.b.traverseVisible(o=>teile.push([o,o.position.clone(),o.quaternion.clone()]))
 // Wiederholte Renderdurchgänge bei derselben Zeit dürfen nichts addieren.
 p.draw()
 for(const [o,x,q] of teile){
  assert(o.position.distanceTo(x)<1e-6&&1-Math.abs(o.quaternion.dot(q))<1e-6,id+' '+o.name)
 }
 bildprobe(p,true)
 p.phase(ins,1.01)
 assert(!p.w.inspect)
 assert.equal(JSON.stringify(g),stand)
 const liste=mechanik(p)
 assert.equal(liste.length,4,id)
 for(const [j,e] of liste.entries()){
  const [anteil,art,seite]=marken[j]
  assert(e.inspection&&e.hand===seite&&e.action===art)
  nah(e.time,ins.start+anteil*dauer)
  klang(e)
 }
 assert(finger.distanceTo(lokal(hand('L'),p.b))<.01,id)
 p.step({inspect:true});p.phase(p.w.inspect,.24)
 p.step({aim:true})
 assert(!p.w.inspect)
 p.step({},3)
 assert.equal(mechanik(p).filter(e=>e.inspection).length,5,id+' Geräusch nach Abbruch')
 p.fill(0)
 p.step({reload:true})
 const r=p.w.reload
 assert(r)
 p.phase(r,.52)
 bildprobe(p,false)
 p.phase(r,1.01)
 const laden=mechanik(p).filter(e=>e.empty!==undefined)
 assert(laden.length>=4&&p.g.mag>0,id)
 for(const e of laden)klang(e)
}
assert.equal(profile.size,16)
assert.equal(pruefungen.size,16)
for(const n of [1,2,3]){
 const p=probe('g11',120,{fireMode:'burst'})
 p.fill(n);p.step({pressed:true});p.step({},.034);p.step({},.034)
 assert.deepEqual(p.shots().map(e=>e.folge),Array.from({length:n},(_,i)=>n-i))
 for(const e of p.shots())assert(arsenal42[e.folge>1?'g11Burst0':'g110'])
}
for(const abbrechen of [false,true]){
 const p=probe('ksg')
 p.step({pressed:true});p.step({alt:true},.25)
 if(abbrechen)p.step({alt:true},.1)
 p.step({},.43)
 const liste=mechanik(p).map(klang)
 assert(liste.includes('ksg_pumpBack')&&liste.includes('ksg_pumpForward'))
 assert.equal(liste.includes('ksg_right'),!abbrechen)
 assert.equal(p.g.ksg.aktiv,+!abbrechen)
}
{
 const p=probe('xm25')
 p.draw();p.step({alt:true});p.step({},.12)
 assert(p.b.getObjectByName('Zündungsanzeige').position.x>0)
 p.step({alt:true});p.step({},.12)
 assert(p.b.getObjectByName('Zündungsanzeige').position.x<0)
 assert.deepEqual(mechanik(p).map(klang),['xm25_air','xm25_impact'])
}
{
 const p=probe('sw500',60,{extra:'speedloader'})
 p.fill(0);p.step({reload:true});p.phase(p.w.reload,1.02)
 const laden=mechanik(p).filter(e=>e.schnell)
 assert.equal(laden.length,5)
 assert.deepEqual(laden.filter(e=>e.erster).map(klang),['sw500_loader'])
}
console.log('16 Rückstossprofile, Prüfgriffe, Ladewege und Klangmarken, G11, XM25, KSG und Schnelllader bestanden.')
