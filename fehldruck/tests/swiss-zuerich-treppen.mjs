// Isolierte Physikprobe. --vorher <fehldruck> vermisst den alten Stand, ohne ihn zu ändern.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const arg=process.argv.indexOf('--vorher'),alt=arg>0
const modul=name=>import(alt?pathToFileURL(resolve(process.argv[arg+1],name)):new URL('../'+name,import.meta.url))
const {newGame,step}=await modul('mission.js'),{karte,untergrund}=await modul('swiss-karte.js')
const {move,stand,wall}=await modul('space.js')
const s=newGame(false,'swiss01'),m=karte(s.op),p=s.p,dt=1/120
s.difficulty='normal'
s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
const boden=()=>untergrund(m,p.x,p.z,p.y)
const ort=()=>[p.x,p.y,p.z,boden()].map(v=>+v.toFixed(4))
function start(x,y,z,yaw=0){
 Object.assign(p,{x,y,z,yaw,vy:0,ground:true,crouch:false})
 assert(stand(s,x,y,z,.32,2.12),'Absprung versperrt '+ort())
}
function kontakt(){
 const hits=[]
 stand(s,p.x,p.y,p.z,.32,1.76,b=>{hits.push([b.type||b.zuerich||b.kind||'Geländer',b.x,b.z]);return true})
 return hits[0]
}
// Der Originalablauf mit Sprungtaste, Bewegungsrichtung, Schwerkraft und
// 24 Takten rückwärts. Auch die Möbelprobe bekommt keine Sonderbewegung.
function eingabe(name,X,Y,Z,yaw,sprint=true,x=0,z=1,dauer=180){
 start(X,Y,Z,yaw)
 let vorher
 for(let i=0;i<180;i++){
  vorher=ort()
  step(s,{x:i<dauer?x:0,z:i<dauer?z:0,jump:!i,sprint},dt)
  assert(!s.transit,'Unerwartetes automatisches Übersteigen '+name)
  if(!i)assert(!p.ground&&p.vy>0,name+' kein Sprung')
  if(p.ground)break
 }
 assert(p.ground,name+' kein Aufsetzen')
 const nachher=ort(),teil=kontakt()
 for(let i=0;i<24;i++)step(s,{x:-x,z:-z},dt)
 const rueckweg=Math.hypot(p.x-nachher[0],p.z-nachher[2])
 console.log(name,JSON.stringify({vorher,nachher,teil,rueckweg:+rueckweg.toFixed(3)}))
 if(!alt){
  assert(!teil,name+' im Hindernis')
  assert(rueckweg>.4,name+' kein Rückweg')
 }
}
eingabe('Hof gerade',17.925,11.4,16.144,Math.PI)
eingabe('Hof schräg',17.925,12,15.1,Math.PI-.3,false)
eingabe('Haus gerade',-3.04,12,9.51,0)
eingabe('Hocker',2.65,12,2.8,0,false,-1,0,40)
eingabe('Tisch',5.6,12,1.98,0,false,0,1,40)
eingabe('Kiste gerade',-34,0,133,0,false,1,0,40)
eingabe('Kiste schräg',-34,0,133.7,Math.PI/2-.4,true,0,1,40)

