// Die Grafik des Werkhofs und der Kampagne verwendet denselben Grundshader.
// Prüfen, dass das Spiel die Fernsicht je Kapitel darauf anwenden kann.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>({})})}
await import('../mission.js')
const {pressKit}=await import('../world-ink.js')
const {licht,haut}=await import('../swiss-kulisse.js')
const {folge}=await import('../swiss-reihenfolge.js')
for(const n of folge){
 const root=new THREE.Group(),k=pressKit(root),c=licht(n)
 k.box(0,0,0,1,1,1,0,5)
 k.box(0,0,0,1,1,1,0,8)
 k.finish()
 assert.equal(root.children.length,2)
 haut(root,k,c,{n})
 for(const {material} of root.children){
  const q=material.fragmentShader
  assert(q.includes('smoothstep('+Math.round(c.weite*.081)+'.0,'+c.weite+'.0,d)'),n+' Sichtweite')
  assert(!q.includes('smoothstep(10.,82.,d)'))
  assert(!q.includes('.69+spill*.39'))
  assert(q.includes('vec3 quelle=')&&q.includes('daemmerung),fog*.989)'))
 }
}
console.log('13 Sichtweiten auf offenen und transparenten Oberflächen geprüft')
