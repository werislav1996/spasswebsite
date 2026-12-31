import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import './swiss-three.mjs'
import {loadWays,sidewalks,drawWays} from '../huttwil/ways.js'
import {loadTerrain} from '../huttwil/terrain.js'
import {ground} from '../huttwil/ground.js'
import {embedded} from '../huttwil/bahnuebergaenge.js'

const before=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const [ways,terrain]=await Promise.all([loadWays(),loadTerrain()]).finally(()=>{globalThis.fetch=before})
const walk=sidewalks(ways,terrain.height),floor=ground([],walk.height,walk.passable)
const root=new THREE.Group()
globalThis.matchMedia=()=>({matches:false})
const material=()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide})
const gleise=drawWays({root,THREE,material,height:walk.base,ways})
gleise(-541,-224)
const [a,b,u,v]=ways.tracks.find(t=>t[0]===-569.89&&t[1]===-210.5)
const L=Math.hypot(u-a,v-b),dx=(u-a)/L,dz=(v-b)/L
const ort=(x,d)=>[x-dz*d,b+(x-a)*dz/dx+dx*d]
const obj={}
root.traverse(o=>{
 if(o.name.endsWith('-600/-300'))obj[o.name.split(' ')[1]]=o
})
const lot=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0),0,1)
function hoehe(k,x,d){
 const [X,Z]=ort(x,d),y=walk.base(X,Z)
 lot.ray.origin.set(X,y+.37,Z)
 const hit=lot.intersectObject(obj[k],false)[0]
 return hit?hit.point.y-y:null
}
assert.equal(embedded(...ort(-549.2,0)),0)
assert.equal(embedded(...ort(-534.8,0)),0)
let felder=0,querungen=0
for(let i=0;i<8;i++)for(const t of [.09,.25,.5,.75,.91]){
 const x=-546.4+(i+t)*9/8
 for(const s of [-1,1]){
   assert.equal(hoehe('tie',x,s*.47),null)
   const kopf=hoehe('rail',x,s*.755),spalt=hoehe('fuge',x,s*.68)
   const innen=hoehe('gummi',x,s*.61),aussen=hoehe('gummi',x,s*.96)
   assert.equal(hoehe('gummi',x,s*.68),null)
   assert.equal(hoehe('gummi',x,s*.755),null)
   assert.ok(kopf>.022&&kopf<.039,[x,s,kopf])
   assert.ok(spalt>.013&&spalt<kopf-.005,[x,s,spalt])
   for(const h of [innen,aussen])assert.ok(h>.014&&h<.029,[x,s,h])
   for(const d of [.48,.755,1.24]){
     const p=ort(x,s*d)
     if(ways.cover(...p)==='walk')assert.ok(walk.height(...p)-walk.base(...p)<.009)
   }
   felder++
 }
}
for(const x of [-543,-539.47]){
 const q={x:x-.36,z:ort(x,0)[1]+3}
 assert.ok(floor.valid(q.x,q.z))
 const anfang=q.z
 floor.walk(q,.72,-6)
 assert.ok(Math.abs(q.z-anfang+6)<.01)
 querungen++
}
console.log('Hirschmattstrasse',felder,'halbe Gleisprofile,',querungen,'Querungen')

// Die offene Stirnseite des Einzelplatzes am Gleis schliesst an den
// abgesenkten Gehweg an, ohne das Schotterbett mit Asphalt zu überdecken.
for(let x=-538.87;x< -537.05;x+=.08)for(const z of [-220.48,-219.36,-218.42]){
 assert.ok(['parking','yard','walk'].includes(ways.cover(x,z)),[x,z])
}
assert.equal(ways.cover(-537.5,-221.91),'rail')

// An den schrägen Querungen der Nachbarquartiere bildet das
// vermessene Gleis einen leichten Bogen. Die Spurrillen müssen über
// jeden vermessenen Knick hinweg die volle lichte Breite freihalten.
for(const [name,X,Z,cell,zahl] of [
 ['Friloweg',-679,-296,'-700/-300',1],['Feldstrasse',-785,-112,'-800/-200',1],
 ['Staldenstrasse',291,-192,'200/-200',1],['Silostrasse',-1045,6,'-1100/0',2]
]){
 gleise(X,Z)
 const teile=[],achsen=new Map()
 root.traverse(o=>{if(o.name.endsWith(cell))teile.push(o)})
 let anzahl=0
 for(const t of ways.tracks)for(let i=2;i<t.length;i+=2){
   const a=t[i-2],b=t[i-1],L=Math.hypot(t[i]-a,t[i+1]-b),dx=(t[i]-a)/L,dz=(t[i+1]-b)/L
   if(Math.hypot(X-a,Z-b)>12+L)continue
   for(let s=.021;s<L;s+=.136){
     const x=a+s*dx,z=b+s*dz
     if(Math.hypot(x-X,z-Z)>12||ways.cover(x,z)!=='road')continue
     for(const d of [-1.1,-.755,-.68,-.6,0,.6,.68,.755,1.1]){
       const u=x-d*dz,v=z+d*dx,y=walk.base(u,v)
       lot.ray.origin.set(u,y+.34,v)
       const hit=lot.intersectObjects(teile,false)[0]
       const art=hit?.object.name.split(' ')[1],h=hit?.point.y-y
       if(Math.abs(d)===.755)assert.ok(art==='rail'&&h>.024&&h<.037)
       else if(Math.abs(d)===.68)assert.ok(art==='fuge'&&h>.012&&h<.024)
       else assert.ok((art==='gummi'||art==='fuge')&&h>.011&&h<.028)
     }
     achsen.set(t,(achsen.get(t)??0)+1)
     anzahl++
   }
 }
 assert.equal(achsen.size,zahl)
 for(const anzahl of achsen.values())assert.ok(anzahl>=15)
 console.log(name,anzahl,'Querprofile mit je neun Messpunkten')
}
