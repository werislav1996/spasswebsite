// node fehldruck/tests/huttwil-hausanschluss.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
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
import {drawMarkings} from '../huttwil/markings.js'
import {landmarks} from '../huttwil/landmarks.js'
import {streetLife} from '../huttwil/streetlife.js'

import {athletics} from '../huttwil/sportsground.js'
import {addWalls,prepareGardens} from '../huttwil/gardens.js'
import {gardenSeats} from '../huttwil/courts.js'
import {hofdetails} from '../huttwil/hofdetails.js'
import {strassenrand} from '../huttwil/strassenrand.js'
import {grundstuecke} from '../huttwil/grundstuecke.js'
import {streets,streetSigns,homeVisits} from '../huttwil/streets.js'
import {vorplatzautos} from '../huttwil/vorplatzautos.js'
import {hausgarten} from '../huttwil/hausgarten.js'
import {strassenleben} from '../huttwil/strassenleben.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=original})
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)
const noop=()=>{}
const kit=new Proxy({begin:()=>new THREE.Group(),stamp:()=>[0,0,1,1]},{get:(obj,key)=>obj[key]??noop})
const model={buildings,trees,ways,ground:floor,height:paths.height,kit,
 THREE,root:new THREE.Group(),material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
waterways(model)
uferleben(model)
drawHouses(model)
drawMarkings(model)
landmarks(model)
streetLife(model)
athletics(model)
addWalls(model)
gardenSeats(model)
prepareGardens(model)
hofdetails(model)
const guide=streets(ways,floor,paths.height)
streetSigns(model,guide.list)
strassenrand(model)
grundstuecke(model)
const homes=homeVisits(model)
vorplatzautos(model,homes)
strassenleben(model,guide,homes)
hausgarten(model,guide,homes)

// Sollwege ab der Schwelle in Fassadenkoordinaten. Auch nach dem
// Verteilen der Gärten, Schilder und Fahrzeuge muss die ganze Strecke frei sein.
const zugang=new Map([
 [1440947,[[0,.41],[0,2.5]]],
 [1440980,[[0,.43],[0,6.94]]],
 [1441087,[[0,.48],[0,6.12]]],
 [1441122,[[0,.45],[0,.76],[4.53,.76],[4.53,-.237]]],
 [1441287,[[0,.43],[0,.81],[4.72,.81],[4.72,-1.003]]],
 [1441340,[[0,.47],[0,4.03]]],
 [1441343,[[0,.45],[0,2.19],[5.43,2.19]]],
 [1441642,[[0,.46],[0,2.42],[-2.247,2.42]]],
 [1441649,[[0,.44],[0,3.895]]],
 [1441766,[[0,.41],[0,1.41]]],
 [9017486,[[0,.46],[0,7.24],[2.69,7.24],[2.69,9.24]]],
 [191632886,[[0,.449],[0,.778],[3.29,.778],[3.29,3.34]]],
 [502116493,[[0,.41],[0,4.72]]]
])
const ziele=[...homes.values()].flat()
const treppen=new Map([[1440980,13],[1441122,-12],[1441287,-3],[9017486,16]])
let gefunden=0,proben=0,stufen=0,maxStufe=0
assert.ok(model.numbers.size>=964)
for(const [{street,nr},{id,x,z,dx,dz}] of model.numbers){
 const name=street+' '+nr
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 assert.notEqual(ways.cover(...at(0,.55)),'garden',name+' direkt vor der Tür')
 if(!zugang.has(id))continue
 const bild=ziele.find(s=>s.name===name)?.site
 assert.ok(bild&&floor.valid(bild.x,bild.z),name+' Hausansicht')
 assert.ok(Math.abs(bild.pitch)<.5,name+' Blickwinkel')
 gefunden++
 const weg=zugang.get(id),treppe=treppen.get(id)
 // Der Handlauf muss auch für den Spieler ein Hindernis sein.
 if(treppe>0)assert.ok(floor.occupied(...at(.79,2)),name)
 if(treppe<0)assert.ok(floor.occupied(...at(1.54,1.46)),name)
 if(id===502116493)for(let tor=-2;tor<=2;tor++){
   for(const q of [-1,0,1])for(const v of [.38,.85,1.26])
     assert.notEqual(ways.cover(...at(tor*2.89+q,v)),'garden',name+' Tor '+(tor+3))
 }
 for(const richtung of [1,-1]){
   const route=richtung===1?weg:weg.slice().reverse()
   const [X,Z]=at(...route[0]),p={x:X,z:Z}
   assert.ok(floor.valid(X,Z),name+' Start')
   let tritte=0
   for(let j=1;j<route.length;j++){
     const [a,b]=at(...route[j-1]),[c,d]=at(...route[j])
     const n=Math.ceil(Math.hypot(c-a,d-b)/.05)
     for(let i=1;i<=n;i++){
       const x=a+(c-a)*i/n,z=b+(d-b)*i/n,h=floor.stand(p)
       floor.walk(p,x-p.x,z-p.z)
       const ort=name+' bei '+x.toFixed(2)+' / '+z.toFixed(2)
       assert.ok(Math.hypot(p.x-x,p.z-z)<.001,ort+' gesperrt')
       const grund=ways.cover(x,z)
       assert.ok(grund&&grund!=='garden',ort+' Belagslücke')
       // Auch ein leicht versetzter Schritt muss mit dem Spielerradius
       // an den Pfosten vorbeikommen, ohne in den Rasen zu treten.
       for(const seitlich of [-.11,.11]){
         const X=x+(b-d)*seitlich/Math.hypot(c-a,d-b)
         const Z=z+(c-a)*seitlich/Math.hypot(c-a,d-b)
         assert.ok(floor.valid(X,Z)&&ways.cover(X,Z)!=='garden',ort+' Wegrand')
       }
       const sprung=floor.stand(p)-h
       assert.ok(Math.abs(sprung)<.201,ort+' Absatz '+sprung.toFixed(3))
       if(treppe&&sprung*richtung*Math.sign(treppe)>.14)tritte++
       maxStufe=Math.max(maxStufe,Math.abs(sprung))
       proben++
     }
   }
   if(treppe){
     assert.equal(tritte,Math.abs(treppe),name+' Stufen')
     if(richtung===1)stufen+=tritte
   }
 }
}
assert.equal(gefunden,zugang.size)
console.log({nummern:model.numbers.size,gefunden,stufen,proben,maxStufe})
