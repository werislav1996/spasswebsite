// CPU-Zeit für die echten Figuren, Fallphysik, FX und Weltmatrizen, ohne GPU.
// node --expose-gc tests/impact50-last.mjs [Pfad/zur/alten/fehldruck]
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
async function aufbau(pfad){
 const modul=name=>import(new URL(name+'.js',pfad))
 const {cast}=await modul('actors'),{createFX}=await modul('fx')
 const {newGame}=await modul('mission'),{injure}=await modul('combat'),{koerper}=await modul('impact-pose')
 const {bodyStep,weaponStep}=await modul('dienst-sturz')
 const scene=new THREE.Scene(),start=newGame('combat'),crew=cast(scene,bilder,start),fx=createFX(scene)
 const camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
 camera.position.set(18,1.6,57);camera.lookAt(18,1.3,53);camera.updateMatrixWorld()
 return function messen(low){
  const s=structuredClone(start),zeiten=[],opt={gore:'full',camera,low,viewHeight:low?360:768}
  s.t=3
  Object.assign(s.p,{x:18,z:57,yaw:0})
  const emit=q=>fx.event(s,q,opt)
  for(let i=0;i<3;i++)Object.assign(s.enemies[i],{x:18+(i-1)*1.3,y:0,z:53,hp:85,yaw:Math.PI,vest:0})
  crew.select(s);fx.reset()
  let peak=0
  for(let i=0;i<120;i++){
   const jetzt=performance.now()
   if([1,9,18].includes(i)){
    const ziel=s.enemies[i===1?0:i===9?1:2],zone=i===1?'armR':i===9?'head':'chest'
    injure(s,ziel,i===1?36:240,koerper(ziel,s.t)[zone],i===1?'pistol':'m82',emit,
      {owner:'player',direct:true,serial:i,brand:i===18,load:i===18?'fire':'normal',contact:{zone,grade:1}})
   }
   for(let k=0;k<2;k++){
    s.t+=1/120
    for(const e of s.enemies){
     if(e.bodyFall)bodyStep(s,e,1/120,emit)
     weaponStep(s,e,1/120,emit)
    }
   }
   crew.update(s,1/60,opt);fx.update(s,1/60,opt);scene.updateMatrixWorld()
   zeiten.push(performance.now()-jetzt)
   const f=fx.statistics()
   assert(f.particles<=f.maxParticles)
   peak=Math.max(peak,f.particles)
  }
  const geo=new Set(),mat=new Set()
  scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mat.add(o.material)})
  assert(peak&&s.enemies[0].hp===49&&!s.enemies[1].hp&&!s.enemies[2].hp)
  return {zeiten,peak,geo:geo.size,mat:mat.size}
 }
}
const messungen={}
if(process.argv[2])messungen.vorher=await aufbau(pathToFileURL(resolve(process.argv[2])+'/'))
messungen.aktuell=await aufbau(new URL('../',import.meta.url))
for(const low of [false,true]){
 const werte={},heap=[]
 for(let r=0;r<12;r++){
  const namen=Object.keys(messungen)
  if(r%2)namen.reverse()
  for(const name of namen){
   const m=messungen[name](low)
   if(r<4)continue
   const q=werte[name]??={zeiten:[],peak:0,geo:m.geo,mat:m.mat}
   assert.equal(q.geo,m.geo)
   assert.equal(q.mat,m.mat)
   q.zeiten.push(...m.zeiten)
   q.peak=Math.max(q.peak,m.peak)
  }
  if(global.gc&&r>=4){gc();heap.push(Math.round(process.memoryUsage().heapUsed/1048576))}
 }
 const profil=low?'Mobil':'Desktop'
 for(const [name,q] of Object.entries(werte)){
  const {zeiten,peak,geo,mat}=q
  zeiten.sort((a,b)=>a-b)
  const pct=p=>+zeiten[Math.floor(p*zeiten.length)].toFixed(3)
  console.log(profil,name,{frames:zeiten.length,median:pct(.5),p95:pct(.95),peak,geo,mat})
 }
 if(heap.length)console.log('Gemeinsamer Heap nach GC in MiB',heap.join(' '))
}
