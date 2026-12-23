// Der Quader-Test für Häuser erfasst die generierten Felsdreiecke nicht.
// Hier wird jedes Dreieck im lokalen, geneigten Strassenraum geschnitten.
import assert from 'node:assert/strict'
import {karte} from '../swiss-karte.js'
import {felsgruppe,felsen} from '../swiss-kulisse-fels.js'
import {seeBild} from '../swiss-mittelland-see.js'
import {zubringerBild} from '../swiss-mittelland-zubringer.js'

const m=karte('swiss03')
const nichts=()=>{}
function schneiden(poly,k,grenze,sinn){
 const aus=[]
 for(let j=0;j<poly.length;j++){
  const a=poly[j],b=poly[(j+1)%poly.length]
  const innen=(a[k]-grenze)*sinn>=0
  if(innen)aus.push(a)
  if(innen!==((b[k]-grenze)*sinn>=0)){
   const f=(grenze-a[k])/(b[k]-a[k])
   aus.push(a.map((x,i)=>x+f*(b[i]-x)))
  }
 }
 return aus
}
function trifft(pos,e){
 const {a,b,w}=e,x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z),X=x/L,Z=z/L
 const grenzen=[[0,0,1],[0,L,-1],[1,-w/2,1],[1,w/2,-1],[2,.08,1],[2,3.1,-1]]
 for(let i=0;i<pos.length;i+=9){
  let poly=[]
  for(let j=i;j<i+9;j+=3){
   const dx=pos[j]-a.x,dz=pos[j+2]-a.z,t=X*dx+Z*dz
   poly.push([t,X*dz-Z*dx,pos[j+1]-a.y-t*(b.y-a.y)/L])
  }
  for(const [k,u,s] of grenzen){
   poly=schneiden(poly,k,u,s)
   if(!poly.length)break
  }
  if(poly.length)return true
 }
 return false
}
const fehler=new Set()
for(let seed of [31,1729,37411]){
 const k={box:nichts,flat:nichts,ell:nichts,sign:nichts,wire:nichts,cyl:nichts,shaft:nichts,
  begin:()=>({}),end:nichts,random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 const landschaft={baum:nichts,felsen(k,x,y,z,w,h,d){
  const gruppe=felsgruppe(k)
  gruppe.pos.length=gruppe.farbe.length=0
  felsen(k,x,y,z,w,h,d)
  for(const e of m.ways){
   if(!['road','tunnel'].includes(e.kind))continue
   const {a,b}=e
   if(Math.abs(x-(a.x+b.x)/2)>Math.abs(a.x-b.x)/2+w*.72+e.w/2||
      Math.abs(z-(a.z+b.z)/2)>Math.abs(a.z-b.z)/2+d*.72+e.w/2)continue
   if(trifft(gruppe.pos,e))fehler.add([e.ast||a.name,Math.round(a.x),Math.round(x),Math.round(z)].join('/'))
  }
 }}
 zubringerBild(k,m,landschaft,[])
 seeBild(k,m,[],landschaft)
}
assert.deepEqual([...fehler],[],'Fels ragt in den Lichtraum (Ast / Streckenpunkt / Fels X / Z)')
console.log('Drei Felsprofile, alle Strassen bis 3,10 m Höhe frei.')
