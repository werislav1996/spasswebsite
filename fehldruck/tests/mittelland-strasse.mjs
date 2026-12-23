// Fahrbahndecke und lichte Breite der ersten Fahrt einschliesslich aller
// festen Zwischenpunkte. Der Test bewegt keine Spielfigur und ersetzt
// nicht die dynamischen Szenarien in mittelland-fahrt-kanten.
import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {newGame} from '../mission.js'
import {face,stand} from '../space.js'
import {baum,felsen} from '../swiss-kulisse-orte.js'
import {zubringerBild} from '../swiss-mittelland-zubringer.js'

const s=newGame(false,'swiss03'),m=karte(s.op),teile=[]
const {w,h,d}=fahrzeugMasse('car')
assert.deepEqual(m.routes.car1.filter(p=>['Viadukt','Tunnelportal','Röhre','Galerie'].includes(p.name)).map(p=>[p.name,p.y]),
 [['Viadukt',13],['Tunnelportal',12],['Röhre',9],['Galerie',7]])
assert.equal(m.konvoi.kolonne[0].name,'Viadukt')
assert.equal(m.nodes.Uferstrasse.y,1)
assert(m.konvoi.verfolger[0].x<m.start.x)
assert(m.routes.ufer.includes(m.nodes.Hafenbrücke))
assert(m.ways.filter(e=>e.kind==='tunnel').length>20)
let seed=31
function koerper(x,y,z,b,h,t,c,stil,rx=0,ry=0,rz=0){
 assert([x,y,z,b,h,t,rx,ry,rz].every(Number.isFinite))
 assert(Math.min(b,h,t)>0)
 // Lokale YXZ-Drehung des Renderers. Bei einem liegenden Lüfter
 // wird der Durchmesser zur Höhe und die Zylinderlänge zur Breite.
 const sin=Math.abs(Math.sin(rz)),cos=Math.abs(Math.cos(rz))
 const hoehe=(h*cos+b*sin)*Math.abs(Math.cos(rx))+t*Math.abs(Math.sin(rx))
 if(h<.04&&stil===0)return // Bodenpfeil auf dem geneigten Belag
 teile.push({x,y,z,b:b*cos+h*sin,h:hoehe,t,ry,stil})
}
let gruppiert=false
const k={box(...werte){if(!gruppiert)koerper(...werte)},cyl:koerper,shaft:koerper,ell:koerper,wire(){},flat(){},sign(){},
 begin(){gruppiert=true;return {position:{set(...p){assert(p.every(Number.isFinite))}},rotation:{}}},end(){gruppiert=false},
 random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const bewegt=[]
zubringerBild(k,m,{baum,felsen},bewegt)
for(const f of bewegt)for(const t of [0,10,22,58])f({t})
for(const [name,linie] of Object.entries({car1:m.routes.car1,ufer:m.routes.ufer,
 R1:m.konvoi.R1,verfolger:m.konvoi.verfolger,kolonne:m.konvoi.kolonne})){
 let ecken=0,abweichung=0
 for(let n=1;n<linie.length;n++){
  const a=linie[n-1],b=linie[n],yaw=face(a,b),dx=b.x-a.x,dz=b.z-a.z
  const L=Math.hypot(dx,dz),N=Math.ceil(L*2)
  for(let i=0;i<=N;i++){
   const v={x:a.x+dx*i/N,y:a.y+(b.y-a.y)*i/N,z:a.z+dz*i/N,yaw}
   for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){
    const p=achse(v,x,z),y=untergrund(m,p.x,p.z,p.y)
    abweichung=Math.max(abweichung,Math.abs(y-p.y))
    assert(abweichung<=.235&&stand(s,p.x,y,p.z,.05,h,o=>!!o.fahrzeug),name+' bei '+[p.x,p.y,p.z,y])
    ecken++
   }
  }
  // Projektion auf Längs- und Querachse der befahrenen Spur. Die flachen
  // Farbmarkierungen und die Matten unter der Fahrbahn bleiben ausserhalb.
  for(const o of teile){
   const t=((o.x-a.x)*dx+(o.z-a.z)*dz)/L,r=((o.z-a.z)*dx-(o.x-a.x)*dz)/L
   const y=a.y+(b.y-a.y)*Math.max(0,Math.min(1,t/L))
   if(o.y+o.h/2<=y+.12||o.y-o.h/2>=y+h||o.h<.1)continue
   const v=Math.atan2(dz,dx)+o.ry,c=Math.abs(Math.cos(v)),u=Math.abs(Math.sin(v))
   const l=(c*o.b+u*o.t)/2,q=(u*o.b+c*o.t)/2
   if(t+l<-d/2||t-l>L+d/2||Math.abs(r)>w/2+q)continue
   // An Knicken zusätzlich entlang der beiden Bauteilachsen trennen.
   const X=o.x-(a.x+b.x)/2,Z=o.z-(a.z+b.z)/2
   if(Math.abs(X*Math.cos(o.ry)-Z*Math.sin(o.ry))>(o.b+c*(L+d)+u*w)/2||
      Math.abs(X*Math.sin(o.ry)+Z*Math.cos(o.ry))>(o.t+u*(L+d)+c*w)/2)continue
   assert.fail(name+' Sichtkörper bei '+[o.x,o.y,o.z]+' zwischen '+[a.x,b.x])
  }
 }
 console.log(name,{ecken,abweichung:+abweichung.toFixed(3)})
}
