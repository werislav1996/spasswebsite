// node fehldruck/tests/huttwil-innen.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground,contains,places} from '../huttwil/ground.js'
import {innenraeume} from '../huttwil/innenraeume.js'
import {galerieziele,zimmertiefe} from '../huttwil/schlafgalerien.js'
import {portal} from '../huttwil/innenlicht.js'
import {drawHouses} from '../huttwil/houses.js'
import {druckbogen} from '../druckbogen.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [buildings,terrain,ways]=await Promise.all([loadBuildings(),loadTerrain(),loadWays()])
globalThis.fetch=before
const paths=sidewalks(ways,terrain.height),floor=ground(buildings,paths.height,paths.passable)
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'',[],portal(THREE))
const model={root,ways,THREE,kit,buildings,ground:floor,height:paths.height,material:()=>new THREE.MeshBasicMaterial()}
paths.draw(model)
drawHouses(model)
const vorher=places.map(p=>floor.valid(p.x,p.z,p.unten))
const {raeume,update}=innenraeume(model,root)
assert.equal(raeume.length,20)
assert.equal(raeume.reduce((n,r)=>n+r.stock.length,0),23)
assert.equal(raeume.filter(r=>r.keller).length,1)
assert.equal(raeume.filter(r=>r.galerie).length,2)
assert.equal(raeume.flatMap(galerieziele).length,4)
assert.equal(new Set(raeume.map(r=>r.id)).size,raeume.length)
assert.deepEqual(places.map(p=>floor.valid(p.x,p.z,p.unten)),vorher)
for(const r of raeume){
 const {name,lokal,sicht}=r
 const muster=buildings.find(g=>g.id===r.id)
 const ort=(x,d)=>sicht(x,d)
 const frei=(x,d)=>{
   const p=ort(x,d)
   return floor.valid(p.x,p.z)
 }
 const besuch=sicht(...r.start)
 assert(floor.valid(r.ziel.x,r.ziel.z),name+' Eingang')
 assert(floor.valid(besuch.x,besuch.z),name+' Innenansicht')
 assert.equal(update(besuch),name)
 assert.equal(raeume.filter(a=>a.gruppe.visible).length,1)
 assert(kit.uniforms.tuer.value.y>0)
 let teile=0
 r.gruppe.traverse(obj=>{
   if(!obj.isInstancedMesh)return
   teile+=obj.count
   assert(obj.instanceMatrix.array.every(Number.isFinite),name+' Transformation')
   const m=new THREE.Matrix4()
   for(let i=0;i<obj.count;i++){
     obj.getMatrixAt(i,m)
     assert(m.determinant()>0,name+' Volumen')
   }
 })
 const rueckwand=r.felder?.find(f=>f[3]===r.t)??[r.l,r.r]
 assert(!frei((rueckwand[0]+rueckwand[1])/2,r.t-.1),name+' Rückwand')
 assert(!frei(r.breite/2,.02),name+' Türpfosten')
 assert(!frei(-r.breite/2,.02),name+' Türpfosten')
 assert(r.moebel.length>=25,name+' Einrichtung EG')

 // Die Achse der Treppe trifft beim Brocki seitlich auf das Podest.
 const route=r.key==='brocki'?[[-2.04,-4.5],[-2.04,-1.13],[0,-1.13]]:[[0,r.key==='migros'?-6.5:-4.5]]
 route.push([0,2.51])
 if(r.key==='woodwork')route.push([-4.25,2.51])
 const p=ort(...route[0])
 let stufe=0
 for(const [x,d] of [...route,...route.slice(0,-1).reverse()]){
   const q=ort(x,d),n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.07)
   if(n===0)continue
   const dx=(q.x-p.x)/n,dz=(q.z-p.z)/n
   for(let i=0;i<n;i++){
     const y=floor.stand(p)
     floor.walk(p,dx,dz)
     if(Math.abs(lokal(p.x,p.z)[1])<.87)assert(Math.abs(y-floor.stand(p))<.045,name+' Schwelle')
     stufe=Math.max(stufe,Math.abs(y-floor.stand(p)))
   }
   assert(Math.hypot(q.x-p.x,q.z-p.z)<1e-5,name+' unterbrochen bei '+lokal(p.x,p.z))
 }
 assert(stufe<(['brocki','migros','stadthaus','hirte'].includes(r.key)?.18:.055),name+' Stufenhöhe '+stufe)
 update(ort(0,0))
 for(const {obj,side} of r.fluegel){
   const {x,z}=obj.position
   assert(lokal(x,z)[0]*side>r.breite/2)
 }
 update(ort(0,-5))
 for(const {obj} of r.fluegel)assert(Math.abs(lokal(obj.position.x,obj.position.z)[0])<.001)
 update({...besuch,air:true})
 assert.equal(kit.uniforms.tuer.value.y,0)

 // Auch unter dem tiefen Dach über der Brocki und an den Bindern
 // bei Woodwork müssen Raumhöhe und Deckenplatte Platz haben.
 const dach=new THREE.BufferGeometry()
 dach.setAttribute('position',new THREE.BufferAttribute(muster.roofs,3))
 const decke=new THREE.Mesh(dach,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))
 const strahl=new THREE.Raycaster()
 strahl.ray.direction.set(0,1,0)
 for(let x=r.links+.25;x<r.rechts;x+=.75)for(let d=.3;d<r.t;d+=.75){
   if(r.boden(x,d)===undefined||r.form&&!r.form.hoehe(x,d))continue
   strahl.ray.origin.set(...r.p(x,0,d))
   const hit=strahl.intersectObject(decke).at(-1)
   const anbau=r.foyer&&(d<r.v||r.key==='woodwork'&&x>r.r)
   let h=r.form?.hoehe(x,d)??(anbau&&r.vorhoehe?r.vorhoehe:r.h)
   for(const og of r.stock)if(x>og.l&&x<og.r&&d>og.v&&d<og.t)h=Math.max(h,og.y+og.h)
   for(const og of r.stock){
     const g=og.galerien
     if(g&&x>g.l&&x<g.r&&d>g.v&&d<g.t)h=Math.max(h,og.y+g.hub+g.h)
   }
   assert(hit&&hit.distance>h+.1,name+' Raumhöhe bei '+[x,d]+' '+hit?.distance+' / '+h)
 }

 // Im echten Bewegungscode über alle Wendepodeste und zurück laufen.
 // An jeder Stufe wird die vorige Höhe an die nächste Abfrage übergeben.
 function gehe(v,weg){
   for(const [x,d,h] of weg){
     const q=sicht(x,d),n=Math.ceil(Math.hypot(q.x-v.x,q.z-v.z)/.069)
     if(n===0)continue
     const dx=(q.x-v.x)/n,dz=(q.z-v.z)/n
     for(let i=0;i<n;i++){
       const y=floor.stand(v)
       floor.walk(v,dx,dz)
       assert(Math.abs(y-floor.stand(v))<=.180001,name+' Stufenversatz')
     }
     assert(Math.hypot(q.x-v.x,q.z-v.z)<.00001,name+' Treppenweg '+[x,d]+' bei '+lokal(v.x,v.z))
     assert(Math.abs(floor.stand(v)-r.Y-h)<.00001,name+' Podesthöhe '+h)
     assert(update(v)?.startsWith(name),name+' Sichtbarkeit')
   }
 }
 if(r.stock.length){
   const {l,r:b,mitte,v,t,ende}=r.stock[0].stiege
   const x=(l+mitte)/2,z=(b+mitte)/2,d=v-.67,u=(ende+t)/2
   const weg=[]
   for(const og of r.stock){
     const h=og.stiege.fuss,y=(h+og.y)*.5
     weg.push([x,d,h],[x,u,y],[z,u,y],[z,d,og.y])
     assert.equal(update(sicht(z,d,0,0,og.nr)),name+' · '+og.nr+'. OG')
   }
   if(r.keller){
     const y=r.keller.y
     const ab=[[z,d,0],[z,u,y/2],[x,u,y/2],[x,d,y]]
     gehe(sicht(z,d),[...ab,...ab.slice(0,-1).reverse()])
   }
   const start=sicht(x,d)
   gehe(start,[...weg,...weg.slice(0,-1).reverse()])
 }
 // Vom Gang zu jedem Bett und die schmale Treppe wieder herunter.
 for(const og of r.stock)if(og.galerien){
   const g=og.galerien,oben=og.y+g.hub
   for(const [i,{blick}] of galerieziele(r).entries()){
     const v=g.v+i*zimmertiefe(g),d=v+g.breite/2
     const weg=[[4.52,10.96,og.y],[4.52,d,og.y],[g.antritt+.15,d,og.y],[-.11,d,oben],[-.11,v+1.66,oben]]
     gehe(sicht(4.52,10.96,0,0,og.nr),[...weg,...weg.slice(0,-1).reverse()])
     assert.equal(update(blick),name+' · Schlafgalerie')
     assert(Math.abs(floor.stand(blick)-r.Y-oben)<1e-6)
     assert.equal(r.boden(1.49,v+1.86,r.Y+oben),null,name+' Bett oben')
     assert.equal(r.boden(1.49,v+1.86,r.Y+og.y),r.Y+og.y,name+' Zugang unten')
   }
 }
 if(r.galerie){
   const halle=r.key==='campus',hoehe=halle?2.18:2.16
   const galerie=sicht(...r.galerie)
   assert.equal(update(galerie),name+' · Galerie')
   assert(Math.abs(floor.stand(galerie)-r.Y-hoehe)<1e-6)
   const weg=halle?[[15,3,0],[15,8.4,hoehe],[15,61.5,hoehe],[15,67,0]]:
     [[6.62,28.28,0],[6.62,34,hoehe],[6.62,42,hoehe],[6.62,47.15,0]]
   gehe(sicht(...weg[0]),[...weg,...weg.slice(0,-1).reverse()])
 }

 // Jedes Geschoss im 10-cm-Raster in vier Richtungen fluten.
 // Der Zugang zum nächsten Treppenarm muss im selben Wegenetz liegen.
 for(const og of [{l:r.links,r:r.rechts,t:r.t,nr:0,y:0,moebel:r.moebel},...r.etagen]){
   const ortsname=name+' '+og.nr,ebene=r.Y+og.y
   const raster=.1,links=2-Math.floor(og.l/raster),reihe=links+Math.ceil(og.r/raster)+2
   const offen=new Set(),nr=(x,d)=>Math.round(x/raster)+links+reihe*Math.round(d/raster)
   for(let j=1;j*raster<og.t;j++)for(let i=Math.round(og.l/raster);i*raster<=og.r;i++){
     const x=i*raster,d=j*raster
     if(!Number.isFinite(r.boden(x,d,ebene)))continue
     const q=ort(x,d)
     assert(muster.rings.some(g=>contains(g,q.x,q.z)),ortsname+' ausserhalb '+x+' / '+d)
     offen.add(nr(x,d))
   }
   for(const {x,d} of og.moebel){
     const q=ort(x,d)
     assert(!floor.valid(q.x,q.z,false,ebene),ortsname+' Möbel '+[x,d])
   }
   const seen=new Set()
   function flaeche(start){
     const stack=[start]
     let n=0
     while(stack.length){
       const p=stack.pop()
       if(!offen.has(p)||seen.has(p))continue
       seen.add(p)
       n++
       stack.push(p-1,p+1,p-reihe,p+reihe)
     }
     return n*raster*raster
   }
   const s=r.stock[0]?.stiege
   const m2=flaeche(og.nr?nr(((og.nr>0?s.r:s.l)+s.mitte)/2,s.v-.67):nr(0,.6))
   const blick=og.nr?sicht(...og.start,og.nr):besuch
   assert(seen.has(nr(...(og.nr?og.start:r.start))),ortsname+' Innenansicht nicht erreichbar')
   assert(floor.valid(blick.x,blick.z,false,blick.ebene),ortsname+' Startplatz')
   assert(Math.abs(floor.stand(blick)-ebene)<1e-6,ortsname+' Starthöhe')
   if(og.nr){
     assert(og.moebel.length>0,ortsname+' Einrichtung fehlt')
     assert.equal(update(blick),name+' · '+(og.nr<0?'1. UG':og.nr+'. OG'))
   }
   if(r.galerie)assert(seen.has(nr(...r.galerie)),ortsname+' Galerie')
   if(og.nr<r.stock.length)assert(seen.has(nr((s.l+s.mitte)/2,s.v-.67)),ortsname+' Treppenantritt')
   if(r.keller&&og.nr===0)assert(seen.has(nr((s.r+s.mitte)/2,s.v-.67)),ortsname+' Kellerabgang')
   // Im Altstadtkern haben die Häuser einen deutlich kleineren Grundriss als die Hallen.
   const flaecheEG=Math.min(300,(r.rechts-r.links)*r.t*.45)
   assert(m2>(og.nr?30:flaecheEG),ortsname+' Nutzfläche '+m2)
   let rest=0
   for(const i of offen)if(!seen.has(i)){
     const a=flaeche(i)
     console.log(ortsname,'Insel',(i%reihe-links)/10,Math.floor(i/reihe)/10,a.toFixed(2))
     rest=Math.max(rest,a)
   }
   console.log(ortsname,teile,'Teile,',og.moebel.length,'Hindernisse,',Math.round(m2),'m² verbunden, Stufe',stufe.toFixed(3))
   assert.equal(rest,0,ortsname+' abgetrennter Bereich')
 }
}
