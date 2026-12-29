// Treffpunkt und Physik bleiben im Weltraum. Start der Darstellung direkt
// gegen die bewegte Geometrie prüfen, ohne Mündungslicht als Sollwert.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {treffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config,waehleTeil,validConfig,capacity} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,muzzle} from '../weapons.js'
import {eyes,add,vec} from '../space.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {salve} from '../flugbahn.js'
import {setRounds} from '../munition.js'
import {neu142} from '../arsenal142.js'
import {konturen52} from '../werkstatt-52.js'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const {stellung142,welt142}=await import('../anzeige142.js')
const {createFX}=await import('../fx.js')
const T=THREE,V=T.Vector3,rig=createArms({vorladen:false})
const gl={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const cam=new T.PerspectiveCamera(69,854/480,.04,240)
let bilder=0,groesster=0
for(const [k,ids] of [['4.9',neu142],['5.0',[...neu142,'neostead','murmeltier']],['5.1',neu142],['5.2',konturen52]])
 assert.deepEqual(treffer(k).sort(),[...ids].sort(),k)
function aufbau(id,teile={},vorlage='serie'){
 const plan=entwurf(id,null,vorlage)
 for(const [key,wert] of Object.entries(teile))plan.config=waehleTeil({id,...plan.config},key,wert)
 const s=schiessstand(id,{[id]:plan}),g=current(s.w)
 assert(validConfig(g,null,config(g)))
 for(const [key,wert] of Object.entries(teile))assert.equal(g[key],wert,id+' '+key)
 s.t=5
 Object.assign(s.p,{yaw:.49,pitch:.19})
 cam.position.copy(eyes(s.p))
 cam.rotation.set(s.p.pitch,-s.p.yaw,0,'YXZ')
 cam.updateMatrixWorld()
 return {s,g}
}
function pose(s){
 // Keine Zwangsaktivierung über eine Hülse, auch vor dem ersten Schuss.
 rig.outlet(gl,s,1/60,{},cam)
 const b=rig.scene.getObjectByName(current(s.w).id+'-R')
 assert(b)
 b.updateWorldMatrix(true,true)
 return b
}
function vergleiche(von,ziel,info){
 assert(von,info+' ohne Austritt')
 const a=new V().copy(von).project(cam),b=ziel.clone().project(rig.camera)
 const fehler=Math.hypot((a.x-b.x)*427,(a.y-b.y)*240)
 assert(fehler<.001,info+' '+fehler+' px')
 groesster=Math.max(groesster,fehler)
 bilder++
}
function front(b,x,y){
 b.updateWorldMatrix(true,true)
 const meshes=[]
 b.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)meshes.push(o)})
 const start=b.localToWorld(new V(x,y,-1450))
 const ray=new T.Raycaster(start,b.localToWorld(new V(x,y,0)).sub(start).normalize())
 return ray.intersectObjects(meshes,false)[0].point
}
for(const barrel of ['short','standard','long']){
 for(const zubehoer of ['none','duese','punkt50','spalt50']){
  const {s,g}=aufbau('gletscher',{barrel,zubehoer})
  const f=s.strahl142={von:muzzle(s),nach:add(eyes(s.p),vec(s.p.yaw,s.p.pitch),12),bis:s.t+.08}
  const alt=structuredClone(f),b=pose(s),linie=[],kugeln=[]
  welt142(s,{austritt:rig.austritt,line(a){linie.push(a)},put(_,x,y,z){kugeln.push({x,y,z})}})
  const rand=front(b,0,16),duese=b.localToWorld(new V(0,16,-528-laufDelta(g)))
  assert(rand.distanceTo(duese)<1.1,zubehoer+' '+barrel+' '+rand.distanceTo(duese)+' mm')
  vergleiche(linie[0],duese,zubehoer+' '+barrel)
  vergleiche(kugeln[0],duese,'Schaumansatz')
  assert.deepEqual(f,alt)
  rig.render(gl,s,0)
 }
 for(const zubehoer of ['none','ziel']){
  const {s}=aufbau('alpenblick',{barrel,zubehoer})
  s.w.laser142=s.t-.26
  s.w.punkt142=add(eyes(s.p),vec(s.p.yaw,s.p.pitch),44)
  const b=pose(s),linse=b.getObjectByName('Entfernungsmesser').localToWorld(new V(0,0,-123))
  const linien=[]
  welt142(s,{austritt:rig.austritt,line(a,b){linien.push([a,b])},put(){}})
  assert.equal(linien.length,1)
  assert.equal(linien[0][1],s.w.punkt142)
  vergleiche(linien[0][0],linse,'Zielstrahl '+barrel)
  assert(front(b,-50,21).distanceTo(linse)<2)
  rig.render(gl,s,0)
 }
}
for(const barrel of ['standard','short'])for(const dt of [.014,.039,.078]){
 const {s,g}=aufbau('metalstorm',{barrel})
 g.mag-=4
 s.w.pulses=Array.from({length:4},(_,lauf)=>({time:s.t-dt-.036*(3-lauf),hand:'R',lauf,serial:lauf+1,seed:579}))
 const b=pose(s)
 for(let lauf=0;lauf<4;lauf++){
  const q=salve(s,{...g,lauf,origin:muzzle(s),hand:'R'},[vec(s.p.yaw,s.p.pitch)])
  assert.equal(q.lauf,lauf)
  const spitze=b.getObjectByName('Impulsrohr '+(lauf+1)).getWorldPosition(new V())
  vergleiche(rig.austritt(q),spitze,'Rohr '+lauf+' '+barrel)
  if(lauf===3){
   const licht=b.getObjectByName('Mündungslicht').position.clone()
   licht.z+=4
   assert(b.localToWorld(licht).distanceTo(spitze)<.001)
  }
 }
 rig.render(gl,s,0)
}
const root=new T.Scene(),baue=stellung142(root)
for(const [art,barrel,magazine] of [['serie','standard','standard'],[true,'short','beltDrum'],[false,'long','long'],['kitmodern','heavy','light']]){
 const {s,g}=aufbau('steinwaechter',{barrel,magazine},art)
 g.stand142=true
 setRounds(g,Array(capacity(g)).fill('normal'))
 const d=s.turm142={x:2,y:.15,z:-3,hp:95,yaw:.82,pitch:.23,schuss:s.t}
 s.w.aufbau142={start:s.t,weg:false}
 baue(s)
 const stand=root.children[0]
 assert(!stand.waffe.visible)
 assert(stand.hub.position.y<0)
 assert.equal(stand.stativ.scale.y,.001)
 delete s.w.aufbau142
 const vor=benchModel(g.id,{},false,false,g),ursprung=vor.getObjectByName('Sichtpatronen').children[0].geometry
 const n=ursprung.drawRange.count
 assert.equal(capacity(g),g.mag)
 const spitze=baue(s),ding=root.children[0],bild=ding.waffe.children[0]
 assert.equal(root.children.length,1)
 assert(ding.waffe.visible)
 assert.equal(ding.turm.position.y,.83)
 const gleich=o=>{const a=[];o.traverseVisible(k=>{if(k.name&&!k.name.startsWith('Stativbein')&&k.name!=='Geschützmündung')a.push(k.name)});return a}
 const namen=gleich(bild)
 assert(namen.includes(gleich(vor).find(n=>n.startsWith('Gehäuse · ')||n==='Seriengehäuse')))
 assert(!namen.includes('Steuergerät'))
 const ziel=ding.waffe.localToWorld(new V(0,18,-794-laufDelta(g)-aufsatzLaenge(g)))
 assert(spitze.distanceTo(ziel)<1e-6)
 assert(front(bild,0,18).distanceTo(ziel)<.004,barrel+' Laufende')
 const leuchten=[]
 welt142(s,{geschuetz:spitze,line(){},put(_,x,y,z){leuchten.push(new V(x,y,z))}})
 assert(leuchten.some(p=>p.distanceTo(ziel)<1e-6))
 g.mag=1;s.t+=.1
 const ruhig=baue(s),gurt=bild.getObjectByName('Sichtpatronen')
 assert(Math.abs(ruhig.distanceTo(spitze)-.027)<.000001)
 assert.equal(bild,ding.waffe.children[0])
 assert(gurt.children[0].geometry.drawRange.count<n)
 assert.equal(ursprung.drawRange.count,n)
 assert(bild.getObjectByName('Gurtglied 0').visible)
 assert(!bild.getObjectByName('Gurtglied 1').visible)
 g.mag=0;baue(s);assert(!gurt.visible)
 assert(!bild.getObjectByName('Gurtglied 0').visible)
 // In der Fernsteuerung bleibt die Stellung im offenen Sichtfeld.
 // Erst die vergrösserte Optik blendet das Geschütz aus.
 d.fern=true;d.zoom=false
 assert(baue(s).distanceTo(ruhig)<1e-6&&ding.visible&&ding.waffe.visible)
 d.zoom=true
 assert.equal(baue(s),undefined);assert(!ding.visible)
 d.zoom=false
 assert(baue(s).distanceTo(ruhig)<1e-6&&ding.visible)
 delete s.turm142;baue(s);assert(!ding.visible)
}
// Eine Geschützspur darf auch bei gezogener Funksteuerung niemals
// durch die Handkamera an die gesenkte Waffe verschoben werden.
{
 const {s,g}=aufbau('steinwaechter',{barrel:'short'})
 g.stand142=true
 setRounds(g,Array(capacity(g)).fill('normal'))
 const d=s.turm142={x:2,y:1,z:4,hp:95,yaw:.37,pitch:-.11,schuss:s.t}
 const scene=new T.Scene(),fx=createFX(scene),ziel=baue(s)
 fx.event(s,{type:'trace',stand142:true,id:g.id,start:d,end:{x:3,y:1,z:-7},load:'tracer'})
 fx.update(s,0,{},null,1,()=>assert.fail('Geschütz aus der Hand'))
 let abstand=Infinity
 scene.traverseVisible(m=>{
  if(!m.isInstancedMesh||m.geometry.type!=='CylinderGeometry')return
  for(let j=0;j<m.count;j++){
   const matrix=new T.Matrix4()
   m.getMatrixAt(j,matrix)
   for(const y of [-.5,.5])abstand=Math.min(abstand,new V(0,y,0).applyMatrix4(matrix).distanceTo(ziel))
  }
 })
 assert(abstand<.0001,'Geschützspur '+abstand+' m')
}
console.log(bilder,'Projektionen, grösster Versatz',groesster.toFixed(5),'px · 4 Geschütze mit Ladestand und Rücklauf · Geschützspur am Lauf')
