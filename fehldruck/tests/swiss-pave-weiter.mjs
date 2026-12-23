// Aus einem echten V3-Stand in der Luft weiter bis zum Schlussbericht.
// Der zweite Lauf übernimmt bei gleichem Weg keine Waffenbefehle vorne.
// Er liefert reproduzierbare Zustände für die differenzierten Schussproben.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {lesen} from '../swiss-lauf.js'
import {step} from '../mission.js'
import {angle,face,dist,vec,wall} from '../space.js'
import {fahrtBlick} from '../swiss-fahrt.js'
import {karte} from '../swiss-karte.js'
const [ordner,stamm]=process.argv.slice(2),dt=1/120
const folge=art=>JSON.parse(gunzipSync(readFileSync(stamm+art+'.json.gz')))
const m=karte('swiss06'),eingaben=folge(''),boden=folge('-boden')
function laden(name){
 const s=lesen(readFileSync(join(ordner,name+'.json'),'utf8'))
 assert(s,name);return s
}
function schreiben(name,s){
 const roh=JSON.stringify(s)
 assert(lesen(roh),name)
 writeFileSync(join(ordner,name+'.json'),roh)
}
if(!process.argv.includes('--weiter')){
 const s=laden('v3-bug'),v=s.sw.ride.flotte[0],stand={},r=n=>+n.toFixed(3)
 for(let k=85;k<188;k++){
  const roh=JSON.stringify(s)
  assert(lesen(roh),'ungültig bei '+k)
  stand[k]=roh
  const b=fahrtBlick(s,m),sicht=[]
  for(const w of s.sw.konvoi){
   const p={x:w.x,y:w.y+1,z:w.z},d=dist(b,p),h=face(b,p),y=Math.atan2(p.y-b.y,d),a=angle(h-v.yaw)
   if(!w.hp||w.escaped||w.gone||Math.abs(a)>.8||d>1200)continue
   const hit=wall(s,b,vec(h,y),Math.hypot(d,p.y-b.y)+1)
   if(hit.body?.fahrzeug===w.id)sicht.push([w.id.slice(8),r(a),r(y),Math.round(d),w.zustand,r(w.speed||0)])
  }
  console.log(k,...[v.x,v.y,v.z,v.yaw].map(r),JSON.stringify(sicht))
  for(let j=0;j<120;j++)step(s,{},dt)
 }
 writeFileSync(join(ordner,'luft.json.gz'),gzipSync(JSON.stringify(stand)))
}
if(!process.argv.includes('--luft')){
 const vor=JSON.parse(readFileSync(join(ordner,'v3-rakete.json'),'utf8')),alt=vor.sw.ride.flug.find(q=>q.pave==='rakete')
 schreiben('v4-mit-v3',laden('v3-rakete'))
 const s=laden('v4-mit-v3'),v=s.sw.ride.flotte[0],a=v.pave
 assert.deepEqual(s.sw.ride.flug,vor.sw.ride.flug)
 assert.deepEqual(a.raketen,vor.sw.ride.flotte[0].pave.raketen)
 assert.equal(a.reserve,24)
 let treffer=0
 for(let j=Math.round(a.zeit*120);j<eingaben.length;j++)step(s,eingaben[j],dt,e=>{
  if(e.type==='boom'&&e.schuss===alt.nr)treffer++
 })
 console.log('Fortsetzung',s.mode,a.zeit,'alte Rakete',alt.nr,treffer,'Treffer')
 assert.equal(treffer,1)
 for(const i of boden)step(s,i,dt)
 console.log('Boden',s.mode,s.sw.phase,a.reserve,s.sw.ride.schuss)
 assert.equal(s.mode,'report')
}
