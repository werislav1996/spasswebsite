// Die Miniaturen und die drehbare Detailansicht teilen sich einen Renderer.
// Das Spiel liefert dieselben Bauteile und Posen wie bei der Platzierung.
import {modell} from './werkhof-modell83.js'
import {module82} from './werkhof-basis82.js'

let studio
function start(T){
 const licht=new T.DirectionalLight(0xfff7df,2.45),rand=new T.DirectionalLight(0xc3eeff,2.1)
 licht.position.set(-3,6,-4);rand.position.set(3,2,4)
 const szene=new T.Scene(),kamera=new T.OrthographicCamera(-2,2,1,-1,.01,60)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,16),ell=new T.SphereGeometry(.5,14,9)
 const farben=new Map(),modelle=new Map()
 szene.add(licht,rand,new T.HemisphereLight(0xefffff,0x8193a0,1.75))
 function erzeuge(art,s){
  let teil
  const root=new T.Group()
  const form=geo=>(x,y,z,w,h,d,farbe,typ,rx=0,ry=0,rz=0)=>{
   if(!farben.has(farbe))farben.set(farbe,new T.MeshStandardMaterial({color:farbe,roughness:.76,metalness:.18}))
   const mesh=new T.Mesh(geo,farben.get(farbe))
   mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz)
   teil.add(mesh)
  }
  const k={begin(){teil=new T.Group();root.add(teil);return teil},end(){},box:form(box),cyl:form(cyl),ell:form(ell),halo(){},shaft(){}}
  const b={art,x:0,y:0,z:0,yaw:0,pitch:.075,grundwinkel:0,rest:module82[art].vorrat,zeit:0}
  modell(k,art,0).zeigen(s,b,false)
  const grenzen=new T.Box3()
  root.updateMatrixWorld()
  root.traverseVisible(obj=>{
   if(!obj.geometry)return
   if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox()
   grenzen.union(obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld))
  })
  const size=grenzen.getSize(new T.Vector3())
  root.position.copy(grenzen.getCenter(new T.Vector3())).multiplyScalar(-1)
  return {root,size}
 }
 return (canvas,s,art,winkel)=>{
  if(!modelle.has(art))modelle.set(art,erzeuge(art,s))
  const {root,size}=modelle.get(art)
  const {width:w,height:h}=canvas
  const r=Math.max(.16,size.y*.53+Math.hypot(size.x,size.z)*.17,Math.hypot(size.x,size.z)*.55*h/w)
  Object.assign(kamera,{top:r,bottom:-r,left:-r*w/h,right:r*w/h})
  kamera.position.set(Math.sin(winkel)*12,3.95,-Math.cos(winkel)*12)
  kamera.lookAt(0,0,0);kamera.updateProjectionMatrix()
  szene.add(root);renderer.setSize(w,h,false);renderer.render(szene,kamera);szene.remove(root)
  const c=canvas.getContext('2d')
  c.clearRect(0,0,w,h);c.drawImage(renderer.domElement,0,0)
 }
}

const icons=new Map()
export function ansicht(s,art,gross=false){
 const canvas=document.createElement('canvas')
 canvas.width=gross?504:208;canvas.height=gross?246:121
 canvas.className=gross?'gross90':'icon90'
 canvas.setAttribute('aria-label',module82[art].name+(gross?' · Ziehen zum Drehen':''))
 let winkel=-1.07
 function bild(){
  if(!window.THREE)return
  if(!gross&&icons.has(art)){
   canvas.getContext('2d').drawImage(icons.get(art),0,0)
   return
  }
  if(studio===false)return
  if(!studio){
   try{studio=start(window.THREE)}
   catch{studio=false;return}
  }
  studio(canvas,s,art,winkel)
  if(!gross)icons.set(art,canvas)
 }
 if(gross){
  let startX
  const ruhe=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  canvas.drehen=()=>{if(startX===undefined&&!ruhe?.matches){winkel+=.022;bild()}}
  canvas.tabIndex=0
  canvas.onpointerdown=e=>{startX=e.clientX;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   winkel+=(e.clientX-startX)*.018;startX=e.clientX;bild()
  }
  canvas.onkeydown=e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
   e.preventDefault();winkel+=e.key==='ArrowLeft'?-.3:.3;bild()
  }
  bild()
 }else canvas.laden=bild
 return canvas
}
