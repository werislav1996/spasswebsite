import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {churchPoint,hotelPoint,hotelFloor,cornerPoint} from '../huttwil/sidewalks.js'
import {bridgeRails} from '../huttwil/crossings.js'

const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},ways]=await Promise.all([loadTerrain(),loadWays()])
globalThis.fetch=fetchBefore
const walk=sidewalks(ways,height)
const lift=(x,z)=>walk.height(x,z)-walk.base(x,z)
const root=new THREE.Group()
const material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const update=walk.draw({root,material,THREE})
const vertical=new THREE.Vector3(0,-1,0)
function check(x,z,tolerance=.025){
  const ray=new THREE.Raycaster(new THREE.Vector3(x,100,z),vertical)
  const hit=ray.intersectObjects(root.children,true)[0]
  assert(hit,'Fehlende Oberfläche bei '+x+'/'+z)
  assert(Math.abs(hit.point.y-walk.height(x,z))<tolerance,'Gehhöhe ungleich 3D-Fläche bei '+x+'/'+z)
  return hit.object.name
}

update(-345,-217)
assert.equal(lift(-350,-220),0)
assert(lift(-340,-213)>.09,'Erhöhtes Trottoir')
assert(lift(-351,-215)>.01&&lift(-351,-215)<.03,'Abgesenkter Fussgängerstreifen')
for(const [x,z] of [[-351,-215],[-340,-213],[-349.7,-226],[-359,-222.2]])check(x,z)
const floor=ground([],walk.height)
const person={x:-351,z:-214.5}
floor.walk(person,2,-12)
assert(Math.abs(person.z+226.5)<.001,'Querung am Bahnhof')

// Der Platz vor Bahnhofstrasse 42 schliesst ohne die frühere Rampe an.
assert(walk.base(-309,-224)<-.85)
for(let x=-317;x<-307;x+=.25){
 assert(Math.abs(walk.base(x,-224)-walk.base(x+.25,-224))<.05)
}
// Die blauen Parkplätze lagen vorher auf dem erhöhten Trottoir.
update(-198,-194)
for(const [x,z] of [[-198,-194],[-195,-193.3],[-192,-193]]){
 assert.equal(ways.cover(x,z),'parking')
 assert.equal(lift(x,z),0)
}
update(-130,-190)
// Vom Laden bis zum Trottoir an der Bahnhofstrasse muss derselbe Belag
// erhalten bleiben. Früher lag dort ein Grünstreifen vor der Auslage.
for(let z=-191;z<-186;z+=.4){
  assert(lift(-116,z)>.09)
  check(-116,z)
}

update(150,-170)
// Der Zugang in der Westfassade und die Vorstufe der Marktgasse sind
// waagrecht. Auf der Strasse davor soll es keine Geländesprünge geben.
for(const [x,z] of [[138,-169.9],[143,-168.4],[151,-165.6],[130.6,-166.5]]){
  assert.equal(walk.height(x,z),6.47)
  check(x,z)
}
let last=walk.height(133,-174.9)
for(let x=133;x<154;x+=.2){
  const z=-174.9+(x-133)*.366,y=walk.height(x,z)
  assert(Math.abs(y-last)<.04)
  assert(lift(x,z)>.08)
  last=y
  if(Math.abs(x-Math.round(x))<.00001)check(x,z)
}
const p={x:133.49-.9397*3.7+.342,z:-170.92-.342*3.7-.9397}
const target={x:p.x+.9397*3.2,z:p.z+.342*3.2}
floor.walk(p,.9397*3.2,.342*3.2)
assert(Math.hypot(p.x-target.x,p.z-target.z)<.01,'Aufgang zum Stadthaus')
assert.equal(walk.height(p.x,p.z),6.47)

