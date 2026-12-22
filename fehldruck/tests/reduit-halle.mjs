// Node-Simulation mit den Bewegungs-, Schall- und Trefferfunktionen des Spiels.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {bewegteBauten,verkehr} from '../swiss-requisiten.js'
import {swissSound} from '../swiss-kulisse-ton.js'
import {stand,wall,clear,eyes,dist,vec} from '../space.js'

const s=newGame(false,'swiss08'),m=karte(s.op)
s.difficulty='normal'
assert.deepEqual([m.id,m.n,m.name,m.start.name,m.exit.name],['swiss08',8,'Réduit','Fahrzeughalle','Bergportal'])
const p=s.p,probe=(x,z)=>stand(s,x,10,z,.32)
assert.equal(p.yaw,Math.PI/2)
assert(wall(s,eyes(p),vec(p.yaw),70).d>65,'Startachse bis zur Prüfbühne')
for(const [x,z] of [[-287,-122],[-287,-135],[-287,-139],[-263,-140],[-214.9,-140],[-215.9,-140.5],[-213.8,-139.6]])
 assert(probe(x,z),'Arbeitsplatz oder Durchgang '+[x,z])
for(const q of s.enemies.slice(0,18)){
 assert(stand(s,q.x,q.y,q.z,.32),'Frei '+q.posten)
}
// Beide Fahrstrassen müssen die volle lichte Breite besitzen. Der frühere
// seitliche Lichtspalt ist jetzt auch beim Beschuss tatsächlich geschlossen.
for(const [x,z,ost,gap] of [[-263,-140,true,2.78],[-287,-122,false,3.07]]){
 for(const j of [-1,1]){
  const q={x:x+(ost?-1:j*gap),y:11.53,z:z+(ost?j*gap:-1)}
  assert.equal(wall(s,q,{x:ost?1:0,y:0,z:ost?0:1},1.6).body.id,'Stahlzarge')
 }
 for(const u of [-.51,0,.51])for(const i of [-1.44,0,1.44])
  assert(probe(x+(ost?u:i),z+(ost?i:u)),'Schwelle '+[x,z,i,u])
}
const senkrecht=(x,z)=>wall(s,{x,y:10.05,z},{x:0,y:1,z:0},7)
assert.equal(senkrecht(-214.9,-140).body.id,'Prüfwagen')
assert.equal(senkrecht(-214.9,-139.11).body.id,'Fahrschiene')
assert(senkrecht(-217.03,-140).d>2.47)
assert(!probe(-217.03,-141.62))
const strahl=(y,z=-121.65)=>wall(s,{x:-152.7,y,z},{x:1,y:0,z:0},3.8).body
assert.equal(strahl(10.76).id,'Durchreiche')
assert.equal(strahl(12.45).id,'Abzugshaube')
assert.equal(strahl(11.55,-125.41).id,'Haubenstütze')
assert(!strahl(11.55))
assert(clear(s,{x:-152.7,y:11.6,z:-121.65},{x:-148.9,y:11.6,z:-121.65}))
for(let x=-144.5;x<-130;x+=.17){
 assert(probe(x,-123.2),'Zwischen den Tafeln '+x)
 assert(probe(x,-116),'Vorderer Quergang '+x)
}
// Die bewegte Hülle läuft über 6 m. Zusätzlich beide sichtbaren
// Radflanken (1,093 + 0,175 m) und den seitlichen Fussweg vermessen.
const [start]=bewegteBauten(s)
assert.equal(start.kind,'spruefung')
const ton=[],history=new Map(),still=()=>{}
function klang(){
 swissSound(s,history,name=>{if(name==='reversePulse')ton.push(s.t);return true},still,still,true)
}
klang()
assert.equal(ton.length,0)
// Nur die getrennte Bremsprobe gibt einen belegten Weg vor.
const sperre=newGame(false,m.id)
Object.assign(sperre.p,{x:start.right+.59,z:start.z})
sperre.sw.freigabe=0
for(let i=0;i<120;i++)verkehr(sperre,1/120)
assert(sperre.sw.rollweg<.05,'Halt bei belegter Spur')
// Im vollständigen Ablauf löst der Leser an der Prüfloge die Fahrt aus.
for(let i=0;i<360&&s.sw.freigabe==null;i++){
 step(s,{},1/120)
 if(s.sw.freigabe==null)assert.equal(s.sw.rollweg,0)
}
assert(s.sw.freigabe>2&&s.sw.freigabe<3)
let abstand=Infinity,proben=0
while(proben<600){
 const [q]=bewegteBauten(s)
 for(const b of m.solids){
  if(b.y+b.h/2<=10||b.y-b.h/2>=12.74||b.boden&&b.y+b.h/2<=10.06)continue
  const dx=Math.abs(q.x-b.x)-b.w/2-3.3,dz=Math.abs(q.z-b.z)-b.d/2-1.268
  const luft=Math.max(dx,dz)
  abstand=Math.min(abstand,luft)
  assert(luft>=0,'Wagen bei '+s.sw.rollweg+' in '+[b.type||b.id||b.kind,b.x,b.z])
 }
 for(const dx of [-2.28,-1.3,2])assert(probe(q.x+dx,-142.8),'Fussweg '+proben)
 assert.equal(wall(s,{x:q.x,z:-142.8,y:10.73},{x:0,y:0,z:-1},1.6).body.kind,'spruefung')
 klang();proben++
 if(s.sw.rollweg===1)break
 step(s,{},1/120)
}
assert.equal(s.sw.rollweg,1)
assert.equal(bewegteBauten(s)[0].x,start.x+6)
assert(Math.abs(s.t-s.sw.freigabe-4.6)<.02)
assert(ton.length>=3)
const gespielt=ton.length
for(let i=0;i<175;i++){step(s,{},1/120);klang()}
assert.equal(ton.length,gespielt)
console.log('R17',JSON.stringify({freigabe:s.sw.freigabe,proben,abstand,ton}))
// Schräge Sprünge aus fest definierten Startpositionen. Während des
// Flugs und bei der Landung nur Eingaben an step(), kein Versetzen.
for(const [name,x,z] of [['Tisch',-141.25,-119.29],['Hubstempel',-218.61,-140.36],['Bett',-43.61,-67.02]])
 for(const dt of [1/30,1/60,1/120]){
  const spiel=newGame(false,'swiss08'),f=spiel.p
  spiel.difficulty='normal'
  for(const e of spiel.enemies)e.drillAbsent=true
  Object.assign(f,{x,y:10,z,yaw:0})
  assert(stand(spiel,x,10,z,.32,2.12),name+' Absprung')
  const punkt=()=>[f.x,f.z,f.y,untergrund(m,f.x,f.z,f.y)].map(a=>+a.toFixed(3))
  let vorher
  for(let i=0;i<2/dt;i++){
   vorher=punkt()
   step(spiel,{x:1,z:1,jump:i===0},dt)
   assert(!spiel.transit,name+' unbeabsichtigtes automatisches Übersteigen')
   if(f.ground)break
  }
  assert(f.ground)
  const landung=punkt(),q={...f},kontakt=[]
  stand(spiel,f.x,f.y,f.z,.32,1.76,b=>{kontakt.push(b.type||b.id||b.kind);return true})
  for(const [x,z] of [[1,1],[1,0],[-1,-1]])for(let i=0;i<.15/dt;i++)step(spiel,{x,z},dt)
  const weg=dist(q,f)
  console.log(name,JSON.stringify({dt,vorher,landung,kontakt,eingabe:[[1,1],[1,0],[-1,-1]],danach:punkt(),weg}))
  assert(!kontakt.length&&weg>.15,name+' Wiederantritt')
 }
