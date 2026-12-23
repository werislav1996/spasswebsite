// Die Kamera der Disposition blickt auf denselben Wagen und dasselbe Tor
// wie Martin. Der zweite Durchgang ist auf das kleine Livebild beschränkt.
import {bewegteBauten} from './swiss-requisiten.js'
import {wall} from './space.js'

let kamera,punkt,viewport,schere
const bilder=new WeakMap()
export function torbild(renderer,scene,blick,s){
 bilder.delete(s)
 if(s.mode!=='play'||s.sw.abfahrt==null||s.sw.fluchtweg>.235)return
 const T=globalThis.THREE
 if(!kamera){
  kamera=new T.PerspectiveCamera(34,16/9,.18,63)
  kamera.position.set(202.4,3.66,255.7)
  punkt=new T.Vector3()
  viewport=new T.Vector4()
  schere=new T.Vector4()
 }
 const wagen=bewegteBauten(s).at(-1),a=blick.position
 // Eine Sicht auf das Heck zählt nur im nutzbaren Bereich des Bildes.
 // Auch beim Anvisieren ist die aktuelle Projektion massgeblich.
 punkt.set(wagen.x,wagen.y,wagen.z).project(blick)
 if(punkt.z>0&&punkt.z<1&&Math.abs(punkt.x)<.78&&Math.abs(punkt.y)<.7){
  punkt.set(wagen.x,wagen.y,wagen.z).sub(a)
  const d=punkt.length()
  if(wall(s,a,punkt.normalize(),d+.02,undefined,true).body?.kind===wagen.kind)return
 }
 const w=Math.round(Math.min(304,innerWidth*.225,innerHeight*.417)),h=Math.round(w*9/16)
 const x=Math.round(innerWidth*(innerHeight<=520?.145:.02)),y=Math.round(innerHeight*(innerHeight<=520?.235:.26))
 kamera.lookAt(wagen.x,.87,wagen.z+1.4)
 renderer.getViewport(viewport)
 renderer.getScissor(schere)
 const test=renderer.getScissorTest()
 try{
  renderer.setViewport(x,innerHeight-y-h,w,h)
  renderer.setScissor(x,innerHeight-y-h,w,h)
  renderer.setScissorTest(true)
  renderer.render(scene,kamera)
  bilder.set(s,{x,y,w,h})
 }finally{
  renderer.setViewport(viewport)
  renderer.setScissor(schere)
  renderer.setScissorTest(test)
 }
}
export function toranzeige(c,s){
 const bild=bilder.get(s)
 if(!bild)return
 const {x,y,w,h}=bild
 c.save()
 c.strokeStyle='#83efdc'
 c.lineWidth=1.5
 c.strokeRect(x,y,w,h)
 c.fillStyle='#111a20'
 c.fillRect(x-1,y-17,w+2,17)
 c.fillStyle='#83efdc'
 c.font='bold 11px Text, sans-serif'
 c.textAlign='left'
 c.fillText('●  TOR R17   /   LIVE',x+5,y-5,w-10)
 c.restore()
}
