import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {druckbogen} from '../druckbogen.js'
import {loadBuildings} from '../huttwil/buildings.js'
import {ground} from '../huttwil/ground.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {loadWays,sidewalks} from '../huttwil/ways.js'
import {waterways} from '../huttwil/water.js'
import {uferleben} from '../huttwil/uferleben.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain,buildings]=await Promise.all([loadWays(),loadTerrain(),loadBuildings()])
globalThis.fetch=before
const paths=sidewalks(ways,terrain.height)
const floor=ground(buildings,paths.height,paths.passable)
const pen=new Proxy({measureText:t=>({width:t.length*24})},{get:(o,k)=>o[k]??(()=>pen)})
globalThis.document={createElement:()=>({getContext:()=>pen})}
const root=new THREE.Group(),kit=druckbogen(root,()=>'')
const model={ways,root,kit,ground:floor,material:()=>new THREE.MeshBasicMaterial(),height:paths.height,buildings,THREE}
paths.draw(model)
waterways(model)

const gruppen=[],wangen=[],teile=[]
const paket={
  box(...p){
    assert(p.every(Number.isFinite)&&p.slice(3,6).every(v=>v>0))
    if(p[7]===37)wangen.push(p)
    teile.push(p)
  },
  ell(...p){
    assert(p.every(Number.isFinite)&&p.slice(3,6).every(v=>v>0))
    gruppen.push(p)
    teile.push(p)
  },
  wire(...p){
    assert(p.slice(0,8).every(Number.isFinite)&&p[6]>0)
    teile.push(p)
  }
}
uferleben({...model,kit:paket})
assert(teile.length<5500,'Zu viele Instanzen am Ufer')

// Die örtlichen Schwerpunkte mit beiden Weihern, einem Graben am
// Feldrand und den Übergängen im Wald tatsächlich erreichen.
for(const [x,z,r] of [[-159,-362,34],[143,-249,33],[412,-203,31],[-1694,105,27],
                     [-1870,621,15],[1410,249,23],[-1268,-149,26],[1734,165,21]]){
  const nah=gruppen.filter(([u,,v])=>(x-u)**2+(z-v)**2<r*r)
  assert(nah.some(p=>p[7]===32),'Fehlender Ufersaum bei '+x+'/'+z)
}
assert(gruppen.some(p=>p[7]===41&&ways.cover(p[0],p[2])==='water'),'Kies am Wasser')
for(const x of [-1870,1410])assert(gruppen.some(p=>p[6]===0x764425&&Math.abs(p[0]-x)<19))

// Auch die geneigten Blattspitzen und äussersten Steinpunkte bleiben
// ausserhalb der Wege, Geländer, Stützen und begehbaren Decks.
const wege=new Set(['walk','path','road','rail','platform','bus','parking','island'])
const spitze=new THREE.Vector3(),winkel=new THREE.Euler()
for(const [x,y,z,w,h,d,c,mode,rx=0,ry=0,rz=0] of gruppen){
  winkel.set(rx,ry,rz,'YXZ')
  for(const [a,b,l] of [[0,0,0],[w,0,0],[0,h,0],[0,0,d],[-w,0,0],[0,-h,0],[0,0,-d]]){
    spitze.set(a*.5,b*.5,l*.5).applyEuler(winkel)
    const u=x+spitze.x,v=z+spitze.z,belag=ways.cover(u,v)
    assert(!wege.has(belag)&&!floor.occupied(u,v,.005),'Gehprofil bei '+u+'/'+v)
    if(belag==='water')assert(!floor.valid(u,v),'Steg über dem Bach bei '+u+'/'+v)
  }
}

// Nur die steile Kante des Werkplatzes einfassen. Die Zufahrt sowie die
// Wege über den Bach und die schräge Rampe bleiben beidseitig begehbar.
assert(wangen.length>20)
for(const [x,y,z,w,h,d] of wangen){
  assert(h>2&&d>.6&&floor.occupied(x,z,.05))
}
for(const [x,z,u,v] of [[-159,-358,-160.13,-369.6],[-158.52,-365.21,-153.26,-371.56],
                        [411.17,-200.74,412.9,-205.04],[142.315,-247.705,144.32,-251.14],
                        [708.12,2,701.5,13.4],[688.4,.28,700.21,7.88]]){
  for(const [a,b,p,q] of [[x,z,u,v],[u,v,x,z]]){
    const figur={x:a,z:b}
    floor.walk(figur,p-a,q-b)
    assert(Math.hypot(figur.x-p,figur.z-q)<.01,'Unterbruch von '+a+'/'+b+' nach '+p+'/'+q)
  }
}
console.log('Gewässer, Gehprofile und Anschlüsse geprüft · '+teile.length+' Instanzen')
