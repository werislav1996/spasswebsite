// Aufruf ab Repo-Wurzel: node fehldruck/tests/huttwil-fenster.mjs
// Echte Gebäude und Ausgabe der Fassadenzeichner, ohne Browser und GPU.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadBuildings} from '../huttwil/buildings.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {ground} from '../huttwil/ground.js'
import {headroom} from '../huttwil/openings.js'
import {thickenRoof} from '../huttwil/eaves.js'
import {dressQuarter} from '../huttwil/quarterfronts.js'
import {roofDetails} from '../huttwil/roofs.js'
import {ridgeDetails} from '../huttwil/ridgeRoofWorks.js'
import {ridgeFronts} from '../huttwil/ridgeFronts.js'
import {ridgeLoggias} from '../huttwil/ridgeBuildings.js'
import {valleyFronts} from '../huttwil/valleyFronts.js'
import {glasshouses,greenhouseRoof,valleyLoggias} from '../huttwil/valleyBuildings.js'
import {outerFronts} from '../huttwil/outerFronts.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways]=await Promise.all([loadBuildings(),loadTerrain(),loadWays()])
 .finally(()=>{globalThis.fetch=before})
const {height,passable}=sidewalks(ways,terrain.height)
const model={height,buildings,ways,ground:ground(buildings,height,passable)}

// Die Wandachsen wie in houses.js aus zusammenhängenden, kollinearen
// Grundrissstücken bilden. Die eigentliche Höhenprüfung macht das Spiel.
function sides(ring){
 const pts=[]
 for(let i=0;i<ring.length;i+=2)pts.push([ring[i],ring[i+1]])
 for(let i=pts.length-1;i>=0&&pts.length>3;i--){
   const [x,z]=pts[i],[l,t]=pts[(i+pts.length-1)%pts.length],[u,v]=pts[(i+1)%pts.length]
   if(Math.abs((x-l)*(v-t)-(z-t)*(u-l))<.035*Math.hypot(u-l,v-t))pts.splice(i,1)
 }
 return pts.map(([x,z],i)=>{
   const [u,v]=pts[(i+1)%pts.length],len=Math.hypot(u-x,v-z)
   return {x,z,len,dx:(u-x)/len,dz:(v-z)/len}
 })
}

// Alle Dachflächen einschliesslich Untersicht und Blenden unabhängig
// von headroom prüfen. Schnitt des Dreiecks mit dem lokalen Rahmenquader.
function clip(points,axis,side,limit){
 const out=[]
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length]
   const p=side*a[axis]-limit,q=side*b[axis]-limit
   if(p<=0)out.push(a)
   if((p<=0)!==(q<=0))out.push(a.map((v,j)=>v+(b[j]-v)*p/(p-q)))
 }
 return out
}

function hit(frame,glass,xyz){
 const {x,y,z,w,h,d,yaw}=frame,c=Math.cos(yaw),s=Math.sin(yaw)
 const local=i=>{
   const dx=xyz[i]-x,dz=xyz[i+2]-z
   return [dx*c-dz*s,xyz[i+1]-y,dz*c+dx*s]
 }
 // Die Schwelle einer Terrassentür darf in die begehbare Platte
 // eingelassen sein. Untersucht wird ab Glasunterkante bis Sturz.
 const lower=[w/2,glass.h/2,d/2],upper=[w/2,h/2,d/2]
 for(let i=0;i<xyz.length;i+=9){
   const min=Math.min(xyz[i+1],xyz[i+4],xyz[i+7])
   const max=Math.max(xyz[i+1],xyz[i+4],xyz[i+7])
   if(min>=y+h/2||max<=y-glass.h/2)continue
   let points=[local(i),local(i+3),local(i+6)]
   for(let j=0;j<3&&points.length;j++){
     points=clip(points,j,-1,lower[j]-.002)
     points=clip(points,j,1,upper[j]-.002)
   }
   if(points.length)return i/9
 }
}

// Kleine Kontrollen der Schnittprüfung. Die Ecke rechts oben ist
// getroffen, ein benachbartes Dreieck hinter der Wand bleibt frei.
{
 const frame={x:0,y:0,z:0,w:2,h:2,d:.2,yaw:0},glass={h:1.8}
 const corner=[.96,.96,0, 1.2,.96,0, .96,1.2,0]
 assert.equal(hit(frame,glass,corner),0,'Ein Dachschnitt an der Rahmenecke blieb unerkannt')
 assert.equal(hit(frame,glass,corner.map((v,i)=>i%3===2?-.12:v)),undefined,
   'Dachfläche hinter dem Rahmen wurde fälschlich als Schnitt erkannt')
}

