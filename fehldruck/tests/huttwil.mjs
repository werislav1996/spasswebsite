import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain,terrainStep} from '../huttwil/terrain.js'
import {decodeBuildings,loadBuildings} from '../huttwil/buildings.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {contains,places,ground} from '../huttwil/ground.js'
import {drawMarkings} from '../huttwil/markings.js'
import {churchPoint,hotelPoint} from '../huttwil/sidewalks.js'
import {fronts} from '../huttwil/fronts.js'
import {entrances} from '../huttwil/entrances.js'
import {shops,panes,matchingShop} from '../huttwil/shops.js'
import {visits,approach,streetView} from '../huttwil/shopwalk.js'
const {druckbogen}=await import('../druckbogen.js')
const {landmarks}=await import('../huttwil/landmarks.js')
const {drawHouses}=await import('../huttwil/houses.js')

// Dieselben komprimierten Karten wie im Browser, ohne Netz und ohne GPU.
const fetchBefore=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [{height},buildings,ways]=await Promise.all([loadTerrain(),loadBuildings(),loadWays()])
globalThis.fetch=fetchBefore
assert.throws(()=>decodeBuildings(new ArrayBuffer(8)),/beschädigt/)
assert.equal(buildings.length,2973)
assert.equal(buildings.filter(b=>!b.rings.length).length,54)
assert.equal(ways.areas.length,2321)
assert.equal(ways.tracks.length,68)
const labels=JSON.parse(await readFile(new URL('../huttwil/data/labels.json',import.meta.url)))
assert.equal(new Set(labels.map(l=>l[0])).size,90)
for(const street of ['Bahnhofstrasse','Marktgasse'])assert(labels.some(l=>l[0]===street))
assert.equal(terrainStep(-343,-215,-400,-400),1)
assert.equal(terrainStep(-3000,2300,-3000,2200),4)
for(const x of [-800,800])for(let z=-600;z<=600;z+=4)
 assert(Math.abs(height(x-.001,z)-height(x+.001,z))<.01,'Naht am Geländerand')
for(const z of [-600,600])for(let x=-800;x<=800;x+=4)
 assert(Math.abs(height(x,z-.001)-height(x,z+.001))<.01,'Naht am Geländerand')

// Die realen Fassaden, Stützen, Bänke, Autos und der Brunnen werden mitgebaut.
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'')
const paths=sidewalks(ways,height)
const floor=ground(buildings,paths.height)
const model={root,kit,ground:floor,material:()=>new THREE.MeshBasicMaterial(),height:paths.height,buildings,THREE}
drawHouses(model)
drawMarkings(model)
landmarks(model)
kit.finish()
for(const o of root.children){
 assert(o.geometry.attributes.position.array.every(Number.isFinite))
 if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite))
}
for(const [id,x,z] of [[191613311,-360,-238],[191069470,213,-164]]){
 const house=buildings.find(b=>b.id===id)
 assert(house.rings.some(r=>contains(r,x,z)),String(id))
 assert(!floor.valid(x,z))
}
assert(!floor.valid(203.96,-140.56),'Brunnen')
assert(!floor.valid(2801,0))
assert(!floor.valid(0,-2401))
for(const p of places)assert(floor.valid(p.x,p.z),p.name)

// Zusammenhängender Weg durch die begehbare Welt mit derselben Kollisionsprüfung
// wie bei WASD. Ein Fehler an einer Kurve darf nicht am nächsten Punkt verschwinden.
const route = [[-343.5,-214.9],[-330.3,-215.9],[-302.4,-209],[-231.8,-195.2],
 [-194.4,-188.6],[-172.5,-185.3],[-158.5,-183.9],[-126.8,-182.5],[-81.1,-184.4],
 [54.4,-195],[65.8,-195.2],[85.9,-193.4],[100.9,-190.9],[110,-187.8],[131.3,-179.2],
 [199.1,-154.8],[196,-143],[193,-132],[199.1,-126.2]]

const player={...places[0]}
let distance=0
for(const [x,z] of route){
 const dx=x-player.x,dz=z-player.z
 distance+=Math.hypot(dx,dz)
 floor.walk(player,dx,dz)
 assert(Math.hypot(x-player.x,z-player.z)<.01,'Weg versperrt vor '+x+'/'+z)
}
assert.equal(places[3].name,'Brunnenplatz')
assert(Math.hypot(player.x-places[3].x,player.z-places[3].z)<.01)
assert(distance>550&&distance<600)
console.log('Huttwil · '+buildings.length+' Bauobjekte · Bahnhof bis Brunnenplatz '+distance.toFixed(1)+' m frei')

// Vom Fussgängerstreifen bis vor beide Schiebetüren des Bahnhofs.
const angle=1.38818894
const door=(u,v)=>[-349.46+u*Math.cos(angle)+v*Math.sin(angle),-229.42-u*Math.sin(angle)+v*Math.cos(angle)]
for(const distance of [3.41,12.51]){
 const p={...places[0]}
 for(const [x,z] of [[-349.83,-220.48],[-349,-223.43],[-348.66,-226.63],door(-.12,1.83),door(distance,1.83),door(distance,.531)]){
   floor.walk(p,x-p.x,z-p.z)
   assert(Math.hypot(p.x-x,p.z-z)<.1,'Weg zur Schiebetür versperrt')
 }
}

