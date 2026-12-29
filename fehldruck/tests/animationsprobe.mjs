// Gemeinsamer Prüfstand von b-animation und handwege.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {linkeTrommel} from '../paar-mechanik.js'
import {config,validConfig,setConfig,paarConfig} from '../ausruestung.js'
import {neuesModul,unterVorrat} from '../unterlauf.js'
import {reserveOf,setRounds} from '../munition.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms,recoil}=await import('../arms.js')
const rig=createArms(),renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const hands={L:rig.scene.getObjectByName('Hand-L'),R:rig.scene.getObjectByName('Hand-R')}
const hand=k=>hands[k]
const V=THREE.Vector3
const lokal=(n,p)=>p.worldToLocal(n.getWorldPosition(new V()))
const nah=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,a+' statt '+b)
const matrix=(node,basis)=>new THREE.Matrix4().copy(basis.matrixWorld).invert().multiply(node.matrixWorld)
const nearMatrix=(a,b)=>a.elements.forEach((v,i)=>nah(v,b.elements[i]))
function probe(key,hz=60,extra={}){
 const variant=W.VARIANTS[key]?key:null,mod=Object.hasOwn(W.MODULE,key)
 const id=mod?'sg550':variant?W.VARIANTS[key].id:key==='dual'?'pistol':key
 const dt=1/hz,w=W.createWeapons(),g=w.slots[0]=W.makeGun(id),events=[]
 const s={t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
 const b=rig.scene.getObjectByName(id+'-R')
 const basis=config(g,variant)
 const c={...(extra.akimbo?paarConfig(id,{...basis,akimbo:true}):basis),...extra}
 if(key==='dual')c.akimbo=true
 if(mod)c.support=key
 assert(validConfig(g,variant,c),key+' Konfiguration')
 setConfig(g,c)
 if(variant){
  if(key==='prisma'){g.selected='hard';setRounds(g,Array(g.mag).fill('hard'))}
  assert(W.fitVariant(w,variant));assert.equal(W.variantFor(w,g),variant)
 }
 if(mod)g.under={...neuesModul(),active:true,rounds:Array(W.MODULE[key].cap).fill('normal')}
 const cap=mod?W.MODULE[key].cap:W.capacity(g)
 function fill(n,links=n){
  if(mod)g.under.rounds=Array(n).fill('normal')
  else{
   setRounds(g,Array(n).fill(g.selected??'normal'))
   if(g.akimbo){
    setRounds(g,Array(links).fill('normal'),true);g.leftLoaded=true
    if(id==='sw500')linkeTrommel(g,links,'normal')
    if(id==='lemat')g.leftSchrot=1
   }
   if(g.tubes)g.tubes=g.tubes.map((_,j)=>j<n)
   if(g.chambers){
    g.chambers=g.chambers.map((_,j)=>j<n?'live':'empty')
    g.chamberLoads=g.chamberLoads.map((_,j)=>j<n?'normal':null)
   }
  }
 }
 fill(cap)
 const mag=()=>mod?g.under.rounds.length:g.mag+g.left
 const count=()=>mag()+(mod?unterVorrat(w,g):reserveOf(g,g.selected??'normal'))
 const draw=(options={})=>{
  rig.render(renderer,s,dt,options)
  for(const node of [b,hand('L'),hand('R')]){
   node.updateWorldMatrix(true,false)
   assert(node.matrixWorld.elements.every(Number.isFinite),key+' ungültige Pose bei '+s.t)
  }
 }
 function step(i={},delta=dt){
  s.t+=delta
  W.updateWeapons(s,i,delta,e=>events.push(e))
  draw()
 }
 function until(test,input={},sec=10){
  for(let j=0;j<Math.ceil(sec*hz)&&!test();j++)step(input)
  assert(test(),key+' '+hz+' Hz '+test)
 }
 const shots=()=>events.filter(e=>e.type==='shot')
 const cases=()=>events.filter(e=>e.type==='case')
 const phase=(r,u)=>step({},Math.max(0,r.start+u*r.duration-s.t))
 return {s,b,w,g,mod,id,events,step,draw,until,shots,cases,mag,count,cap,fill,phase,dt}
}
export {W,rig,V,hand,lokal,matrix,nearMatrix,nah,probe,recoil}

// Projektion der Detailkamera bei Standardzoom. Die Tiefe darf den
// Bildausschnitt einer orthografischen Kamera nicht verkleinern.
export function sichtbar(a,probe,ziel){
 const objekte=[]
 a.body.traverseVisible(o=>{
  if(o.geometry?.attributes.paint&&o.material.side===THREE.FrontSide)objekte.push(o)
 })
 const mesh=objekte.find(o=>o.parent===ziel)
 assert(mesh,a.id+' · Geometrie')
 const winkel=new THREE.Quaternion().setFromEuler(new THREE.Euler(-probe.pitch,probe.yaw,0,'YXZ'))
 const richtung=new V(0,0,-1).applyQuaternion(winkel).transformDirection(a.body.matrixWorld)
 const blick=winkel.invert(),mitte=new V(...probe.ort)
 const strahl=new THREE.Raycaster(),punkt=new V(),bild=new V()
 const pos=mesh.geometry.attributes.position
 for(let j=0;j<pos.count;j+=Math.ceil(pos.count/40)){
  punkt.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld)
  a.body.worldToLocal(bild.copy(punkt)).sub(mitte).applyQuaternion(blick)
  if(Math.abs(bild.x)>1.45*probe.hoehe||Math.abs(bild.y)>probe.hoehe)continue
  // Mindestens ein Punkt des bewegten Teils muss unverdeckt sein.
  strahl.set(punkt.addScaledVector(richtung,-3700),richtung)
  if(strahl.intersectObjects(objekte,false)[0]?.object===mesh)return
 }
 assert.fail(a.id+' · '+ziel.name+' in der Nahaufnahme verdeckt')
}
