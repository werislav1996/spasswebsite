// node fehldruck/tests/huttwil-wegprofil.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {ground} from '../huttwil/ground.js'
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
// In Version 21 kamen auf zwölf Wegachsen noch 25 Längsschritte
// über 21 cm vor. Auch dort bis auf das sichtbare Dreieck messen.
const steil=[
 [-392.6768,1527.9327],[-2446.69,650.0729],[-2446.2175,649.979],[1474.042,1872.452],
 [1475.12,1870.41],[2337.3938,2693.0179],[2342.6792,2689],[50.5267,1283.0906],
 [44.58,1287.0017],[29.414,1297.0793],[-422.8513,-504.5056],[1531.0933,1750.665],
 [2765.0967,-2372.499],[2769.9933,-2376.7429],[2744.985,-2345.7775],[2744.78,-2345.365],
 [2740.8467,-2336.5183],[2090.4225,-1633.0925],[2089.4075,-1632.135],[-2180.8526,-1588.208],
 [-1862.6575,-1128.345],[-1863.0838,-1128.3375],[-1864.3625,-1128.28],
 [-1864.7888,-1128.255],[-1866.883,-1128.094]
]
const alle=orte.concat(steil)
const root=new THREE.Group(),material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
// Auch die modellierten Setzstufen und hölzernen Einfassungen
// in die Sichtprüfung aufnehmen. Nur der Druckatlas braucht kein Bild.
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const {druckbogen}=await import('../druckbogen.js')
const kit=druckbogen(root,()=>'')
const floor=ground([],walk.height,walk.passable)
const model={THREE,root,material,ways,ground:floor,kit,height:walk.base,distance:6}
const boden=drawTerrain(model),auflagen=walk.draw(model)
kit.finish()
root.updateMatrixWorld(true)
const senkrecht=new THREE.Vector3(0,-1,0)
let laengsmax=0,treffer=0,abweichung=0,maximum=0,zahl=0,altmax=0,laengs=0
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
 for(const ort of alle){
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
   const h=Math.abs(walk.height(a+.19*dx,b+.19*dz)-walk.height(a-.19*dx,b-.19*dz))
   laengsmax=Math.max(laengsmax,h)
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
 // Rasterwechsel der beiden Fusspositionen zusätzlich zu den
 // seitlichen Rändern prüfen. Die Winkel sind nicht identisch.
 for(const [a0,b0] of [[u,v],[.19*dx,.19*dz]])for(const d of [-1,1]){
   const a=x+d*a0,b=z+d*b0
   schnitte(a,dx);schnitte(b,dz);schnitte(a-b,dx-dz)
 }
}
console.log({orte:gefunden.size,treffer,abweichung,altmax,laengs,zahl,maximum,laengsmax})
assert.equal(gefunden.size,alle.length)
assert.equal(treffer,alle.length*5)
assert(zahl>470000)
assert(altmax<=.13&&maximum<=.13,'Querprofil über 13 cm auf 84 cm Breite')
assert(laengs<=.21,'Einzelschritt an der korrigierten Stelle zu hoch')

assert(laengsmax<=.21,'Längsprofil über 21 cm auf einen 38-cm-Schritt')

// Die gekrümmten Setzstufen sind zusätzliche Höhenwechsel zwischen
// den Geländedreiecken. Geometrie, Stufenecken und beide Gehrichtungen.
let tritte=0,schritt=0,quer=0
assert.equal(model.bergpfade.length,4)
for(const {at,stufen,len} of model.bergpfade){
 boden(...at(len*.5));auflagen(...at(len*.5))
 for(const [i,{s,y,r}] of stufen.entries()){
   const naechste=stufen[i+1]?.s??len
   assert(naechste-s>.38)
   if(i)assert(y>stufen[i-1].y&&y-stufen[i-1].y<=.2)
   for(const t of [-.409,0,.409]){
     const [x,z]=at((s+naechste)*.5,t)
     assert(Math.abs(sichtbar(x,z)-y)<.003,'Setzstufe bei '+x+'/'+z)
   }
   assert(Math.abs(Math.hypot(r[0]-r[2],r[1]-r[3])-1.02)<.001)
   for(const t of [-.42,0,.42])assert(Math.abs(walk.height(...at(s,t))-y)<.002)
   tritte++
 }
 for(let s=-.6;s<len+.6;s+=.005){
   const step=Math.abs(walk.height(...at(s-.19))-walk.height(...at(s+.19)))
   const delta=Math.abs(walk.height(...at(s,-.42))-walk.height(...at(s,.42)))
   schritt=Math.max(schritt,step)
   quer=Math.max(quer,delta)
 }
 for(const [a,b] of [[-.5,len+.5],[len+.5,-.5]]){
   const [x,z]=at(a),person={x,z}
   const n=Math.ceil((len+1)/.093)
   for(let i=1;i<=n;i++){
     const [u,v]=at(a+(b-a)*i/n)
     floor.walk(person,u-person.x,v-person.z)
     assert(Math.hypot(person.x-u,person.z-v)<.003,'Waldpfad versperrt bei '+u+'/'+v)
   }
 }
}
console.log({tritte,schritt,quer,treffer,abweichung})
assert.equal(tritte,132)
assert(schritt<=.21&&quer<=.13)
