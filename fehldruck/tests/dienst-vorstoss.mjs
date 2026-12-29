// node fehldruck/tests/dienst-vorstoss.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {active,ai,enemies,notice} from '../combat.js'
import {dist,face} from '../space.js'
import {karte} from '../swiss-karte.js'
import {spur} from '../swiss-verfolgung.js'

const pos=({x,y,z})=>({x,y,z})
const reihe=(z,art)=>[18.5,20,21.5].map(x=>[x,0,z,art])

// Jeweils 100 ms auf freier Strecke. Die tatsächliche Bewegung pro Takt
// messen, damit weder Stillstand noch abwechselnde Sprints durchgehen.
function vorruecken(s,hz,tempo,...trupps){
 const dt=1/hz,spitzen=[]
 for(let i=0;i<hz/10;i++){
  const vorher=s.enemies.map(pos)
  s.t+=dt
  ai(s,dt,()=>{})
  for(const [k,[trupp,ziel]] of trupps.entries()){
   const ort=s.op+' · '+hz+' Hz · Takt '+(i+1)+' · Trupp '+(k+1)
   const vorne=[]
   for(const e of trupp){
    const start=vorher[e.id],v=dist(start,e)/dt
    const info=ort+' · Wache '+e.id+' · '+v.toFixed(3)+' m/s'
    assert(dist(e,ziel)<dist(start,ziel),info+' kommt dem Ziel nicht näher')
    if(Math.abs(v-tempo)<1e-6)vorne.push(e)
    else assert(v>=1.4&&v<=1.65,info+' ausserhalb des Nachrücktempos')
   }
   assert.equal(vorne.length,1,ort+' braucht eine Spitze bei '+tempo+' m/s')
   if(i===0)spitzen[k]=vorne[0]
   else assert.equal(vorne[0].id,spitzen[k].id,ort+' wechselt die Spitze ohne Ausfall')
  }
 }
 return spitzen
}

// Direkter Sichtkontakt. Nach zwei Ausfällen muss auch die letzte einzelne
// Wache weiter im normalen Tempo verfolgen.
for(const hz of [30,60,120]){
 const s=newGame(false,'tower')
 s.t=10
 s.enemies=enemies([reihe(31.7,'melee')])
 Object.assign(s.p,{x:20,y:0,z:36.6})
 s.flags.shot=true
 for(const e of s.enemies)Object.assign(e,{state:'combat',visible:true,lastSeen:s.t,goal:pos(s.p),yaw:face(e,s.p)})
 let trupp=s.enemies
 while(trupp.length){
  const [spitze]=vorruecken(s,hz,3.59,[trupp,s.p])
  spitze.stun=s.t+2
  trupp=trupp.filter(e=>e!==spitze)
 }
}

// Die beiden Reihen stehen nah beieinander, hören aber je ein anderes
// Geräusch. Beide brauchen eine eigene Vorhut.
for(const hz of [30,60,120]){
 const s=newGame(false,'tower'),a={x:20,y:0,z:36.6},b={x:20,y:0,z:27.5}
 s.t=10
 s.enemies=enemies([reihe(33,'guard'),reihe(30.5,'guard')])
 notice(s,a,4.6)
 notice(s,b,4.6)
 for(const e of s.enemies){
  assert.equal(e.state,'inspect')
  assert.deepEqual(e.goal,e.group===1?a:b)
  e.check=s.t+1 // Während des Anmarschs keine neue Sichtung.
 }
 vorruecken(s,hz,2.72,[s.enemies.slice(0,3),a],[s.enemies.slice(3),b])
}

// Zwei räumlich getrennte Trupps verfolgen auf dem Rollweg dieselbe
// letzte Sichtung aus entgegengesetzten Richtungen.
for(const hz of [30,60,120]){
 const s=newGame(false,'swiss10'),ziel=pos(karte(s.op).nodes.Rollweg)
 s.t=10
 const wachen=s.enemies.filter(e=>active(s,e)&&e.kind==='guard'&&!e.board&&!e.sw.reserve&&!e.sw.rang&&e.sw.rolle!=='heavy').slice(0,6)
 assert.equal(wachen.length,6)
 for(const e of s.enemies)if(!wachen.includes(e))e.drillAbsent=true
 for(const [i,e] of wachen.entries()){
  Object.assign(e,{x:ziel.x+(i<3?-8:8),y:ziel.y,z:ziel.z+1.5*(i%3-1),
   state:'combat',goal:pos(ziel),lastSeen:s.t,visible:false,spotted:true,check:s.t+2})
  e.yaw=face(e,ziel)
  spur(s,e,ziel,'sight')
 }
 s.t+=.6
 vorruecken(s,hz,3.26,[wachen.slice(0,3),ziel],[wachen.slice(3),ziel])
 for(const e of wachen)assert(e.spur.marsch&&e.spur.hinweis.art==='sight')
}
console.log('Vorstoss bei 30, 60 und 120 Hz mit Ablösung, Einzelwache, zwei Geräuschen und gemeinsamer SWISSMAN-Sichtspur geprüft.')