// Auch die Geländerecken einer Dachterrasse müssen auf dem vorhandenen
// Flachdach stehen. Der Schwerpunkt allein würde einen Überstand verfehlen.
function supported(mesh,x,y,z){
 for(let i=0;i<mesh.length;i+=9){
   if([1,4,7].some(n=>Math.abs(mesh[i+n]-y)>.015))continue
   const a=mesh[i],b=mesh[i+2],u=mesh[i+3]-a,v=mesh[i+5]-b
   const p=mesh[i+6]-a,q=mesh[i+8]-b,d=u*q-v*p
   if(Math.abs(d)<1e-5)continue
   const t=((x-a)*q-(z-b)*p)/d,r=(u*(z-b)-v*(x-a))/d
   if(t>=0&&r>=0&&t+r<=1)return true
 }
 return false
}

const lookup=new Map(buildings.map(b=>[b.id,b]))
const roofLights={9017486:17,9017489:15,190200846:18,190630388:6}
for(const key of Object.keys(ridgeDetails)){
 const id=Number(key),house=lookup.get(id)
 let lights=0,shapes=0
 function part(x,y,z,w,h,d,colour,mode=0,tilt=0,yaw=0){
   assert.ok([x,y,z,w,h,d,colour,tilt,yaw].every(Number.isFinite)&&Math.min(w,h,d)>0,
     'Ungültiger Dachaufbau für EGID '+id)
   if(mode===34)lights++
   shapes++
 }
 roofDetails({kit:{box:part,cyl:part,ell:part},buildings:[house]})
 assert.ok(shapes>0,'Dachaufbauten fehlen für EGID '+id)
 if(roofLights[id])assert.equal(lights,roofLights[id],'Lichtkuppeln und Lichtbänder an EGID '+id)
}
const noop=()=>{}
const checked={...outerFronts,...valleyFronts,...ridgeFronts}
for(const id of glasshouses.keys())checked[id]=[0,0,0,[]]
let count=0,fronts=0,added=0,landings=0,ridgeFrames=0,ridgeAccess=0
for(const [key,[,,,items]] of Object.entries(checked)){
 const id=Number(key),house=lookup.get(id)
 assert.ok(house,'Fehlender Gebäudekörper für EGID '+id)
 const {walls,roofs,rings}=house,faces=rings.flatMap(sides)
 const batch={xyz:[],color:[],panels:[],treatment:[]}
 thickenRoof(batch,roofs,[1,1,1],id)
 const xyz=[...roofs,...batch.xyz]
 assert.ok(batch.xyz.length>0,'Keine Dachunterseite für EGID '+id)
 for(const f of faces)f.clear=headroom(f,walls,roofs)
 const boxes=[]
 model.kit={poster:noop,stamp:noop,ell:noop,cyl:noop,shaft:noop,
   box(x,y,z,w,h,d,colour,mode=0,tilt=0,yaw=0){
     assert.ok([x,y,z,w,h,d,tilt,yaw].every(Number.isFinite)&&Math.min(w,h,d)>0,
       'Ungültiger Fassadenquader für EGID '+id+' bei '+[x,y,z]+' mit Massen '+[w,h,d])
     boxes.push({x,y,z,w,h,d,mode,yaw})
   }
 }
 dressQuarter(model,id,faces,walls)
 if(glasshouses.has(id)){
   assert.ok(faces.every(f=>f.pitch===0),'Wohnfenster am Gewächshaus '+id)
   const n=boxes.length
   greenhouseRoof(model.kit,house)
   assert.ok(boxes.length>n,'Fehlendes Dachraster an EGID '+id)
   fronts+=faces.length
 }
 for(const [x,z] of items){
   assert.ok(faces.some(f=>f.pitch===0&&Math.hypot(f.x-x,f.z-z)<.035),
     'Keine ausgearbeitete Wand für EGID '+id+' ab X/Z '+[x,z])
   fronts++
 }
 // Auch bei zwei Auskragungen auf gleicher Höhe muss jede ihren
 // eigenen Zugang haben. Jedes Türglas beginnt knapp über der Platte.
 for(const [x,l,r,d,levels,type] of valleyLoggias[id]??ridgeLoggias[id]??[]){
   const f=faces.find(face=>Math.abs(face.x-x)<.035)
   assert.ok(f,'Wand für Laube fehlt an EGID '+id)
   for(const y of levels){
     const access=boxes.some(b=>{
       if(Math.floor(b.mode)!==36||b.h<1.97||Math.abs(b.y-b.h/2-y-.105)>.005)return false
       const u=(b.x-f.x)*f.dx+(b.z-f.z)*f.dz
       const v=(b.z-f.z)*f.dx-(b.x-f.x)*f.dz
       return u-b.w/2>l&&u+b.w/2<r&&v>0&&v<.24
     })
     assert.ok(access,'Laube ohne Tür an EGID '+id+' auf Höhe '+y)
     if(type!=='dach'){
       const slab=boxes.some(b=>Math.abs(b.y+b.h/2-y)<.006&&b.h>.2&&
         Math.abs(b.w-(r-l+.09))<.01&&Math.abs(b.d-(d+.046))<.01)
       assert.ok(slab,'Balkonplatte fehlt an EGID '+id+' auf Höhe '+y)
     }
     if(ridgeLoggias[id]){
       if(type==='dach')for(const u of [l+.06,(l+r)/2,r-.06])for(const v of [.07,d-.06]){
         assert.ok(supported(roofs,f.x+u*f.dx-v*f.dz,y,f.z+u*f.dz+v*f.dx),
           'Dachterrasse ohne Auflager an EGID '+id+' bei '+[u,v])
       }
       ridgeAccess++
     }
     landings++
   }
 }
 const start=count
 for(const [i,pane] of boxes.entries()){
   if(Math.floor(pane.mode)!==(glasshouses.has(id)?34:36))continue
   // Rahmen, Falz und Glas sind konzentrisch. Die höher liegende
   // Verglasung der Haustür wird separat durch den Türsturz begrenzt.
   const frame=boxes.slice(Math.max(0,i-2),i).find(b=>
     b.y===pane.y&&b.yaw===pane.yaw&&b.w>pane.w&&b.h>pane.h&&
     Math.hypot(b.x-pane.x,b.z-pane.z)<.21)
   if(!frame){
     const door=boxes[i-1]
     assert.ok(door?.mode===19&&door.h>pane.h&&door.y<pane.y,
       'Glas ohne zugehörigen Rahmen für EGID '+id+' bei X/Z '+[pane.x,pane.z])
     continue
   }
   const triangle=hit(frame,pane,xyz)
   const at=[pane.x,pane.y,pane.z].map(v=>v.toFixed(2)).join(' / ')
   assert.equal(triangle,undefined,'Dach schneidet Rahmen bei EGID '+id+
     ', X/Y/Z '+at+', Fenster '+pane.w.toFixed(2)+' × '+pane.h.toFixed(2)+' m, Dreieck '+triangle)
   count++
 }
 if(valleyFronts[id]||glasshouses.has(id))added+=count-start
 if(ridgeFronts[id])ridgeFrames+=count-start
 assert.ok(count>start,'Keine Fensterrahmen für EGID '+id+' erkannt')
 if([3071684,3071685,9010570].includes(id)){
   assert.ok(count-start>=21,'Eichenweg EGID '+id+' hat zu wenige Öffnungen auf den Terrassenstufen')
 }
}
assert.ok(added>=3900,'Zu wenige Rahmen ab Weierhausstrasse')
assert.ok(landings>=54,'Zu wenige überprüfte Balkonzugänge')
assert.ok(ridgeFrames>=2300,'Zu wenige Rahmen ab Lochmühleweg')
assert.ok(ridgeAccess>=17,'Zu wenige Balkonzugänge ab Lochmühleweg')
assert.ok(count-added-ridgeFrames>=2100,'Zu geringe Testabdeckung mit '+count+' geprüften Öffnungen')
console.log('Huttwil · '+Object.keys(checked).length+' Gebäude, '+fronts+' Fassaden, '+count+' Rahmen ohne Dachschnitt, '+landings+' Balkonzugänge')
