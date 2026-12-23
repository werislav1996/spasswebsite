// Reale Anmärsche ab Parkdeck. Jeder Seitenwechsel beginnt auf dem
// über die Schrittsteuerung betretenen Sockel, auch die Gegenrichtung.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {len,dist,angle,face,stand} from '../space.js'
import {karte} from '../swiss-karte.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss02')
function anmarsch(name){
 const s=newGame(false,m.id),ziel=m.nodes[name],angekommen=Symbol()
 try{
  spielen(s,2,()=>{},{leitweg:[name],nachTakt(){
   if(len(s.p,ziel)<.42)throw angekommen
  }})
 }catch(e){if(e!==angekommen)throw e}
 assert(len(s.p,ziel)<.42)
 return s
}
function geh(s,x,z,art='gehen'){
 const p=s.p,ziel={x,z}
 for(let i=0;i<1200;i++){
  const d=dist(p,ziel)
  if(d<.002)return
  const seite=art==='seitlich',sprint=art==='sprinten'&&d>.16
  const dx=angle(face(p,ziel)-p.yaw-(seite?Math.PI/2:0))
  const weg=Math.min(1,d*120/3.45)
  step(s,{dx,dy:-p.pitch,x:seite?weg:0,z:seite?0:weg,sprint},1/120,()=>{})
  assert.equal(s.mode,'play')
  assert(stand(s,p.x,p.y,p.z,.32),JSON.stringify([art,p.x,p.y,p.z]))
  assert(dist(p,ziel)<d-1e-5,`${art} blockiert bei ${p.x}, ${p.y}, ${p.z} nach ${x}, ${z}`)
 }
 assert.fail('Sockel nicht erreicht')
}
function bank(s,x,z){
 let anzahl=0
 for(const dz of [-.12,-.01,.03]){
  const start=structuredClone(s)
  geh(start,x,z+dz)
  assert.equal(start.p.y,.18)
  for(const art of ['gehen','seitlich','sprinten'])for(const vorzeichen of [-1,1]){
   const q=structuredClone(start)
   // T039 grenzt rechts direkt an den Gepäckwagen. Dort muss der
   // Anschlag auf dem Sockel umkehrbar sein. Der freie Ausgang liegt vorn.
   if(x===29&&vorzeichen===1){
    geh(q,x+.68,z+dz,art)
    for(let i=0;i<12;i++){
     const seite=art==='seitlich'
     step(q,{dx:angle((seite?0:Math.PI/2)-q.p.yaw),x:+seite,z:+!seite,sprint:art==='sprinten'},1/120,()=>{})
    }
    assert(q.p.x>=29.68-.002&&q.p.x<=29.706&&q.p.y===.18&&stand(q,q.p.x,q.p.y,q.p.z,.32))
   }else{
    geh(q,x+vorzeichen*1.28,z+dz,art)
    assert.equal(q.p.y,0)
   }
   geh(q,x,z+dz,art)
   assert.equal(q.p.y,.18)
   geh(q,x,z-1.45)
   assert.equal(q.p.y,0)
   anzahl++
  }
 }
 console.log(x,z,anzahl,'Kantenproben mit Rückweg und freiem Ausstieg')
}
const n=anmarsch('Standplatz')
geh(n,118,89)
geh(n,110.3,89)
bank(n,110.3,92.8)
geh(n,113.35,89)
geh(n,113.35,92.8)
assert.equal(n.p.y,.15)
geh(n,113.35,89)
assert.equal(n.p.y,0)
const g=anmarsch('Gepäckzüge')
geh(g,29,33)
bank(g,29,36.5)
console.log('Beide Bänke und die Munitionsablage verlassen')
