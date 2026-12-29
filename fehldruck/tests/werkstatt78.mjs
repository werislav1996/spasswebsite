// Serienwaffen mit jedem zulässigen Lichtmodul sowie zwei kombinierte
// Aufbauten je Paar. Auch bei überlappenden Umrissen dürfen sich die
// Dreiecke gegenüberliegender Bauteile im Raum nicht schneiden.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,validConfig,canPair,waehleTeil} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {laufspitze} from '../muendungsbild.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Box3,Ray,Raycaster,Vector3:V}=THREE
const ray=new Raycaster(),fehler=new Set(),richtung=new V()
const ids=process.argv.length>2?process.argv.slice(2):modelle.filter(canPair)
let aufbauten=0,serien=0,bilder=0,achsen=0
const dir=new V(),pos=new V(),strahl=new Ray()
function flaechen(m,box){
 const g=m.geometry,arr=[]
 const {position,paint}=g.attributes
 for(let i=0;i<Math.min(g.index.count,g.drawRange.count);i+=3){
  if(paint.array[4*g.index.getX(i)+3]>15)continue
  const q=[0,1,2].map(j=>new V().fromBufferAttribute(position,g.index.getX(i+j)).applyMatrix4(m.matrixWorld))
  const b=new Box3().setFromPoints(q)
  if(box.intersectsBox(b))arr.push({q,b})
 }
 return arr
}
function seite(q,d){
 for(let j=0;j<3;j++){
  dir.subVectors(q[(j+1)%3],q[j])
  const n=dir.length()
  if(n<.001)continue
  strahl.set(q[j],dir.normalize())
  if(strahl.intersectTriangle(...d,false,pos)){
   const t=pos.distanceTo(q[j])
   if(t>.001&&t<n-.001)return true
  }
 }
 return false
}
function schnitt(l,r){
 const schnittbox=l.box.clone().intersect(r.box)
 const rechts=flaechen(r.obj,schnittbox)
 for(const a of flaechen(l.obj,schnittbox))for(const b of rechts){
  if(!a.b.intersectsBox(b.b))continue
  if(seite(a.q,b.q)||seite(b.q,a.q))return true
 }
 return false
}
function flugbahn(a,b,name){
 const teile=[]
 b.body.traverseVisible(o=>{
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
 })
 ray.set(a.body.localToWorld(laufspitze(a,0)),a.body.getWorldDirection(richtung).negate())
 if(ray.intersectObjects(teile,false).length)fehler.add(name+' Schussachse')
 achsen++
 return teile.map(obj=>{
  const g=obj.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  return {obj,box:g.boundingBox.clone().applyMatrix4(obj.matrixWorld)}
 })
}
function abstand(links,rechts,name){
 const rand=Math.max(...links.map(a=>a.box.max.x))
 for(const r of rechts){
  if(r.box.min.x>=rand)continue
  for(const l of links)if(l.box.intersectsBox(r.box)&&schnitt(l,r)){
   fehler.add(name+' '+l.obj.parent.name+' / '+r.obj.parent.name)
   return
  }
 }
}
const optionen={
 lang:{barrel:['long','sdLong','heavy'],muzzle:['suppressor','linear'],magazine:['twin','drum','compactDrum','long','extra'],schaft:['bogen75','draht','wood'],laser:['combo','on']},
 kurz:{barrel:['short','sdShort'],magazine:['stick','clear','curve','long'],schaft:['none','stumpf'],laser:['combo','on']}
}
for(const id of ids){
 const basis={id,...config({id})},paar=waehleTeil(basis,'akimbo',true)
 assert(paar.akimbo)
 for(const mode of ['none','light','on','combo','lang','kurz']){
  const serie=!optionen[mode]
  let c=paar
  for(const [key,werte] of Object.entries(optionen[mode]??{laser:[mode]})){
   for(const wert of werte){
    const q=waehleTeil({id,...c},key,wert)
    if(q?.akimbo&&q[key]===wert&&validConfig(basis,null,q)){c=q;break}
   }
  }
  if(serie&&c.laser!==mode)continue
  const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
  assert(g.akimbo&&g.laser===c.laser&&g.muzzle===c.muzzle,id)
  aufbauten++
  if(serie)serien++
  for(const art of serie?['aim']:['aim','inspect','shot','reload']){
   const film=vorfuehrung(g,profil,art)
   const phasen=serie?[.47]:art==='inspect'?Array.from({length:40},(_,i)=>(i+1)/40):[.07,.10,.25,.47,.56,.78,.95]
   for(const u of phasen){
    const s=film.zeige(film.dauer*u)
    for(const hoch of [false,true]){
     Object.assign(renderer.domElement,hoch?{width:360,height:740}:{width:854,height:480})
     const [r,l]=rig.probe(renderer,s,{low:true})
     bilder++
     if(serie)assert(l.body.visible&&r.body.visible&&s.w.aim>.95,id)
     if(!r.body.visible||!l.body.visible)continue
     const name=[id,mode,art,u,hoch?'hoch':'quer'].join('/')
     abstand(flugbahn(r,l,name),flugbahn(l,r,name),name)
    }
   }
  }
 }
}
// Auf der Werkbank bleiben beide Exemplare auch mit den breiten
// Magazinvarianten beim Drehen zusammen in derselben Gruppe.
let ablagen=0
function flaeche(obj){
 const t=[]
 obj.traverseVisible(o=>{
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK){
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   t.push({obj:o,box:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)})
  }
 })
 return t
}
for(const id of ids){
 const b={id,...config({id})},p={id,...waehleTeil(b,'akimbo',true)}
 const mags=groups(p).find(h=>h.key==='magazine')?.options??[{value:p.magazine}]
 for(const {value,disabled} of mags){
  if(disabled)continue
  const c=p.magazine===value?config(p):waehleTeil(p,'magazine',value)
  if(!c.akimbo||!validConfig(b,null,c)||c.magazine!==value)continue
  const q=benchModel(id,{config:c})
  q.updateMatrixWorld(true)
  const [r,l]=q.children
  abstand(flaeche(l),flaeche(r),id+'/'+value)
  ablagen++
 }
}
console.log({paare:ids.length,ablagen,serien,aufbauten,bilder,achsen,fehler:[...fehler].slice(0,20),anzahl:fehler.size})
if(process.argv.length===2)assert(ids.length===43&&serien>=164&&ablagen>=175&&bilder>10000)
assert.equal(fehler.size,0)
