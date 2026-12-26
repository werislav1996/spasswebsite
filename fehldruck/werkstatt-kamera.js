import {auswurfpose,fenster,huelsenbild,werkzeug,stiftbild} from './auswurf.js'
import {laufspitze} from './muendungsbild.js'
import {flightProfiles} from './flugbahn.js'

// Die Draufsicht folgt einer Baugruppe, die Rundumansicht behält den
// Blickwinkel der Ruhepose bei. Die Handkamera bleibt unabhängig davon.
const T=globalThis.THREE
const V=()=>new T.Vector3()
function rahmen(a){
 const b=new T.Box3(),local=a.body.matrixWorld.clone().invert()
 const teil=new T.Box3(),matrix=new T.Matrix4()
 a.body.traverseVisible(k=>{
  if(!k.isMesh||k===a.plume||k===a.hot)return
  if(!k.geometry.boundingBox)k.geometry.computeBoundingBox()
  matrix.multiplyMatrices(local,k.matrixWorld)
  b.union(teil.copy(k.geometry.boundingBox).applyMatrix4(matrix))
 })
 return {mitte:b.getCenter(V()),mass:b.getSize(V()),basis:a.body.getWorldQuaternion(new T.Quaternion())}
}
function nahpunkt(a,art,p){
 const id=a.id
 if(werkzeug(id)&&art==='shot'){
  p.copy(laufspitze(a));p.z-=63
  return a.body.localToWorld(p)
 }
 if(a.rotor||a.trommel||a.neu?.trommel){
  const z=id==='sechser'?118:id==='sw500'?45:61
  return (a.rotor||a.trommel||a.neu.trommel).localToWorld(p.set(0,0,z))
 }
 if(id==='double')return a.break.localToWorld(p.set(0,31,119))
 if(id==='flare')return a.hinge.localToWorld(p.set(-52,24,126))
 if(id==='gl')return a.hinge.localToWorld(p.set(0,35,88))
 if(art==='reload'&&a.magHome)return a.body.localToWorld(p.fromArray(a.magHome))
 if(a.fenster)return a.fenster.getWorldPosition(p)
 const punkt={
  nail:[0,4,-311],rivet:[0,13,-357],g11:[-38,0,92],bar:[0,-59,-466],
  quad:[0,74,-451],rocket:[0,36,-364],flamer:[0,13,-520],harpoon:[0,25,-236],
  bow:[0,22,-439],taser:[0,6,-125]
 }
 return a.body.localToWorld(p.fromArray(punkt[id]||[0,0,-100]))
}
export function startwinkel(id,detail){
 const unten=id==='ksg'||id==='p90'
 const x=fenster[id]?.[0]
 const links=x<0||['sw500','revolver','sechser','double','g11','gl','flare'].includes(id)
 return {yaw:(links?-1:1)*(detail?1.03:1.32),pitch:detail?(unten?-.92:id==='c96'?.89:.32):.18}
}

