import {sdLauf} from '../werkstatt-sd.js'
import {alt47} from './arsenal63-liste.mjs'
// node tests/werkstatt-modelle.mjs
// Die lebenden Spielmodelle und ihre unabhängigen Ablagekopien verwenden
// dieselben lokalen Montagepunkte. Für die Geometrie ist keine GPU nötig.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {GUNS,VARIANTS,makeGun,createWeapons,updateWeapons,select,laserRay} from '../weapons.js'
import {config,waehleTeil,validConfig,setConfig,canPair,canLaser,capacity} from '../ausruestung.js'
import {schaefte,klappbar,laeufe,muendungen,schlitten,festeMündung} from '../werkstatt-teile.js'
import {aufsatzLaenge,laufDelta,laserOffset,festerVorsprung} from '../arms-punkte.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms(),V=THREE.Vector3
const gl={domElement:{width:1366,height:768},compile(){},clearDepth(){},render(){}}
const ids=Object.keys(GUNS).filter(k=>alt47.includes(k))
const zustand=(id,variant=null)=>{
 const w=createWeapons()
 w.variant=variant
 const g=w.slots[0]=makeGun(id)
 setConfig(g,config(g,variant))
 const s={w,p:{x:0,y:0,z:0,ground:true,speed:0,yaw:0,pitch:0,eye:1.65,hp:100},t:3,practice:true}
 const b=rig.scene.getObjectByName(id+'-R'),links=rig.scene.getObjectByName(id+'-L')
 const draw=()=>{
  rig.render(gl,s,1/60)
  b.updateWorldMatrix(true,true)
  if(g.akimbo)links.updateWorldMatrix(true,true)
 }
 return {s,w,g,b,links,draw}
}
const nah=(x,y,text)=>assert(Math.abs(x-y)<.001,text+' '+x+' ≠ '+y)
const ort=(b,p)=>b.worldToLocal(p.getWorldPosition(new V()))
const namen=b=>{
 const v=new Map()
 b.traverseVisible(o=>{if(o.name)v.set(o.name,(v.get(o.name)||0)+1)})
 return k=>v.get(k)??0
}
// Ein Strahl von vorne trifft die tatsächliche Mündung. Die ursprünglichen
// Konturringe stehen um bis zu vier Millimeter über der Bezugsebene.
let lippen=0,bilder=0,ablagen=0,paare=0
function pruefeLippe(b,g){
 const m=b.getObjectByName('Anker · Mündungsaufsatz').position
 const teile=[]
 b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint)teile.push(o)})
 const seitlich=g.id==='double'?[-16,16]:g.id==='rivet'?[-24,24]:[0]
 for(const x of seitlich){
  const v=b.localToWorld(new V(x+.27,m.y+.36,-1700))
  const ray=new THREE.Raycaster(v,new V(0,0,1).transformDirection(b.matrixWorld))
  const hit=ray.intersectObjects(teile,false)[0]
  const ort=g.id+' '+g.barrel+' '+g.muzzle
  assert(hit,ort+' Mündung fehlt')
  const z=b.worldToLocal(hit.point).z
  assert(Math.abs(z-m.z)<=4.001,ort+' Mündung '+z+' liegt neben dem Anker '+m.z+' bei '+hit.object.parent.name)
  lippen++
 }
}
function pruefen(b,g,variant,serie,hand){
 const id=g.id,fest=festeMündung(id,variant),n=namen(b)
 const wo=id+' '+[variant,hand,g.schaft,g.geklappt,g.barrel,g.muzzle].join(' ')
 const front=serie+laufDelta(g,variant)+aufsatzLaenge(g,variant)
 const mund=b.getObjectByName('Anker · Mündungsaufsatz'),feuer=b.getObjectByName('Mündungslicht')
 nah(mund.position.z,-front,wo+' Mündungsanker')
 nah(feuer.position.z,-front-4,wo+' Feuer')
 assert.equal(n('Laser'),+(g.laser==='on'),wo)
 assert.equal(n('Laserdiode'),+(g.laser==='on'),wo)
 if(g.laser==='on'){
  const p=b.getObjectByName('Laser').position,x=laserOffset(g,hand,variant)
  nah(p.z-mund.position.z,x.back*1000,wo+' Laserabstand')
  nah(p.x,x.right*1000,wo+' Laserseite')
  nah(p.y-mund.position.y,x.up*1000,wo+' Laserhöhe')
 }
 for(const [k,name] of [['suppressor','Schalldämpfer'],['duplex','Doppeldämpfer · Farbringe'],['brake','Abnehmbare Mündungsbremse'],['flash','Mündungsfeuerdämpfer'],['linear','Linearkompensator']]){
  const sichtbar=!fest&&g.muzzle===k
  assert.equal(n(name),+sichtbar,wo+' '+name)
  if(sichtbar){
   const p=ort(b,b.getObjectByName(name))
   nah(p.z,-front+aufsatzLaenge(g,variant),wo+' Gewinde')
   nah(p.y,mund.position.y,wo+' Laufachse')
  }
 }
 if(id==='vss')assert.equal(n('Integrierter Dämpfer'),1,wo)
 if(variant==='kurier')assert.equal(n('HK UMP45 SD · Mantel'),1,wo)
 if(variant==='match')nah(ort(b,b.getObjectByName('Kompensator')).z,-front+37,wo)
 if(variant==='sturm')nah(b.getObjectByName('Sturmbremse').position.z,-laufDelta(g,variant),wo)
 if(g.barrel==='short'){
  const lauf=b.getObjectByName('Laufgruppe')
  assert(lauf&&(lauf.scale.z<1||lauf.position.z>0),wo+' Geometrie')
 }
 if(g.barrel==='long')assert(id==='double'?b.getObjectByName('Laufgruppe').scale.z>1:n('Verlängerter Lauf'),wo)
 if(g.schaft==='none'){
  assert(!n('Serienschaft')&&!n('Schulterstütze')&&!n('Holzschaft'),wo)
  if(schaefte[id][0]!=='none')assert.equal(n('Abschlusskappe'),1,wo)
 }else if(g.schaft!=='factory'&&g.schaft!=='body'){
  assert.equal(n('Schaft · '+g.schaft),1,wo)
 }
 if(id==='shield'){
  assert.equal(n('Schildträger'),+(g.carrier==='strap'),wo)
  if(g.carrier==='strap')assert.equal(b.getObjectByName('Schildträger').parent.name,'Schutzplatte')
  if(g.schaft==='light')assert.equal(b.getObjectByName('Schaft · light').parent,b)
 }
 bilder++
}
for(const id of ids){
 assert(laeufe(id).length,id)
 for(const variant of [null,...Object.keys(VARIANTS).filter(v=>VARIANTS[v].id===id)]){
  const {s,g,b,links,draw}=zustand(id,variant)
  draw()
  const serie=-b.getObjectByName('Anker · Mündungsaufsatz').position.z
  assert(Number.isFinite(serie)&&serie>0,id)
  const laser=new Map(),konturen=new Set()
  for(const schaft of schaefte[id])
   for(const geklappt of klappbar(schaft)?[false,true]:[false])
    for(const akimbo of canPair(id)?[false,true]:[false])
     for(const barrel of laeufe(id,variant))
      for(const muzzle of muendungen(id,variant))
       for(const carrier of id==='shield'?['factory','strap']:['factory']){
        const c={...config(g,variant),barrel,muzzle,carrier,akimbo,schaft,geklappt,laser:canLaser(id)?'on':'none'}
        if(sdLauf(barrel)&&muzzle!=='standard'||id==='double'&&akimbo&&(barrel!=='short'||schaft!=='none')){
         assert(!validConfig(g,variant,c))
         continue
        }
        assert(validConfig(g,variant,c),id+' '+JSON.stringify(c))
        setConfig(g,c)
        if(akimbo){g.leftLoaded=true;g.left=capacity(g)}
        draw()
        const key=barrel+' '+muzzle
        if((laeufe(id).length>1||id==='vss')&&!konturen.has(key)){
         pruefeLippe(b,g)
         konturen.add(key)
        }
        if(canLaser(id))for(const hand of akimbo?['R','L']:['R']){
         const key=[schaft,geklappt,akimbo,hand].join('-')
         const {origin}=laserRay(s,hand)
         if(laser.has(key)){
          for(const achse of ['x','y','z'])nah(origin[achse],laser.get(key)[achse],id+' Laser am Gehäuse')
         }else laser.set(key,origin)
        }
        pruefen(b,g,variant,serie,'R')
        if(akimbo)pruefen(links,g,variant,serie,'L')
       }
  if(variant)nah(serie,-zustandSerie(id)+festerVorsprung(variant),id+' Serienlänge')
 }
}
function zustandSerie(id){
 const {b,draw}=zustand(id)
 draw()
 return b.getObjectByName('Anker · Mündungsaufsatz').position.z
}
for(const id of ids.filter(id=>schlitten(id).length>1)){
 for(const slide of schlitten(id)){
  const g=makeGun(id)
  setConfig(g,{...config(g),slide,barrel:'long',muzzle:'brake',akimbo:canPair(id),laser:canLaser(id)?'on':'none'})
  assert(validConfig(g,null,config(g)))
  const modell=benchModel(id,g)
  assert.equal(modell.children.length,g.akimbo?2:1)
  for(const b of modell.children){
   const n=namen(b)
   assert.equal(n('Abnehmbare Mündungsbremse'),1,id)
   assert.equal(n('Laser'),+canLaser(id),id)
   assert.equal(n('Laserdiode'),+canLaser(id),id)
   if(slide!=='standard')assert.equal(n('Schlitten · '+slide),1,id)
   ablagen++
  }
 }
}
// Derselbe Schaft bleibt bei Gehen, Feuer, Nachladen und in Deckungsnähe
// beidseitig montiert. Die linke Waffe hat einen eigenen beweglichen Satz.
for(const id of ids.filter(canPair)){
 const {s,w,g,b,links,draw}=zustand(id)
 const wahl=schaefte[id].find(k=>!['none','factory','body'].includes(k))??'none'
 const paar=waehleTeil({...g,laser:canLaser(id)?'on':'none',schaft:wahl,barrel:'long',muzzle:'suppressor'},'akimbo',true)
 const schaft=paar.schaft
 assert(validConfig(g,null,paar),id)
 setConfig(g,paar)
 g.leftLoaded=true;g.left=capacity(g)
 w.slots[1]=makeGun(id==='pistol'?'mp':'pistol')
 let geladen=false
 for(let step=0;step<318;step++){
  if(step===230)assert(select(w,1,s.t),id+' ablegen')
  if(step===269)assert(select(w,0,s.t),id+' aufnehmen')
  const fire=step===46||step===73
  s.t+=1/60;s.p.speed=step<36?4:0
  updateWeapons(s,{sprint:step<34,fire,pressed:fire,reload:step===90},1/60)
  geladen||=!!w.reload
  w.near=step>=34&&step<42?1:0
  draw()
  if(schaft==='none')continue
  const name='Schaft · '+schaft
  for(const teil of [b,links]){
   if(!teil.visible)continue
   const p=teil.getObjectByName(name)
   assert(p?.visible,id+' '+name)
   const box=new THREE.Box3().setFromObject(p)
   assert(box.max.z<0,id+' Schaft hinter der Kamera '+box.max.z)
  }
  assert.notEqual(b.getObjectByName(name),links.getObjectByName(name))
 }
 assert(geladen&&b.visible&&links.visible,id+' Nachladen und Wechsel')
 paare++
}
assert.equal(paare,14)
console.log({bilder,lippen,ablagen,paare})

