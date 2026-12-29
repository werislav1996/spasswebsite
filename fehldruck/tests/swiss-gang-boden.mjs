// --referenz setzt das Knie des unveränderten Modells aus 7df2753 voraus.
// --nur-boden überspringt die Messung der Weltmatrizen am Figurenmodell.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {floorAt} from '../layout.js'
import {karte} from '../swiss-karte.js'
import {wohnbild} from '../swiss-zuerich-bild.js'
import {stand} from '../space.js'
import {shunt} from '../assignments.js'
import {fahrbetrieb} from '../fahrbetrieb.js'
import {boee} from '../schicht-lage.js'
import {zuerich} from './swiss-verfolgung-lauf.mjs'
import './anwesenheit.mjs'

const referenz=process.argv.includes('--referenz')
const {tritt,versatz}=referenz?{tritt:(s,e,x,z)=>({x,y:floorAt(x,z,e.y,s),z})}:await import('../gang-boden.js')
const nahe=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<=tol,JSON.stringify({a,b,tol}))
function start(n){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0'))
 s.difficulty='normal'
 return s
}

// Reale Boxen aus haustreppe(), einschliesslich der halben Plattenstärke.
const s=start(1),m=karte(s.op),stufen=[]
function box(x,y,z,w,h,d){
 if(w===1.68&&h===.215)stufen.push({x,y:y+h/2,z,w,d})
}
wohnbild(new Proxy({box},{get:(o,k)=>o[k]??(()=>{})}),m)
assert.equal(stufen.length,144)
const fehler=[]
for(const p of stufen)for(const sign of [-1,1]){
 const e={x:p.x,y:p.y,z:p.z}
 const q=tritt(s,e,p.x+.13,p.z+sign*.1)
 fehler.push(Math.abs(q.y-p.y))
 nahe(q.x,p.x+.13)
 assert(Math.abs(q.z-p.z)<p.d/2)
}
console.log('Zürich, seitliche Proben auf den Stufen',fehler.length,'max. Höhenfehler in mm',+(Math.max(...fehler)*1000).toFixed(2))
if(referenz)assert(Math.max(...fehler)>.05)
else assert(Math.max(...fehler)<.001)

const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=process.argv.includes('--nur-boden')?null:cast(new THREE.Scene(),bilder,s)
const platten=[...stufen,...m.rooms.filter(r=>r.stiege)].sort((a,b)=>b.y-a.y)
const mm=x=>+(1000*x).toFixed(2)
function sohlenprobe(){
 const werte=[],kontakte=new Set(),seiten=new Set()
 let imBoden=0,flach=0,maxFehler=0
 function messen(e){
  const r=crew.rigs[e.id]
  assert(r.root.visible&&r.actor===e)
  r.root.updateWorldMatrix(true,true)
  let kleinster=Infinity
  for(const [i,j] of r.limbs.entries()){
   assert.equal(!!j.fuss,!referenz,'--referenz erfordert das unveränderte Modell')
   const p=(j.fuss??j.knee).localToWorld(new THREE.Vector3(0,j.fuss?-.093:-.443,.054))
   // Die höchste Platte im Trittbereich gewinnt auch bei 2 mm Überlappung.
   // Das Körperniveau trennt die Stockwerke unabhängig vom gemessenen Fuss.
   const q=platten.find(o=>Math.abs(o.x-p.x)<o.w/2&&Math.abs(o.z-p.z)<o.d/2&&Math.abs(o.y-e.y)<.7)
   assert(q,JSON.stringify({p,y:e.y}))
   const d=p.y-q.y
   assert(Number.isFinite(d))
   if(d<-.02)imBoden++
   kleinster=Math.min(kleinster,Math.abs(d))
   const f=e.gang?.fuesse[i]
   if(f?.boden&&f.flach){
    kontakte.add(i+'-'+f.nummer)
    seiten.add(i)
    flach++
    maxFehler=Math.max(maxFehler,Math.abs(d))
   }
  }
  werte.push(kleinster)
 }
 function auswerten(){
  werte.sort((a,b)=>a-b)
  assert(werte.length>300)
  console.log('Sohlenmitten',werte.length*2,'davon >2 cm im Boden',imBoden,
   'nähere Sohle je Takt p95 / max. in mm',mm(werte[Math.ceil(werte.length*.95)-1]),mm(werte.at(-1)))
  if(!referenz){
   console.log('Flach belastet',flach,'Proben in',kontakte.size,'Kontakten, max. Fehler in mm',mm(maxFehler))
   assert(seiten.size===2&&kontakte.size>=8&&flach>40)
   assert.equal(imBoden,0,'Sohlenmitte mehr als 2 cm unter der Stufe')
   assert(werte.at(-1)<.06,'Beide Sohlen gleichzeitig über 6 cm von der Unterlage entfernt')
   assert(maxFehler<.02)
  }
 }
 return {messen,auswerten}
}

