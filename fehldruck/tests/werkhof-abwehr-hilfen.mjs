// Gemeinsamer Modelltest mit echten Transformationsmatrizen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'

globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const {modellPool83}=await import('../werkhof-modell83.js')
const daten=new Map()
globalThis.localStorage={getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,v)}
export const still=()=>{},dt=1/120,nord={x:0,y:0,z:-5}

export function bau(hp=15000){
 const s=werkhofStart(newGame(),31)
 buche(s.hof,320000,'Prüfgeld','welle')
 s.mode='paused'
 s.hof.hp=s.hof.maxHp=hp
 return s
}
export function modell(streng=false){
 const teile=[]
 let neu=0
 const form=(...werte)=>assert(werte.every(Number.isFinite))
 const zeichnen=modellPool83({
  box:form,cyl:form,halo:form,ell:form,shaft:form,end:still,
  begin:()=>{const g=new THREE.Group();teile.push(g);return g},
  finish:()=>neu++
 })
 return s=>{
  zeichnen(s)
  if(streng)for(const g of teile)assert.equal(typeof g.visible,'boolean')
  const bild=teile.filter(g=>g.visible).map(g=>{
   g.updateMatrix();assert(g.matrix.elements.every(Number.isFinite));return [...g.matrix.elements]
  })
  return {neu,bild}
 }
}