// Die breitere Matrix isoliert move und untergrund vom Gefecht. Nur
// Sprungimpuls, Schwerkraft und Landebedingung aus locomotion werden nachgeführt.
let spruenge=0,blockiert=0,tiefer=0,minimum=Infinity
for(const {a,b} of m.stiegen){
 const dz=b.z-a.z,richtung=Math.sign(dz)
 for(const dx of [-.44,0,.44])for(let i=0;i<=60;i++){
  const x=a.x+dx,z=a.z+dz*i/60,y=a.y-2*i/60
  const h=wall(s,{x,y:y+.18,z},{x:0,y:1,z:0},5).d+.18
  minimum=Math.min(minimum,h)
  assert(h>2.44,a.name+' Decke bei '+h)
  assert(Math.abs(untergrund(m,x,z,y)-y)<.018,a.name+' Belag '+i)
 }
 for(const off of [0,-.45,.45])for(const f of [0,.3,.56,.75,.89])
 for(const quer of [0,-.3,.3,-.6,.6])for(const tempo of [3.45,5.82]){
  const v=tempo*dt/Math.hypot(1,quer)
  start(a.x+off,a.y-2*f,a.z+dz*f)
  p.ground=false;p.vy=4.4
  let wechsel=false
  for(let i=0;i<240&&!p.ground;i++){
   move(s,p,v*quer,v*richtung,.32,true)
   const y=boden()
   p.vy-=14*dt;p.y+=p.vy*dt
   if(y<b.y-.24)wechsel=true
   if(p.y<=y&&p.vy<=0){p.ground=true;p.y=y;p.vy=0}
  }
  assert(p.ground,a.name+' keine Landung')
  spruenge++
  if(wechsel)tiefer++
  if(kontakt())blockiert++
  if(!alt){
   const x=p.x,z=p.z
   for(let i=0;i<12;i++)move(s,p,-v*quer,-v*richtung,.32,true)
   assert(Math.hypot(p.x-x,p.z-z)>.17,a.name+' Rückweg '+ort())
  }
 }
}
console.log({spruenge,blockiert,tiefer,kopffreiheit:+minimum.toFixed(3)})
assert.equal(spruenge,1800)
if(alt){
 // In den alten Stand ein reales Kollisionsbeispiel einsetzen und mit
 // dem heutigen Leser öffnen. Eine freie Wende bleibt zentimetergenau.
 const {lesen}=await import('../swiss-lauf.js'),aktuell=await import('../space.js')
 for(const [x,y,z,frei] of [[17.925,10,20.4605],[17.925,10,19.78,true],[20.13,12,13.14],[1.5,12,2.8],[-3.04,10,4.466]]){
  const frueher=newGame(false,'swiss01')
  frueher.difficulty='normal'
  Object.assign(frueher.p,{x,y,z,ground:true})
  const neu=lesen(JSON.stringify(frueher))
  assert(neu&&neu.sw.auftakt.ausgeruestet,'Altstand '+[x,y,z])
  const q=neu.p
  assert(aktuell.stand(neu,q.x,q.y,q.z,.32)&&q.y===y)
  assert(Math.hypot(q.x-x,q.z-z)<.6,'Altstand versetzt')
  if(frei)assert.deepEqual([q.x,q.z],[x,z])
 }
 console.log('Fünf lokale Altstände auf ihrer Etage geladen')
}
if(!alt){
 assert.equal(blockiert,0)
 assert.equal(tiefer,0)
 // Position von R1 bei Tür 9 während des realen Einsatzes nach acht
 // Sekunden. Vor der Waffenaufnahme ist der Vorrat noch nicht angelegt.
 const {lesen}=await modul('swiss-lauf.js'),vorher=newGame(false,'swiss01')
 vorher.difficulty='normal'
 const e=vorher.enemies[34]
 Object.assign(e,{x:11.75794695182343,y:12,z:10.996550036653604})
 assert(stand(vorher,e.x,e.y,e.z,.30)&&!stand(vorher,e.x,e.y,e.z,.32))
 assert.equal(vorher.sw.vorrat,undefined)
 const wache=lesen(JSON.stringify(vorher)).enemies[e.id]
 assert.deepEqual([wache.x,wache.y,wache.z],[e.x,e.y,e.z])
 const schwellen=m.solids.filter(v=>v.zuerich==='schwelle')
 assert.equal(schwellen.length,6)
 for(const {x,y:Y,z,w,d} of schwellen){
  const y=Y-.006,ost=d>w
  for(const seite of [-1,0,1])for(const richtung of [-1,1]){
   const quer=Math.min(.46,Math.max(w,d)*.28)*seite,dx=richtung*(ost?.72:quer),dz=richtung*(ost?quer:.72)
   start(x-dx,y,z-dz)
   for(let i=0;i<50;i++){
    move(s,p,dx*.04,dz*.04,.32,true)
    assert(Math.abs(p.y-y)<.001&&stand(s,p.x,p.y,p.z,.32,2.12),'Schwelle '+ort())
   }
   assert(Math.hypot(p.x-x-dx,p.z-z-dz)<.001,'Durchgang blockiert '+ort())
  }
 }
 for(const y of [0,4,8,12]){
  const von=y===12?19.5:19.45
  assert(m.rails.some(([x,z,u,v,h])=>x===von&&u===20.915&&z===13&&v===13&&h===y),'Fassadenanschluss '+y)
  const o={x:20.13,y:y+.98,z:14.05}
  assert(!stand(s,o.x,y,13.21,.32),'Kein Schutz '+y)
  assert(wall(s,o,{x:0,y:0,z:-1},1.2).body,'Kein Handlauf '+y)
 }
 assert.equal(m.solids.filter(b=>b.zuerich==='hoffenster').length,3)
 console.log('Sechs Schwellen gerade und schräg in beiden Richtungen, vier Fassadenanschlüsse und drei Hoffenster')
}

// Dieser Rundgang beginnt neu. Nur Tasten und Blickbefehle bis zum
// Wohnzimmer, ohne Überspringen der Meldung, der Türen oder des Koffers.
if(!alt&&process.argv.includes('--rundweg')){
 const {spielen}=await modul('tests/swiss-weg.mjs'),{len}=await modul('space.js')
 const spiel=newGame(false,'swiss01'),N=m.nodes,ankunft=new Error('Zurück beim Fernseher')
 spiel.difficulty='normal'
 const hin=['Garderobe','Hoftreppe','Servicetür','Trockenplatz']
 const leitweg=[...hin,'Spielhof',...hin.reverse(),'Diele','Wohnzimmer']
 let imHof=false
 assert.throws(()=>spielen(spiel,1,()=>{},{leitweg,zuFuss(q,eingabe){
  if(!q.p.crouch)eingabe.crouch=true
  if(eingabe.use)eingabe.hold=true
  eingabe.fire=eingabe.pressed=false
 },nachTakt(q){
  if(len(q.p,N.Spielhof)<.6)imHof=true
  if(imHof&&len(q.p,N.Wohnzimmer)<.6)throw ankunft
 }}),err=>err===ankunft)
 assert(spiel.sw.auftakt.ausgeruestet&&spiel.p.hp===100)
 assert(!spiel.stats.shots&&!spiel.stats.alarms&&!spiel.stats.detections)
 console.log('Unentdeckt bis zum Spielhof und zurück',spiel.sw.meters.toFixed(2),'m',spiel.sw.active.toFixed(2),'s')
}
