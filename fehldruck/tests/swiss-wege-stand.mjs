// Optionaler Parameter: fehldruck-Verzeichnis aus git archive bce7b19.
// Dann erzeugt die alte Fassung die Stände und prüft selbst ihre Begehbarkeit.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {move,stand} from '../space.js'

const basis=process.argv[2]
const alt=k=>import(pathToFileURL(resolve(basis,k+'.js')))
const start=basis?(await alt('mission')).newGame:newGame
const damals=basis&&(await alt('swiss-lauf')).lesen
const begehbar=basis&&(await alt('space')).stand
for(const [id,orte] of [
 ['swiss03',[[2848.5,0,75.1],[4512,4,90],[4512,4,91.5],[4531.8,4,88.53],[4530,4,91.5,false]]],
 ['swiss05',[[-53,4,31.38],[-53,4,32],[-56.12,4,31.72],[-53,4,34.6,false],[-53,4,30.965,false]]]
]){
 const s=start(false,id)
 s.difficulty='normal'
 if(!basis)delete s.sw.wegestand
 assert.equal(s.sw.wegestand,undefined)
 // Die Mittelland-Fahrt beginnt im Wagen. Nur zu Fuss versetzen.
 if(s.sw.seat){
  const fahrt=lesen(JSON.stringify(s))
  assert.deepEqual(fahrt.p,s.p)
  s.sw.ride.flotte.find(v=>v.id===s.sw.seat).state='abgestellt'
  s.sw.seat=null
  delete s.sw.belegt
 }
 for(const [x,y,z,blockiert=true] of orte){
  Object.assign(s.p,{x,y,z,ground:true})
  const ort=[id,x,y,z].join('/'),roh=JSON.stringify(s)
  if(basis)assert(damals(roh)&&begehbar(s,x,y,z,.32),ort+' im alten Spiel nicht erreichbar')
  assert.equal(stand(s,x,y,z,.32),!blockiert,ort)
  const q=lesen(roh)
  assert(q&&q.sw.wegestand===1,ort+' nicht geladen')
  assert.equal(q.sw.phase,s.sw.phase)
  assert.equal(q.p.y,y)
  assert.equal(q.p.hp,s.p.hp)
  assert(stand(q,q.p.x,y,q.p.z,.32),ort+' festgesetzt')
  const d=Math.hypot(x-q.p.x,z-q.p.z)
  assert(blockiert?d>0&&d<=1.31:d===0,ort+' falsch versetzt')
  if(id==='swiss05'&&blockiert)assert(q.p.z<31.29,'Am Velohof durch die Mauer versetzt')
  const wieder=lesen(JSON.stringify(q))
  assert.deepEqual(wieder.p,q.p,ort+' zweimal versetzt')
  // Aus dem geladenen Stand muss mindestens ein ganzer Schritt gelingen.
  assert([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>{
   const p={...wieder.p}
   move(wieder,p,dx*.45,dz*.45,.32)
   return Math.hypot(p.x-q.p.x,p.z-q.p.z)>.44
  }),ort+' nach Laden nicht beweglich')
 }
 s.sw.wegestand=2
 assert.equal(lesen(JSON.stringify(s)),null)
 console.log(id,orte.length,'Altstände, Folgeladung und Bewegung bestanden')
}
