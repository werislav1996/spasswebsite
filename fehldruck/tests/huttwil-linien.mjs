import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {makeSurfaceIndex} from '../huttwil/landscape.js'
import {entranceSigns} from '../huttwil/fiechtenpaint.js'
import {zebraAxes} from '../huttwil/roadpaint.js'
import {kerbHeight} from '../huttwil/crossings.js'
import {drawMarkings,parkingSurfaces} from '../huttwil/markings.js'

const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain,buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
globalThis.fetch=fetchBefore
const {height,passable}=sidewalks(ways,terrain.height)
const floor=ground(buildings,height,passable)

// Die äusseren 18 cm jeder Bucht gehören zum Belag. Auch dort keine
// Schienen, Gebäude oder abgeschnittenen Fahrbahnen unter der Parkplatzfarbe.
const bare=makeSurfaceIndex(ways.layers.filter(a=>!(a.type==='parking'&&a.count)))
const areas=parkingSurfaces()
const anchors=[
 [1175.44,67.61,1],[1326.11,-533.21,5],[-1026.24,-37.06,4],[-1027.53,-17.69,4],[-972.29,-42.29,3],
 [-993.92,-201.67,2],[-989.75,-193.21,2],[-1060.68,-454.68,2],
 [1416,19.48,18],[1402,6.02,6],[1366.16,-13.79,5],[1368.12,132.56,4],[1380.23,140.27,5]
]
for(const [x,z,count] of anchors){
 const row=areas.find(({rings:[p]})=>p.some((u,i)=>!(i%2)&&Math.hypot(u-x,p[i+1]-z)<.75))
 assert.equal(row?.count,count,'Anzahl Parkfelder bei '+x+'/'+z)
 const [p]=row.rings
 for(let i=0;i<=30;i++)for(let j=0;j<=30;j++){
   const at=q=>p[q]+(p[q+2]-p[q])*i/30+(p[q+6]-p[q])*j/30
   const u=at(0),v=at(1)
   assert(!floor.occupied(u,v,.015),'Parkfläche am Gebäude '+u+'/'+v)
   assert(!['road','walk','island','rail'].includes(bare(u,v)),'Bucht auf Verkehrsfläche '+u+'/'+v)
 }
}

// Reale Dreiecke ohne GPU. Die Bildtafel und die Mastkollision müssen
// zum selben Standort gehören. Die Eintrittsseite zeigt gegen die Fahrt.
const faces=[],root=new THREE.Group()
const kit={box(){},cyl(){},wire(){},stamp:name=>name,poster:(...p)=>faces.push(p)}
drawMarkings({THREE,root,ways,height,ground:floor,kit,material:color=>new THREE.MeshBasicMaterial({color})})
for(const {number,word,towards=word,post:[x,z]} of entranceSigns){
 const pair=faces.filter(([,u,,v])=>Math.hypot(x-u,z-v)<.05)
 assert.equal(pair.length,2,'Tafel '+x+'/'+z)
 const [[,,,,,,back],[name,,,,,,front]]=pair
 assert.equal(name,'Tempo-30-Zone')
 assert(Math.abs(Math.abs(front-back)-Math.PI)<1e-5)
 assert((number[0]-towards[0])*Math.sin(front)+(number[1]-towards[1])*Math.cos(front)>0)
 assert.equal(ways.cover(...number),'road')
 assert(floor.occupied(x,z,.01)&&ways.cover(x,z)!=='road')
}
const signals=root.children.filter(m=>m.name==='Kein Vortritt'&&m.scale.z>=.04)
assert.equal(signals.length,3)
for(const m of signals){
 const {x,z}=m.position
 assert(floor.occupied(x,z,.01)&&ways.cover(x,z)!=='road')
}

// Höhe der fertig projizierten Farbe prüfen. Flächenbilanz am
// Fussgängerstreifen erkennt sowohl abgeschnittene als auch doppelte Striche.
const [x,z,u,v]=zebraAxes.find(([x,z])=>Math.hypot(x+1020.86,z+208.25)<.05)
const {rise}=kerbHeight()
assert(rise(x,z)<.02&&rise(u,v)<.02)
const d=Math.hypot(u-x,v-z),c=(u-x)/d,s=(v-z)/d
const yellow=[0,0,0,0,0]
for(const m of root.children.filter(m=>m.name==='Strassenmarkierung')){
 const p=m.geometry.attributes.position.array
 for(let i=0;i<p.length;i+=9){
   const X=(p[i]+p[i+3]+p[i+6])/3,Z=(p[i+2]+p[i+5]+p[i+8])/3
   const Y=(p[i+1]+p[i+4]+p[i+7])/3
   assert(Math.abs(Y-height(X,Z)-.027)<.0161,'Farbabstand '+X+'/'+Z)
   const t=(X-x)*c+(Z-z)*s,offset=(X-x)*s-(Z-z)*c
   if(Math.abs(offset)>1.251||t<-.251||t>d+.251)continue
   assert.equal(ways.cover(X,Z),'road')
   assert.equal(m.material.color.getHex(),0xf4c636)
   const k=Math.round(4*t/d)
   assert(Math.abs(k*d/4-t)<.251)
   yellow[k]+=Math.abs((p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+6]-p[i])*(p[i+5]-p[i+2]))/2
 }
}
for(const area of yellow)assert(Math.abs(area-1.25)<.002,'Gelbe Fläche '+area+' m²')
console.log('Huttwil · Parkflächen, Signale, Bodenabstand und Fiechtenstrasse OK')