for(const hof of [false,true])for(const auf of [false,true]){
 const s=start(1),lauf=zuerich(s,{hof,auf}),berührt=new Set()
 const probe=sohlenprobe()
 crew?.select(s)
 let messungen=0,max=0
 while(!lauf.fertig(s)){
  step(s,lauf.eingabe(s),1/120)
  const e=s.enemies[lauf.id]
  crew?.update(s,1/120,{})
  if(crew&&e.y>=4&&e.y<=12&&Math.abs(e.y-Math.round(e.y/2)*2)>=.31)probe.messen(e)
  // Kontrollpunkt links und rechts der tatsächlichen Spur. Die ebenen
  // Wendepodeste prüfen wir separat, ausserhalb der eigentlichen Läufe.
  if(e.y<4||e.y>12||Math.abs(e.y-Math.round(e.y/2)*2)<.026)continue
  for(const dx of [-.12,.12]){
   const p=tritt(s,e,e.x+dx,e.z)
   const stufe=stufen.find(q=>Math.abs(q.x-p.x)<q.w/2&&Math.abs(q.z-p.z)<q.d/2&&Math.abs(q.y-e.y)<.1)
   assert(stufe,JSON.stringify({hof,auf,t:s.t,p,y:e.y}))
   berührt.add(stufe)
   messungen++
   max=Math.max(max,Math.abs(p.y-stufe.y))
  }
 }
 const b=lauf.bericht(s)
 assert(b.verloren&&b.wieder&&b.ende)
 assert.deepEqual(b.türen.map(([id])=>id),(hof?[4,6]:[7,8]).sort((a,b)=>auf?b-a:a-b))
 assert.deepEqual(b.hoehen,Array.from({length:9},(_,i)=>auf?4+i:12-i))
 console.log(hof?'Hof':'Haus',auf?'auf':'ab',berührt.size,'Stufen',messungen,'Proben, max. Höhenfehler in mm',+(max*1000).toFixed(2))
 assert.equal(berührt.size,48)
 if(referenz)assert(max>.07)
 else assert(max<.001)
 if(crew)probe.auswerten()
}