// Die Hotelstufen dürfen das Quergefälle des Trottoirs nicht verziehen.
for(let i=0;i<22;i++){
 const y=walk.height(...hotelPoint(i,2.65))
 assert(Math.abs(y-walk.height(...hotelPoint(i,3.45)))<.065,'Quergefälle beim Hotel')
}
for(let j=0;j<5;j++){
 const [x,z]=hotelPoint(2.51,1.165+j*.29)
 assert(Math.abs(walk.height(x,z)-(hotelFloor-.158*j))<.002)
 check(x,z)
}
update(210,-158)
for(const [v,y] of [[1.5,7.419],[1.95,7.271],[2.25,7.124]]){
  const point=hotelPoint(27,v)
  assert.equal(walk.height(...point),y)
  check(...point)
}
for(const v of [1.9,2.23])check(133.49+.9397*30+.342*v,-170.92+.342*30-.9397*v)
for(let i=0;i<4;i++){
  const d=-1.595-.35*i
  for(const point of [cornerPoint(d,4),cornerPoint(4.52,d)]){
    assert(Math.abs(walk.height(...point)-(8.365-.153*(i+1)))<.002,'Ecktreppe Marktgasse 12')
    check(...point)
  }
}
for(const point of [cornerPoint(-.92,4),cornerPoint(4.52,-.91)]){
  assert.equal(walk.height(...point),8.365)
  check(...point)
}
for(const u of [1.25,26.42]){
  let y=walk.height(...churchPoint(u,-.17))
  for(let i=0;i<=8;i++){
    const [x,z]=churchPoint(u,(i+.5)*.345),h=walk.height(x,z)
    assert(h-y>.08&&h-y<.215,'Absatz am Kirchhof')
    check(x,z)
    y=h
  }
  assert.equal(y,8.84)
}
for(const group of root.children)for(const mesh of group.children)
  assert(mesh.geometry.attributes.position.array.every(Number.isFinite))

// Oberdorfstrasse, Hofmattstrasse und ihre Zufahrten. Die Gehprobe
// trifft auch zwischen zwei Rasterpunkten die Neigung der Absenkung.
update(195,-42)
// Von der Friedhofweg-Einfahrt Richtung Schule. Die höhere Hausparzelle
// schlug hier mit bis zu 47 cm Höhenunterschied quer zum Trottoir durch.
for(let i=1;i<23;i++){
  const x=236.96-17.41*i/24,z=-77.51+16.16*i/24
  const profile=t=>walk.base(x+.6803*t,z+.7329*t)
  assert(Math.abs(profile(1.42)-profile(0))<.055,'Quergefälle Oberdorfstrasse')
  if(i%6===0)check(x+.68,z+.733,.0001)
}
assert(lift(195,-42.7)<.025&&lift(195,-42.7)>.01)
assert(lift(196.68,15.27)>.08)
check(196.68,15.27,.0001)
update(52,-93)
assert.equal(ways.cover(52.08,-94.12),'yard')
assert(lift(51.84,-92.54)>.025&&lift(51.84,-92.54)<.045)
assert(lift(52.02,-93.75)>.01&&lift(52.02,-93.75)<.03)
for(const [x,z] of [[51.84,-92.54],[51.92,-93.06],[51.98,-93.45],[52.02,-93.75]])check(x,z,.0001)

// Bei diesen gemeinsamen Flächenkanten weicht der separate Linienexport
// um 1 cm ab. Der fehlende Randstein hinterliess früher lange Lücken.
for(const [x,z] of [[-261.66,-122.42],[-623.38,-94.52],[670.79,-134.52]]){
  update(x,z)
  assert.equal(ways.cover(x,z),'walk')
  assert.equal(check(x,z),'Trottoir walk lip')
}

// Auf den Brücken stimmen Fahrbahn und Gehweg mit dem Längsprofil der
// Oberflächenpunkte überein. Kein Sprung bis auf die Bachsohle.
for(const [x,z,dx,dz,y] of [
  [291.2,-201,.0642,-.9979,.74],[-36.5,-338.1,-.1956,.9807,-6.45],
  [-722.7,-505.2,.4234,-.9059,-18.56],[704.7,7.8,-.5092,.8607,7.36],
  [-1436.6,-1138.1,-.6411,-.7674,-38.40],[-1678.9,505.7,.52,.8541,2.01]
]){
  assert(Math.abs(walk.base(x,z)-y)<.05)
  const profile=t=>walk.base(x+dx*t,z+dz*t)
  for(let t=-10;t<10;t+=.25)assert(Math.abs(profile(t)-profile(t+.25))<.055)
}
update(-33,-338)
assert(lift(-33,-338)>.09)
check(-33,-338,.0001)
const kit={wire(...args){assert(args.slice(0,7).every(Number.isFinite))}}
bridgeRails({kit,ground:floor},walk.base)
assert(floor.occupied(288.1,-200)&&floor.occupied(294.9,-200))
const bridge={x:291.4,z:-207}
floor.walk(bridge,0,12)
assert(Math.abs(bridge.z+195)<.001,'Fahrbahn der Staldenbrücke frei')
update(-3150,-2350)
assert.equal(root.children.length,0,'Nicht mehr benötigte Trottoirgruppen entfernt')
console.log('Huttwil · Trottoirs, Absenkungen, Stadthaus-Stufen und Gehhöhen OK')