// Sichtbare Geometrie prüfen, unabhängig vom Montagepunkt an der Mündung.
// Alte Ablagekopien dürfen sich beim nächsten Werkstattwechsel nicht ändern.
function kanten(teil){
 const geo=teil.children.find(m=>m.isMesh&&m.geometry.attributes.paint).geometry
 geo.computeBoundingBox()
 return [geo.boundingBox.min.z,geo.boundingBox.max.z]
}
for(const id of ['pistol','compact','shield','g18','b93','eagle','carbine','sg550','akm','scar','aug','g36c','famas','mp5']){
 const pistole=schlitten(id).length>1
 for(const slide of pistole?schlitten(id).filter(k=>k!=='extended'):['standard']){
  const modell=barrel=>benchModel(id,{barrel,slide,akimbo:canPair(id)}).children
  const [normal,kurz,lang,zurueck]=['standard','short','long','standard'].map(modell)
  const schale=b=>pistole?b.getObjectByName(slide==='light'?'Schlitten · light':'Serienschlitten'):b.getObjectByName('Seriengehäuse')
  for(const [i,b] of normal.entries()){
   const wo=id+' '+slide+' '+i
   const [vorn,hinten]=kanten(schale(b))
   for(const teil of [kurz[i],lang[i]]){
    const [v,h]=kanten(schale(teil))
    assert(teil===kurz[i]?v>vorn:v<vorn,wo+' Front')
    nah(h,hinten,wo+' Hinterkante')
    if(pistole)nah(v,vorn-laufDelta({id,barrel:teil===kurz[i]?'short':'long'})*(id==='eagle'?.5:1),wo)
   }
   assert.deepEqual(kanten(schale(zurueck[i])),[vorn,hinten],wo+' Rückbau')
  }
 }
}
