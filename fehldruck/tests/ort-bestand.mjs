// node tests/ort-bestand.mjs <Spielordner aus 7a29d0f>
// Rastertest mit der früheren Physik. Zusätzlich ausgewählte Positionen
// als vollständige Kontrollpunkte durch den öffentlichen Leser schicken.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame} from '../mission.js'
import {stand} from '../space.js'
import {karte,untergrund} from '../swiss-karte.js'
import {ortsstand} from '../swiss-ortsstand.js'
import {lesen} from '../swiss-lauf.js'

assert(process.argv[2],'Spielordner der Referenz angeben')
const alt=k=>import(pathToFileURL(resolve(process.argv[2],k+'.js')))
const {newGame:frueher}=await alt('mission'),{stand:frei}=await alt('space')
const {karte:plan,untergrund:boden}=await alt('swiss-karte'),{lesen:damals}=await alt('swiss-lauf')
for(const [id,l,r,t,b,unten,oben] of [
 ['swiss02',130,158,160,246,0,0],
 ['swiss07',356,414,-128,-105,65,65],
 ['swiss07',243,280.1,-138,-99,56,65]
]){
 const m=karte(id),s=newGame(false,id),a=plan(id),o=frueher(false,id)
 o.difficulty='normal'
 for(const q of [s,o])for(const d of q.sw.doors)d.open=d.ziel=1
 let ort=0,hoehe=0,seite=0,kontrollen=0
 const sichern=new Set()
 for(let i=l*10;i<r*10;i++)for(let j=t*10;j<b*10;j++){
  const x=i/10,z=j/10,y=boden(a,x,z,oben)
  if(y<unten||!frei(o,x,y,z,.33,1.76))continue
  const p={x,y,z,ground:true},q={...s,sw:{...s.sw,ortsplan:1},p,enemies:[]}
  const intakt=stand(s,x,y,z,.33,1.76)&&Math.abs(untergrund(m,x,z,y)-y)<.001
  assert(ortsstand(q,m))
  assert(stand(q,p.x,p.y,p.z,.33,1.76)&&Math.abs(untergrund(m,p.x,p.z,p.y)-p.y)<.19,JSON.stringify([x,y,z,p]))
  const d=Math.hypot(p.x-x,p.z-z)
  if(intakt)assert(d<.001&&Math.abs(p.y-y)<.001)
  if(id==='swiss02')assert(d===0&&p.y===y)
  if(p.y!==y)hoehe++
  if(d>0)seite++
  assert(d<=3.601&&Math.abs(p.y-y)<.55)
  ort++
  const typ=[Math.floor(x/4),Math.floor(z/4),Math.sign(p.y-y),d>0].join('/')
  if(sichern.has(typ))continue
  sichern.add(typ)
  Object.assign(o.p,{x,y,z,ground:true})
  const roh=JSON.stringify(o)
  assert(damals(roh))
  const neu=lesen(roh)
  assert(neu&&neu.sw.phase===o.sw.phase&&neu.p.hp===o.p.hp)
  assert.deepEqual([neu.p.x,neu.p.y,neu.p.z],[p.x,p.y,p.z])
  const wieder=lesen(JSON.stringify(neu))
  assert.deepEqual(wieder.p,neu.p)
  kontrollen++
 }
 assert(ort>10000&&kontrollen>10)
 if(id==='swiss07')assert(seite>0)
 if(unten===56)assert(hoehe>0)
 console.log(id,l,{ort,hoehe,seite,kontrollen})
}