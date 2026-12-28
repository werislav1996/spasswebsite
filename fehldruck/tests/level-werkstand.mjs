// Optionaler Vergleich mit einem zweiten, unveränderten fehldruck-Verzeichnis.
// Alle Speicherungen bleiben in Strings im RAM. Kein Schreiben ins Referenzspiel.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {achse} from '../swiss-fuhrpark.js'
import {stand} from '../space.js'
const pfad=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url)
const alt=name=>import(new URL(name,pfad))
const {newGame}=await alt('mission.js')
const {lesen:altlesen}=await alt('swiss-lauf.js')
const {karte:altkarte,untergrund:altgrund}=await alt('swiss-karte.js')
const {spielen}=await alt('tests/swiss-weg.mjs')
const start=id=>{
 const s=newGame(false,id)
 s.difficulty='normal'
 if(!process.argv[2])delete s.sw.ortsplan
 return s
}
const tank=s=>s.sw.ride.flotte.find(v=>v.kind==='tank')
function pruefen(alt,quelle,versetzt=true){
 const roh=JSON.stringify(alt),m=karte(alt.op)
 if(process.argv[2]){
  assert(altlesen(roh),'Referenz darf den Stand laden')
  const q=alt.sw.seat==='tank'?tank(alt):alt.p
  assert.equal(altgrund(altkarte(alt.op),q.x,q.z,q.y),q.y)
 }
 const s=lesen(roh)
 assert(s,'Laden '+quelle)
 assert.equal(s.sw.ortsplan,2)
 assert.equal(s.sw.phase,alt.sw.phase)
 assert.deepEqual(s.sw.passed,alt.sw.passed)
 assert.deepEqual(s.sw.carry,alt.sw.carry)
 assert.equal(s.p.hp,alt.p.hp)
 const sitzt=s.sw.seat==='tank'
 const vorher=sitzt?tank(alt):alt.p,p=sitzt?tank(s):s.p
 const ort=q=>[q.x,q.y,q.z].map(a=>+a.toFixed(2))
 if(versetzt)assert.notDeepEqual(ort(p),ort(vorher))
 else assert.deepEqual(ort(p),ort(vorher))
 assert.equal(untergrund(m,p.x,p.z,p.y),p.y)
 assert(stand(s,p.x,p.y,p.z))
 if(sitzt)for(const x of [-1,1])for(const z of [-1,1]){
  const q=achse(p,1.56*x,3.44*z)
  assert.equal(untergrund(m,q.x,q.z,q.y),6)
  assert(stand(s,q.x,q.y,q.z,.23,2.9))
 }
 const neu=lesen(JSON.stringify(s));assert(neu)
 assert.deepEqual(ort(sitzt?tank(neu):neu.p),ort(p),'Laden ist stabil')
 console.log(quelle,ort(vorher),'→',ort(p))
}
for(const z of [-63,-57,-51]){
 const s=start('swiss10')
 Object.assign(s.p,{x:-206,y:0,z,ground:true})
 pruefen(s,'Wehrsteg')
}
for(const [x,z] of [[168,-8.1],[111,-22.13],[119,-37.76]]){
 const s=start('swiss10')
 Object.assign(s.p,{x,y:0,z,ground:true})
 pruefen(s,'Bürohof')
}
for(const [id,x,y,z] of [['swiss10',-233.9,0,-112],['swiss11',135.4,6,-21]]){
 const s=start(id)
 s.sw.ortsplan=1
 Object.assign(s.p,{x,y,z,ground:true})
 pruefen(s,'Früherer Wiesenrand')
 s.p.x+=id==='swiss10'?1:-1
 pruefen(s,'Freie Position neben dem Geländer',false)
}
for(const [x,z] of [[468,-151.5],[302,133.45],[554,-273.4],[173,24]]){
 const s=start('swiss11'),v=tank(s)
 Object.assign(v,{state:'fahrt',x,y:6,z,yaw:.87})
 s.sw.belegt=s.sw.seat=v.id
 Object.assign(s.p,achse(v,0,-.48,.78))
 pruefen(s,'Wanne',x!==173)
}
if(process.argv.includes('--fahrt')){
 const s=start('swiss11'),halt=Symbol()
 let standort
 try{
  spielen(s,1,()=>{},{nachTakt(g){
   if(g.sw.seat==='tank'&&tank(g).x>450&&tank(g).z<-117){
    standort=structuredClone(g);throw halt
   }
  }})
 }catch(e){if(e!==halt)throw e}
 assert(standort)
 pruefen(standort,'Echte Fahrt auf der alten Ostringachse')
}
