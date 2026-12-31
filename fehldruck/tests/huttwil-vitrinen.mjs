// node fehldruck/tests/huttwil-vitrinen.mjs
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {loadBuildings} from '../huttwil/buildings.js'
import {roofLimit} from '../huttwil/eaves.js'
import {zentrumsfluegel} from '../huttwil/zentrumsfluegel.js'
import {treppenachse} from '../huttwil/fensterprofil.js'
import {aushang} from '../huttwil/ladenzeiten.js'
import {shops,shopWindow} from '../huttwil/shops.js'
import {vitrinen} from '../huttwil/vitrinen.js'

assert.equal(treppenachse(null,4.15,2.74,5,3),1)
assert.equal(treppenachse(null,4.15,2.74,5,1),-1)
assert.equal(treppenachse('schule',4.15,2.74,5,3),-1)
assert.equal(treppenachse(null,5.55,2.74,5,4),-1)
const orig=globalThis.fetch
globalThis.fetch=async url=>new Response(await readFile(url))
const {rings:[r],roofs}=(await loadBuildings().finally(()=>{globalThis.fetch=orig})).find(b=>b.id===191751391)
const faces=[]
for(let i=0;i<r.length;i+=2){
 const x=r[i],z=r[i+1],a=r[(i+2)%r.length]-x,b=r[(i+3)%r.length]-z
 const len=Math.hypot(a,b)
 faces.push({x,z,dx:a/len,dz:b/len,len})
}
let gross=0,wohnung=0,loggien=0
const kit={box(x,y,z,w,h,d,c,m,rx,yaw){
 assert(Number.isFinite(x+y+z+w+h+d+c+yaw)&&Math.min(w,h,d)>0)
 if(m===8)gross++
 if(c===0x89969a)loggien++
 if(Math.floor(m)===36)wohnung++
 for(const t of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){
   const a=x+Math.cos(yaw)*t+Math.sin(yaw)*v,b=z-Math.sin(yaw)*t+Math.cos(yaw)*v
   assert(y+h/2<roofLimit(roofs,a,b),'Dachschnitt in der Coop-Seitenwand')
 }
}}
zentrumsfluegel({kit,height:()=>-1.4},faces,roofs)
assert.equal(wohnung,62)
assert.equal(gross,10)
assert.equal(loggien,14)
const drucke=new Set(),nichts=()=>{}
let scheiben=0,tueren=0
for(const shop of shops){
 const [x,z,X,Z]=shop.wall,len=Math.hypot(X-x,Z-z)
 const k=new Proxy({stamp:name=>name},{get:(d,key)=>d[key]??nichts})
 const s={id:shop.id,k,len,p:(...a)=>a,at:()=>0,a:0,block:nichts,post:nichts,slab:nichts,box:nichts,
   poster(name,u,y,v,w,h){
     if(name?.startsWith('Wochenplan ')){
       assert.equal(name,'Wochenplan '+shop.id)
       assert(aushang.some(([id,kind,quelle])=>id===shop.id&&kind===shop.kind&&quelle.startsWith('https://')))
       assert(y-h/2>1.25&&y+h/2<1.85&&v>.316&&w<.53&&u>w/2&&u<len-w/2)
       drucke.add(name)
       tueren++
     }
   }}
 shopWindow(s,shop)
}
assert.equal(drucke.size,5)
assert.equal(tueren,6)
for(const kind of ['food','bakery','shoes','optics','books','pharmacy','gifts']){
 for(let n=0;n<24;n++){
   const breite=.76+n*.053,hoehe=1.19+n*.063
   let anzahl=0
   function form(x,y,z,w,h,t,farbe){
     assert(Number.isFinite(x+y+z+w+h+t+farbe))
     assert(Math.min(w,h,t)>.004&&Math.abs(x)+w/2<breite/2)
     assert(y-h/2>=0&&y+h/2<hoehe)
     assert(z-t/2>.22&&z+t/2<.373,kind+' ausserhalb der Vitrine')
     anzahl++
   }
   vitrinen({p:(...a)=>a,box:form,k:{cyl:form,ell:form},a:0},kind,0,breite,0,hoehe,n)
   assert(anzahl>20)
   scheiben++
 }
}
console.log('Coop-Seitenwände',wohnung,'Wohnöffnungen',loggien,'Loggien',gross,'Glasfelder',
 tueren,'Aushänge',scheiben,'Prüfauslagen')
