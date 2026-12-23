// Lokale Bewegungsproben. Jeder Sprung beginnt auf einer eigenen Kopie
// der Spielwelt. Zwischen Absprung, Landung und Rückweg läuft nur step().
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {clear,dist,face,stand,wall} from '../space.js'
import {karte,untergrund} from '../swiss-karte.js'
import {bewegteBauten} from '../swiss-requisiten.js'
import {gang} from '../swiss-wege.js'
import {terminalBild} from '../swiss-kloten-terminal.js'
import {mobiliar} from '../swiss-requisiten-bild.js'

const m=karte('swiss02'),dt=1/120,stumm=()=>{}
const s=newGame(false,m.id)
const test=s.enemies[0],fenster={x:-255,y:13.43,z:-99.94}
assert(clear(s,{...test,y:test.y+1.56},fenster))
assert(!stand(s,-252.4,12,-101))
let ende,blick
for(let i=0;i<1080;i++){
 step(s,{},dt,stumm)
 const [wagen,arm]=bewegteBauten(s)
 assert(Math.abs(wagen.x-(-256+8.2*Math.max(0,(s.sw.rollweg-.18)/.82)))<.001)
 assert.equal(arm.kind==='sschranke',s.sw.rollweg<.18-.01*.18/3.96)
 if(arm.kind==='sschranke')assert(!stand(s,arm.x,12,arm.z))
 if(s.sw.freigabe&&!blick)blick=wall(s,{...test,y:13.43},{x:Math.sin(test.yaw),z:-Math.cos(test.yaw),y:0},1.8).body
 if(s.sw.rollweg===1){ende=s.t;break}
}
assert(ende&&s.sw.freigabe>2&&Math.abs(ende-s.sw.freigabe-5.7)<.02)
assert.equal(blick?.kind,'spkw')
for(const z of [-102.25,-101,-99.8])assert(gang(s,{x:-253.5,y:12,z},{x:-251.1,y:12,z}))
console.log('Schranke / Freigabe / Wagen am Halt',s.sw.freigabe.toFixed(3),ende.toFixed(3))

// Zwischen den Wagen und quer zur Reihe bis an den Pfeiler. Auch wenn
// der höhere Wagen ein Dachgepäckstück trägt, bleibt sein Nachbarplatz frei.
for(const [x,z,X,Z] of [[-265,-90.35,-259,-90.35],[-258.9,-89.9,-258.9,-82.8],
 [-284,-106,-284,-94],[-274,-90,-261,-90],[-261.4,-98,-251,-97],[-267,-93,-267,-79.5]]){
 const a={x,y:12,z},b={x:X,y:12,z:Z}
 assert(gang(s,a,b)&&gang(s,b,a),'Parkreihe '+[x,z,X,Z])
}
for(const q of m.solids.filter(q=>q.id==='Dachbox')){
 const auto=m.props.find(b=>b.type==='auto'&&b.room==='Parkdeck'&&b.x===q.x&&Math.abs(b.z-q.z)<.5)
 assert(auto&&Math.abs(q.y-q.h/2-auto.y-auto.h/2)<.001)
}

// Kontakt der tatsächlich gezeichneten Quader, einschliesslich der
// Beschläge und der kleinen Arbeitsmittel aus dem allgemeinen Tresenmodell.
const teile=[],aufnehmen=(x,y,z,w,h,d)=>teile.push({x,y,z,w,h,d})
const k={box:aufnehmen,cyl:aufnehmen,halo:aufnehmen,wire:stumm,shade:stumm,flat:stumm,stamp:stumm,poster:stumm,begin:()=>({}),end:stumm}
terminalBild(k,m,[])
const waagen=teile.filter(b=>b.w===1.04&&b.h===.19&&b.d===.61)
const koffer=teile.filter(b=>b.w===.81&&b.h===.46&&b.d===.48)
assert.equal(waagen.length,4)
assert.equal(koffer.length,1)
const traegt=(a,b)=>Math.abs(a.y+a.h/2-b.y+b.h/2)<1e-6&&
 Math.abs(a.x-b.x)+b.w/2<=a.w/2&&Math.abs(a.z-b.z)+b.d/2<=a.d/2
