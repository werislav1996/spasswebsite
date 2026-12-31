import {benchModel} from './arms.js'
import {plateLight} from './arms-mesh.js'
import {modellwinkel,werkstattlage} from './werkstatt-winkel.js'
import {drehgrenzen57} from './werkstatt-grenzen57.js'

// Ein Drehteller pro Auslage. Im laufenden Gefecht werden nur nach einer
// Eingabe oder Grössenänderung zusätzliche Bilder gerendert.
export function bank3D(root){
 const el=sel=>root.querySelector(sel),canvas=el('canvas'),game=document.getElementById('view')
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})
 const szene=new THREE.Scene(),pivot=new THREE.Group(),box=new THREE.Box3(),p=new THREE.Vector3()
 const kamera=new THREE.OrthographicCamera(-1,1,1,-1,.1,7000)
 szene.add(pivot)
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 let start,grenzen,zug,yaw,pitch,basis,zoom=100,frame=0
 function zeichnen(){
  if(frame||!grenzen)return
  frame=requestAnimationFrame(()=>{
   frame=0
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h||!grenzen)return
   if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio())){
    renderer.setSize(w,h,false);basis=0
   }
   const seite=w/h
   if(!basis){
    pivot.rotation.set(start.pitch,start.yaw,-.045)
    grenzen(box).getSize(p);basis=Math.max(p.x/seite,p.y)*.6
   }
   pivot.rotation.set(pitch,yaw,-.045)
   grenzen(box).getSize(p)
   const oben=Math.max(basis,p.x/seite*.54,p.y*.54)*100/zoom
   box.getCenter(p);kamera.position.set(p.x,p.y,3100)
   Object.assign(kamera,{top:oben,bottom:-oben,right:oben*seite,left:-oben*seite})
   kamera.updateProjectionMatrix()
   plateLight(canvas.width,canvas.height,0)
   try{renderer.render(szene,kamera)}finally{plateLight(game.width,game.height,0)}
   el('.bankZentrum').textContent=((Math.round(yaw*180/Math.PI)%360+360)%360)+'° · '+zoom+' %'
  })
 }
 function reset(){yaw=start.yaw;pitch=start.pitch;zoom=100;zeichnen()}
 function drehen(x,y){yaw+=x;pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+y));zeichnen()}
 function skalieren(d){zoom=Math.max(60,Math.min(250,zoom+d));zeichnen()}
 canvas.onpointerdown=e=>{
  if(e.button!==0||zug)return
  canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})
  zug={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==zug?.id)return
  drehen((e.clientX-zug.x)*.012,(e.clientY-zug.y)*.01)
  zug.x=e.clientX;zug.y=e.clientY
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{zug=null}
 canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();skalieren(e.deltaY>0?-10:10)}}
 canvas.onkeydown=e=>{
  const schritt={ArrowRight:[.16,0],ArrowLeft:[-.16,0],ArrowDown:[0,.15],ArrowUp:[0,-.15]}[e.key]
  if(schritt)drehen(...schritt)
  else if(e.key==='Home')reset()
  else if(e.key==='+'||e.key==='-')skalieren(e.key==='+'?15:-15)
  else return
  e.preventDefault()
 }
 el('.bankZentrum').onclick=reset
 for(const b of root.querySelectorAll('[data-zoom]'))b.onclick=()=>skalieren(+b.dataset.zoom)
 for(const b of root.querySelectorAll('[data-dreh]'))b.onclick=()=>drehen(+b.dataset.dreh,0)
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',zeichnen)
 const beobachter=new ResizeObserver(()=>{basis=0;zeichnen()})
 beobachter.observe(canvas)
 return {
  zeige(g){
   pivot.clear();basis=0
   const modell=benchModel(g.id,{},g.alt,false,g)
   werkstattlage(modell,g.id)
   box.setFromObject(modell).getCenter(p);modell.position.sub(p);pivot.add(modell)
   grenzen=drehgrenzen57(pivot,modell)
   start=modellwinkel(g.id)
   if(canvas.dataset.model!==g.id)reset()
   canvas.dataset.model=g.id;zeichnen()
  },
  ende(){
   pivot.clear();grenzen=zug=null;delete canvas.dataset.model
   renderer.renderLists.dispose()
  },
  // Nur beim endgültigen Entfernen der Auslage, nie beim Tabwechsel.
  dispose(){
   beobachter.disconnect()
   cancelAnimationFrame(frame)
   canvas.removeEventListener('webglcontextrestored',zeichnen)
   this.ende()
   renderer.dispose()
   renderer.forceContextLoss()
  }
 }
}
