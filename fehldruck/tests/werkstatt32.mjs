// Waffenwerkstatt 3.2 – dieselbe Montage in der Waffenbank und beim Laden.
import assert from 'node:assert/strict'
import {probe,hand,lokal,nah,V,W} from './animationsprobe.mjs'
import {config,groups,setConfig,validConfig} from '../ausruestung.js'
import {reserveOf,addReserve,halterVorrat} from '../munition.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')
const optionen=(id,key)=>groups({id}).find(f=>f.key===key).options.map(o=>o.value)
const sichtbar=(root,name)=>{
 let teil
 root.traverseVisible(p=>{if(p.name===name)teil=p})
 assert(teil,root.name+' fehlt '+name)
 return teil
}
let halter=0,posen=0,griffe=0,griffPosen=0
function belegung(bild,id){
 const name=id==='double'?/^Reserve [12]$/:/^Vorrat [1-5]$/
 let n=0
 bild.traverseVisible(m=>{if(name.test(m.name))n++})
 return n
}
for(const id of ['double','lever']){
 const doppelt=id==='double',name=doppelt?'Reservehalter':'Ausbau · holder'
 for(const gehaeuse of optionen(id,'gehaeuse'))for(const schaft of optionen(id,'schaft')){
  const auswahl={gehaeuse,extra:'holder',schaft}
  const p=probe(id,120,auswahl)
  const bild=benchModel(id,auswahl),teil=sichtbar(bild,name)
  // Der Befestigungspunkt muss am Kasten oder auf dem langen Schaft sitzen.
  // Die beiden Baikal-Schlaufen bleiben zusammen, auch bei nur einer Patrone.
  // Draht- und Teleskopschaft laufen beim Einfahren unter dem Halter durch.
  const kurz=['none','light','stumpf','draht','telescopic'].includes(schaft)
  assert(kurz?teil.position.z<0:teil.position.z>100,id+' '+schaft)
  const label=[id,gehaeuse,schaft].join(' '),schlaufen=doppelt?[[0,-10],[34,-10]]:[[-30,0],[-14,0],[2,0],[18,0],[34,0]]
  kontakt(bild,teil,label,schlaufen)
  const anker=teil.position.clone()
  const pruefen=()=>{
   const q=sichtbar(p.b,name)
   kontakt(p.b,q,label,schlaufen)
   nah(lokal(q,p.b).distanceTo(anker),0)
   nah(lokal(p.b.getObjectByName('Anker · Ausbau'),p.b).distanceTo(anker),0)
   posen++
  }
  p.draw()
  pruefen()
  // Schaftwechsel am selben Modell darf keinen Versatz zurücklassen.
  setConfig(p.g,{...config(p.g),schaft:kurz?'factory':'none'})
  p.draw()
  assert(Math.abs(sichtbar(p.b,name).position.z-anker.z)>100)
  setConfig(p.g,{...config(p.g),schaft})
  p.draw()
  pruefen()
  p.step({inspect:true})
  const blick=p.w.inspect
  for(const t of [.2,.5,.84,1]){p.phase(blick,t);pruefen()}
  p.fill(0)
  const bestand=p.count()
  p.step({reload:true})
  const r=p.w.reload
  assert(r)
  if(doppelt){
   p.phase(r,.34)
   const quelle=sichtbar(p.b,'Reserve 1')
   nah(lokal(hand('L'),quelle).distanceTo(new V(-24,-11,3)),0)
   p.phase(r,.4)
   assert(!quelle.visible)
  }else{
   const abholort=sichtbar(p.b,'Vorrat 5')
   p.phase(r,.31/r.duration)
   const patrone=sichtbar(p.b,'Gewehrpatrone')
   nah(lokal(patrone,abholort).length(),0)
   assert(!abholort.visible)
   nah(lokal(hand('L'),patrone).distanceTo(new V(-26,-11,34)),0)
   const [erste,zweite]=r.marks.filter(m=>m[1]==='shell').map(m=>m[0])
   p.phase(r,(erste+(zweite-erste)*.315)/r.duration)
   assert(lokal(patrone,p.b.getObjectByName('Vorrat 4')).length()<1)
  }
  for(const t of [.45,.65,.85,.93,.99,1,1.1]){
   p.phase(r,t)
   pruefen()
   if(doppelt&&t===.45){
    // Nach der Entnahme berühren die Finger die erste neue Hülse.
    const huelse=sichtbar(p.b,'Schrotladung--1')
    assert(lokal(hand('L'),huelse).distanceTo(new V(0,0,28))<35,label+' Hand ohne Patronenkontakt')
   }
   if(t>=.93)assert.equal(belegung(p.b,id),0,label+' bei '+t)
  }
  assert.equal(p.count(),bestand)
  assert.equal(p.mag(),p.cap)
  halter++
 }
}
// Der letzte sichtbare Vorrat wird nur einmal entnommen. Leere Schlaufen bleiben.
for(const id of ['double','lever']){
 const p=probe(id,60,{extra:'holder',schaft:'none'})
 p.fill(p.cap-1)
 p.g.reserve=1
 assert.equal(reserveOf(p.g,'normal'),1)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,1)
 assert.equal(reserveOf(p.g,'normal'),0)
 assert.equal(p.mag(),p.cap)
  assert.equal(belegung(p.b,id),0)
}
// Trotz voller Taschen bleibt die entnommene Patrone beim nächsten Griff
// verschwunden. Erst Nachschub darf die Schlaufe wieder belegen.
for(const id of ['double','lever']){
 const p=probe(id,60,{extra:'holder',schaft:'none'})
 const plaetze=id==='double'?2:5
 p.g.reserve=14
 for(let i=1;i<=plaetze+1;i++){
  p.fill(p.cap-1)
  p.step({reload:true})
  const r=p.w.reload
  const n=Math.max(0,plaetze-i)
  assert(r)
  for(const t of [.55,.69,.94,1,1.2]){
   p.phase(r,t)
   assert.equal(belegung(p.b,id),n,id+' Runde '+i+' bei '+t)
  }
  assert.equal(belegung(benchModel(id,{},false,false,p.g),id),n)
  assert.equal(p.g.reserve,14-i)
 }
 addReserve(p.g,'normal',1)
 p.draw()
 assert.equal(belegung(p.b,id),1)
 assert.equal(halterVorrat(p.g),1)
}
// Die Begrenzungsboxen können sich trotz einer Lücke überschneiden.
// Die Oberflächen in der Achse jeder Schlaufe bzw. des Griffes prüfen.
function kontakt(bild,teil,label,schlaufen){
 const waffe=[],anbau=[]
 bild.updateWorldMatrix(true,true)
 bild.traverseVisible(m=>{
  if(!m.isMesh||!m.geometry.attributes.paint||m.material.defines?.INK)return
  let t=m
  while(t&&t!==teil)t=t.parent
  if(t)anbau.push(m)
  else waffe.push(m)
 })
 const p=lokal(teil,bild)
 const achse=schlaufen?'x':'y'
 const strahl=(teile,seite,x,y,z)=>{
  const start=new V(x,y,z),richtung=new V()
  start[achse]=400*seite
  richtung[achse]=-seite
  return oberflaeche(bild,teile,start,richtung,label+' · '+(seite<0?'Grundkörper':'Anbau')+' bei '+start.toArray().join('/'))[achse]
 }
 // Am Griff beidseits der Mittelnaht messen. Direkt auf der Kante
 // kann ein Strahl durch die Rundung der Weltmatrix beide Flächen verfehlen.
 for(const [dz,dy,x] of schlaufen??[[0,0,-1.5],[0,0,1.5]]){
  const a=strahl(waffe,-1,x,p.y+dy,p.z+dz)
  const b=strahl(anbau,1,x,p.y+dy,p.z+dz)
  assert(b>=a-.1,label+' Spalt '+(a-b))
 }
}
function oberflaeche(basis,teile,start,richtung,label=basis.name){
 const strahl=new THREE.Raycaster(basis.localToWorld(start),richtung.transformDirection(basis.matrixWorld))
 const hit=strahl.intersectObjects(teile,false)[0]
 assert(hit,label+' ohne Kontaktfläche')
 return basis.worldToLocal(hit.point)
}
// Zwei Sättel, vier Gleitstifte. Nur die unmittelbar am jeweiligen
// Bauteil liegenden Oberflächen zählen, auch beim Einfahren der Holme.
let schaftPosen=0
{
 const c=entwurf('scar',null,'kittaktik').config
 const p=probe('scar',60,{...c,detail:'plus',schaft:'draht',geklappt:false})
 const pruefen=()=>{
  p.b.updateWorldMatrix(true,true)
  const kissen=sichtbar(p.b,'Detail · Profilpolster'),sattel=kissen.parent
  assert.equal(sattel.parent.name,'Drahtholme')
  const y=(teil,x,z,seite)=>{
   const teile=teil.children.filter(m=>m.isMesh&&m.visible&&m.geometry.attributes.paint&&!m.material.defines?.INK)
   return oberflaeche(sattel,teile,new V(x,100*seite,z),new V(0,-seite,0)).y
  }
  for(const x of [-24,24])for(const z of [-40,40]){
   assert(y(sattel.parent,x,z,1)>=y(sattel,x,z,-1),'Sattel ohne Holm')
   assert(y(sattel,x,z,1)>=y(kissen,x,z,-1),'Polster ohne Sattel')
  }
  schaftPosen++
 }
 p.draw()
 pruefen()
 for(const geklappt of [false,true,false]){
  if(p.g.geklappt!==geklappt){
   assert(W.commitConfig(p.w,{...config(p.g),geklappt},p.s.t))
   const a=p.w.install
   for(const t of [.1,.35,.52,.69,.9,1]){p.phase(a,t);pruefen()}
  }
  p.w.aim=1
  p.draw()
  pruefen()
  p.w.aim=0
  p.step({inspect:true})
  const blick=p.w.inspect
  for(const t of [.15,.35,.5,.65,.82,1]){p.phase(blick,t);pruefen()}
  p.fill(0)
  p.step({reload:true})
  const r=p.w.reload
  for(const t of [.15,.38,.6,.82,1]){p.phase(r,t);pruefen()}
 }
}
for(const id of ['aa12','akm','carbine','flamer','g28','g36c','lmg','m14ebr','m60','mp5','mp7','rivet','rotation','scar','sg550','uzi','vector']){
 for(const gehaeuse of optionen(id,'gehaeuse')){
  for(const support of optionen(id,'support')){
   if(!['vertical','kurz','fold','bridge','angled','schraeg'].includes(support))continue
   const c={...config({id}),gehaeuse,support}
   if(!validConfig({id},null,c))continue
   const bild=benchModel(id,c)
   const sitz=bild.getObjectByName('Griffaufnahme')
   if(!sitz)continue
   const label=[id,gehaeuse,support].join(' ')
   kontakt(bild,sitz.parent,label)
   const p=probe(id,60,c)
   p.draw()
   const aufnahme=sichtbar(p.b,'Griffaufnahme')
   nah(lokal(aufnahme,p.b).distanceTo(sitz.getWorldPosition(new V())),0)
   assert(lokal(hand('L'),aufnahme).length()<135,label+' Hand')
   const pruefen=()=>{
    kontakt(p.b,sichtbar(p.b,'Griffaufnahme').parent,label)
    griffPosen++
   }
   p.step({inspect:true})
   const blick=p.w.inspect
   for(const t of [.28,.56,.78,1]){p.phase(blick,t);pruefen()}
   p.fill(0)
   p.step({reload:true})
   const r=p.w.reload
   for(const t of [.21,.48,.73,1]){p.phase(r,t);pruefen()}
   p.step({pressed:true,fire:true})
   pruefen()
   griffe++
  }
 }
}
// Bei gleicher Modellnummer und zurückgesetzter Spielzeit darf eine frühere
// Inspektion das Magazin der nächsten Waffe nicht erneut aus dem Schacht ziehen.
{
 const alt=probe('g36c',120,{gehaeuse:'kittaktik'})
 alt.step({inspect:true})
 const blick=alt.w.inspect
 alt.phase(blick,.73)
 const zeit=alt.s.t
 alt.phase(blick,1.05)
 const neu=probe('g36c',60,{gehaeuse:'bullpup'})
 neu.fill(1)
 neu.draw()
 const mag=sichtbar(neu.b,'mag'),sitz=mag.position.clone()
 neu.s.t=zeit
 neu.draw()
 nah(mag.position.distanceTo(sitz),0)
 neu.step({reload:true})
 neu.phase(neu.w.reload,1)
 nah(mag.position.distanceTo(sitz),0)
}
assert(halter>=70&&posen===13*halter&&griffe>=130&&griffPosen===9*griffe)
console.log({halter,posen,griffe,griffPosen,schaftPosen})
