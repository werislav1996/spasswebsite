// node fehldruck/tests/huttwil-fassaden.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {waterways} from '../huttwil/water.js'
import {uferleben} from '../huttwil/uferleben.js'
import {drawHouses} from '../huttwil/houses.js'
import {roofLimit} from '../huttwil/eaves.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=original})
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)

const noop=()=>{}
let simse=0,stuerze=0
const kit=new Proxy({begin:()=>new THREE.Group(),stamp:()=>[0,0,1,1],
 box(x,y,z,w,h,d){
   if(h===.098&&d===.277)simse++
   if(h===.129&&d===.186)stuerze++
 }},
 {get:(obj,key)=>obj[key]??noop})
const model={buildings,trees,ways,ground:floor,height:paths.height,kit,
 THREE,root:new THREE.Group(),material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
waterways(model)
uferleben(model)
drawHouses(model)
const {haeuser,fenster,tore,bauteile,glas=[],abschluesse=[]}=model.fassaden
const roofs=new Map(buildings.map(b=>[b.id,b.roofs]))
const belegt=new Map(haeuser.map(h=>[h.id,h]))
const anzahl=(a,feld)=>new Set(a.map(p=>p[feld])).size
assert.equal(belegt.size,431)
assert.equal(haeuser.filter(h=>!h.neben).length,78)
assert.equal(haeuser.filter(h=>h.etagen).length,28)
assert.equal(anzahl(haeuser,'art'),9)
assert(anzahl(haeuser,'ton')>180)
assert(haeuser.every(p=>ways.land.addresses.has(p.id)&&roofs.has(p.id)))
assert.equal(anzahl(fenster,'id'),78)
assert(fenster.filter(f=>f.motiv==='Klappläden').length>360)
assert(fenster.filter(f=>f.motiv==='Raffstore').length>550)
assert(simse>=fenster.length)
for(const f of fenster){
 const h=belegt.get(f.id)
 assert.equal(f.profil,h.art)
 assert(!h.neben&&f.reihe>=0&&f.reihe<(h.etagen??5),String(f.id))
}
assert(bauteile.length>=25)
assert(tore.length>=220&&stuerze>=tore.length)
assert.equal(anzahl(tore,'id'),tore.length)
assert.equal(anzahl(tore,'typ'),6)
assert(anzahl(tore,'farbe')>20)
const garagen=tore.filter(t=>t.auto)
assert(garagen.length>=14)
for(const t of tore){
 assert(belegt.get(t.id).neben)
 if(!t.auto)continue
 assert(t.b>2.61)
 for(const u of [-.5,0,.5])for(const d of [1,2.09,3.41]){
   const a=(t.b-.31)*u,x=t.x+t.dx*a-t.dz*d,z=t.z+t.dz*a+t.dx*d
   assert(['paved','yard','road','parking'].includes(ways.cover(x,z)),String(t.id))
 }
}

// Unabhängiges Punktraster über die ganze Öffnung einschliesslich
// der äusseren Kante. Auch schräg auskragende Dächer berücksichtigen.
let proben=0
for(const s of [...fenster,...tore,...bauteile,...glas]){
 const dach=roofs.get(s.id)
 assert(Number.isFinite(s.oberkante+s.x+s.z+s.b+s.tiefe)&&s.b>0&&s.tiefe>0)
 assert(Math.abs(Math.hypot(s.dx,s.dz)-1)<.0001)
 const n=Math.ceil(s.b/.088)
 for(let i=0;i<=n;i++){
   const a=s.b*(i/n-.5)
   for(const d of [.01,.054,.096,s.tiefe*.55,s.tiefe*.83,s.tiefe]){
     const x=s.x+s.dx*a-s.dz*d,z=s.z+s.dz*a+s.dx*d
     const k=roofLimit(dach,x,z)
     assert(s.oberkante<=k,'Dach bei '+s.id+' an '+x+', '+z)
     proben++
   }
 }
}
console.log('Huttwil · Fassaden',{haeuser:belegt.size,fenster:fenster.length,
 giebel:bauteile.length,nebengebaeude:tore.length,garagen:garagen.length,proben})
const sockel=abschluesse.filter(a=>a.anzahl)
const rinnen=abschluesse.filter(a=>a.rinnen)
assert(anzahl(sockel,'id')>=260&&rinnen.length>=95)
console.log('Glasfelder',glas.map(g=>g.n),'Sockel',sockel.length,anzahl(sockel,'id'),'Rinnen',rinnen.length,
 'Raffstoren',fenster.filter(f=>f.motiv==='Raffstore').length)
assert.deepEqual(glas.map(s=>s.id).sort(),[191133195,191133350])
for(const g of glas){
 assert(g.n>=4&&g.oberkante-g.unten>6)
 for(const f of fenster.filter(f=>f.id===g.id))
   assert(Math.hypot(f.x-g.x,f.z-g.z)>(f.b+g.b)/2,'Blindes Fenster im Treppenhaus')
}
