import assert from 'node:assert/strict'
import './swiss-three.mjs'
const {newGame}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {folge,kennung,kapitel}=await import('../swiss-reihenfolge.js')
const {fuhrpark}=await import('../swiss-fuhrpark.js')
const {buildSwiss}=await import('../swiss-welt.js')

// Nur DOM und 2D-Zeichnung ersetzen. Die echte Platzvergabe läuft auch ohne GPU.
const pinsel=new Proxy({measureText:text=>({width:text.length*24})},{get:(o,k)=>o[k]??(()=>pinsel)})
const element=()=>({style:{},insertBefore(){},setAttribute(){},remove(){},getContext:()=>pinsel})
globalThis.innerWidth=1280;globalThis.innerHeight=720
pinsel.canvas={width:1280,height:720}
globalThis.document={createElement:element,getElementById:element}
for(const n of folge){
 const id=kennung(n),s=newGame(false,id),m=karte(id)
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera()
 const welt=buildSwiss(scene,m,{},camera)
 const flotte=fuhrpark(scene,camera,m,welt.kit)
 try{
  welt.update(s,1/60,{},s.p)
  flotte.update(s,1/60,{})
  const boegen=new Set()
  welt.root.traverse(o=>{
   const textur=o.material?.uniforms?.sheet?.value
   if(textur)boegen.add(textur)
  })
  assert.equal(boegen.size,1,kapitel(m)+' soll auf einen Bogen passen')
  console.log(kapitel(m))
 }finally{
  flotte.dispose()
  welt.dispose()
 }
}

// Nach dem ersten finish kommen im Spiel unter anderem die Helikopter dazu.
// Drei breite Spalten mit je zwei Drucken füllen den ersten Bogen.
const {pressKit}=await import('../world-ink.js')
const root=new THREE.Group(),k=pressKit(root)
const druck=i=>k.stamp('Test '+i,1,()=>{},1000)
const alt=druck(0)
for(let i=1;i<6;i++)druck(i)
k.poster(alt,0,0,0,1,1)
k.finish()
const neu=druck(6)
assert.equal(druck(0),alt)
assert.equal(druck(6),neu)
k.poster(alt,0,0,0,1,1)
k.poster(neu,0,0,0,1,1)
k.finish()
assert.equal(root.children.length,3)
const [vorher,erste,zweite]=root.children.map(o=>o.material.uniforms)
assert.equal(vorher.sheet.value,erste.sheet.value)
assert.notEqual(erste.sheet.value,zweite.sheet.value)
k.uniforms.infrarot={value:1}
assert.equal(zweite.infrarot,k.uniforms.infrarot)
let frei=false
zweite.sheet.value.addEventListener('dispose',()=>{frei=true})
erste.sheet.value.dispose()
assert.ok(frei)
