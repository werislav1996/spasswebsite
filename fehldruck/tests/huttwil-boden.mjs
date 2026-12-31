import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {ground} from '../huttwil/ground.js'
import {drawMarkings} from '../huttwil/markings.js'
import {fahrspuren,freieDeckel} from '../huttwil/strassenbelag.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},ways]=await Promise.all([loadTerrain(),loadWays()])
globalThis.fetch=before
const {spuren,deckel}=ways.belag
assert.deepEqual(fahrspuren(ways),ways.belag,'Verteilung muss bei erneutem Laden dieselbe sein')
const strassen=new Set(spuren.map(s=>s.name))
assert.equal(strassen.size,90)
for(const {name} of ways.land.streets)assert(strassen.has(name),name)
for(const {x,z,b,len} of spuren){
  assert(b>1.38&&len>0&&len<=8)
  assert.equal(ways.cover(x,z),'road')
}
const muster={}
for(const art of ['riss','flick','graben','kies']){
  muster[art]=spuren.filter(s=>s.art===art).length
  assert(muster[art]>100,art)
}

// Dieselbe Reihenfolge wie beim Start des Rundgangs. Das Trottoir
// kennt beim Einrichten die späteren Markierungen noch nicht.
const paths=sidewalks(ways,height),floor=ground([],paths.height,paths.passable)
const root=new THREE.Group(),kit={box(){},cyl(){},wire(){},stamp:name=>name,poster(){}}
const material=color=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide})
const update=paths.draw({root,material,THREE})
drawMarkings({THREE,root,ways,height:paths.height,ground:floor,kit,material})
const frei=freieDeckel(deckel,root,paths.base,paths.height)
assert(frei.length>400&&frei.length<deckel.length)
assert.equal(new Set(frei.map(p=>p.stil)).size,3)
for(const {x,z} of frei){
  assert.equal(ways.cover(x,z),'road')
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    const u=x+.47*Math.cos(a),v=z+.47*Math.sin(a)
    assert.equal(ways.cover(u,v),'road','Fassung am Rand '+x+'/'+z)
    assert(Math.abs(paths.height(u,v)-paths.base(u,v))<.003,'Stufe am Rand '+x+'/'+z)
  }
}
// Unabhängiger Abgleich der gesamten Beschriftung mit den freien
// Standorten. Jede Lackfläche bleibt mindestens 50 cm vom Zentrum.
const sorted=[...frei].sort((a,b)=>a.x-b.x)
let dreiecke=0
for(const m of root.children)if(m.name==='Strassenmarkierung'){
  const v=m.geometry.attributes.position.array
  for(let i=0;i<v.length;i+=9){
    const l=Math.min(v[i],v[i+3],v[i+6])-.5,r=Math.max(v[i],v[i+3],v[i+6])+.5
    const t=Math.min(v[i+2],v[i+5],v[i+8])-.5,b=Math.max(v[i+2],v[i+5],v[i+8])+.5
    for(const p of sorted){
      if(p.x>r)break
      if(p.x>=l)assert(p.z<t||p.z>b,'Markierung beim Schacht '+p.x+'/'+p.z)
    }
    dreiecke++
  }
}
assert(dreiecke>1000)
for(const stil of [0,1,2]){
  const {x,z}=frei.find(p=>p.stil===stil)
  update(x,z)
  const ray=new THREE.Raycaster(new THREE.Vector3(x+.009,paths.height(x,z)+2,z+.006),new THREE.Vector3(0,-1,0))
  const hit=ray.intersectObjects(root.children,true)[0]
  assert(hit?.object.name.startsWith('Trottoir Rinne '),'Schacht fehlt bei '+x+'/'+z)
  const h=hit.point.y-paths.height(hit.point.x,hit.point.z)
  assert(h>.009&&h<.019,'Höhe des Gussdeckels '+h)
}

// Querprofil auf 84 cm, zusätzlich das Längsprofil auf einem kurzen
// Schritt prüfen. Steile Waldwege und bestehende Treppen bleiben steil.
let messungen=0,quer=0,laengs=0
for(const {pieces} of ways.trails.values())for(const {x,z,dx,dz,len} of pieces){
  const n=Math.ceil(len/.5)
  for(let i=0;i<n;i++){
    const a=x+dx*len*i/n,b=z+dz*len*i/n
    const delta=(u,v)=>Math.abs(paths.height(a+u,b+v)-paths.height(a-u,b-v))
    if(delta(.42*dz,-.42*dx)>.13)quer++
    if(delta(.19*dx,.19*dz)>.21)laengs++
    messungen++
  }
}
assert(messungen>110000&&quer===0&&laengs===0)
console.log({strassen:strassen.size,abschnitte:spuren.length,muster,schachtdeckel:frei.length,dreiecke,messungen,quer,laengs})
