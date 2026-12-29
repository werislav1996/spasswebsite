// Echte Hände, Gehäuse und Gelenke auf der Spieluhr prüfen.
import assert from 'node:assert/strict'
import {probe,lokal,nah,rig,hand,V} from './animationsprobe.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {groups} from '../ausruestung.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {modell100} from '../arms-100-daten.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')
const bild=(p,name)=>p.b.getObjectByName(name)
const lok=(p,name)=>lokal(bild(p,name),p.b)
function sichtbar(gruppe,name){
 let ja=false
 gruppe.traverseVisible(o=>{if(o.name===name)ja=true})
 return ja
}
let teile=0,ablage=0,sicht=0,bilder=0
function pose(p){
 const stand=JSON.stringify(p.g)
 p.draw()
 assert.equal(JSON.stringify(p.g),stand,p.id+' Pose verändert Zustand')
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+o.name))
 bilder++
}
function visierung(p){
 p.w.aim=1
 pose(p)
 const objekte=[]
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&o.material.visible)objekte.push(o)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const treffer=strahl.intersectObjects(objekte)
 assert(!treffer.length,p.id+' '+p.g.gehaeuse+' verdeckt durch '+treffer[0]?.object.parent.name)
 sicht++
}
for(const id of neu12){
 const p=probe(id,120)
 visierung(p)
 for(const r of groups(p.g))for(const o of r.options){
  if(o.disabled)continue
  const q=probe(id,60,{[r.key]:o.value})
  pose(q)
  const m=lok(q,'Mündungslicht')
  nah(m.z,-modell100[id].front-laufDelta(q.g)-aufsatzLaenge(q.g)-4)
  if(r.key==='gehaeuse'&&o.value!=='none'){
   assert(!sichtbar(q.b,'Seriengehäuse'))
   assert(sichtbar(q.b,'Gehäuse · '+o.label))
   visierung(q)
  }
  if(r.key==='magazine'&&q.b.getObjectByName('mag'))assert(sichtbar(q.b,'Magazin · '+o.value))
  if(r.key==='optic')assert.equal(sichtbar(q.b,'Offene Visierung'),o.value==='iron')
  teile++
 }
 for(const variante of [null,false,true,'frei']){
  const plan=variante===null?{}:entwurf(id,null,variante)
  const q=benchModel(id,plan)
  q.updateWorldMatrix(true,true)
  q.traverseVisible(n=>assert(n.matrixWorld.elements.every(Number.isFinite),id+' Werkbank'))
  assert(sichtbar(q,'Laufgruppe'))
  ablage++
 }
 // Nachladen und Prüfen in mehreren aufeinanderfolgenden Durchläufen.
 for(const hz of [30,60,120]){
  const q=probe(id,hz)
  pose(q)
  const start=lok(q,'Mündungslicht')
  q.step({fire:true,pressed:true})
  assert.equal(q.shots().length,1,id+' erster Schuss')
  assert(bild(q,'Mündungslicht').visible)
  if(id==='tkb059'){
   for(const [s,name] of [[-1,'links'],[1,'rechts']]){
    const licht='Mündungslicht '+name
    assert(sichtbar(q.b,licht))
    nah(lok(q,licht).x,25*s)
   }
  }
  q.step({},.042)
  if(id==='gyrojet')nah(bild(q,'slide').position.z,0)
  if(id==='piat'){
   assert(!sichtbar(q.b,'Wurfkörper'))
   assert(bild(q,'Rückholfeder').scale.z>1.2)
  }
  if(['gm94','neostead'].includes(id)){
   q.step({},.342)
   assert(lok(q,'Pumpenschlitten').z<-modell100[id].hand-57)
   assert(lokal(hand('L'),bild(q,'Pumpenschlitten')).length()<82)
  }
  q.step({},1.64)
  q.step({reload:true})
  const r=q.w.reload,n=q.count()
  assert(r,id+' Nachladen')
  q.phase(r,.31/r.duration)
  if(id==='cop357'){
   assert(bild(q,'Kippachse').rotation.x<-.8)
   assert(lok(q,'Kammer 0').y>26)
  }
  if(id==='martini')assert(bild(q,'slide').position.y<-33)
  if(id==='neostead')assert(bild(q,'Röhrenscharnier').rotation.x<-.21)
  for(const [t,marke] of r.marks){
   if(r.start+t<=q.s.t)continue
   if(marke==='shell'){
    q.phase(r,(t-.003)/r.duration)
    assert(sichtbar(q.b,'Ladepatrone'),id+' Ladung')
   }
   q.phase(r,t/r.duration)
   pose(q)
   assert.equal(q.count(),n)
  }
  assert(!q.w.reload)
  assert(!sichtbar(q.b,'Ladepatrone'))
  nah(lok(q,'Mündungslicht').z,start.z)
  q.step({inspect:true})
  const zeit=q.w.inspect.duration
  for(const dt of [.18,.25,.27,.36]){
   q.step({},zeit*dt)
   pose(q)
  }
  assert(!q.w.inspect)
 }
}
// Alle vier Lichtanker folgen den belegten Kammern der Derringer.
{
 const p=probe('cop357',120)
 for(let j=3;j>=0;j--){
  p.step({fire:true,pressed:true})
  const licht=lok(p,'Mündungslicht')
  nah(licht.x,j%2?10:-10);nah(licht.y,j<2?4:24)
  p.step({},.61)
 }
}
{
 const p=probe('lemat',120)
 p.g.alt=true
 p.step({fire:true,pressed:true})
 nah(lok(p,'Mündungslicht').y,-3)
 assert(!sichtbar(p.b,'Zentralpatrone'))
 p.step({},.81)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.58)
 assert(sichtbar(p.b,'Schrotladung')&&!sichtbar(p.b,'Ladepatrone'))
 p.phase(r,1.01)
 assert(sichtbar(p.b,'Zentralpatrone'))
}
{
 const p=probe('f2000')
 p.s.p.lean=-.36;p.draw()
 assert(p.b.position.x<0)
 p.s.p.lean=.36;p.draw()
 assert(p.b.position.x>0)
}
// Visuelle Übergabe der ersten Flugstrecke und der Hülsen aus der
// Handkamera in eine frei gedrehte, versetzte Weltkamera.
const gl={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const welt=new THREE.PerspectiveCamera(65,16/9,.01,500)
welt.position.set(2,3,6)
welt.rotation.set(.08,-.42,.05,'YXZ')
welt.updateMatrixWorld()
let uebergaben=0
for(const id of neu12){
 const p=probe(id,120)
 p.step({pressed:true,fire:true})
 const q={owner:'player',item:id,origin:new V(0,0,-1).applyMatrix4(welt.matrixWorld),hand:'R'}
 if(id==='cop357')q.fromChamber=3
 rig.outlet(gl,p.s,p.dt,{},welt,true)
 for(const i of id==='tkb059'?[0,1,2]:[1]){
  const anker=i===1?'Mündungslicht':'Mündungslicht '+(i===0?'links':'rechts')
  const lokal=lok(p,anker)
  lokal.z+=4
  const start=p.b.localToWorld(lokal).project(rig.camera)
  const ziel=rig.austritt(q,id==='tkb059'?i:false).project(welt)
  nah(start.x,ziel.x,.000001);nah(start.y,ziel.y,.000001)
  uebergaben++
 }
 rig.render(gl,p.s,p.dt)
 p.step({},1.51)
 p.step({reload:true})
 p.step({},.33)
 for(const e of p.cases()){
  rig.outlet(gl,p.s,p.dt,{},welt,true)
  const ort=rig.auswurf(e)
  assert(ort&&Number.isFinite(ort.p.x+ort.p.y+ort.p.z),id+' Auswurf')
  rig.render(gl,p.s,p.dt)
  uebergaben++
 }
}
console.log({teile,ablage,sicht,bilder,uebergaben})
