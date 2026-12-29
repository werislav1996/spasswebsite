// node tests/arsenal142-bild.mjs
import assert from 'node:assert/strict'
import {probe,hand,lokal,rig} from './animationsprobe.mjs'
import {modelle} from '../werkstatt-suche.js'
import {supplies} from '../weapons.js'
import {neu142} from '../arsenal142.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {feldgeschuetz142}=await import('../arms-142.js')
const teil=(p,name)=>p.b.getObjectByName(name)
let bilder=0,inspektionen=0,kammern=0
{
 // Bereits beim Start ist der Abzug im Werkhof frei. Die Dienstpistole
 // muss daher wie im Übungshof im Anschlag sein.
 const p=probe('pistol')
 p.s.t=1.2
 const ort=()=>{p.draw();return p.b.getWorldPosition(new THREE.Vector3())}
 const kampagne=ort()
 p.s.hof={}
 const werkhof=ort()
 delete p.s.hof
 p.s.practice=true
 assert(werkhof.distanceTo(ort())<1e-5)
 assert(werkhof.y>kampagne.y)
}
function bild(p){
 const vorher=structuredClone(p.g)
 p.draw()
 assert.deepEqual(p.g,vorher,p.id+' verändert Waffe')
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+o.name))
 for(const h of ['L','R'])assert(hand(h).matrixWorld.elements.every(Number.isFinite))
 bilder++
}
function achse(p){
 const teile=[]
 rig.camera.updateMatrixWorld(true)
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const treff=strahl.intersectObjects(teile,false)[0]
 assert(!treff,p.id+' Sicht durch '+treff?.object.parent.name+' blockiert')
}
function zeigePatrone(p,q){
 const teile=[],strahl=new THREE.Raycaster(),punkt=new THREE.Vector3()
 rig.camera.updateMatrixWorld(true)
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 const mesh=teile.find(o=>o.parent===q)
 const pos=mesh.geometry.attributes.position
 for(let j=0;j<pos.count;j+=7){
  punkt.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld).project(rig.camera)
  if(Math.abs(punkt.x)>1||Math.abs(punkt.y)>1)continue
  strahl.setFromCamera(punkt,rig.camera)
  const blick=strahl.intersectObjects(teile,false)[0]?.object
  if(blick===mesh||blick?.parent?.parent===q)return
 }
 assert.fail(p.id+' · Patrone verdeckt')
}
for(const id of neu142){
 for(const k of [null,true,false,'frei','kitmodern','kittaktik']){
  const p=probe(id,60,k===null?{}:entwurf(id,null,k).config)
  p.w.aim=1;bild(p)
  if(p.g.optic==='iron')achse(p)
  p.w.aim=0;p.fill(0)
  if(id==='alpenblick'&&p.cap===5){
   // Die Serienreserve reicht nur für drei Karten. Erst Teilfüllung
   // prüfen, dann mit Nachschub auch den vollen Fünfersatz laden.
   p.step({reload:true})
   p.phase(p.w.reload,1.01);bild(p)
   assert.equal(p.g.mag,3)
   assert.equal(p.g.reserve,0)
   p.fill(0);supplies(p.w,true)
  }
  p.step({reload:true})
  const r=p.w.reload
  assert(r,id+' Ladung')
  for(const u of [.09,.25,.32,.42,.48,.61,.67,.69,.75,.88,1.01]){p.phase(r,u);bild(p)}
  assert.equal(p.g.mag,p.cap,id+' Magazin')
 }
}
{
 const p=probe('steinwaechter')
 p.g.stand142=true
 p.w.aufbau142={start:p.s.t,weg:false}
 p.s.t+=.45;bild(p)
 assert(teil(p,'Stativbein 2').rotation.x< -1)
 p.s.t+=.31;bild(p)
 const funk=teil(p,'Steuergerät')
 assert(funk.visible)
 assert(lokal(hand('R'),funk).length()<91)
 p.g.stand142=false
 p.w.aufbau142={start:p.s.t,weg:true}
 p.s.t+=.78;bild(p)
 assert(!funk.visible)
 assert(teil(p,'Stativbein 2').rotation.x===0)
 const feld=feldgeschuetz142()
 assert.equal(feld.turm.position.y,.83)
 feld.rohr.rotation.x=.34;feld.turm.rotation.y=.17
 feld.updateMatrixWorld()
 assert(Math.abs(feld.rohr.getWorldPosition(new THREE.Vector3()).y-.932)<.0001)
}
// Geometrie statt Bildausschnitt prüfen. Nach der Übergabe darf kein
// einzelnes Mesh der Waffe sichtbar sein, auch ausserhalb der Kamera.
for(const config of [{},{barrel:'long',muzzle:'brake'}]){
 const p=probe('steinwaechter',60,config),funk=teil(p,'Steuergerät')
 const renderer={domElement:{},compile(){},clearDepth(){},render(){}}
 const meshes=o=>{const a=[];o.traverseVisible(n=>{if(n.isMesh)a.push(n)});return a}
 for(const [width,height] of [[390,844],[844,390],[1280,720]])for(const leftHanded of [false,true]){
  renderer.domElement={width,height}
  for(const sprint of [0,1]){
   p.w.sprint=sprint;p.g.stand142=true
   p.s.p.pitch=-1.25;p.s.p.speed=5
   rig.render(renderer,p.s,.016,{leftHanded})
   const sichtbar=meshes(funk)
   assert(sichtbar.length>0&&p.b.visible)
   assert.deepEqual(meshes(p.b).map(m=>m.uuid),sichtbar.map(m=>m.uuid))
  }
  // Erneut ziehen und Einpacken ohne Verlust montierter Teile.
  const gewehr=probe('carbine')
  gewehr.draw();assert(!p.b.visible)
  p.draw();assert(funk.visible&&!teil(p,'Steinwächter · Handwaffe').visible)
  delete p.g.stand142;p.draw()
  assert(!funk.visible&&meshes(p.b).length>meshes(funk).length)
  assert(teil(p,'Steinwächter · Handwaffe').visible)
 }
}
{
 const p=probe('gletscher')
 bild(p)
 const zeiger=teil(p,'Drucknadel')
 const voll=zeiger.rotation.z
 p.fill(p.cap/2);bild(p)
 assert(zeiger.rotation.z>voll)
 p.step({fire:true,pressed:true});p.step({},.02);bild(p)
 assert(teil(p,'Schaumventil').position.z> -459)
}
{
 const p=probe('metalstorm')
 for(const n of [1,3,6]){
  p.g.salven142=n;bild(p)
  for(let i=1;i<=6;i++)assert.equal(teil(p,'Takt '+i).visible,i<=n)
 }
 p.step({fire:true,pressed:true});p.step({},.013);bild(p)
 assert(teil(p,'Impulsrohr 1').position.z> -598)
}
{
 const p=probe('alpenblick')
 p.w.laser142=p.s.t;p.s.t+=.5;bild(p)
 assert.equal(teil(p,'Zielerfassung').scale.x,.5)
 p.s.t+=.5;p.fill(2);bild(p)
 assert.equal(teil(p,'Zielerfassung').scale.x,1)
 assert(!teil(p,'Zielkarte 3').visible&&teil(p,'Zielkarte 2').visible)
}
for(const id of modelle){
 const p=probe(id)
 p.step({inspect:true})
 const r=p.w.inspect
 assert(r,id+' Prüfung')
 for(const u of [.24,.38,.53,.65,.75,.81,.88,.96,1.02]){
  p.phase(r,u);bild(p)
  if(u===.81){
   const port=teil(p,'Patronenlager')
   if(port?.visible){
    const q=port.getObjectByName('Lagerpatrone')
    assert(q.visible,id)
    zeigePatrone(p,q)
    p.fill(0);bild(p)
    assert(!q.visible,id+' leeres Lager')
    p.fill(p.cap);kammern++
   }
  }
 }
 assert(!p.w.inspect)
 inspektionen++
}
assert(kammern>25)
console.log({bilder,inspektionen,kammern})
