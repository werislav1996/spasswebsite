import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import './swiss-three.mjs'
import {treeForm,treeGeometry} from '../huttwil/trees.js'
import {wegsaum} from '../huttwil/wegsaum.js'

const data=file=>readFile(new URL('../huttwil/data/'+file,import.meta.url))
const central=JSON.parse(await data('trees.json'))
const {crowns}=JSON.parse(gunzipSync(await data('landscape.bin')))
const forms=JSON.parse(gunzipSync(await data('treeforms.bin')))
assert.equal(forms.central,central.length)
assert.equal(forms.profiles.length,central.length+crowns.length)

// Alle Originalprofile einschliesslich der Aussenkacheln prüfen.
// Die Arten sind Wuchsformen im Spiel, keine botanische Kartierung.
const kinds=new Map(),tints=new Set(),barks=new Set()
for(const [i,[e,s,H]] of [...central,...crowns].entries()){
  const profile=forms.profiles[i]
  const tree=treeForm(e/4,s/4,H/4,false,profile)
  assert.equal(tree.shoulder,(profile>>4)&3)
  assert(tree.r>0&&tree.r<=6.45)
  assert(tree.age>=0&&tree.age<=1)
  kinds.set(tree.kind,tree)
  tints.add(tree.tint);barks.add(tree.bark)
}
kinds.set('weide',treeForm(-216.9,-350.65,5.18,false,0,'weide'))
assert(kinds.size>=20)
assert(tints.size>5000&&barks.size>250)
const totals=[0,0,0]
for(const tree of kinds.values()){
  let previous=0
  const base=5.25
  for(const lod of [1,2,3]){
    const mesh=treeGeometry(THREE,[tree],()=>base,lod)
    const {position:p,laub,normal}=mesh.attributes
    assert(p.count>previous&&p.count%3===0)
    previous=p.count
    totals[lod-1]+=p.count/3
    let top=false,root=false
    const astenden=new Set()
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      assert(Number.isFinite(x+y+z))
      assert(y<=base+tree.h+.0001,'Zu hohe Krone '+tree.kind)
      assert(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99)
      if(laub.array[4*i+3]===19&&y<base)root=true
      if(laub.array[4*i+3]===19&&y>base+.34*tree.h)astenden.add([x,y,z].join())
      if(Math.hypot(x-tree.x,y-base-tree.h,z-tree.z)<.0002)top=true
    }
    assert(root&&top,'Verankerung '+tree.kind+' auf Stufe '+lod)
    if(lod===3)assert(astenden.size>=12,'Verzweigung '+tree.kind)
    mesh.dispose()
  }
}
assert(totals[0]<=kinds.size*24&&totals[1]<=kinds.size*90&&totals[2]<=kinds.size*425)

// Verschiedene Aufbau-Reihenfolgen der Kacheln ändern die Form nicht.
const sample=treeForm(1770.25,-777.75,15.5,true,82)
const geometry=lod=>treeGeometry(THREE,[sample],()=>0,lod)
const a=geometry(3)
geometry(2).dispose();geometry(1).dispose()
const b=geometry(3)
for(const name of ['position','normal','laub'])assert.deepEqual(a.attributes[name].array,b.attributes[name].array)
a.dispose();b.dispose()

// Ein Weg mit einer Biegung. Die nächste Kante liegt links vom
// Stamm, die äusseren Nadeltriebe reichen bis an die zweite Kante.
const spruce=treeForm(0,0,18,true,47,'fichte')
const cover=(x,z)=>x<-.58||z>.79?'path':'forest'
spruce.edge={d:.58,nx:1,nz:0,prune(p,overhang){p[0]=Math.max(-.51-overhang,p[0])}}
spruce.cover=cover
let high=0,low=0
for(const lod of [1,2,3]){
  const g=treeGeometry(THREE,[spruce],()=>0,lod)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=p.getY(i)
    if(h>2.55&&cover(x,z)==='path')high++
    if(h>0&&h<=2.1){
      assert.equal(cover(x,z),'forest')
      low++
    }
  }
  g.dispose()
}
assert(high>0&&low>0)

// Synthetischer 1,2 m breiter Weg zwischen Wald und Wiesen. Der
// Kies darf auf der Wegoberfläche liegen, die Pflanzen bleiben draussen.
for(const kind of ['wald','wiese']){
  const pieces=Array.from({length:160},(_,i)=>({x:i*4,z:0,dx:1,dz:0,len:4,kind,dist:i*4}))
  const cover=(x,z)=>Math.abs(z)<.6?'path':kind==='wald'?'forest':'field'
  const ways={cover,trails:new Map([[1,{pieces}]])}
  const footEdge=(x,z,r)=>Math.abs(z)<.6+r
  const ground={occupied:()=>false}
  const plant=wegsaum({ways,ground,height:()=>0,footEdge},32,(i,j)=>i*512+j)
  let details=0
  function face(a,b,c,colour){
    if([0xceae78,0xa48252,0x9476af,0xceae51,0xc0b475].includes(colour))details++
    for(const p of [a,b,c]){
      assert(p.every(Number.isFinite))
      if(p[1]>.04)assert(Math.abs(p[2])>=.6,'Bewuchs in der Gehlinie '+kind)
    }
  }
  for(let i=0;i<20;i++)plant(face,i,0)
  assert(details>100,'Vegetation fehlt am Weg '+kind)
}
console.log('Huttwil ·',forms.profiles.length,'Kronenprofile ·',kinds.size,'Wuchsformen ·',
  tints.size,'Laubtöne ·',barks.size,'Rindentöne · Ø Dreiecke',totals.map(n=>Math.round(n/kinds.size)))
