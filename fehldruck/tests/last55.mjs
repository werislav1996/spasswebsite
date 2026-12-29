// Reale Skelett-, Physik- und FX-Schritte ohne Rasterisierung oder GPU-Messung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {bodyStep,weaponStep} from '../dienst-sturz.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
import {laborBild55} from '../labor-bild55.js'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js'),{createFX}=await import('../fx.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const scene=new THREE.Scene(),crew=cast(scene,bilder,newGame('combat')),fx=createFX(scene)
const kamera=new THREE.PerspectiveCamera(67,16/9,.048,196),wand=laborBild55(scene)
for(const anzahl of [20,40])for(const low of [false,true]){
 const s=aufstellung53(newGame('combat'),{id:'m82',ladung:'normal',distanz:6,haltung:'deckung',material:'wood',anzahl,tempo:1})
 const band=aufnahme53(),opt={camera:kamera,spielansicht:true,gore:'uncut',low,viewHeight:low?390:768,blutmenge:1}
 kamera.position.set(s.p.x,1.6,s.p.z);kamera.lookAt(s.p.x,1.3,s.p.z-6);kamera.updateMatrixWorld()
 crew.select(s);fx.reset();wand(s)
 assert.equal(crew.rigs.length,anzahl)
 // Ein Schwenk weg von der Gruppe setzt die verdeckten Modelle aus.
 kamera.lookAt(s.p.x,1.3,s.p.z+6);kamera.updateMatrixWorld()
 crew.update(s,0,opt)
 assert(crew.rigs.some(r=>!r.root.visible))
 kamera.lookAt(s.p.x,1.3,s.p.z-6);kamera.updateMatrixWorld()
 crew.update(s,0,opt)
 assert(crew.rigs[0].root.visible)
 const emit=a=>{fx.event(s,a,opt);band.event(s,a)}
 const zeiten=[]
 let peak=0
 for(let i=0;i<120;i++){
  const start=performance.now()
  if(i<anzahl){
   const e=s.enemies[i],zone=['armR','chest','head','legL'][i%4]
   injure(s,e,i%2?230:30,koerper(e,s.t)[zone],i%2?'m82':'pistol',emit,
    {owner:'player',direct:true,serial:i+1,contact:{zone,grade:1}})
  }
  for(let j=0;j<2;j++){
   s.t+=1/120
   for(const e of s.enemies){
    if(e.bodyFall)bodyStep(s,e,1/120,emit)
    weaponStep(s,e,1/120,emit)
   }
   band.bild(s)
  }
  crew.update(s,1/60,opt);fx.update(s,1/60,opt);scene.updateMatrixWorld()
  zeiten.push(performance.now()-start)
  const f=fx.statistics()
  assert(f.particles<=f.maxParticles)
  peak=Math.max(peak,f.particles)
  if(i%30===0||i===119)scene.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),o.name))
 }
 assert(peak>0&&band.serie.length>=60&&band.serie.length<=450)
 const ende=standbild53(band.serie.at(-1))
 assert.deepEqual(ende.enemies.map(e=>e.hp),s.enemies.map(e=>e.hp))
 assert.equal(s.enemies.filter(e=>!e.hp).length,anzahl/2)
 console.log({anzahl,low,peak,bilder:band.serie.length,cpuMedianMs:+zeiten.sort((a,b)=>a-b)[60].toFixed(2)})
}
