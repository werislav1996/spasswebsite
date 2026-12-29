import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {makeGun,muzzle} from '../weapons.js'
import {eyes,vec} from '../space.js'
import {aimHit} from '../combat.js'
import {laufziel,zielhand,fadenkreuz} from '../zielbild.js'
import {feuerlinie,rohrlage,optik,zoomFunk} from '../fernoptik.js'
import {fernbild} from '../fernbild.js'
import {flightProfile} from '../flugbahn.js'
import {neuesModul} from '../unterlauf.js'

const s=newGame(false,'tower'),w=s.w
s.t=5;w.slot=1
const camera=new THREE.PerspectiveCamera(67,16/9,.03,250)
camera.position.copy(eyes(s.p))
camera.rotation.set(s.p.pitch,-s.p.yaw,0,'YXZ')
camera.updateMatrixWorld()
const zahlen=[]
const c=new Proxy({canvas:{clientWidth:960}}, {get:(obj,key)=>key==='fillText'?str=>zahlen.push(str):
 key==='canvas'?obj.canvas:(...args)=>assert(args.every(Number.isFinite),String(key))})
for(const id of ['sg550','m82','gl','sechser','gm94','xm25','mortar','sticky','billard','werfer']){
 const g=w.slots[1]=makeGun(id==='werfer'?'sg550':id)
 if(id==='werfer'){g.support=id;g.under={...neuesModul(),active:true,rounds:['normal']}}
 w.aim=0
 const a=zielhand(s),punkt=camera.userData.laufziel=laufziel(s,camera)
 assert(a.laufblick&&punkt&&!punkt.zu,id)
 const ziel=aimHit(s,muzzle(s),vec(a.yaw,a.pitch),200).at
 const p=new THREE.Vector3().copy(ziel).project(camera)
 assert(Math.hypot(p.x-punkt.x,p.y-punkt.y)<.001,id)
 zahlen.length=0
 fadenkreuz(c,s,camera,540,0)
 if(!['sg550','m82','mortar'].includes(id))assert(zahlen.some(q=>Number(q)>0),id)
 w.aim=1;delete camera.userData.laufziel
 assert(!zielhand(s).laufblick)
 fadenkreuz(c,s,camera,540,1)
}
// Die Fallmarken dürfen beim Kürzen weder gestaucht noch vom
// Zielpunkt weggeschoben werden. Die XM25 hat zwei Zoomstufen.
for(const id of ['gl','sechser','gm94','xm25','billard','werfer','mortar','sticky']){
 const g=w.slots[1]=makeGun(id==='werfer'?'sg550':id)
 if(id==='werfer'){g.support=id;g.under={...neuesModul(),active:true,rounds:['normal']}}
 const {gravity,speed,lift,maxRange}=flightProfile(id,'normal')
 for(const [breite,h] of [[640,360],[390,844],[1920,1080]])for(const faktor of id==='xm25'?[1,2,4]:[1,1.29]){
  w.aim=+(faktor>1)
  g.zoom=+(faktor===4)
  const f=h*.5*faktor/Math.tan(67*Math.PI/360)
  camera.fov=360/Math.PI*Math.atan(h*.5/f)
  camera.aspect=breite/h
  camera.updateProjectionMatrix()
  const werte=[]
  const ctx=new Proxy({canvas:{clientWidth:breite},fillText(m,x,y){
   if(Number(m)>0)werte.push([Number(m),y])
  }},{get:(o,k)=>o[k]??(()=>{})})
  fadenkreuz(ctx,s,camera,h,w.aim)
  if(id==='mortar'){assert.equal(werte.length,0);continue}
  if(id==='sticky'){
   assert(werte.some(([,y])=>y>h*.12),id)
   continue
  }
  assert(werte.length>=1&&werte.length<=3,id)
  for(const [i,[m,y]] of werte.entries()){
   assert(m<=maxRange&&Math.abs(y-f*(gravity*m/(2*speed*speed)-lift/speed))<1e-6,id)
   assert(y<=h*.12&&y>0,id)
   if(i)assert(y-werte[i-1][1]>=14,id)
   if(id==='xm25'&&w.aim)assert(y<Math.min(breite,h)*.418*.4,id)
  }
 }
}
for(const id of ['murmeltier','steinwaechter','hornisse']){
 const g=w.slots[1]=makeGun(id)
 const d={...s.p,zeit:2,limit:40,schuss:-1,tempo:0,vorrat:60,kamera:100,modus:0,load:'normal',start:eyes(s.p),radius:40}
 let k
 if(id==='hornisse'){s.drohne136=d;k={art:'fpv'}}
 else{
  if(id==='murmeltier')s.boden138=d
  else s.turm142=d
  k=optik(d,g,2)
  const {mund}=rohrlage(d,g)
  assert(Math.hypot(mund.x-k.x,mund.y-k.y,mund.z-k.z)>.4)
  let n=0
  const block=feuerlinie(s,d,g,()=>{n++;return {body:{},d:.12}})
  assert(block.zu);assert.equal(n,1)
  zoomFunk(d,{aim:true});assert.equal(optik(d,g,2).fov,32)
 }
 for(const mobil of [false,true])fernbild(s,g,k,c,mobil?390:960,mobil?844:540,()=>({visible:true,x:180,y:200}),()=>{},mobil)
}
console.log('Laufachse, Absehen, Zoom, Hindernisse und beide Bildschirmformate geprüft')
