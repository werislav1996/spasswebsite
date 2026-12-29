import assert from 'node:assert/strict'
import {probe,lokal,nah,V} from './animationsprobe.mjs'
import {config,groups,validConfig,capacity} from '../ausruestung.js'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')
const id='saw',basis={id,...config({id})}
const optionen=k=>groups(basis).find(g=>g.key===k).options.map(o=>o.value)
const kit={gehaeuse:'kittaktik',detail:'plus',beschlag:'bremse',zubehoer:'warner'}
const stand=tank=>{
 const q=tank.getObjectByName('Sichtpatronen')
 return q?.visible?q.children[0].geometry.drawRange.count/q.userData.indices:0
}
let montagen=0,staende=0
for(const magazine of optionen('magazine')){
 for(const gehaeuse of optionen('gehaeuse')){
  const c={...config(basis),...kit,gehaeuse,magazine,detail:gehaeuse===kit.gehaeuse?'plus':'standard'}
  assert(validConfig(basis,null,c))
  const b=benchModel(id,{config:c},false,false,{mag:capacity({id,...c})})
  assert.equal(getrennt(b).length,1,gehaeuse+' '+magazine)
  const meshes=[]
  b.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)meshes.push(o)})
  const blick=(y,z)=>new THREE.Raycaster(new V(-195,y,z),new V(1,0,0)).intersectObjects(meshes,false)[0]?.object.parent
  // Der Bügel schliesst am Wechselgriff. Seine Handöffnung bleibt frei.
  for(const [y,z] of [[8,66],[-98,66],[-70,114]])assert.equal(blick(y,z)?.name,'Hinterer Griffbügel')
  assert.equal(blick(-52,70),undefined)
  const tank=b.getObjectByName('Kraftstofftank')
  const mass=new THREE.Box3().setFromObject(tank,true)
  assert(mass.min.z> -210&&mass.max.z< -40&&mass.min.y>=-125&&mass.max.y> -50)
  // Jede einzelne Leuchtfläche durch die echte Schale prüfen, auch
  // zusammen mit Handschutz, Tankwarnung und dem grossen Kit.
  const balken=tank.getObjectByName('Sichtpatronen')
  const {position}=balken.children[0].geometry.attributes
  assert.equal(stand(tank),10)
  const punkt=new V(),mitte=new V()
  for(let j=0;j<10;j++){
   mitte.set(0,0,0)
   const n=position.count/10
   for(let i=0;i<n;i++)mitte.add(punkt.fromBufferAttribute(position,n*j+i))
   balken.localToWorld(mitte.divideScalar(n))
   assert.equal(blick(mitte.y,mitte.z)?.name,'Sichtpatronen')
  }
  montagen++
 }
 const p=probe(id,120,{magazine,...kit})
 const teil=name=>p.b.getObjectByName(name)
 const tank=teil('mag').getObjectByName('Magazin · '+magazine).getObjectByName('Kraftstofftank')
 for(let n=0;n<=p.cap;n++){
  p.fill(n);p.draw()
  const anzeige=teil('Detail · Tankanzeige')
  const felder=anzeige.children.filter(o=>o.isGroup&&o.visible).length
  assert.equal(stand(tank),n?Math.max(1,Math.floor(10*n/p.cap)):0)
  assert.equal(felder,stand(tank),magazine+' '+n+'/'+p.cap)
  staende++
 }
 const start=lokal(tank,p.b),zug=teil('Anreissgriff'),schnur=teil('Starterseil')
 p.step({fire:true})
 p.step({fire:true},.145)
 assert(zug.position.x< -140)
 nah(zug.position.x,schnur.position.x-schnur.scale.x+1)
 p.step({fire:true},.2)
 assert.equal(p.shots().length,1)
 nah(zug.position.x,schnur.position.x)
 p.step({},1.6)
 p.fill(1);p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.31)
 assert(teil('Tankriegel').rotation.z< -1&&lokal(tank,p.b).y<start.y-85)
 p.phase(r,.55)
 const neu=teil('Ersatzmagazin').getObjectByName('Magazin · '+magazine).getObjectByName('Kraftstofftank')
 assert(teil('Ersatzmagazin').visible)
 assert.equal(stand(neu),10)
 assert.equal(stand(tank),1)
 p.phase(r,1.02)
 assert.equal(stand(tank),10)
 nah(teil('Tankriegel').rotation.z,0)
 nah(lokal(tank,p.b).distanceTo(start),0)
}
console.log('Kettensäge · '+montagen+' Montagen, '+staende+' Tankstände, Starter und Tankwechsel OK')
