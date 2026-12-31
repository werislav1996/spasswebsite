import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {ground} from '../huttwil/ground.js'
import {streets} from '../huttwil/streets.js'
import {standorte} from '../huttwil/standorte.js'
import {hangdach} from '../huttwil/tscharandi.js'
import {traufkanten} from '../huttwil/eaves.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain,buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
 .finally(()=>{globalThis.fetch=original})
const {height,passable}=sidewalks(ways,terrain.height)
const floor=ground(buildings,height,passable),boxen=[]
const model={ground:floor,ways,height,kit:{box:(...p)=>boxen.push(p)}}
function proben(){
 const guide=streets(ways,floor,height)
 return guide.list.filter(s=>['Tscharandistrasse','Krummackerweg','Bergstrasse'].includes(s.name))
   .flatMap(s=>standorte(model,guide,s))
}
const vorher=proben()
assert.equal(vorher.length,15)
const {roofs}=buildings.find(b=>b.id===1441970)
const kanten=traufkanten(roofs)
assert.ok(kanten.some(([[x,y,z]])=>Math.abs(y-16.04)<.001))
hangdach(model,new Float32Array())
assert.equal(boxen.length,0)
hangdach(model,roofs)
assert.deepEqual(proben(),vorher)

let stuetzen=0
for(const [x,y,z,w,h,d,c,art,k,a] of boxen){
 assert.ok([x,y,z,w,h,d,c,art,k,a].every(Number.isFinite))
 assert.ok(w>0&&d>0&&h>0)
 assert.ok(y+h/2<16.26)
 if(h<.4)continue
 assert.ok(floor.occupied(x,z))
 if(w===.285){
   stuetzen++
   assert.ok(y+h/2>15.68&&y+h/2<16.04)
   continue
 }
 for(let t=-.5;t<.51;t+=.0625)for(let s of [-.5,.5]){
   const u=x+Math.cos(a)*w*t+Math.sin(a)*d*s
   const v=z-Math.sin(a)*w*t+Math.cos(a)*d*s
   assert.ok(y-h/2<=height(u,v),[u,v,'über Terrain'])
 }
}
assert.equal(stuetzen,7)
// Beide Richtungen auf der gepflasterten Zufahrt und der freie Weg
// unter der westlichen Stirnseite zwischen Pfeilern und Wand.
for(let v of [1,-1]){
 const q={x:757,z:-116.1}
 if(v<0)q.x+=6
 floor.walk(q,6*v,0)
 assert.ok(Math.abs(q.x-(v<0?757:763))<.01)
}
for(let x=757.4;x<=759.5;x+=.17){
 const q={x,z:-116.1}
 floor.walk(q,0,3.17)
 assert.ok(Math.abs(q.z+112.93)<.01,x)
}
console.log('Tscharandistrasse',stuetzen,'Stützen, freie Einfahrt,',vorher.length,'Standorte unverändert')
