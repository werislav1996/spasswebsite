// Bodenkontakte im gemeinsamen Raumindex und komplette Szenen einschließlich
// Modellinstanzen testen. Die Canvas-Attribute benötigen keine Grafikkarte.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {newGame}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {plangrafik}=await import('../swiss-plangrafik.js')
const {nebenwege54}=await import('../swiss-nebenwege54.js')

const ctx=new Proxy({measureText:t=>({width:t.length*7+1})},{get:(q,k)=>q[k]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.ResizeObserver=class{observe(){}}
document.fonts={ready:Promise.resolve()}
let frame
globalThis.requestAnimationFrame=fn=>{frame=fn;return 1}
const {buildSwiss}=await import('../swiss-welt.js')
for(let j=1;j<=13;j++){
 const s=newGame(false,'swiss'+String(j).padStart(2,'0')),m=karte(s.op)
 const {fund,linien}=nebenwege54(m)
 let striche=0
 const c=new Proxy({measureText:t=>({width:t.length*7}),stroke(){if(this.strokeStyle==='#82efae')striche++}},
  {get:(o,key)=>o[key]??((...a)=>assert(!a.some(v=>typeof v==='number'&&!Number.isFinite(v)),key))})
 const canvas={clientWidth:840,clientHeight:520,getContext:()=>c}
 const plan=plangrafik(canvas,()=>{})
 for(const [w,h] of [[840,520],[344,218]]){
  canvas.clientWidth=w;canvas.clientHeight=h
  plan.laden(m,s,m.exit)
  plan.setzen(fund,null,[])
  striche=0;plan.neben(linien);frame()
  assert.equal(striche,linien.reduce((n,a)=>n+a.length-1,0),m.id)
  plan.fokus(fund,34);frame()
  plan.neben([]);frame()
 }
 plan.schliessen()
 const bild=buildSwiss(new THREE.Scene(),m,{},new THREE.PerspectiveCamera())
 let instanzen=0
 for(const motion of [false,true]){
  bild.update(s,1/60,{motion,mobile:motion})
  bild.root.updateMatrixWorld(true)
  bild.root.traverse(n=>{
   assert(n.matrixWorld.elements.every(Number.isFinite))
   if(!n.instanceMatrix||motion)return
   instanzen+=n.count
   assert(n.instanceMatrix.array.every(Number.isFinite))
  })
 }
 assert(instanzen>1000)
 bild.dispose()
 console.log(m.name,instanzen,'Modellinstanzen')
}
