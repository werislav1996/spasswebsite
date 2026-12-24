// Echte Three-Geometrie der Spielwelt. Nur die Schriftmessung ist emuliert.
// Prüfung gegen das Gelände-Dreiecksnetz und die Hüllquader der Instanzen.
import assert from 'node:assert/strict'
globalThis.window=globalThis
await import('../../assets/cast/three.min.js')
const T=globalThis.THREE
const ctx=new Proxy({measureText:()=>({width:82})},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
// Die Baupläne importieren auch die Rendering-Palette. Three muss schon
// beim ersten Laden bereitstehen, wie beim Start im Browser.
const {flug}=await import('./vierwaldstaettersee-profil.mjs')
const {karte}=await import('../swiss-karte.js')
const {newGame}=await import('../mission.js')
const {fahrzeugMasse}=await import('../swiss-fuhrpark.js')
const {buildSwiss}=await import('../swiss-welt.js')
const m=karte('swiss06'),s=newGame(false,m.id)
const welt=buildSwiss(new T.Scene(),m,{},new T.PerspectiveCamera())
welt.root.updateMatrixWorld(true)
const halle=m.nodes.Werfthalle
const kran=welt.root.getObjectByProperty('name','Brückenkran 06')
assert(kran)
const hub=new T.Box3().setFromObject(kran)
hub.min.x-=9.75
hub.max.x+=9.75
console.log('Brückenkran über den ganzen Hub',hub.min.toArray(),hub.max.toArray())
assert(hub.min.x>halle.x-halle.w/2&&hub.max.x<halle.x+halle.w/2)
assert(hub.min.z>halle.z-halle.d/2&&hub.max.z<halle.z+halle.d/2)
assert(hub.min.y>m.nodes.Hallensteg.y&&hub.max.y<8.44)
const zellen=new Map(),V=T.Vector3,box=new T.Box3()
function jeZelle(b,fn){
 for(let x=Math.floor(b.min.x/20);x<=b.max.x/20;x++)
  for(let z=Math.floor(b.min.z/20);z<=b.max.z/20;z++)fn(x*10000+z)
}
function aufnehmen(b,name,dreieck){
 if(b.max.y<.06||b.min.x>3210||b.max.x< -32||b.min.z>558||b.max.z< -460)return
 const teil={b,name,dreieck}
 jeZelle(b,i=>{
  if(!zellen.has(i))zellen.set(i,[])
  zellen.get(i).push(teil)
 })
}
welt.root.traverse(o=>{
 if(!o.isMesh||o.name==='Vierwaldstättersee')return
 const g=o.geometry
 if(o.isInstancedMesh){
  g.computeBoundingBox()
  const mat=new T.Matrix4()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,mat)
   aufnehmen(g.boundingBox.clone().applyMatrix4(mat.premultiply(o.matrixWorld)),o.name||g.type)
  }
 }else{
  const p=g.attributes.position
  if(o.name!=='Seebecken und Schichtkämme')return
  for(let i=0;i<p.count;i+=3){
   const punkte=[0,1,2].map(j=>new V().fromBufferAttribute(p,i+j))
   aufnehmen(new T.Box3().setFromPoints(punkte),o.name,new T.Triangle(...punkte))
  }
 }
})
const fehler=new Map()
let proben=0,taubefund=0
function pruefe(name,q,b){
 proben++
 jeZelle(b,i=>{
  for(const teil of zellen.get(i)||[]){
   if(!b.intersectsBox(teil.b)||teil.dreieck&&!b.intersectsTriangle(teil.dreieck))continue
   // Die feste Leine des ersten Pollers aus swiss-strassendetails.werft
   // endet im Wasser. Nur an dieser Stelle berührt sie das anlegende Boot.
   // Auch die Grösse prüfen, damit eine neue Mole hier nicht unbemerkt bleibt.
   const {min,max}=teil.b
   if(name==='swiss06/boot3'&&teil.name==='CylinderGeometry'&&q.x>=2772&&
     min.x>2775.39&&max.x<2776.04&&min.z>40.54&&max.z<42.17&&max.y<.36){
    taubefund++
    continue
   }
   const id=name+' / '+teil.name
   if(!fehler.has(id))fehler.set(id,{q:[q.x,q.y,q.z],b:teil.b,anzahl:0})
   fehler.get(id).anzahl++
  }
 })
}
for(const alt of [false,true,'pave']){
 const reihe=flug(alt)
 for(const q of reihe){
  const lage=new T.Quaternion().setFromEuler(new T.Euler(q.neigung,-q.yaw,q.bank,'YXZ'))
  const label=alt==='pave'?'Pave':alt?'Altflug':'Tiefflug'
  const h=.18+5.86*Math.hypot(Math.sin(q.bank),Math.sin(q.neigung))
  pruefe(label+' Rotor',q,box.setFromCenterAndSize(new V().copy(q.rotor),new V(11.96,h*2,11.96)))
  pruefe(label+' Heck',q,box.setFromCenterAndSize(new V().copy(q.heck),new V(2.12,2.12,2.12)))
  box.min.set(-1.34,.19,-3.12);box.max.set(1.34,3.4,3.12)
  box.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(lage)).translate(q)
  pruefe(label+' Kabine',q,box)
 }
 console.log(alt==='pave'?'Pave':alt?'Altflug':'Tiefflug',reihe.length,'Lagen')
}
// Der eingefahrene Kurs enthält bereits den Versatz von R1 und die
// zurückversetzte Endposition der Fähre. Abtastung einschliesslich Bug und Heck.
for(const v of s.sw.konvoi){
 const {w,d,h}=fahrzeugMasse(v.kind),p=[v,...v.kurs]
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],x=b.x-a.x,z=b.z-a.z,n=Math.ceil(Math.hypot(x,z)*3)
  const mat=new T.Matrix4().makeRotationY(Math.atan2(-x,-z))
  for(let j=0;j<=n;j++){
   const q=new V(a.x+x*j/n,a.y+(b.y-a.y)*j/n,a.z+z*j/n)
   box.min.set(-w/2,.19,-d/2);box.max.set(w/2,h,d/2)
   pruefe(v.id,q,box.applyMatrix4(mat).translate(q))
  }
 }
}
// Die reale Kamera in den Prüfzeitpunkten von swiss-heliflug. Jeder im
// Regelsystem freie Strahl muss auch am gezeichneten Relief vorbeigehen.
if(process.argv.includes('--sicht')){
 const {sichtfenster}=await import('./swiss-fahrer.mjs')
 const {landung}=await import('../swiss-pave-route.js')
 const {spielen}=await import('./swiss-weg.mjs')
 const v=s.sw.ride.flotte.find(q=>q.id==='heli')
 const deckung={},strahlen={},sitze={tuer:0,bug:0},linie=new T.Ray(),p=new V()
 s.difficulty='normal'
 // Der Weg vom Briefing bis zur Kabine ist Teil der Dienstzeit. Bei einem
 // versetzten Start ändern sich die Begegnungen noch vor der ersten Bucht.
 const ende=Symbol('Landung')
 function nachTakt(s,i,frame){
  if(v.state==='halt')throw ende
  if(v.state!=='fahrt'||frame%12)return
  const t=v.pave.zeit
  for(const q of s.sw.konvoi){
   const fenster=sichtfenster(s,m,q)
   if(!fenster)continue
   const {b,z}=fenster,abstand=linie.origin.copy(b).distanceTo(z)
   linie.direction.subVectors(z,b).normalize()
   sitze[v.pave.station]++
   strahlen[q.id]=(strahlen[q.id]||0)+1
   box.makeEmpty().expandByPoint(b).expandByPoint(z)
   jeZelle(box,key=>{
    for(const o of zellen.get(key)||[]){
     const d=o.dreieck
     if(!d||!linie.intersectsBox(o.b))continue
     const treffer=linie.intersectTriangle(d.a,d.b,d.c,false,p)
     if(treffer&&p.distanceTo(b)<abstand)deckung[q.id]??={t,x:p.x,z:p.z}
    }
   })
  }
 }
 try{spielen(s,0,()=>{},{pilot:'ohne',nachTakt})}catch(e){if(e!==ende)throw e}
 console.log('Sichtstrahlen gegen die gezeichneten Dreiecke',sitze,strahlen,deckung)
 assert.equal(v.state,'halt',JSON.stringify([v.pave.zeit,s.t,s.mode,s.p.hp,s.sw.seat]))
 assert.equal(v.pave.zeit,landung)
 assert(sitze.tuer>0&&sitze.bug>0)
 for(const {id} of s.sw.konvoi)assert(strahlen[id]>0,id)
 assert.deepEqual(deckung,{})
}
welt.dispose()
console.log(proben,'Prüfhüllen',JSON.stringify([...fehler]))
console.log('Kontakt der vorhandenen Festmacherleine mit der Bootshülle am letzten Liegeplatz',taubefund)
assert.equal(fehler.size,0)
