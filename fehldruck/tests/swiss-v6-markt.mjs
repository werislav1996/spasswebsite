import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {stand,wall,add,clear} from '../space.js'
import {shot,fly} from '../combat.js'
import {launchSalvo} from '../flugbahn.js'
import {standBild} from '../swiss-marktstand.js'

const varianten=new Set(),winkel=new Set(),leer=()=>{}
let zahl=0,raster=0,treffer=0,schuesse=0
for(const n of folge){
 const s=fresh(kennung(n)),m=karte(s.op)
 for(const b of m.props.filter(b=>b.type==='kiosk')){
  const ca=Math.cos(b.angle),sa=Math.sin(b.angle)
  const punkt=(u,v,t)=>({x:b.x+u*ca+t*sa,y:b.y-b.h/2+v,z:b.z+t*ca-u*sa})
  const dir=k=>({x:k*sa,y:0,z:k*ca})
  const gezeichnet=[]
  const beobachte=(...a)=>gezeichnet.push(a)
  standBild({box:beobachte,cyl:beobachte,ell:beobachte},b,m,leer,leer)
  assert.equal(gezeichnet.length,b.bauteile.length)
  assert(b.bauteile.every((q,i)=>gezeichnet[i].slice(0,3).every((v,j)=>v===q.masse[j])))
  assert(!stand(s,b.x,b.y-b.h/2,b.z))
  zahl++;winkel.add(b.angle)
  for(const k of [-1,1]){
   const v=dir(k)
   // Der Strahl beginnt im Abstand von 4 cm vor dem Stand. Auch ein
   // dahinter stehender zweiter Stand darf diese Probe nicht verfälschen.
   for(let i=-11;i<=11;i++)for(let j=0;j<=20;j++){
    const u=i*.1,h=.166+j*.11,a=punkt(u,h,-k*.615),z=punkt(u,h,k*.615)
    const hit=wall(s,a,v,1.23)
    raster++
    assert.notEqual(hit.body,b)
    if(hit.body?.kind==='standteil')treffer++
    if(h<.83)assert(['Theke','Brett'].includes(hit.body?.name))
    if(h>1.52&&h<1.94){
     const frei=b.standart==='offen'
     assert.equal(!hit.body,frei,JSON.stringify([b.room,b.standart,k,u,h,hit.body?.name]))
     assert.equal(clear(s,a,z,.01,true),frei)
    }
   }
   for(const i of [-1,1]){
    const p=punkt(i*(2.45/2-.052),1.62,-k*.616)
    const kontakt=wall(s,p,v,1.23).body
    if(b.standart==='abgedeckt')assert(['Pfosten','Plane','Seitenplane'].includes(kontakt?.name))
    else assert.equal(kontakt?.name,'Pfosten')
   }
   const dach=wall(s,punkt(.45,2.6,.21),{x:0,y:-1,z:0},.5)
   assert.equal(dach.body?.name,'Dach')
   assert.equal(dach.body?.mat,'paper')
   const p=punkt(-1.26,1.73,-k*.31),q=punkt(1.26,1.73,k*.31)
   const seitlich=b.standart!=='abgedeckt'
   assert.equal(clear(s,p,q,.01,true),seitlich)
  }
  if(varianten.has(b.standart))continue
  varianten.add(b.standart)
  for(const [id,pellets] of [['pistol',1],['pump',7]]){
   const v=dir(-1),a=punkt(.01,1.66,.98),emit=e=>events.push(e),events=[]
   Object.assign(s.p,{...a,y:a.y-1.66,eye:1.66,yaw:b.angle,pitch:0})
   const patronen={id,origin:add(a,v,.1),range:1.67,damage:21,pellets,type:'shot',hand:'R',load:'normal',yaw:Math.atan2(v.x,-v.z),pitch:0}
   // Derselbe Stand als Ziel in Normalzeit und in der laufenden Flugbahn.
   shot(s,patronen,emit)
   const fest=b.standart!=='offen'
   assert.equal(events.some(e=>e.type==='impact'),fest,b.standart+' '+id)
   events.length=0
   launchSalvo(s,patronen,Array(pellets).fill(v))
   s.t+=.1;fly(s,.1,emit)
   assert.equal(events.some(e=>e.type==='impact'),fest,b.standart+' '+id+' Flug')
   schuesse+=2
  }
 }
}
assert.equal(zahl,31)
assert.equal(winkel.size,4)
assert.equal(varianten.size,4)
console.log({zahl,raster,treffer,schuesse,varianten:[...varianten]})
