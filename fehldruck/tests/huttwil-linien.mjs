import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {makeSurfaceIndex} from '../huttwil/landscape.js'
import {entranceSigns} from '../huttwil/fiechtenpaint.js'
import {siloZones,siloPriority,schwendeRows,mint} from '../huttwil/silopaint.js'
import {zebraAxes} from '../huttwil/roadpaint.js'
import {kerbHeight} from '../huttwil/crossings.js'
import {paintForecourts} from '../huttwil/roadpaint.js'
import {drawMarkings,layout,parkingSurfaces} from '../huttwil/markings.js'

const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain,buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
globalThis.fetch=fetchBefore
const {height,passable}=sidewalks(ways,terrain.height)
const floor=ground(buildings,height,passable)

// Auch die äusseren Buchstaben müssen auf dem zugehörigen Belag liegen.
// Bei der STOP-Linie an der Luzernstrasse lag die alte Vorlage teilweise
// auf dem Vorplatz. Breite und Höhe in der jeweiligen Fahrtrichtung messen.
let zeichen=0,baender=0,pfeile=0,warteLinien=0,dreiecke=0,busplatz=0
const nichts=()=>{}
function pruefeBelag(label,x,z,u,v,quer,laengs,art){
 for(let i=-16;i<=16;i++)for(let j=-6;j<=6;j++){
   const X=x-v*quer*i/16+u*laengs*j/6,Z=z+u*quer*i/16+v*laengs*j/6
   assert.equal(ways.cover(X,Z),art,label+' bei '+X+'/'+Z)
 }
}
layout({path:nichts,dashed:nichts,zebra:nichts,parking:nichts,warning:nichts,
 arrow([x,z],[a,b]){
   // Den Schaft und die beiden Flügel gemeinsam auf demselben Belag prüfen.
   // Ein Pfeil quer vom Parkplatz über den Randstein wäre sonst zulässig.
   const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len,art=ways.cover(x,z)
   assert.ok(['road','paved','yard','parking'].includes(art))
   pruefeBelag('Pfeilschaft',(x+a)/2,(z+b)/2,u,v,.085,len/2,art)
   for(let t=0;t<=48;t++)for(let j=-8;j<=8;j++){
     const d=2.35*t/48,q=.45*j*t/(8*48)
     assert.equal(ways.cover(a-u*d-v*q,b-v*d+u*q),art,'Pfeil bei '+a+'/'+b)
   }
   pfeile++
 },
 yieldLine([x,z],[a,b],anzahl){
   const len=Math.hypot(a-x,b-z),u=(a-x)/len,v=(b-z)/len
   const art=ways.cover((x+a)/2,(z+b)/2)
   assert.ok(art==='road'||art==='bus')
   if(art==='bus')busplatz++
   for(let i=0;i<anzahl;i++){
     const s=len*(i+.5)/anzahl
     for(let t=0;t<=16;t++)for(let j=-8;j<=8;j++){
       const d=s+.25*(1-t/16)*j/8,q=.64*t/16
       assert.equal(ways.cover(x+u*d-v*q,z+v*d+u*q),art,'Wartelinie bei '+x+'/'+z)
     }
     dreiecke++
   }
   warteLinien++
 },
 text(label,[x,z],[a,b],size,ink,width=size){
   const len=Math.hypot(a-x,b-z),breite=label==='30'?.356*size:((label.length-1)*.235+.19)*width
   const art=label==='BUS'?'bus':label==='LKW'?'parking':'road'
   pruefeBelag(label,x,z,(a-x)/len,(b-z)/len,breite,size*.5,art)
   zeichen++
 },
 stroke([x,z],[a,b],w,farbe){
   if(!(farbe===0x6599c8&&w>.6)&&w!==.38)return
   const len=Math.hypot(a-x,b-z)
   pruefeBelag('Querbalken',(x+a)/2,(z+b)/2,(z-b)/len,(a-x)/len,len/2,w/2,'road')
   baender++
 }
})
assert.equal(zeichen,154)
assert.equal(baender,55)
assert.equal(pfeile,20)
assert.equal(warteLinien,49)
assert.equal(busplatz,2)
console.log(pfeile,'Pfeile und',warteLinien,'Wartelinien mit',dreiecke,'Dreiecken')
console.log(zeichen,'Schriftzüge und',baender,'Querbalken auf dem vorgesehenen Belag')