export function werkstattkamera(arms,options){
 const kamera=new T.OrthographicCamera(-1,1,1,-1,.1,9000)
 const szene=new T.Scene(),huelsen=huelsenbild(szene,34),ziel=V(),punkt=V()
 const bolzen=stiftbild(szene,1)
 const drehung=new T.Quaternion(),winkel=new T.Euler()
 let stand,folge,raum,fluege,schuss
 function vorbereiten(renderer,ablauf){
  const {width,height}=renderer.domElement
  if(folge===ablauf&&stand===width/height)return
  folge=ablauf;stand=width/height
  const teile=arms.probe(renderer,ablauf.anfang,options)
  raum=teile.map(a=>a.body.visible?rahmen(a):null)
  fluege=[]
  schuss=ablauf.marken.find(m=>m.art==='shot')
  // Ein einmal abgelöstes Teil folgt nicht der nächsten Handbewegung.
  // Aus dem Takt des Auswurfs lesen, auch bei einem Sprung ans Clipende.
  for(const gruppe of ablauf.auswurf){
   const posen=arms.probe(renderer,gruppe.pose,options)
   for(const e of gruppe.huelsen){
    const hand=e.hand==='L'?1:0
    const ort=auswurfpose(posen[hand],e)
    if(ort)fluege.push({...ort,e,hand,zeit:gruppe.zeit})
   }
  }
 }
 function ausgabe(t,hand,a){
  bolzen.start()
  if(a&&schuss&&werkzeug(a.id)){
   // Eine Millisekunde ist kürzer als der Waffentakt. Das Geschoss
   // bewegt sich zwischen zwei identischen Posen mit seinem Spieltempo.
   const u=t-schuss.zeit
   if(u>0&&u<.045){
    const spitze=laufspitze(a),ende=spitze.clone()
    const d=u*1000*flightProfiles[a.id].speed
    spitze.z-=d;ende.z-=Math.max(0,d-(a.id==='nail'?84:121))
    bolzen.zeige(a.id,a.body.localToWorld(ende),a.body.localToWorld(spitze),a.id==='nail'?17:27)
   }
  }
  bolzen.ende()
  huelsen.start()
  for(const {p,v,lage,drall,e,zeit,hand:i} of fluege){
   const u=t-zeit
   if(u<0||u>.64||hand!=null&&i!==hand)continue
   punkt.copy(p).addScaledVector(v,1000*u)
   punkt.y-=7250*u*u
   huelsen.zeige(e.id,punkt,lage,drall,u,1,null,e.load)
  }
  huelsen.ende()
 }
 function bild(renderer,s,dt,ablauf,t,art,ansicht,blick){
  vorbereiten(renderer,ablauf)
  const auto=renderer.autoClear
  try{
   renderer.autoClear=false
   if(ansicht==='hand'){
    const a=werkzeug(s.w.slots[0].id)&&schuss?arms.probe(renderer,s,options)[0]:null
    arms.render(renderer,s,dt,options)
    ausgabe(t,null,a)
    if(fluege.length||a)renderer.render(szene,arms.camera)
    return
   }
   const teile=arms.probe(renderer,s,options)
   const r=s.w.reload
   const links=r?.hands?.length&&r.hands[Math.floor((s.t-r.start)*r.hands.length/r.duration)]==='L'
   const hand=(links||!teile[0].body.visible)&&teile[1]?.body.visible?1:0
   const a=teile[hand],b=raum[hand]||raum[0],detail=ansicht==='detail'
   const {mass,mitte,basis}=b
   const breit=Math.max(mass.x,mass.z)
   if(detail)nahpunkt(a,art,ziel)
   else a.body.localToWorld(ziel.copy(mitte))
   const gross=['sechser','flare','gl'].includes(a.id)
   const hoehe=detail?Math.max(gross?143:105,(gross?210:164)/stand):.57*Math.max(breit/stand,mass.y,breit*.42)
   const top=hoehe*100/blick.zoom
   Object.assign(kamera,{left:-top*stand,right:top*stand,top,bottom:-top})
   kamera.updateProjectionMatrix()
   // Beide Kameras blicken entlang ihrer lokalen negativen Z-Achse.
   drehung.setFromEuler(winkel.set(-blick.pitch,blick.yaw,0,'YXZ'))
   if(detail)a.body.getWorldQuaternion(kamera.quaternion)
   else kamera.quaternion.copy(basis)
   kamera.quaternion.multiply(drehung)
   kamera.position.set(0,0,3700).applyQuaternion(kamera.quaternion).add(ziel)
   renderer.render(a.body,kamera)
   ausgabe(t,hand,a)
   if(fluege.length||werkzeug(a.id))renderer.render(szene,kamera)
  }finally{renderer.autoClear=auto}
 }
 return {bild,leeren(){folge=raum=fluege=null}}
}
