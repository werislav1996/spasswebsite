// Das echte Instanzmodell läuft in Node mit einem Ersatz für den Zeichenstift.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const schriften=new Set()
const ctx=new Proxy({measureText:t=>({width:t.length*23}),fillText:t=>schriften.add(t)},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const {newGame}=await import('../mission.js')
const {restore}=await import('../save.js')
const {clear,stand,smokeFree,move}=await import('../space.js')
const {editions}=await import('../extras.js')
const {folge,kaiWind,druckVerzug,archivRollen}=await import('../schicht-orte.js')
const {boee}=await import('../schicht-lage.js')
const {wagenKlang,luken}=await import('../gueterzug.js')
const {nebengleis,tunnelVorlauf,imTunnel}=await import('../soundscape.js')
const {soundscape}=await import('../audio/einsatzklang.js')
const {druckStand,schichtDetail,windanzeige,sonnensegel,bordweste,abzug}=await import('../welt-schichtdetails.js')
const {pressKit}=await import('../world-ink.js')
const {buildEdition}=await import('../world-extras.js')
const {werkhofStart}=await import('../werkhof.js')
const {werkhof}=await import('../werkhof-plan.js')
const {baueWerkhof,torlicht}=await import('../world-werkhof.js')
const scene=new THREE.Scene()
const reload=s=>restore(JSON.stringify(s),s.op)
for(const id of folge){
 const s=newGame(false,id),m=editions[id]
 const welt=buildEdition(scene,id,{})
 for(const t of [.57,2.24,7.82]){
  s.t=t
  welt.update(s,1/60,{motion:t>7})
  scene.updateMatrixWorld()
  scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),id+' / '+o.name))
 }
 welt.dispose()
 for(const b of m.solids.filter(q=>q.kind==='detail')){
  const alt=newGame(false,id)
  const y=b.y-b.h/2
  Object.assign(alt.p,{x:b.x,y,z:b.z})
  assert(!stand(s,b.x,y,b.z))
  assert(!reload(alt),id+' aktueller Stand im Möbel')
  alt.schichtWeg=2
  const jetzt=reload(alt)
  assert(jetzt&&jetzt.schichtWeg===s.schichtWeg&&jetzt.p.y===y&&stand(jetzt,jetzt.p.x,y,jetzt.p.z,.308),id+' / '+b.detail)
  assert.deepEqual(reload(jetzt)?.p,jetzt.p)
 }
}
assert(nebengleis(1)-2.32>editions.bahnhof.width)
assert(schriften.has('HALLE   →')&&schriften.has('GLEIS  2   ↑'))
// Geradeaus wie im Spielprotokoll, ohne Abkürzung über den Wegfinder.
function hinUndZurueck(s,x,y,z,X,Z){
 Object.assign(s.p,{x,y,z})
 const n=Math.ceil(Math.hypot(X-x,Z-z)/.04)
 for(const j of [1,-1]){
  for(let i=0;i<n;i++)move(s,s.p,j*(X-x)/n,j*(Z-z)/n,.32)
  assert(Math.hypot(s.p.x-(j===1?X:x),s.p.y-y,s.p.z-(j===1?Z:z))<.01,
   s.op+' bei '+[s.p.x,s.p.y,s.p.z].join('/'))
 }
}
{
 const s=newGame(false,'bahnhof')
 assert(schriften.has('SPÄTAUSGABE    /    2  FR.'))
 assert(!stand(s,16,0,60));s.flags.emilWeg=true
 hinUndZurueck(s,16,0,61,16,59)
 hinUndZurueck(s,64,5,20,61,28)
 hinUndZurueck(s,61,5,28,48,28)
 const davor={x:57.6,y:6,z:29},dahinter={x:57.6,y:6,z:32}
 assert(!clear(s,davor,dahinter),'Zeitungsstand als Deckung')
 assert(clear(s,{...davor,y:6.63},{...dahinter,y:6.63}),'Sicht über die Zeitungen')
}
{
 const s=newGame(false,'hotel'),a={x:38,y:11.6,z:13},b={x:46,y:11.6,z:13}
 assert(!smokeFree(s,a,b)&&!smokeFree(s,b,a),'Sicht durch den Stoff')
 assert(clear(s,a,b)&&stand(s,43.5,10,13),'Durchschuss und Durchgang')
 assert(smokeFree(s,{...a,z:18},{...b,z:18}),'freie Sicht neben dem Segel')
 assert(smokeFree(s,{x:41,y:11,z:9.9},{x:46,y:11,z:9.9}),'freie Sicht unter dem gerafften Saum')
 const vorhang=new THREE.Group(),bewegung=[]
 sonnensegel(pressKit(vorhang),editions.hotel,bewegung)
 assert(schriften.has('DURCHGANG   /   CAFÉ DU LAC'))
 for(const x of [40,41.6,43.5,45.4,46.4]){
  Object.assign(s.p,{x,y:10,z:13})
  bewegung.forEach(fn=>fn(s))
  const stoff=editions.hotel.sichtstoffBei(s)
  for(const [i,b] of stoff.entries()){
   const gruppe=vorhang.children[i<6?0:1],rand=gruppe.position.z
   const z=rand+(editions.hotel.sichtstoff[i].z-rand)*gruppe.scale.z
   assert(Math.abs(z-b.z)<1e-6,'Stoff und Sichtprobe folgen derselben Schiene')
  }
 }
 assert(!stand(s,10,5,32));s.flags.laraWeg=true
 hinUndZurueck(s,21,5,30.5,10,30.5)
 hinUndZurueck(s,10,5,30.5,10,34)
 hinUndZurueck(s,41,10,13,46,13)
 hinUndZurueck(s,53.3,10,5.5,53.3,20.4)
 assert(stand(s,38.817,10,13),'Antennenleitung')
}
{
 const s=newGame(false,'villa')
 const marke=new THREE.Group(),bewegung=[]
 abzug(pressKit(marke),bewegung)
 for(const korrektur of [false,true,false]){
  bewegung.forEach(fn=>fn({flags:{korrektur}}))
  assert.equal(marke.children[0].visible,korrektur)
 }
 assert(!stand(s,30,0,12),'Bücherwand ist anfangs zu')
 s.flags.buchwand=true;s.t=10;s.actionAt={buchwand:0}
 hinUndZurueck(s,29.17,0,12,47,12)
 assert(clear(s,{x:25.14,y:1.65,z:14.27},{x:24.58,y:.86,z:15.56}),'Freie Sicht auf die Korrektur')
 for(const key of ['ammo2','med2']){
  const [x,,z]=editions.villa.spots[key]
  assert(x<23&&stand(s,x,0,z-1),'Zugriff auf '+key)
 }
}
// Beim Wechsel von Stand 3 nur tatsächlich versetzte Möbel umgehen.
for(const [id,x,y,z] of [['bahnhof',57.6,5,30.8],['hotel',54.36,10,8.5],
 ['villa',20.05,0,15],['villa',21.83,0,15],['villa',31.34,0,14.9]]){
 const s=newGame(false,id)
 Object.assign(s.p,{x,y,z})
 assert(!reload(s),'Heutiger Standort im Möbel')
 s.schichtWeg=3
 const q=reload(s)
 assert(q&&q.p.y===y&&stand(q,q.p.x,y,q.p.z,.308),'Alter Standort bei '+[id,x,y,z])
 assert.deepEqual(reload(q)?.p,q.p,'Keine zweite Verschiebung')
}
{
 const s=newGame(false,'server')
 assert(stand(s,52.8,5,9)&&stand(s,57.5,0,26.5))
 assert(clear(s,{x:57.5,y:1.6,z:28},{x:57.5,y:6.6,z:8}))
 const root=new THREE.Group(),bewegung=[]
 schichtDetail(pressKit(root),editions.server.solids.find(b=>b.detail==='druckstand'),bewegung)
 const [zeigerA,lichtA,zeigerB,lichtB]=root.children
 for(const key of ['aus','kaltA','kaltB']){
  s.flags={ [key]:true }
  bewegung.forEach(fn=>fn(s))
  assert.equal(lichtA.visible,key==='kaltA');assert.equal(lichtB.visible,key==='kaltB')
  assert.equal(zeigerA.rotation.z<0,key==='kaltA');assert.equal(zeigerB.rotation.z<1,key==='kaltB')
 }
}
assert.equal(new Set([80,154,180].map(wagenKlang)).size,3)
assert.equal(wagenKlang(100),undefined)
for(const [a,b,hin] of luken){
 const z=hin?a:b
 let gemeldet=false
 for(let i=1;i<=120;i++){
  const t=i/10,vorlauf=tunnelVorlauf(t,z)
  if(vorlauf>0&&vorlauf<1.8){
   assert(imTunnel({t:t+vorlauf+.2},{z})>0)
   gemeldet=true
  }
 }
 assert(gemeldet)
}
{
 const schalter=new THREE.Group(),bewegung=[]
 schichtDetail(pressKit(schalter),editions.sturm.solids.find(b=>b.detail==='decklast'),bewegung)
 bordweste(pressKit(schalter),bewegung)
 for(const [status,flags] of [[0,{}],[1,{stromkai:true}],[2,{kaiRelais:true}],[3,{ketteA:true,bordweste:true}]]){
  bewegung.forEach(fn=>fn({flags,t:4},true,0,{}))
  const lampen=schalter.children.slice(1,5)
  assert.equal(lampen.filter(q=>q.visible).length,1)
  assert(lampen[status].visible)
  assert.equal(schalter.children.at(-1).visible,!flags.bordweste)
 }
}
{
 const s=newGame(false,'sturm'),geschichte=new Map(),ton=[]
 Object.assign(s.p,{x:30,y:5,z:12})
 const root=new THREE.Group(),bewegung=[]
 windanzeige(pressKit(root),bewegung)
 const quer=(t,geduckt=false)=>{
  s.p.crouch=geduckt;s.p.z=12;s.t=t
  boee(s,()=>{})
  bewegung.forEach(fn=>fn(s))
  soundscape(s,geschichte,(sound,pos)=>ton.push([sound,pos]),()=>{})
  return s.p.z-12
 }
 assert.equal(quer(6),0)
 assert.deepEqual(root.children.map(q=>q.visible),[true,false,false])
 assert.equal(quer(7.8),0)
 assert.deepEqual(root.children.map(q=>q.visible),[false,true,false])
 assert(kaiWind(7.8).warnung&&ton.some(([sound,pos])=>sound==='pulleyPair'&&pos[0]===33))
 const stoss=quer(9.43)
 assert.deepEqual(root.children.map(q=>q.visible),[false,false,true])
 assert(stoss>.009&&quer(9.43,true)<stoss*.2)
}
for(const alarm of [false,true]){
 const s=newGame(false,'villa'),geschichte=new Map(),ton=[]
 s.flags.druckLaeuft=true;s.flags.druckAlarm=alarm;s.druckStart=0
 const beginn=druckVerzug(s)
 for(const [alter,n] of [[0,0],[2.249,0],[2.25,1],[5,7],[8.399,16]]){
  s.t=beginn+alter;assert.equal(druckStand(s),n)
 }
 const e=s.enemies.find(e=>e.posten==='villa/Bibliotheksflügel Ost')
 const abtasten=z=>{
  Object.assign(e,{x:51,z:archivRollen.z+z})
  soundscape(s,geschichte,(name,p)=>{if(name==='roller')ton.push(p)},()=>{})
  s.t+=.05
 }
 abtasten(.1);abtasten(.1);abtasten(-.1)
 assert.equal(ton.length,0)
 abtasten(.1);abtasten(.3)
 e.hp=0;abtasten(-.1);abtasten(.1)
 assert.deepEqual(ton,[[51,.12,archivRollen.z]])
}
{
 const s=werkhofStart(newGame(),31),hof=baueWerkhof(scene)
 hof.update(s,{})
 const lampen=[],update=torlicht({box(){},sign(){},begin(){const q={};lampen.push(q);return q},end(){}},werkhof.hallentore)
 for(const [i,q] of werkhof.hallentore.entries()){
  const nr='T'+String(i+1).padStart(2,'0')
  assert(schriften.has(nr),nr)
  Object.assign(s.p,{x:q.x,y:0,z:q.z});update(s)
  assert(lampen[i].visible,nr+' Licht beim Durchgang')
  s.p.y=8;update(s);assert(!lampen[i].visible,nr+' bleibt unter dem Dach')
 }
 hof.dispose()
}
console.log('Sechs Schichtkulissen, Altstände, Sichtstoff, Zug, Böe, Druck und elf Torleuchten geprüft.')
