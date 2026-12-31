// node fehldruck/tests/huttwil-hofkanten.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {durchgang} from '../huttwil/hofkanten.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,{height},buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
 .finally(()=>{globalThis.fetch=original})
const walk=sidewalks(ways,height),floor=ground(buildings,walk.height,walk.passable)
const root=new THREE.Group(),material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const update=walk.draw({root,material,THREE})
const arten=new Set(),strassen=new Set()
let laenge=0,absenkungen=0,stufe=0,roste=0,hoechsteKante=0
for(const e of walk.zufahrten){
 const {x,z,dx,dz,len}=e,ort=(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t]
 const punkt=t=>ort(len/2,t),name=[x,z].map(q=>q.toFixed(2)).join('/')
 if(e.name)strassen.add(e.name)
 laenge+=len
 if(e.rost)roste++
 // Der Rinnenrand darf an einer gebogenen Einfahrt nicht zurück auf
 // die Strasse laufen, zwischen einem Beet und einem Trottoir schweben
 // oder mit einer höheren Ladenstufe zusammenfallen.
 const n=Math.ceil(len/.17)
 for(let j=0;j<=n;j++)for(const t of [.058,.199,.378]){
   const p=ort(.04+(len-.08)*j/n,t)
   const art=ways.cover(...p)
   assert(['yard','paved','parking'].includes(art),name+' · '+art+' bei '+p)
   assert.equal(walk.height(...p),walk.base(...p),name)
 }
 if(e.absatz){
   absenkungen++
   assert(e.trottoir&&e.absatz>.046&&e.breite>1)
   assert.notEqual(durchgang(e,floor),undefined,name)
   const h=walk.height(...punkt(-.01))-walk.base(...punkt(-.01))
   assert(h>0&&h<.019,name+' · '+h)
   hoechsteKante=Math.max(hoechsteKante,h)
   // In beiden Richtungen bis in den befestigten Hof. Die Messpunkte
   // liegen enger als der Teilschritt der Bewegungsroutine.
   const start=-e.breite-.41,ende=.67,schritte=Math.ceil((ende-start)/.064)
   for(const dir of [1,-1]){
     const [x,z]=punkt(dir>0?start:ende),person={x,z}
     assert(floor.valid(x,z),name)
     for(let i=1;i<=schritte;i++){
       const [a,b]=punkt((dir>0?start:ende)+dir*(ende-start)*i/schritte)
       const vorher=floor.stand(person)
       floor.walk(person,a-person.x,b-person.z)
       assert(Math.hypot(a-person.x,b-person.z)<.001,name)
       stufe=Math.max(stufe,Math.abs(vorher-floor.stand(person)))
     }
   }
 }
 // Je ein Gitter-, Pflaster- und Kiesanschluss direkt an der Strasse
 // und hinter einem Trottoir. Vergleich mit dem sichtbaren Dreiecksnetz.
 const art=(e.rost?'rost':e.kies?'kies':e.fuss?'fuss':'hof')+e.trottoir
 if(arten.has(art))continue
 arten.add(art)
 update(x,z)
 const [a,b]=ort(.154,.121),y=walk.base(a,b)
 const ray=new THREE.Raycaster(new THREE.Vector3(a,y+.14,b),new THREE.Vector3(0,-1,0))
 const hit=ray.intersectObjects(root.children,true)[0]
 assert(hit?.object.name.startsWith('Trottoir Rinne '),name)
 assert(Math.abs(hit.point.y-y-.008)<.0003,name)
 if(e.rost){
   const [a,b]=ort(.08,.281),y=walk.base(a,b)
   const ray=new THREE.Raycaster(new THREE.Vector3(a,y+.14,b),new THREE.Vector3(0,-1,0))
   const hit=ray.intersectObjects(root.children,true)[0]
   assert.equal(hit?.object.name,'Trottoir Rinne drain',name)
   assert(Math.abs(hit.point.y-y-.012)<.0003,name)
 }
}
assert(arten.size===8&&strassen.size>=65&&roste>30&&laenge>1600&&absenkungen>=70)
assert(stufe<.079,'Zu hoher Absatz in der Einfahrt '+stufe)
console.log({abschnitte:walk.zufahrten.length,laenge,roste,absenkungen,stufe,hoechsteKante})
