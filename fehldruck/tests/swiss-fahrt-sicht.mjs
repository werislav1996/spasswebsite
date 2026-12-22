// Zehnmal pro Simulationssekunde einen erreichbaren Blick prüfen.
// Für die Breite werden die acht Eckpunkte des Fahrzeugkörpers auf die
// Bildebene projiziert. Das ist eine Hüllbreite, ohne Rotor oder HUD.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {eigeneFahrt,fahrzeugMasse,achse} from '../swiss-fuhrpark.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {sichtfenster} from './swiss-fahrer.mjs'
import {spielen} from './swiss-weg.mjs'
import {angle,dist,face,len,clear} from '../space.js'
import {active} from '../combat.js'

const rund=x=>+x.toFixed(2)
function breite(a,w,yaw,pitch){
 const m=fahrzeugMasse(w.kind),xs=[]
 for(const x of [-m.w/2,m.w/2])for(const z of [-m.d/2,m.d/2])for(const y of [0,m.h]){
  const p=achse(w,x,z,y),dx=p.x-a.x,dy=p.y-a.y,dz=p.z-a.z
  const tiefe=(dx*Math.sin(yaw)-dz*Math.cos(yaw))*Math.cos(pitch)+dy*Math.sin(pitch)
  xs.push((dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(.1,tiefe))
 }
 return 100*(Math.max(...xs)-Math.min(...xs))/(2*Math.tan(a.fov*Math.PI/360)*1366/768)
}
function lauf(n,weg){
 const s=newGame(false,'swiss'+String(n).padStart(2,'0')),m=karte(s.op),fahrten={}
 s.difficulty='normal'
 const ergebnis=spielen(s,weg,()=>{},{ziele:[],vorTakt(q,i){
  const v=eigeneFahrt(q)
  if(!['ac','heli','tank','car'].includes(v.kind)||v.state!=='fahrt')return
  const t=fahrten[v.id]??={start:s.t,ende:0,letzter:0,luecke:[0,0],ziele:{}}
  t.ende=s.t-t.start
  if(Math.round(t.ende*120)%12)return
  const b=fahrtBlick(q,m),zeit=rund(t.ende)
  let kontakt=false
  for(const w of q.sw.konvoi){
   const fenster=sichtfenster(q,m,w)
   if(!fenster||w.gone||w.escaped)continue
   const {yaw,pitch}=fenster
   if(v.kind==='car'&&(Math.abs(angle(yaw-b.yaw))>Math.atan(1366/768*Math.tan(b.fov*Math.PI/360))||len(b,w)>240))continue
   if(v.kind==='ac'&&pitch>-.11)continue
   const id=w.id.split('/').at(-1),mass=breite(b,w,yaw,pitch)
   const g=t.ziele[id]??={max:0,lesbar:0,fenster:[]}
   g.max=Math.max(g.max,rund(mass))
   if(mass>=8&&mass<=15)g.lesbar++
   if(!g.fenster.length||zeit-g.fenster.at(-1)[1]>.15)g.fenster.push([zeit,zeit])
   else g.fenster.at(-1)[1]=zeit
   kontakt=true
  }
  if(!kontakt)kontakt=q.enemies.some(e=>{
   if(e.board||e.escaped||!active(q,e)||e.hp<=0||len(e,b)>(v.kind==='ac'?520:95))return false
   const rel=angle(face(b,e)-(v.kind==='heli'?v.yaw+Math.PI/2:b.yaw))
   if(v.kind==='car'&&Math.abs(rel)>.94||v.kind==='heli'&&(rel< -1.32||rel>1.27))return false
   const ziel={x:e.x,y:e.y+1.32-(e.duck||0),z:e.z}
   const hoch=Math.atan2(ziel.y-b.y,dist(b,ziel))
   if(v.kind==='heli'&&(hoch< -1.29||hoch>.47)||v.kind==='ac'&&hoch>-.11)return false
   return clear(q,b,ziel,.1)
  })
  if(kontakt)t.letzter=zeit
  else if(zeit-t.letzter>t.luecke[1]-t.luecke[0])t.luecke=[t.letzter,zeit]
 }})
 assert.equal(s.mode,'report')
 for(const [sitz,t] of Object.entries(fahrten)){
  for(const z of Object.values(t.ziele))z.lesbar/=10
  console.log(JSON.stringify({n,weg,sitz,dauer:rund(t.ende),gesamt:ergebnis.sekunden,luecke:t.luecke,ziele:t.ziele}))
 }
}
for(const n of process.argv.slice(2).map(Number)){
 lauf(n,0)
 if(n===3||n===11)lauf(n,1)
}