// Die äusseren 18 cm jeder Bucht gehören zum Belag. Auch dort keine
// Schienen, Gebäude oder abgeschnittenen Fahrbahnen unter der Parkplatzfarbe.
const bare=makeSurfaceIndex(ways.layers.filter(a=>!(a.type==='parking'&&a.count)))
const areas=parkingSurfaces()
// Auch die 48 Reihen auf den Vorplätzen vollständig abtasten. Die
// gebogenen Einzelfelder um die Badi-Insel haben keine Rechteckmaske.
const courts=parkingSurfaces(paintForecourts)
assert.equal(courts.length,48)
assert.equal(courts.reduce((sum,r)=>sum+r.count,0),429)
const anchors=[
 ...courts.map(({rings:[p],count})=>[p[0],p[1],count]),
 [1175.44,67.61,1],[1326.11,-533.21,5],[-1026.24,-37.06,4],[-1027.53,-17.69,4],[-972.29,-42.29,3],
 [-993.92,-201.67,2],[-989.75,-193.21,2],[-1060.68,-454.68,2],
 [1416,19.48,18],[1402,6.02,6],[1366.16,-13.79,5],[1368.12,132.56,4],[1380.23,140.27,5],
 [-1064.21,.79,2],[-1256.83,-499.03,3],[-1242.88,-548.48,2],[-1354.41,9.14,7],
 [1527.63,-413.25,6],[1537.31,-408.2,6],[1545.52,-404.01,18],[1551.33,-408.42,2],
 [1591.75,-388.33,16],[1593.91,-353.38,13],[1505.83,-433.5,8],[1537.66,-396.6,19]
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
for(const {number,word,towards=word,post:[x,z]} of [...entranceSigns,...siloZones]){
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
assert.equal(signals.length,8)
for(const [x,z,dx,dz] of siloPriority){
 const m=signals.find(({position:p})=>Math.hypot(p.x-x,p.z-z)<.1)
 assert(m&&Math.sin(m.rotation.y)*dx+Math.cos(m.rotation.y)*dz>.9,'Signalrichtung '+x+'/'+z)
}
for(const m of signals){
 const {x,z}=m.position
 assert(floor.occupied(x,z,.01)&&ways.cover(x,z)!=='road')
}

// Höhe der fertig projizierten Farbe prüfen. Flächenbilanz am
// Fussgängerstreifen erkennt sowohl abgeschnittene als auch doppelte Striche.
const {rise}=kerbHeight()
const stripes=[[-1020.86,-208.25],[-1034.33,29.58]].map(([a,b])=>{
 const [x,z,u,v]=zebraAxes.find(([x,z])=>Math.hypot(x-a,z-b)<.05)
 assert(rise(x,z)<.02&&rise(u,v)<.02)
 const d=Math.hypot(u-x,v-z)
 return {x,z,d,c:(u-x)/d,s:(v-z)/d,yellow:[0,0,0,0,0]}
})

// Eigene Messfenster innerhalb der Parkplätze. Die Striche entlang
// der Ränder dürfen die Flächenmessung der Symbole nicht beeinflussen.
const symbols=[]
for(const [index,count,ink] of [[3,2,mint],[4,10,0xf4c636]]){
 const [[x,z],[u,v],[p,q],n]=schwendeRows[index]
 const f=.98/Math.hypot(p-x,q-z)
 for(let i=0;i<count;i++){
   const k=(i+.5)/n
   symbols.push({x:x+(u-x)*k+(p-x)*f,z:z+(v-z)*k+(q-z)*f,ink,area:0})
 }
}
let schoolArea=0,yieldArea=0
for(const m of root.children.filter(m=>m.name==='Strassenmarkierung')){
 const p=m.geometry.attributes.position.array,ink=m.material.color.getHex()
 for(let i=0;i<p.length;i+=9){
   const X=(p[i]+p[i+3]+p[i+6])/3,Z=(p[i+2]+p[i+5]+p[i+8])/3
   const Y=(p[i+1]+p[i+4]+p[i+7])/3
   assert(Math.abs(Y-height(X,Z)-.027)<.0161,'Farbabstand '+X+'/'+Z)
   const area=Math.abs((p[i+3]-p[i])*(p[i+8]-p[i+2])-(p[i+6]-p[i])*(p[i+5]-p[i+2]))/2
   for(const {x,z,d,c,s,yellow} of stripes){
     const t=(X-x)*c+(Z-z)*s,offset=(X-x)*s-(Z-z)*c
     if(Math.abs(offset)>1.251||t<-.251||t>d+.251)continue
     assert.equal(ways.cover(X,Z),'road')
     assert.equal(ink,0xf4c636)
     const k=Math.round(4*t/d)
     assert(Math.abs(k*d/4-t)<.251)
     yellow[k]+=area
   }
   if(X>1549&&X<1580&&Z< -393){
     for(const symbol of symbols){
       if(Math.hypot(X-symbol.x,Z-symbol.z)>.89)continue
       assert.equal(ways.cover(X,Z),'parking')
       assert.equal(ink,symbol.ink)
       symbol.area+=area
     }
   }
   if(X>1494.4&&X<1497.65&&Z> -441.8&&Z< -433.61){
     assert.equal(ways.cover(X,Z),'road')
     assert.equal(ink,0xeae6ce)
     yieldArea+=area
   }
   if(X> -1252&&X< -1245.7&&Z>135.64&&Z<140.1&&ink===0xc56454){
     assert.equal(ways.cover(X,Z),'road')
     schoolArea+=area
   }
 }
}
for(const {yellow} of stripes)for(const area of yellow)
 assert(Math.abs(area-1.25)<.002,'Gelbe Fläche '+area+' m²')
for(const {area} of symbols)assert(area>.34&&area<.46,'Fahrzeugschablone '+area+' m²')
assert(Math.abs(yieldArea-12*.5*.64/2)<.002,'Wartelinie Schwende '+yieldArea+' m²')
const outer=(1.57*4.07+2*4)/2
assert(Math.abs(schoolArea-outer*(1-.776**2))<.002,'Warndreieck Neuhausstrasse '+schoolArea+' m²')
console.log('Huttwil · Parkflächen, Schablonen, Signale, Bodenabstand und Querungen OK')
