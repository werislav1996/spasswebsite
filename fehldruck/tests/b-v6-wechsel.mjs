// Gemeinsame V6/B-Probe der Canvas-Aufrufe und der Wechselereignisse.
// Kein Lautsprecher- oder GPU-Test. Aufruf aus fehldruck/ mit Node.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {makeGun,select,updateWeapons} from '../weapons.js'
import {neuesModul} from '../unterlauf.js'
import {raute} from '../swiss-auftrag-bild.js'
import {fadenkreuz} from '../zielbild.js'

globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const rig=createArms(),renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const kamera=new THREE.PerspectiveCamera(67,16/9,.1,200)
kamera.updateMatrixWorld()
let marker=0,wechsel=0
for(const [breite,hoehe] of [[1280,720],[390,844]])for(const rand of [false,true]){
 const s=newGame(false,'swiss05')
 s.t=4
 const zeichnen=fn=>{
  let tiefe=0
  const log=[]
  const c=new Proxy({},{
   get:(_,name)=>(...v)=>{
    if(name==='save')tiefe++
    if(name==='restore')assert(--tiefe>=0)
    log.push([name,...v])
   },
   set:(_,name,v)=>{log.push([name,v]);return true}
  })
  fn(c)
  assert.equal(tiefe,0)
  return log
 }
 const ziel=c=>raute(c,kamera,{x:5,y:1,z:-12},{x:breite*.65,y:hoehe*.42,visible:!rand},
  breite,hoehe,0,(...args)=>c.fillText(...args),s,null)
 const referenz=zeichnen(ziel)
 assert.equal(referenz.filter(([k])=>k==='strokeRect').length,2)
 for(const id of ['rotation','automatik','mp5']){
  const g=s.w.slots[s.w.slot]=makeGun(id==='automatik'?'sg550':id)
  if(id==='automatik')Object.assign(g,{support:id,under:{...neuesModul(),active:true,rounds:Array(4).fill('normal')}})
  if(id==='mp5')Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true})
  for(let j=0;j<40;j++){
   s.t+=1/60;updateWeapons(s,{fire:true},1/60)
   const visier=c=>{c.save();c.translate(breite/2,hoehe/2);fadenkreuz(c,s,kamera,hoehe,0);c.restore()}
   const solo=zeichnen(visier)
   assert.equal(solo.filter(([k])=>k===(g.akimbo?'lineTo':'ellipse')).length,4)
   if(g.akimbo)assert(!solo.some(([k])=>k==='arc'))
   assert.deepEqual(zeichnen(c=>{ziel(c);visier(c)}),[...referenz,...solo])
   marker++
  }
  assert(g.count||g.under?.rounds.length<4)
 }
}
for(const hz of [30,60,120])for(const id of ['gl','akm','rotation','mp5'])for(const nach of [false,true])for(const abbrechen of [false,true]){
 const s=newGame(false,'swiss05'),w=s.w,dt=1/hz,ton=[]
 w.slot=1
 const g=w.slots[1]=makeGun(id)
 if(id==='akm')g.magazine='drum'
 g.mag=0
 w.slots[0]=makeGun('pistol')
 s.t=4
 const draw=()=>rig.render(renderer,s,dt)
 const tick=(i={},d=dt)=>{
  s.t+=d
  updateWeapons(s,i,d,e=>{
   if(e.type==='mechanic'&&['senken','switch','anlegen'].includes(e.action))ton.push([e.action,e.id,e.time])
  })
  draw()
 }
 tick({reload:true})
 const r=w.reload,lock=r.marks.find(m=>m[1]==='lock')[0]
 tick({},lock+(nach?.001:-.001))
 assert.equal(g.mag>0,nach)
 const vorrat=[g.mag,g.reserve]
 assert(select(w,0,s.t));assert(!w.reload)
 const erwartet=[['senken',id,w.outgoing.lower],['switch','pistol',w.draw],['anlegen','pistol',w.ready]]
 tick()
 assert(rig.scene.getObjectByName(id+'-R').visible)
 tick({cancel:abbrechen})
 for(let j=0;j<hz;j++)tick()
 assert.deepEqual(ton,abbrechen?erwartet.slice(0,1):erwartet)
 assert.deepEqual([g.mag,g.reserve],vorrat)
 assert(!rig.scene.getObjectByName(id+'-R').visible)
 const neu=rig.scene.getObjectByName('pistol-R')
 assert(neu.visible&&!neu.getObjectByName('Ersatzmagazin').visible)
 assert(rig.scene.getObjectByName('Hand-R').position.distanceTo(new THREE.Vector3(3,-66,8).applyMatrix4(neu.matrixWorld))<.001)
 wechsel++
}
console.log(marker,'Bildfolgen mit Raute und Fadenkreuz,',wechsel,'Wechsel nach Ladeabbruch einschliesslich Tonmarken bestanden.')
