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

const lookup=new Map(buildings.map(b=>[b.id,b]))
const noop=()=>{}
let count=0,fronts=0
for(const [key,[,,,items]] of Object.entries(outerFronts)){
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
     assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite)&&Math.min(w,h,d)>0,
       'Ungültiger Fassadenquader für EGID '+id+' bei '+[x,y,z]+' mit Massen '+[w,h,d])
     boxes.push({x,y,z,w,h,d,mode,yaw})
   }
 }
 dressQuarter(model,id,faces,walls)
 for(const [x,z] of items){
   assert.ok(faces.some(f=>f.pitch===0&&Math.hypot(f.x-x,f.z-z)<.035),
     'Keine ausgearbeitete Wand für EGID '+id+' ab X/Z '+[x,z])
   fronts++
 }
 const start=count
 for(const [i,pane] of boxes.entries()){
   if(Math.floor(pane.mode)!==36)continue // paneMode aus windowstyles.js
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
 assert.ok(count>start,'Keine Fensterrahmen für EGID '+id+' erkannt')
 if([3071684,3071685,9010570].includes(id)){
   assert.ok(count-start>=21,'Eichenweg EGID '+id+' hat zu wenige Öffnungen auf den Terrassenstufen')
 }
}
assert.ok(count>=2100,'Zu geringe Testabdeckung mit '+count+' geprüften Öffnungen')
console.log('Huttwil · '+Object.keys(outerFronts).length+' Gebäude, '+fronts+' Fassaden, '+count+' Rahmen ohne Dachschnitt')
