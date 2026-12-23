// Geometrieprobe der beiden Äste und der festen Zwischenpunkte der Vorhut.
// Keine aufgestellten Fahrzeuge, keine Änderung von Positions- oder Missionsdaten.
import assert from 'node:assert/strict'
import {karte,untergrund} from '../swiss-karte.js'
import {baum,felsen} from '../swiss-kulisse-orte.js'
import {seeBild} from '../swiss-mittelland-see.js'
import {achse,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {face,stand} from '../space.js'
import {newGame} from '../mission.js'

const s=newGame(false,'swiss03'),m=karte(s.op),teile=[],seen=[]
const wege=m.ways.filter(e=>['werkhof','land','obst','wald','dorf','hof','forst'].includes(e.ast))
assert(m.mittellandWege.hof.includes(m.nodes.Mostweg))
assert(m.mittellandWege.spange.includes(m.nodes.Hintergasse))
assert(m.konvoi.obst.some(q=>q.name==='Mostweg'))
function messen(x,y,z,w,h,d,farbe,stil,rx=0,ry=0,rz=0){
 assert([x,y,z,w,h,d,rx,ry,rz].every(Number.isFinite),'Ungültiges Bauteil')
 if(stil===20&&w>100)for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
  seen.push({x:x+u*Math.cos(ry)+v*Math.sin(ry),z:z-u*Math.sin(ry)+v*Math.cos(ry)})
 // Die geneigten Matten unter der Fahrbahn sind keine aufrechten Hindernisse.
 if(!rx&&!rz)teile.push({x,y,z,w,h,d,ry})
}
let seed=1729
const k={box:messen,ell:messen,cyl:messen,shaft:messen,sign(){},flat(){},
 random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),
 wire(x,y,z,X,Y,Z,b){
  messen((x+X)/2,(y+Y)/2,(z+Z)/2,Math.abs(X-x)+b,Math.abs(Y-y)+b,Math.abs(Z-z)+b)
 }}
seeBild(k,m,[],{baum,felsen})
assert(seen.length>=8)
for(const {a,b,w} of wege){
 const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
 if(a.name==='Dorfplatz'||a.name==='Feldkurve')
  for(const p of seen)assert(dx*(p.z-a.z)-dz*(p.x-a.x)<0,'See rechts von '+a.name)
 // Projektion der gedrehten Hüllquader auf die lokalen Strassenachsen.
 // Auch die runden Endkappen und die engere Einmündung der Mosterei zählen.
 for(const o of teile){
  const t=((o.x-a.x)*dx+(o.z-a.z)*dz)/L,r=((o.z-a.z)*dx-(o.x-a.x)*dz)/L
  const y=a.y+(b.y-a.y)*Math.max(0,Math.min(1,t/L))
  if(o.y+o.h/2<=y+.09||o.y-o.h/2>=y+2.65)continue
  const v=Math.atan2(dz,dx)+o.ry,c=Math.abs(Math.cos(v)),u=Math.abs(Math.sin(v))
  const l=(c*o.w+u*o.d)/2,q=(u*o.w+c*o.d)/2
  const rand=Math.hypot(Math.max(0,Math.abs(r)-q),Math.max(0,-t-l,t-L-l))-w/2
  assert(rand>=-.03,a.name+' → '+b.name+' überbaut bei '+[o.x,o.y,o.z])
 }
}
const {w,d,h}=fahrzeugMasse('car')
let proben=0
for(const spur of [m.routes.car2,m.routes.obst,m.konvoi.vorhut,m.konvoi.obst,m.mittellandWege.spange,m.konvoi.kolonne.filter(p=>p.x>3000)]){
 for(let i=1;i<spur.length;i++){
  const a=spur[i-1],b=spur[i],yaw=face(a,b),n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)*2)
  for(let j=0;j<=n;j++){
   const v={yaw,x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n,z:a.z+(b.z-a.z)*j/n}
   for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){
    const p=achse(v,x,z),y=untergrund(m,p.x,p.z,p.y)
    assert(Math.abs(p.y-y)<=.235&&stand(s,p.x,y,p.z,.05,h,b=>!!b.fahrzeug),'Feste Fahrspur blockiert bei '+[p.x,p.y,p.z])
    proben++
   }
  }
 }
}
const abschluss=m.solids.filter(b=>String(b.id).startsWith('waldweg-'))
assert.equal(abschluss.length,7)
for(const b of abschluss)assert(!stand(s,b.x,4,b.z),b.id)
console.log({abschnitte:wege.length,aufrechteKoerper:teile.length,fahrzeugecken:proben,seeEckenLinks:seen.length})
