// Import im Browser aus /fehldruck/ mit lokalem Three.js.
// Reine Architekturfotos ohne Spielfigur, KI und HUD. Offene Türblätter
// demonstrieren beide Schwellen. Für Spieltests siehe meggen-einsatz.mjs.
import {buildSwiss} from '../swiss-welt.js'
import {karte} from '../swiss-karte.js'

export const kameras={
 waldtor:[[-56,4,-41],[-15,6.9,-25]],
 garage:[[-12,0,10.5],[5,1.9,10.5]],
 ausfahrt:[[4,0,10.5],[-10,1.75,10.5]],
 eingang:[[4.12,4,-1.8],[4.9,5.37,5]],
 wende:[[20.38,4,-1.74],[21.46,6.03,-8]],
 austritt:[[22.62,8,-1.85],[21,6.88,-8.65]],
 kueche:[[16.5,4,15.3],[17.72,5.33,9.7]],
 spuele:[[21.8,4,10.12],[21.53,5.27,5.6]],
 glasboden:[[2,8,6.44],[5.95,7.46,7.55]],
 bibliothek:[[13.1,8,11.7],[19,9.31,12.22]],
 balkon:[[20.35,8,13.59],[12,5.1,30]],
 studiotuere:[[16.32,12,2.61],[17.42,13.32,7.6]],
 aufnahme:[[9.85,12,3.85],[8.92,12.94,.68]],
 regie:[[10.22,12,9.34],[11,13,5.62]],
 studio:[[18,12,9.2],[23,13.38,7.2]],
 terrasse:[[4.2,4,14.75],[10,4.51,34]],
 aussentreppe:[[40,4,40],[39,9,18.6]],
 badesteg:[[-11,0,86],[11,8,10]],
 poolrand:[[3.35,4,42],[14,.4,91]],
 parkblick:[[2,4,38],[11,9.7,9]],
 aussicht:[[22.29,8,13.28],[20,3.8,39]],
 winterlicht:[[14.36,4,13.63],[13.18,4.33,32]],
 seestiege:[[28.5,4,25.97],[40,8.23,28.2]],
 steghaus:[[21,0,64.18],[23,1.18,75]],
 loggia:[[8.54,4,15.97],[2.22,5.17,13.99]],
 boot:[[-12.68,0,84.51],[-17.33,.66,90.35]]
}
const m=karte('swiss04'),scene=new THREE.Scene()
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const kamera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
renderer.setSize(innerWidth,innerHeight)
document.body.appendChild(renderer.domElement)
const welt=buildSwiss(scene,m,{},kamera)
const sw={n:4,phase:3,doors:m.doors.map(()=>({open:1}))}
const gl=renderer.getContext(),pixel=new Uint8Array(4)
export function bild(name){
 const [[x,y,z],ziel]=kameras[name]
 kamera.position.set(x,y+1.65,z)
 kamera.lookAt(...ziel)
 const zeiten=[]
 for(let i=0;i<15;i++){
  const t=performance.now()
  welt.update({op:m.id,t:4.32,p:{x,y,z},sw},1/60,{})
  renderer.render(scene,kamera)
  // Synchroner Pixelabruf schliesst die GPU-Arbeit ein.
  gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  if(i>=4)zeiten.push(performance.now()-t)
 }
 return [Number(zeiten.sort((a,b)=>a-b)[5].toFixed(2)),renderer.info.render.calls,renderer.info.render.triangles]
}
