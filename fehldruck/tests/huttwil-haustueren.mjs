// node fehldruck/tests/huttwil-haustueren.mjs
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
import {roofLimit} from '../huttwil/eaves.js'
import {homeVisits} from '../huttwil/streets.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways,trees]=await Promise.all([
 loadBuildings(),loadTerrain(),loadWays(),readFile(new URL('../huttwil/data/trees.json',import.meta.url)).then(JSON.parse)
]).finally(()=>{globalThis.fetch=original})
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)

// Bei einem Wohnhaus die tatsächlich gebauten Objekte pro Gruppe erfassen.
// Ein aufgedrucktes Türblatt würde so auch bei korrekten Metadaten auffallen.
const noop=()=>{},teile=[]
let gruppe
const kit=new Proxy({
 begin:()=>gruppe=new THREE.Group(),end:()=>{gruppe=null},stamp:()=>[0,0,1,1],
 box:(x,y,z,w,h,d,c,m)=>{
   if(gruppe?.name!=='Huttwil · Wohnhäuser')return
   assert(Number.isFinite(x+y+z+w+h+d)&&Math.min(w,h,d)>0)
   teile.push({x,y,z,w,h,d,c,m})
 }
},{get:(obj,key)=>obj[key]??noop})
const model={buildings,trees,ways,ground:floor,height:paths.height,kit,
 THREE,root:new THREE.Group(),material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
waterways(model)
uferleben(model)
drawHouses(model)
const tueren=model.haustueren
assert(tueren.length>=380)
assert.equal(new Set(tueren.map(p=>p.typ)).size,10)
assert.equal(new Set(tueren.map(p=>p.farbe)).size,10)
const daecher=tueren.filter(t=>t.dach)
assert(daecher.length>200)
assert.equal(new Set(daecher.map(p=>p.dach.typ)).size,3)
const nah=(a,b)=>Math.abs(a-b)<.001
const roofs=new Map(buildings.map(b=>[b.id,b.roofs]))
const schwellen=teile.filter(p=>nah(p.h,.193)&&nah(p.d,.282))
const tuerblatt=teile.filter(p=>nah(p.d,.061)&&p.h>2&&p.w>.88)
const pfosten=teile.filter(p=>nah(p.w,.086)&&nah(p.d,.101))
const scheiben=teile.filter(p=>p.m===34&&nah(p.d,.044))
const hauben=teile.filter(p=>nah(p.h,.101)&&nah(p.d,.074))
let proben=0
for(const {id,x,z,dx,dz,r,h,b,base,sturz,dach,seitenteil} of tueren){
 const u=p=>(p.x-x)*dx+(p.z-z)*dz
 const d=p=>(p.z-z)*dx-(p.x-x)*dz
 const passt=(p,a,v)=>nah(u(p),a)&&nah(d(p),v)
 assert(h>=2&&b>=.89&&h<sturz)
 assert(schwellen.some(p=>passt(p,0,.122)&&nah(p.y,base-.083)&&p.w>2*r))
 assert(tuerblatt.some(p=>Math.abs(u(p))<.14&&nah(d(p),.12)&&nah(p.h,h)&&nah(p.w,b)))
 for(const t of [-1,1])assert(pfosten.some(p=>passt(p,t*(r-.043),.119)&&nah(p.h,sturz)))
 if(seitenteil)assert(scheiben.some(p=>nah(Math.abs(u(p)),r-.195)&&nah(d(p),.126)))
 function pruefe(a,v,hoch){
   const X=x+dx*a-dz*v,Z=z+dz*a+dx*v,unter=roofLimit(roofs.get(id),X,Z)
   // Die tieferen Anbauten am Hang enden unter dem Türsockel.
   if(unter>base+.37)assert(unter>base+hoch,'Traufkante bei '+id+' '+[a,v,unter-base,hoch])
   proben++
 }
 for(let i=-9;i<=9;i++)for(const v of [.03,.12,.203])pruefe(r*i/9,v,sturz)
 if(!dach)continue
 const front=hauben.find(p=>passt(p,0,dach.d)&&nah(p.w,dach.b))
 assert(front&&front.y>base+sturz)
 for(let i=-10;i<=10;i++)for(let j=1;j<=8;j++)
   pruefe(i*dach.b/20,(dach.d+.035)*j/8,dach.y+.11)
}

drawMarkings(model)
landmarks(model)
streetLife(model)
athletics(model)
addWalls(model)
gardenSeats(model)
prepareGardens(model)
for(const typ of ['Briefkasten','Weglicht','Pflanztopf']){
 const gruppe=model.porches.filter(p=>p.typ===typ)
 assert.equal(new Set(gruppe.map(p=>p.art)).size,3)
 for(const {x,z,mail,entry} of gruppe){
   assert.equal(ways.cover(x,z),'garden')
   assert(floor.occupied(x,z,.04))
   if(mail)assert(!model.numbers.get(entry).wallBox)
 }
}
console.log({tueren:tueren.length,daecher:daecher.length,seitenteil:tueren.filter(t=>t.seitenteil).length,
 oberlicht:tueren.filter(t=>t.oberlicht).length,proben,gartenrand:model.porches.length})

// Bis zum Übergang in eine vorhandene Fläche muss die Achse
// begehbar sein. Die ersten Zentimeter gehören zur Hausschwelle.
const neueWege=ways.aprons.filter(p=>p.anschluss)
assert(neueWege.length>=100&&neueWege.length%2===0)
assert(ways.aprons.filter(p=>p.tritt).length>=24)
for(const id of [1441029,1441103])assert(neueWege.some(p=>p.id===id))
for(const {rings:[r],id} of neueWege){
 for(let i=1;i<=42;i++){
   const f=i/42
   const x=((r[0]+r[2])*(1-f)+(r[4]+r[6])*f)*.5
   const z=((r[1]+r[3])*(1-f)+(r[5]+r[7])*f)*.5
   assert.notEqual(ways.cover(x,z),'garden','Unterbruch auf dem Weg bei '+id)
   if(f>=.35)assert(floor.valid(x,z),'Hindernis bei '+id)
 }
}
for(const t of model.fassaden.tore.filter(t=>t.auto)){
 const belag=ways.cover(t.x-.24*t.dz,t.z+.24*t.dx)
 assert(['yard','road','parking','paved'].includes(belag),'Schwelle am Tor bei '+t.id)
}
console.log(neueWege.length/2,'zusätzliche Hauswege,',ways.aprons.filter(p=>p.tritt).length,'Standplätze')

// Der Vorplatz steht auf der Dachplatte des talwärts abfallenden
// Anbaus. Bis zur Haustür von beiden Seiten dieselben Tritte nutzen.
const id=1441616
const eingang=tueren.find(t=>t.id===id)
const {x,z,dx,dz}=eingang
const p=(a,b)=>[x+dx*a-dz*b,z+dz*a+dx*b]
const [u,v]=p(0,2.5),podest=paths.height(u,v)
assert(podest>31.53&&podest<31.59&&nah(eingang.base,podest+.035))
for(let a=-3.45;a<=3.5;a+=.121)for(let b=.04;b<=4.66;b+=.158)
 assert(paths.base(...p(a,b))<podest-.012,'Hang ragt durch den Vorplatz')
const route=[[4.12,5.791],[4.12,.77],[0,.77],[0,3.97]]
for(const weg of [route,route.slice().reverse()]){
 let [X,Z]=p(...weg[0])
 const spieler={x:X,z:Z}
 let y=paths.height(X,Z)
 for(const c of weg.slice(1)){
   const [U,V]=p(...c)
   for(let i=1;i<=125;i++){
     const a=X+(U-X)*i/125,b=Z+(V-Z)*i/125
     floor.walk(spieler,a-spieler.x,b-spieler.z)
     assert(Math.hypot(spieler.x-a,spieler.z-b)<.003,'Treppe vor der Haustür versperrt')
     const h=paths.height(a,b)
     assert(Math.abs(h-y)<.201,'Stufenhöhe vor der Haustür')
     y=h
   }
   X=U;Z=V
 }
}
assert(floor.occupied(...p(0,4.65),.065))
assert(floor.occupied(...p(-3.51,2.4),.065))
console.log('Dornackerweg 16a · Treppe und Vorplatz in beiden Richtungen frei')

// Auch das vorspringende Dach des Nachbarn an der Eriswilstrasse
// gegenüber der Kamera prüfen. Der eigene Grundriss erfasst es nicht.
const ziele=homeVisits(model)
for(const [strasse,nummern] of [['Dornackerweg',['16a','16b','16c','16d','16e']],['Eriswilstrasse',['9b']]]){
 for(const nr of nummern){
   const {axis,site}=ziele.get(strasse).find(q=>q.nr===nr)
   const a=site.x-axis.x,b=site.z-axis.z,l=Math.hypot(a,b)
   assert(l<4.6&&floor.valid(site.x,site.z),strasse+' '+nr)
   assert(Math.cos(site.yaw)*b-Math.sin(site.yaw)*a>.995*l)
   for(let t=.17;t<=1;t+=.02){
     const X=axis.x+a*t,Z=axis.z+b*t
     if(nr==='9b')assert(roofLimit(roofs.get(1441712),X,Z)>paths.height(X,Z)+2.16)
     else assert(!floor.occupied(X,Z,.085),strasse+' '+nr+' verdeckt')
   }
 }
}
