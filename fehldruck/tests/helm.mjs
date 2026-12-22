import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {weaponStep} from '../dienst-sturz.js'
import {restore} from '../save.js'
import './anwesenheit.mjs'

const {cast,setAppearance}=await import('../actors.js')
const bilder=Object.fromEntries(['martin','lara','ted','diana'].map(k=>[k,{width:30,height:40}]))
const crew=cast(new THREE.Scene(),bilder,newGame('combat'))
const punkt=o=>o.getWorldPosition(new THREE.Vector3())
function zeige(s,gore='off'){
 const alt=JSON.stringify(s.enemies)
 crew.update(s,1/60,{low:true,mobile:true,flash:true,gore})
 assert.equal(JSON.stringify(s.enemies),alt)
}
const at=e=>({x:e.x,y:e.y+1.69,z:e.z})
const bahnen=[]
for(const fps of [30,60,120]){
 const s=newGame('combat'),e=s.enemies[0],ereignisse=[]
 const emit=q=>ereignisse.push(q)
 e.hp=210
 Object.assign(s.p,{x:e.x,z:e.z+5})
 s.t=1
 crew.select(s)
 zeige(s)
 const r=crew.rigs[0],h=r.helm
 assert(h.visible&&r.lamp.visible)
 assert.equal(r.helmetScar.parent,h)
 assert.equal(r.mimic.helmet.parent,h)
 const anfang=punkt(r.head)
 injure(s,e,45,at(e),'m82',emit,{owner:'player',direct:true})
 assert.equal(e.helmAb,s.t)
 assert.equal(e.kopfArt,'schwer')
 zeige(s)
 const helm=r.extras.get('Lose Teile · helmet')
 assert(!h.visible&&helm.visible&&!r.lamp.visible)
 assert(punkt(helm).distanceTo(e.parts.helmet)<1e-5)
 assert(punkt(helm.children[0]).distanceTo(anfang)<.045,'Die Kappe löst sich am ursprünglichen Scheitel')
 // Physik in den festen 120-Hz-Schritten, dieselben Weltpunkte bei
 // 30, 60 und 120 gezeichneten Bildern pro Sekunde.
 for(let i=1;i<=24;i++){
  s.t=1+i/120
  weaponStep(s,e,1/120,emit)
  if(i%(120/fps)===0)zeige(s)
 }
 const frei=punkt(helm)
 assert(frei.distanceTo(e.parts.helmet)<1e-5)
 assert(frei.y>anfang.y+.12&&frei.distanceTo(punkt(r.head))>.25)
 bahnen.push(frei)
 e.x+=.67
 e.yaw+=.53
 zeige(s,'full')
 assert(frei.distanceTo(punkt(helm))<1e-5,'Der abgelöste Helm folgt nicht der Wache')
 s.t=1.42
 injure(s,e,45,at(e),'m82',emit,{owner:'player',direct:true})
 assert.equal(ereignisse.filter(q=>q.type==='kopf'&&q.helm).length,1)
 assert.equal(e.helmAb,1)
 for(let j=0;j<310;j++){s.t+=1/120;weaponStep(s,e,1/120,emit)}
 zeige(s,'reduced')
 assert(!e.parts.helmet.motion&&helm.visible&&punkt(helm).distanceTo(e.parts.helmet)<1e-5)
 assert(!h.visible&&r.mimic.face.visible)
 // Vom Scheitel aus muss auch die gröbste Stufe einen geschlossenen
 // Schädel zeigen. Der Strahl darf nicht erst den Kiefer treffen.
 for(const lod of [0,1,2])for(let profil=0;profil<5;profil++){
  setAppearance(r,profil,lod)
  r.root.updateMatrixWorld(true)
  const origin=r.head.localToWorld(new THREE.Vector3(.011,.4,0))
  const dir=r.head.localToWorld(new THREE.Vector3(.011,0,0)).sub(origin).normalize()
  const hit=new THREE.Raycaster(origin,dir).intersectObject(r.mimic.face,true)[0]
  assert(hit&&hit.distance<.24,'Offener Scheitel '+profil+'/'+lod)
  assert(!h.visible)
 }
 const neu=newGame('combat')
 crew.select(neu)
 zeige(neu)
 assert.equal(crew.rigs[0],r)
 assert(!helm.visible&&h.visible&&h.scale.x===1&&punkt(h).distanceTo(punkt(r.head))<1e-6)
}
assert(bahnen.every(p=>p.distanceTo(bahnen[0])<1e-6))
const posen=new Set()
for(const art of ['brand','explosiv','schwer']){
 const s=newGame('combat'),e=s.enemies[1]
 s.t=1
 crew.select(s)
 injure(s,e,7,at(e),art==='schwer'?'rifle':'pistol',()=>{},
  {direct:true,owner:'player',brand:art==='brand',explosive:art==='explosiv'})
 assert.equal(e.kopfArt,art)
 assert(!e.helmetOff)
 const r=crew.rigs[1]
 s.t+=.09
 zeige(s)
 posen.add([r.head.rotation.x,r.head.position.y,r.limbs[0].arm.position.y].join('/'))
 assert(r.limbs[1].arm.position.y>.535)
 s.t+=.3
 zeige(s)
 assert.equal(r.head.position.y,.77)
 assert.equal(r.limbs[0].arm.position.y,.535)
}
assert.equal(posen.size,3)
{
 const s=newGame(),e=s.enemies[0]
 s.t=1
 injure(s,e,70,at(e),'m82',()=>{},{owner:'player',direct:true})
 s.t=4
 const kopie=restore(JSON.stringify(s))
 assert(kopie&&kopie.enemies[0].helmetOff)
 crew.select(kopie)
 zeige(kopie)
 assert(!crew.rigs[0].helm.visible)
}
console.log('Ein Helm je Wache, fünf geschlossene Kopfformen, drei Reaktionen, LOD, Laden und 30/60/120 Hz bestanden.')
