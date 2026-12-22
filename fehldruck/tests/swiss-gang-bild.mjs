// Testhaken für swiss-gang-film.py. Nur der lokale Prüfserver stellt ihn bereit.
import {newGame,step} from '../mission.js'
import {zuerich} from './swiss-verfolgung-lauf.mjs'
import {angle,clear,dist,eyes,face,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {haustreppe} from '../swiss-zuerich-bild.js'
import {active} from '../combat.js'

const T=globalThis.THREE,dt=1/120
// Weltmittelpunkt, Blick von X/Z und vertikaler Bildausschnitt in Metern.
// Jede Einstellung bleibt über den ganzen Durchgang ortsfest.
const ansicht={
 patrouille:[9.65,12.91,10.56, .09,-1, 2.6],
 wende:[8.42,12.94,3.58, .88,.51, 2.69],
 tuer:[8.38,12.99,6.73, 1,-.34, 2.88],
 treppe:[-3.04,11.92,7.77, -1,.08, 4.75],
 deckung:[6.88,12.90,5.94, .52,.85, 2.64]
}
function messplatz(name,ort){
 const szene=new T.Scene(),[x,y,z,u,v,h]=ansicht[name]
 szene.background=new T.Color(0xd5ddd9)
 const kamera=new T.PerspectiveCamera(2*Math.atan(h/16)*180/Math.PI,1.6,.05,56)
 kamera.position.set(x+8*u,y+1.31,z+8*v)
 kamera.lookAt(x,y,z);kamera.updateMatrixWorld()
 const licht=new T.DirectionalLight(0xfffbed,2.12)
 licht.position.set(-7,13,5)
 szene.add(new T.HemisphereLight(0xfffcf0,0x9b9aa4,1.69),licht)
 const platte=new T.BoxGeometry()
 function block(X,Y,Z,w,H,d,farbe,art,rx=0){
  const o=new T.Mesh(platte,new T.MeshLambertMaterial({color:farbe}))
  o.position.set(X,Y,Z);o.scale.set(w,H,d);o.rotation.x=rx;szene.add(o)
 }
 const m=karte('swiss01')
 if(name==='treppe'){
  // Originale Massgeometrie des ersten Laufs. Im Schnitt entfallen
  // Wand und Geländer, damit keine Stange den Schuh verdeckt.
  const lauf=m.stiegen[0],leer=()=>{}
  haustreppe({wire:leer,cyl:leer,quad:leer,sign:leer,flat:leer,ell:leer,
   box(...p){if(p[0]===lauf.a.x&&p[1]>9.8)block(...p)}
  },{stiegen:[lauf],rails:[],props:[]})
  for(const q of [lauf.a,lauf.b]){
   block(q.x,q.y-.115,q.z+(q===lauf.a?1:-1),lauf.breite,.23,2,0x9cada8)
  }
 }else{
  block(x,11.912,z,16,.176,16,0xaeafa0)
  for(let n=-24;n<=24;n++){
   const d=n%4?.006:.012,c=n%4?0x727d76:0x3f5956
   block(x+n/4,12.001,z,d,.002,12,c)
   block(x,12.001,z+n/4,12,.002,d,c)
  }
  if(name==='tuer'){
   const tor=ort.root.getObjectByName('Tür '+m.doors[7].name)
   if(!tor)throw Error('Tür 7 fehlt')
   szene.add(tor)
  }
 }
 return {szene,kamera}
}

export function aufbau({actors,options,start,render,emit}){
 let s,szene,art,lauf,i,figur,edition,zeit,kamera,renderer,tuer,seit
 function beginnen(name){
  art=name;i=0;zeit=0;tuer=false;seit=0
  s=newGame(false,'swiss01');s.difficulty='normal'
  figur=s.enemies[2]
  lauf=['patrouille','last'].includes(name)?null:zuerich(s)
  if(name==='deckung'){
   // Nur der Start wird gestellt. Sichtprüfung und Deckungswahl liegen bei der KI.
   Object.assign(figur,{x:7.46,z:5.48});Object.assign(s.p,{x:8.91,z:8.99,pitch:-.16})
   figur.yaw=face(figur,s.p);s.p.yaw=face(s.p,figur)
   if(!stand(s,figur.x,figur.y,figur.z,.3)||!stand(s,s.p.x,s.p.y,s.p.z,.32))throw Error('Stand')
   lauf=null
  }
  const blatt=szene?.getObjectByName('Tür Stockflur')
  if(blatt)edition.root.add(blatt)
  edition=start(s)
  if(name in ansicht){
   renderer??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
   renderer.setSize(768,480)
   ;({szene,kamera}=messplatz(name,edition))
  }
  return {mobile:options.mobile,id:figur.posten}
 }
 function bis(n,effekte=false){
  if(n<i)throw Error('Ungeplanter Zeitsprung')
  while(i<n){
   const {x,z}=figur
   step(s,lauf?lauf.eingabe(s):{},dt,effekte?emit:undefined)
   i++
   if(art==='last'&&i===600)Object.assign(s.p,{x:-2.07,y:12,z:10.56,yaw:1.575,pitch:-.05})
   if(figur.cover)seit+=Math.abs((figur.x-x)*Math.cos(figur.yaw)+(figur.z-z)*Math.sin(figur.yaw))
   if(i===406)tuer=figur.klinke?.id===7
  }
  if(s.mode!=='play'||Math.abs(s.t-n*dt)>1e-6)throw Error('Abweichende Spielzeit '+s.t)
 }
 function bild(n,speichern=true){
  // Auch bei --probe bleibt der Takt von followTurn und Effekten erhalten.
  if(i&&speichern)while(i<n-1)bild(i+1,false)
  const extern=art in ansicht
  bis(n,!extern&&i>0)
  const delta=Math.min(.05,s.t-zeit);zeit=s.t
  let daten,abstand
  if(extern){
   if(art==='tuer')edition.update(s,delta,options)
   actors.update(s,delta,{...options,camera:kamera,viewHeight:480})
   const rig=actors.rigs[figur.id],root=rig.root,alt=root.parent
   if(!root.visible)throw Error('Figur fehlt')
   szene.add(root)
   renderer.render(szene,kamera)
   if(art==='patrouille'&&(n===368||n===388)){
    const [a,b]=rig.limbs.map(({knee,fuss})=>(fuss||knee).localToWorld(new T.Vector3(0,fuss?-.093:-.443,.054)))
    abstand=Math.hypot(a.x-b.x,a.z-b.z)
   }
   alt.add(root)
   if(speichern)daten=renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]
  }else render(delta)
  return {daten,abstand,spur:[i,figur.x,figur.y,figur.z,figur.yaw,s.p.x,s.p.y,s.p.z,s.p.yaw,s.p.pitch],tuer,seit}
 }
 // Die Kamera sieht durch den Stockflur in die anlaufende Verstärkung.
 // Gezählt werden nur wirklich versetzte Wachen im freien Sichtkegel.
 async function last(){
  beginnen('last');bis(900)
  const weiter=()=>new Promise(ok=>requestAnimationFrame(ok))
  let uhr=await weiter()
  const daten=[]
  for(let f=0;f<135;f++){
   const vor=s.enemies.map(e=>[e.x,e.z]),start=performance.now()
   bis(i+2,true);render(2*dt)
   const cpu=performance.now()-start
   const sichtbar=s.enemies.filter(e=>active(s,e)&&!e.board&&!e.drillAbsent&&
    Math.hypot(e.x-vor[e.id][0],e.z-vor[e.id][1])>.001&&dist(e,s.p)<25&&
    Math.abs(angle(face(s.p,e)-s.p.yaw))<.88&&clear(s,eyes(e),eyes(s.p))).length
   const jetzt=await weiter()
   if(f>=45)daten.push([i,jetzt-uhr,cpu,sichtbar])
   uhr=jetzt
  }
  if(Math.max(...daten.map(q=>q[3]))<3)throw Error('Mehrfachbelegung fehlt')
  return daten
 }
 return {beginnen,bild,last}
}
