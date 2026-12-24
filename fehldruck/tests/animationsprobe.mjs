// Gemeinsamer Prüfstand von b-animation und handwege.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import * as W from '../weapons.js'
import {config,validConfig,setConfig} from '../ausruestung.js'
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
 const c={...config(g,variant),...extra}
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
 function fill(n){
  if(mod)g.under.rounds=Array(n).fill('normal')
  else{
   setRounds(g,Array(n).fill(g.selected??'normal'))
   if(g.akimbo){setRounds(g,Array(n).fill('normal'),true);g.leftLoaded=true}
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