if(!referenz){
 // In beiden Richtungen bis über die übernächste Stufe zielen.
 // Der Platz für den Schuh darf am oberen Setzbrett nicht fehlen.
 for(const {a,b} of m.stiegen)for(const sign of [1,-1]){
  const e={x:a.x,y:(a.y+b.y)*.5,z:(a.z+b.z)*.5}
  const p=tritt(s,e,e.x+.13,e.z+sign*.8,e.y)
  assert(p.stufe)
  assert(Math.abs(p.y-e.y)<.39&&Math.abs(p.y-e.y)>.05)
  assert.equal(Math.sign(p.y-e.y),Math.sign((b.y-a.y)*(b.z-a.z)*sign))
  const q=stufen.find(q=>Math.abs(q.x-p.x)<.84&&Math.abs(q.z-p.z)<.145&&Math.abs(q.y-p.y)<.001)
  assert(q)
  const berg=Math.sign((b.y-a.y)*(b.z-a.z))
  assert((p.z-q.z)*berg+.1575<=.145)
 }
 const d=m.doors[7],e={x:d.x,y:12,z:d.z-.41}
 assert(stand(s,e.x,e.y,e.z))
 const blatt=tritt(s,e,d.x,d.z+.1)
 assert(blatt.z<=d.z-d.d/2-.15)
 // Ein langes Ziel kann hinter der geschlossenen Tür bereits frei sein.
 assert(stand(s,d.x,e.y,d.z+.37,.18,.38))
 assert(tritt(s,e,d.x,d.z+.37).z<=d.z-d.d/2-.15)
 s.sw.doors[7].open=1
 const offen=tritt(s,e,d.x,d.z+.1)
 nahe(offen.z,d.z+.1)
 nahe(offen.y,e.y)
 const zarge=tritt(s,{...e,x:d.x+.59},d.x+.59,d.z+.1)
 assert(zarge.z<=d.z-.22)
 const beet=m.solids.find(b=>b.taktik==='Sitzmauer am Kräuterbeet')
 const deckung=tritt(s,{x:beet.x,y:0,z:beet.back-.4},beet.x,beet.back+.08)
 assert(deckung.z<=beet.back-.15)
 const rand={x:5.6,y:12,z:-1.78}
 assert.equal(floorAt(rand.x,-2.35,rand.y,s),-50)
 const loggia=tritt(s,rand,rand.x,-2.35)
 nahe(loggia.y,12)
 assert(loggia.z>-2.13)
 nahe(tritt(s,rand,rand.x,-2.35,-50).y,12)
 for(const [x,y] of [[-12,4.113],[-24,4.038]]){
  nahe(tritt(s,{x,y:4,z:170.55},x,170.26).y,y)
  nahe(tritt(s,{x,y,z:170.26},x,170.55).y,4)
 }
 for(const p of m.rooms.filter(p=>p.stiege))nahe(tritt(s,p,p.x,p.z).y,p.y)
 // Zählt auch den Bodenindex im Innern von stand() und auflage().
 const boden=m.boden
 let abfragen=0
 m.boden=(x,z)=>{abfragen++;return boden(x,z)}
 try{
  tritt(s,e,e.x,e.z+.1)
  assert(abfragen>=1&&abfragen<=3)
  const flach=abfragen
  abfragen=0
  tritt(s,{...e,x:d.x+.59},d.x+.59,d.z+.1)
  assert(abfragen>=1&&abfragen<=7)
  console.log('Zugriffe auf den Bodenindex je Landung, frei / Zarge',flach,abfragen)
 }finally{m.boden=boden}
 const terminal=start(2)
 // Auch die neuen Nebenräume liegen im Bodenindex. Nur die vier
 // erhöhten Treppenpodeste haben die zweite Gehfläche sechs Meter hoch.
 const flächen=karte(terminal.op).podeste,podeste=flächen.filter(p=>p.y>6)
 assert.equal(podeste.length,4)
 for(const p of flächen)nahe(tritt(terminal,p,p.x,p.z).y,p.y)
 for(const p of podeste){
  nahe(tritt(terminal,{...p,y:6},p.x,p.z).y,6)
  const seite=p.x<-113?1:-1,e={...p,x:p.x+seite*1.07}
  const x=e.x+seite*.72
  nahe(floorAt(x,p.z,p.y,terminal),6)
  const q=tritt(terminal,e,x,p.z)
  nahe(q.y,p.y)
  assert(Math.abs(q.x-p.x)<p.w/2-.15)
 }
 let anzahl=0
 for(let n=1;n<=12;n++){
  const s=start(n)
  for(const {kind,a,b,zuerich} of karte(s.op).ways){
   if(kind!=='stairs'||Math.abs(a.y-b.y)<=.05)continue
   // Auf jedem Treppenlauf eine aussermittige Probe.
   const count=zuerich?12:Math.ceil(Math.abs(a.y-b.y)/.165),i=Math.floor(.49*count)
   const u=(i+.31)/count,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,y=a.y+(b.y-a.y)*u
   const p=tritt(s,{x,y,z},x,z)
   nahe(p.y,a.y+(b.y-a.y)*(i+.5)/count,.001)
   assert(Math.hypot(p.x-x,p.z-z)<.17)
   anzahl++
  }
 }
 console.log('Treppenläufe in der Kampagne',anzahl)
 // Der frühere Aufgang zur Redaktion entfällt in Zürich.
 assert(anzahl>=73)
 // Die echten Antriebe bewegen die Wache, ohne eigenen Laufbefehl.
 const {gangStart,gangSchritt}=await import('../gang.js')
 const dt=1/120
 for(const [op,p,antrieb] of [
  ['sturm',{x:35,y:5,z:12},s=>boee(s,()=>{})],
  ['port',{x:73,y:0,z:51},s=>fahrbetrieb(s,dt,()=>{})],
  ['depot',{x:54,y:0,z:64},s=>shunt(s,dt)]
 ]){
  const s=newGame(false,op),e=s.enemies[0]
  if(op==='port'){s.seilZeit=2;s.frachter=0}
  Object.assign(e,p)
  assert(stand(s,e.x,e.y,e.z,.31))
  assert.equal(versatz(s,{...e,x:10}),null)
  gangStart(s)
  const lokal=e.gang.fuesse.map(f=>f.z-versatz(s,e))
  for(let i=0;i<84;i++){
   gangStart(s)
   s.t+=dt
   antrieb(s)
   gangSchritt(s,dt,()=>{})
   nahe(e.gang.tempo,0)
   for(const [j,f] of e.gang.fuesse.entries()){
    nahe(f.z-versatz(s,e),lokal[j])
    assert.equal(f.nummer,0)
   }
  }
  assert(Math.abs(e.z-p.z)>.09)
  console.log('Mitfahrt',op,'84 Takte, Versatz in mm',mm(e.z-p.z))
 }
 const druckerei=newGame(false)
 nahe(tritt(druckerei,{x:18,y:2.5,z:8},18.12,8).y,5*14.5/28+.005)
}