assert(waagen.some(a=>traegt(a,koffer[0])))
teile.length=0
for(const b of m.props)if(b.type==='tresen'&&b.room==='Schalter')mobiliar(k,b,m,[])
for(const w of waagen){
 assert(teile.some(q=>traegt(q,w)))
 assert(!teile.some(q=>Math.abs(q.x-w.x)<(q.w+w.w)/2&&Math.abs(q.z-w.z)<(q.d+w.d)/2&&
  Math.abs(q.y-w.y)<(q.h+w.h)/2-1e-6))
}
console.log('Vier Waagen bündig, ein Koffer vollständig auf der Waage')

const ticket=newGame(false,m.id)
const treppen=m.ways.filter(e=>e.kind==='stairs')
assert.equal(treppen.length,14)
assert.equal(treppen.filter(({a,b})=>(a.name+b.name).includes('B14')).length,2)
let anzahl=0
for(const e of treppen){
 const {a,b,w}=e
 const L=dist(a,b),dx=(b.x-a.x)/L,dz=(b.z-a.z)/L
 for(const r of [-1,1])for(const j of [-1,1])for(const diagonal of [0,1,-1])for(const nahe of [false,true]){
  const start=r===1?a:b,ziel=r===1?b:a
  const U=nahe?1-1.6/L:.26,offset=j*(w/2-.43)
  const q=structuredClone(ticket),p=q.p
  Object.assign(p,{x:start.x+U*(ziel.x-start.x)+dz*offset,z:start.z+U*(ziel.z-start.z)-dx*offset,
   y:start.y+U*(ziel.y-start.y),yaw:face(start,ziel)})
  const t=[start.name,'→',ziel.name,'Kante',j,['diagonal innen','gerade','diagonal aussen'][diagonal+1]]
  const ort=()=>[p.x,p.y,p.z].map(k=>k.toFixed(3)).join('/')
  const msg=()=>t.join(' ')+' '+ort()
  assert(stand(q,p.x,p.y,p.z),msg())
  const pos={...p}
  for(let i=0;i<155;i++){
   step(q,{jump:i===0,z:1,x:-.41*j*r*diagonal},dt,stumm)
   if(i===0)assert(!p.ground&&p.vy>0,msg())
   if(p.ground)break
  }
  const landung={...p},u=((p.x-a.x)*dx+(p.z-a.z)*dz)/L
  assert(p.ground&&dist(landung,pos)>1.13,msg())
  assert(Math.abs(p.y-(a.y+Math.max(0,Math.min(1,u))*(b.y-a.y)))<.04,msg())
  assert.equal(untergrund(m,p.x,p.z,p.y),p.y,msg())
  for(let i=0;i<19;i++)step(q,{z:1},dt,stumm)
  assert(dist(landung,p)>.38,msg())
  const vor={...p}
  for(let i=0;i<19;i++)step(q,{z:-1},dt,stumm)
  assert(dist(vor,p)>.38,msg())
  anzahl++
 }
}
console.log('Treppen / Sprungfälle',treppen.length,anzahl)
for(const e of m.ways){
 const {a,b,kind}=e
 if(!treppen.includes(e)&&!(kind==='indoor'&&/Nord|Süd/.test(a.name+b.name)))continue
 assert(gang(ticket,a,b)&&gang(ticket,b,a),a.name+' ↔ '+b.name)
}
// Vom letzten Tritt seitlich bis hinter das Glas laufen. Nur die freie
// Kante, nie der Durchlass selbst, darf auf Hüfthöhe den Strahl schneiden.
const galerie=m.podeste.filter(r=>/^(Ostpodest|Podest) (Nord|Süd)$/.test(r.name))
assert.deepEqual(galerie.map(r=>r.name).sort(),['Ostpodest Nord','Ostpodest Süd','Podest Nord','Podest Süd'])
for(const r of galerie){
 assert.equal(r.y,9.62)
 const j=Math.sign(r.z+62)
 for(const v of [-1,0,1]){
  const p={x:r.x+v,y:9.62,z:-62+j*9.54},q={...p,z:-62+j*14}
  assert(gang(ticket,p,q)&&gang(ticket,q,p),r.name+' Durchlass '+v)
  assert(!wall(ticket,{...p,y:10.14},{x:0,y:0,z:j},3.4).body)
 }
}
console.log('Galeriedurchlässe beidseitig frei')
