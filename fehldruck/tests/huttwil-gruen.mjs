import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {drawGardens,prepareGardens} from '../huttwil/gardens.js'
import {ground} from '../huttwil/ground.js'
import {loadWays} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {treeForm,treeGeometry} from '../huttwil/trees.js'

const original=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,{height}]=await Promise.all([loadWays(),loadTerrain()])
globalThis.fetch=original
const root=new THREE.Group()
const model={THREE,root,ways,height,ground:ground([],height),material:()=>new THREE.MeshBasicMaterial()}
prepareGardens(model)
const plant=drawGardens(model)

// Zwei hohe Sträucher unmittelbar an schmalen Wegen und eine leicht
// überstehende Deckplatte am Trottoir. Die Pflanze bzw. Einfassung muss
// erhalten bleiben. Das freie Profil am Weg prüfen wir am fertigen Mesh.
for(const [x,z,type,low] of [[-431.75,-552.75,'path',.7],[-1147.25,-1470.25,'path',.7],
                           [-359.71,-302.90,'walk',.23]]){
 plant(x,z)
 let nearby=0
 for(const {geometry} of root.children){
   const a=geometry.getAttribute('position')
   for(let i=0;i<a.count;i++){
     const u=a.getX(i),v=a.getZ(i)
     if(Math.abs(u-x)>1.4||Math.abs(v-z)>1.4)continue
     const h=a.getY(i)-height(u,v)
     if(h<low||h>2.1)continue
     assert.notEqual(ways.cover(u,v),type,'Bewuchs oder Einfassung im Weg bei '+u+'/'+v)
     nearby++
   }
 }
 assert(nearby>15,'Leerer Wegrand bei '+x+'/'+z)
}

// Der Stamm steht näher an der Wegkante als sein Radius. Die Spitze
// der Krone bleibt am selben Ort, der Fuss sitzt auf der Waldseite.
const tree=treeForm(-1986.25,667.75,38,true,0,'buche')
tree.edge=model.footEdge(tree.x,tree.z)
assert(tree.edge.d<.25)
for(const lod of [1,2,3]){
 const g=treeGeometry(THREE,[tree],height,lod),a=g.getAttribute('position')
 let roots=0
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i)
   if(a.getY(i)>height(x,z)+2)continue
   assert.notEqual(ways.cover(x,z),'path')
   roots++
 }
 assert(roots>0)
 g.dispose()
}
console.log('Huttwil · Gehwegprofil an Hecken, Trottoir und Wald frei')

// Die steilen Borde im fertigen Gartenmodell prüfen. Die Anzahl der
// Eckpunkte erfasst auch kurze Halme auf dem geneigten Wiesland.
for(const [name,x,z] of [['Höhenweg',302.5,-386.25],['Fluhstrasse',-26.15,-524.05],['Ahornweg',815.675,-526.625]]){
 plant(x,z)
 let wuchs=0
 for(const {geometry} of root.children){
   const a=geometry.getAttribute('position')
   for(let i=0;i<a.count;i++){
     const u=a.getX(i),v=a.getZ(i)
     if(Math.hypot(u-x,v-z)>15)continue
     const h=a.getY(i)-height(u,v)
     if(h<.08||h>1.21)continue
     if(['garden','field'].includes(ways.cover(u,v)))wuchs++
   }
 }
 assert(wuchs>800,name+' kahles Grasbord')
 console.log(name,wuchs,'Eckpunkte über Garten oder Wiese')
}
