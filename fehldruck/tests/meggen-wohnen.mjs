// Im Browser mit dem lokalen assets/cast/three.min.js laden und tafeln()
// ausführen. Beide JPEGs verwenden dieselbe Three-Szene
// mit dem originalen Spielshader, ohne HUD, Personen oder Kamerafahrt.
import {karte} from '../swiss-karte.js'
import {fundplan} from '../swiss-fundplan.js'
import {fundziel} from '../swiss-versorgung.js'
import {wohnbild} from '../swiss-meggen-wohnen.js'
import {stand,clear} from '../space.js'
import {newGame} from '../mission.js'

const m=karte('swiss04')
const auswahl=[
 ['Doppelgarage', [4.59,0,11.81],[6.87,1.16,13.31]],
 ['Velohalter',[6.21,0,9.81],[11.13,1.26,10.45]],
 ['Waschraum',[15.39,0,8.19],[13.92,1.14,5.32]],
 ['Wäschekorb',[14.525,0,8.192],[12.46,.612,10.492]],
 ['Vorrat',[15.6,0,12.18],[13.49,.85,14.5]],
 ['Wohnen',[5.63,4,8.51],[.79,5.16,8.8]],
 ['Esszimmer',[10.64,4,8.39],[8.6,4.863,10.25]],
 ['Wohnküche',[21.81,4,10.193],[21.703,5.174,6.37]],
 ['Gästezimmer',[4.09,8,11.806],[4.194,8.596,15.284]],
 ['Bibliothek',[11.667,8,12.592],[9.22,9.031,13.281]],
 ['Arbeitstisch',[15.1,8,12.72],[18.102,9.03,14.65]],
 ['Elternzimmer',[16.688,8,3.756],[13.044,8.835,1.37]],
 ['Kofferboden',[3.359,12,3.01],[1.48,12.829,.647]],
 ['Regie',[10.991,12,10.81],[9.021,13.101,8.139]],
 ['Rückseite der Kulisse',[23.5,12,10.329],[22.92,13.216,8.793]]
]
const funde=fundplan(m,'easy').funde.slice().sort((a,b)=>a.phase-b.phase||a.x-b.x).map(f=>{
 const {x,y,z}=fundziel(f)
 return [f.raum+'  /  '+f.traeger,[x+Math.sin(f.winkel)*1.31,f.boden,z+Math.cos(f.winkel)*1.31],[x,y,z]]
})
export async function tafeln(){
 const {buildSwiss}=await import('../swiss-welt.js')
 const scene=new THREE.Scene(),kamera=new THREE.PerspectiveCamera(65,16/9,.048,196)
 const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const welt=buildSwiss(scene,m,{},kamera),sw={n:4,phase:3,doors:m.doors.map(()=>({open:1}))}
 const render=(bilder,w,h)=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=w*3;canvas.height=Math.ceil(bilder.length/3)*(h+32)
  ctx.fillStyle='#13242c';ctx.fillRect(0,0,canvas.width,canvas.height)
  renderer.setSize(w*2,h*2)
  for(const [i,[titel,[x,y,z],ziel]] of bilder.entries()){
   kamera.position.set(x,y+1.65,z);kamera.lookAt(...ziel)
   welt.update({op:m.id,t:4.32,p:{x,y,z},sw,difficulty:'easy'},1/60,{})
   renderer.render(scene,kamera)
   const a=i%3*w,b=Math.floor(i/3)*(h+32)
   ctx.drawImage(renderer.domElement,a+1,b,w-2,h)
   ctx.fillStyle='#d9ac68';ctx.font='bold 15px Arial';ctx.fillText(String(i+1).padStart(2,'0'),a+12,b+h+22)
   ctx.fillStyle='#fcf2df';ctx.fillText(titel,a+45,b+h+22)
  }
  return canvas.toDataURL('image/jpeg',.92)
 }
 try{return {funde:render(funde,432,243),wohnen:render(auswahl,544,306)}}
 finally{welt.dispose();renderer.dispose()}
}

if(typeof document==='undefined'){
 const assert=(await import('node:assert/strict')).default
 const s=newGame(false,m.id)
 for(const [name,[x,y,z]] of [...auswahl,...funde])assert(stand(s,x,y,z),name+' Fotostand')
 let anzahl=0
 const k=new Proxy({},{get:(_,art)=>(...a)=>{
  if(art==='sign')a.shift()
  assert(a.slice(0,art==='wire'?7:5).every(Number.isFinite),'Modell '+art)
  if(['cyl','box','ell','shaft','halo'].includes(art))assert(Math.min(...a.slice(3,6))>0)
  anzahl++
 }})
 wohnbild(k,m)
 // Die reale Silhouette der Kochinsel schützt den Dienstweg auf Augenhöhe.
 const koch=m.posts.find(p=>p.room==='Wohnküche')
 const p={x:21.8,y:5.65,z:7.24}
 assert(!clear(s,{x:koch.x,y:koch.y+1.65,z:koch.z},p,.02,true))
 for(const z of [6.16,7.24,8.2,9.81]){
  for(const x of [21.49,21.8,22.11])assert(stand(s,x,4,z),'1,28 m Küchengang')
 }
 console.log(auswahl.length+funde.length,'begehbare Fotopunkte,',anzahl,'Formen, Inselsicht und Arbeitsgang geprüft')
}
