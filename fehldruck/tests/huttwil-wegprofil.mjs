// node fehldruck/tests/huttwil-wegprofil.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain,drawTerrain} from '../huttwil/terrain.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},ways]=await Promise.all([loadTerrain(),loadWays()]).finally(()=>{globalThis.fetch=original})
const walk=sidewalks(ways,height)

// An diesen 21 Messorten aus dem Halbmeterraster lag die Querneigung
// in Version 19 über 13 cm. Die Orientierung kommt von der Wegachse.
const orte=[
 [-1308.224,1272.772],[-1307.981,1272.419],[-1307.737,1272.066],[-1304.302,1267.110],
 [1135.304,1675.919],[1316.816,435.745],[156.082,1208.509],[155.681,1208.687],
 [-1950.823,941.585],[-2073.308,582.874],[-2073.719,583.092],[-2079.219,585.613],
 [-1972.047,363.984],[1804.045,-1570.545],[2737.088,-2325.745],[2736.938,-2325.319],
 [-1819.766,-1104.263],[-1820.111,-1104.553],[-1820.456,-1104.843],
 [-2859.527,814.108],[-2859.643,813.701]
]
const root=new THREE.Group(),material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const model={THREE,root,material,ways,height:walk.base,distance:6}
const boden=drawTerrain(model),auflagen=walk.draw(model)
const senkrecht=new THREE.Vector3(0,-1,0)
let treffer=0,abweichung=0,maximum=0,zahl=0,altmax=0,laengs=0
function sichtbar(x,z){
 const soll=walk.height(x,z)
 const ray=new THREE.Raycaster(new THREE.Vector3(x,soll+1,z),senkrecht)
 const hit=ray.intersectObjects(root.children,true)[0]
 assert(hit,'Fehlender Boden bei '+x+' / '+z)
 const dist=Math.abs(hit.point.y-soll)
 assert(dist<.003,'Abweichende Gehhöhe bei '+x+' / '+z+' auf '+hit.object.name+' um '+dist)
 abweichung=Math.max(abweichung,dist)
 treffer++
 return hit.point.y
}
// Beim letzten Rasterdreieck westlich von x=0 kann die Differenz zum
// Kachelursprung auf 32 runden. Auch dort darf keine Stufe entstehen.
for(let z=1218;z<1223;z+=.125){
 const rand=walk.base(0,z)
 for(const x of [-1e-7,-Number.EPSILON,Number.EPSILON,1e-7]){
   assert(Math.abs(walk.base(x,z)-rand)<.00001,'Geländenaht bei x=0 auf Höhe '+z)
 }
}

const gefunden=new Set()
for(const {pieces} of ways.trails.values())for(const {x,z,dx,dz,len} of pieces){
 const u=.42*dz,v=-.42*dx
 for(const ort of orte){
   if(Math.abs(x-ort[0])>len+.01||Math.abs(z-ort[1])>len+.01)continue
   const t=(ort[0]-x)*dx+(ort[1]-z)*dz
   const a=x+t*dx,b=z+t*dz
   if(t<-.001||t>len+.001||Math.hypot(a-ort[0],b-ort[1])>.001)continue
   if(gefunden.has(ort))continue
   gefunden.add(ort)
   boden(a,b);auflagen(a,b)
   const q=Math.abs(sichtbar(a+u,b+v)-sichtbar(a-u,b-v))
   altmax=Math.max(altmax,q)
   sichtbar(a,b)
   const l=Math.abs(sichtbar(a+.19*dx,b+.19*dz)-sichtbar(a-.19*dx,b-.19*dz))
   laengs=Math.max(laengs,l)
 }
 // Zwischen zwei Dreiecksgrenzen ist die Differenz der beiden
 // Geländehöhen linear. Alle Knicke beider Spuren im 1-m-Nahgitter
 // prüfen, auch die NW–SO-Diagonalen und beide Tangenten am Scheitel.
 function pruefe(s){
   const a=x+dx*s,b=z+dz*s
   const q=Math.abs(walk.height(a+u,b+v)-walk.height(a-u,b-v))
   maximum=Math.max(maximum,q)
   zahl++
 }
 function schnitte(start,r){
   if(!r)return
   const ende=start+r*len
   for(let i=Math.ceil(Math.min(start,ende));i<Math.max(start,ende);i++){
     const s=(i-start)/r
     if(s>1e-7&&s<len-1e-7)pruefe(s)
   }
 }
 pruefe(0);pruefe(len)
 for(const d of [-1,1]){
   const a=x+d*u,b=z+d*v
   schnitte(a,dx);schnitte(b,dz);schnitte(a-b,dx-dz)
 }
}
console.log({orte:gefunden.size,treffer,abweichung,altmax,laengs,zahl,maximum})
assert.equal(gefunden.size,orte.length)
assert.equal(treffer,orte.length*5)
assert(zahl>250000)
assert(altmax<=.13&&maximum<=.13,'Querprofil über 13 cm auf 84 cm Breite')
assert(laengs<=.21,'Einzelschritt an der korrigierten Stelle zu hoch')
