// Die Serienmodelle messen, einschliesslich der gelben Blattspitzen.
// Die Canvas-Attrappe ersetzt nur die Schriftbreite der Kennzeichen.
import assert from 'node:assert/strict'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({measureText:()=>({width:100})},
 {get:(o,k)=>o[k]||(()=>{})})})}
await import('../../assets/cast/three.min.js')
const {newGame,step}=await import('../mission.js')
const {karte}=await import('../swiss-karte.js')
const {face}=await import('../space.js')
const {achse,fahrzeugMasse}=await import('../swiss-fuhrpark.js')
const {fahrtZiel}=await import('../swiss-fahrt.js')
const {pressKit}=await import('../world-ink.js')
const {modell}=await import('../swiss-cockpit-modelle.js')
const T=globalThis.THREE,V=T.Vector3,s=newGame(false,'swiss09'),m=karte(s.op)
const kamera=s.sw.ride.flotte.find(v=>v.id==='heli'),leitung=s.sw.konvoi.find(q=>q.id==='swiss09/leitung')
const k=pressKit(new T.Group()),flotte=[kamera,leitung].map(v=>({v,bild:modell(k,v,m)}))
k.finish()
for(const q of flotte){
 const {bild,v}=q,matrix=new T.Matrix4(),punkte=[]
 const rotor=bild.root.getObjectByName('Hauptrotor · '+v.id)
 for(const o of rotor.children)for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,matrix)
  const a=o.geometry.attributes.position
  for(let j=0;j<a.count;j++)punkte.push(new V().fromBufferAttribute(a,j).applyMatrix4(matrix))
 }
 // Grundlack am unteren Rumpfblech aus dem instanzierten Pigment lesen.
 for(const o of bild.root.children.filter(o=>o.isInstancedMesh))for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,matrix)
  if(new V().setFromMatrixPosition(matrix).distanceTo(new V(0,.713,.064))>.001)continue
  const rgb=new V().fromBufferAttribute(o.geometry.attributes.pigment,i)
  q.lack='#'+rgb.toArray().map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')
 }
 assert(q.lack)
 q.radius=Math.max(...punkte.map(p=>Math.hypot(p.x,p.z)))
 q.huelle=Math.max(...punkte.map(p=>p.length()))
 assert(q.radius>5.85&&q.radius<5.87)
 Object.assign(q,{rotor,punkte,zentrum:new V(),deck:Infinity,rand:Infinity})
}
assert.notEqual(flotte[0].lack,flotte[1].lack,'Grundlackierungen erneut prüfen')
const teile=m.solids.filter(b=>['Windmast','Deckrand','Gepäckwagen'].includes(b.id))
assert(teile.length>=3)
const rand=teile.map(b=>new T.Box3().setFromCenterAndSize(new V(b.x,b.y,b.z),new V(b.w,b.h,b.d)))
const p=achse(kamera,-fahrzeugMasse('heli').w/2-.94,.25)
Object.assign(s.p,p,{yaw:face(p,kamera),pitch:-.154})
assert.equal(fahrtZiel(s,m).aktion,'ein')
let start,abstand=Infinity,zeit
for(let j=0;j<=1200;j++){
 if(j)step(s,{use:j===1},1/120)
 for(const q of flotte){
  q.bild.update(q.v,s);q.bild.root.updateMatrixWorld(true)
  const matrix=q.rotor.matrixWorld
  q.zentrum.setFromMatrixPosition(matrix)
  let y=Infinity
  for(const a of q.punkte)y=Math.min(y,a.clone().applyMatrix4(matrix).y)
  q.deck=Math.min(q.deck,y-m.nodes.Helideck.y)
  // Grösserer der beiden sicheren Mindestabstände zu jedem Bauteil.
  for(const b of rand)q.rand=Math.min(q.rand,Math.max(y-b.max.y,b.distanceToPoint(q.zentrum)-q.huelle))
 }
 const [a,b]=flotte,d=a.zentrum.distanceTo(b.zentrum)-a.huelle-b.huelle
 if(!j)start=d
 if(d<abstand){abstand=d;zeit=j/120}
}
for(const q of flotte){
 assert(q.v.y>180&&q.deck>0&&q.rand>0)
 console.log(q.v.id,JSON.stringify({lack:q.lack,radius:q.radius,durchmesser:2*q.radius,deck:q.deck,einbauten:q.rand}))
}
assert(abstand>0)
console.log('Freiraum zwischen den Hauptrotor-Hüllkugeln in m',JSON.stringify({start,abstand,zeit}))