// Auf der Strasse bleiben, beide seitlichen Zugänge zum Kirchhof nehmen
// und zur Strasse zurückkehren. Den Geländerabschnitt nicht durchqueren.
for(const u of [1.25,26.42,7.78]){
 const [x,z]=churchPoint(u,-.78),[X,Z]=churchPoint(u,3.13)
 const p={x,z}
 floor.walk(p,X-x,Z-z)
 if(u===7.78){
   assert(Math.hypot(p.x-X,p.z-Z)>3)
   continue
 }
 assert(Math.hypot(p.x-X,p.z-Z)<.01,'Zugang zum Kirchhof blockiert')
 floor.walk(p,x-X,z-Z)
 assert(Math.hypot(p.x-x,p.z-z)<.01)
}
// Jede einzeln ausgearbeitete Strassenfront folgt ihrem importierten Grundriss.
const profiles=buildings.flatMap(b=>fronts(b.id)??[])
assert.equal(profiles.length,33)
for(const f of profiles){
 for(const t of [.05,.3,.5,.7,.95]){
   const x=f.x+f.dx*f.len*t,z=f.z+f.dz*f.len*t
   const rings=buildings.find(b=>b.id===f.id).rings
   assert(rings.some(r=>contains(r,x+.13*f.dz,z-.13*f.dx)),String(f.id))
   assert(!rings.some(r=>contains(r,x-.36*f.dz,z+.36*f.dx)),String(f.id))
 }
}
console.log('Huttwil · 33 Fassaden, beide Bahnhofstüren und beide Kirchhoftreppen OK')

// Die Schaufenster teilen sich teilweise eine Wand. Den Grundriss und
// die Kollisionskörper samt Ständern und Bänken am tatsächlichen Ort prüfen.
let windows=0,doors=0
const used=new Map()
for(const shop of shops){
 const {id,address,from=0,to=1,wall:[x,z,X,Z]}=shop
 const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len
 const pt=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const rings=buildings.find(b=>b.id===id).rings
 assert(entrances[id]&&matchingShop(id,{x,z,len,dx,dz}),address)
 assert(shop.ref.startsWith('https://')&&from>=0&&from<to&&to<=1,address)
 const wall=shop.wall.join('/')
 const segments=used.get(wall)??[]
 assert(segments.every(([start,end])=>to<=start||from>=end),address+' doppelt belegt')
 segments.push([from,to])
 used.set(wall,segments)
 for(const t of [.03,.25,.5,.75,.97]){
   const u=len*(from+(to-from)*t)
   assert(rings.some(r=>contains(r,...pt(u,-.13))),address+' ohne Rückwand')
   assert(!rings.some(r=>contains(r,...pt(u,.48))),address+' verdeckt')
 }
 for(const {u,type,w} of panes(shop)){
   assert(w>.085&&u-w/2>=len*from&&u+w/2<=len*to,address)
   if(type>0){windows++;continue}
   if(type<0)continue
   assert(type==='D'||type==='DD',address)
   doors++
   const [a,b]=pt(u,.85),[c,d]=pt(u,2)
   const p={x:c,z:d}
   assert(floor.valid(c,d)&&floor.valid(a,b),address+' Eingang versperrt')
   floor.walk(p,a-c,b-d)
   assert(Math.hypot(p.x-a,p.z-b)<.01,address+' Weg zur Tür')
   floor.walk(p,c-a,d-b)
   assert(Math.hypot(p.x-c,p.z-d)<.01,address+' Rückweg')
 }
}
assert.deepEqual([shops.length,new Set(shops.map(s=>s.id)).size,windows,doors],[70,57,259,77])
assert.equal(visits.length,75)
for(const shop of visits){
 const {wall:[x,z,X,Z],from=0,to=1,address}=shop
 const t=(from+to)/2
 for(const portrait of [true,false]){
   const spot=approach(shop,floor,portrait)
   assert(spot&&floor.valid(spot.x,spot.z),address+' Kamerastandort')
   const a=x+(X-x)*t-spot.x,b=z+(Z-z)*t-spot.z
   assert((a*Math.sin(spot.yaw)-b*Math.cos(spot.yaw))/Math.hypot(a,b)>.999,address+' Blickrichtung')
 }
 const url=new URL(streetView(shop))
 assert.equal(url.origin,'https://www.google.com')
 assert.equal(url.searchParams.get('map_action'),'pano')
 const [lat,lon]=url.searchParams.get('viewpoint').split(',').map(Number)
 assert(lat>47.112&&lat<47.115&&lon>7.841&&lon<7.852,address)
 const bearing=Number(url.searchParams.get('heading'))*Math.PI/180
 assert(((X-x)*Math.cos(bearing)+(Z-z)*Math.sin(bearing))/Math.hypot(X-x,Z-z)>.999,address)
}
console.log('Huttwil · '+windows+' Fensterfelder, '+doors+' Türöffnungen, '+visits.length+' Blickpunkte OK')

// Auf dem Podest vom Treppenende zur Hoteltür und wieder hinunter.
const [startX,startZ]=hotelPoint(2.51,3.17)
const guest={x:startX,z:startZ}
for(const [u,v] of [[2.51,.89],[5.8,.89],[2.51,.89],[2.51,3.17]]){
 const [x,z]=hotelPoint(u,v)
 floor.walk(guest,x-guest.x,z-guest.z)
 assert(Math.hypot(guest.x-x,guest.z-z)<.01,'Absatz am Hoteleingang')
}
