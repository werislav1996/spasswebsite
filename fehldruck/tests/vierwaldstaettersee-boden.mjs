// Lokale Kollisionsproben auf der fertig aufgebauten Karte. Startpunkte
// sind Fixtures. Bewegung, Kontakt und Sprung kommen aus dem Spiel.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {stand,move,wall,face,dist} from '../space.js'
import {oeffnen,tueren} from '../swiss-wege.js'
const s=newGame(false,'swiss06'),m=karte(s.op),dt=1/120
s.difficulty='normal'
const ort=p=>[p.x,p.y,p.z].map(v=>+v.toFixed(3)).join('/')
const punkt=([x,z,y=0])=>({x,y,z})
let wege=0,spruenge=0,minimum=Infinity
function gehen(a,b){
 const p={...a},n=Math.ceil(dist(a,b)/.033)
 assert(stand(s,p.x,p.y,p.z,.32),'Start '+ort(p))
 for(let i=1;i<=n;i++){
  move(s,p,(b.x-a.x)/n,(b.z-a.z)/n,.32)
  const h=a.y+(b.y-a.y)*i/n
  assert(Math.abs(p.y-h)<.24&&stand(s,p.x,p.y,p.z,.32),'Boden '+ort(p)+' zu '+ort(b))
 }
 assert(dist(b,p)<.002,'Blockiert '+ort(a)+' über '+ort(p)+' zu '+ort(b))
 wege++
}
function strecke(...liste){
 const punkte=liste.map(punkt)
 for(let i=1;i<punkte.length;i++){
  gehen(punkte[i-1],punkte[i]);gehen(punkte[i],punkte[i-1])
 }
}
function sprung(a,b,erwartet,sprint=false){
 const q=structuredClone(s),p=q.p
 Object.assign(p,a,{yaw:face(a,b)})
 assert(stand(q,p.x,p.y,p.z,.32,2.12),'Anlauf '+ort(p))
 for(let i=0;i<190;i++){
  step(q,{jump:!i,z:1,sprint},dt)
  assert(!q.transit,'Automatischer Überstieg '+ort(a))
  if(!i)assert(!p.ground&&p.vy>0,'Kein Absprung '+ort(a))
  if(p.ground)break
 }
 assert(p.ground&&stand(q,p.x,p.y,p.z,.32),'Kontakt '+ort(a)+' → '+ort(b)+' bei '+ort(p))
 if(erwartet!==undefined){
  assert(dist(a,p)>.9,'Zu wenig Sprungweite '+ort(a)+' → '+ort(p))
  assert(Math.abs(p.y-erwartet)<.02,'Falsches Podest '+ort(a)+' → '+ort(p))
 }
 const landung={...p}
 for(let j=0;j<18;j++)step(q,{z:-1},dt)
 assert(dist(landung,p)>.38,'Rückweg '+ort(a)+' → '+ort(landung)+' → '+ort(p))
 spruenge++
}

const treppen=m.ways.filter(e=>e.kind==='stairs')
assert.equal(treppen.length,4)
for(const {a,b,w} of treppen){
 const d=dist(a,b),dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
 function an(u,seitlich){
  return {x:a.x+u*dx-dz*seitlich,y:a.y+(b.y-a.y)*u/d,z:a.z+u*dz+dx*seitlich}
 }
 for(const quer of [0,-.86,.86]){
  gehen(an(0,quer),an(d,quer));gehen(an(d,quer),an(0,quer))
  for(let i=0;i<=80;i++){
   const p=an(d*i/80,quer),h=untergrund(m,p.x,p.z,p.y)
   assert(Math.abs(h-p.y)<.24,'Absatz '+ort(p))
   const frei=.18+wall(s,{...p,y:p.y+.18,z:p.z},{x:0,y:1,z:0},8).d
   assert(frei>2.44,'Kopffreiheit '+ort(p))
   minimum=Math.min(minimum,frei)
  }
 }
 for(const seite of [-1,1])for(let i=1;i<40;i++){
  const p=an(d*i/40,0),rand=an(d*i/40,seite*(w/2-.1))
  assert(!stand(s,rand.x,rand.y,rand.z,.32),'Geländerlücke '+ort(rand))
  const hit=wall(s,{...p,y:p.y+1.02},{x:-dz*seite,y:0,z:dx*seite},w/2+.14)
  assert(hit.body&&Math.abs(hit.d-w/2)<.32,'Kein Holm bei '+ort(rand))
 }
 // Ein seitlicher Sprung aus dem Sprint darf auch bergab nicht auf die
 // falsche Seite des Handlaufs führen. Nur hier ist die Weite unerheblich.
 for(const seite of [-1,1])for(const u of [.2,.45,.75]){
  const rand=seite*w/2,start=an(d*u,rand-seite)
  for(const f of [0,.37,-.37,1,-1,1.8,-1.8,2.1,-2.1,2.45,-2.45,99,-99]){
   for(const sprint of [false,true])sprung(start,an(d*u+f,rand),undefined,sprint)
  }
 }
 for(const ende of [0,d]){
  const vor=ende?1:-1
  for(const rand of [-1,1])for(const schraeg of [0,.38]){
   const a=an(ende-vor*(an(ende,0).y?1:1.55),rand*(.8-schraeg)),b=an(ende+vor*.86,.8*rand)
   sprung(a,b,an(ende,0).y)
  }
 }
}

// Freie Flächen, Querverkehr, Rundwege und Kranstand unter der Empore.
strecke([-110,0],[-75,0],[-39,11],[-22,4],[-7,0])
strecke([-75,12],[-42,-12],[-20,0])
strecke([2783,32],[2788,16],[2799,4],[2816,0],[2836,0],[2838,-3.6],[2846,-3.6],[2898,0])
strecke([2832,-9],[2842,-9],[2848,-12])
strecke([2797,23],[2822,8],[2832,1.5])
strecke([2884,84],[2925,84],[2978,84])
// Beidseits des Trottoirs über den früheren Abbruch hinaus. Der Fahrweg
// und die Mauer unter der Rohrbrücke bleiben eigenständige Flächen.
strecke([2931,71],[2931,84],[2931,104],[2941,95],[2941,74])
strecke([2904,97],[2925,96],[2930,89])
strecke([3054,39],[3054,75])
strecke([-60,9],[-60,24],[-92,20],[-80,20],[-80,10])
strecke([-60,-9],[-60,-23],[-98,-23],[-98,-17.5],[-110,-17.5],[-111,-24])
assert(!stand(s,-96,0,-31))
assert(!stand(s,-102,0,-24))
assert(!stand(s,2904,0,76))
assert(!stand(s,2901,0,110))
assert(!stand(s,2930,0,116.5))
assert(untergrund(m,2930,118,0)<0)
assert(untergrund(m,3039,60,0)<0)
assert.equal(untergrund(m,2931,84,0,'belag'),'asphalt')
assert.equal(untergrund(m,2931,76,0,'belag'),'wet')
assert.equal(untergrund(m,2931,77,0),.12)
strecke([2905.5,-4],[2953.5,-4])
for(const x of [2916,2942])strecke([x,-4],[x,15])
strecke([2923,8.55],[2937,8.55],[2937,14],[2923,14],[2923,8.55])
strecke([2934.5,-4.65,3.1],[2941,-4.65,3.1],[2941,0,3.1],[2934.5,0,3.1],[2934.5,-4.65,3.1])
strecke([3037,87],[3044,87],[3044,92],[3037,92],[3037,87])
strecke([3059,73.3],[3074,73.3],[3074,81],[3059,81],[3059,73.3])
for(const [x,z,y] of [[2774,38.6,0],[2791,24.4,0],[2955,15,0],[2927,16.3,0],[2930,5.9,3.1]]){
 for(const winkel of [0,.32,-.32])sprung({x,y,z},{x:x+1,y,z:z+winkel},y)
}
// Bei offenen Türen mittig und beidseits mit 4 cm Luft zur Zarge.
for(const {id,x,z,w,d} of m.doors){
 assert(oeffnen(s,id))
 for(let i=0;i<120;i++)tueren(s,dt,()=>{})
 assert.equal(s.sw.doors[id].open,1)
 for(const seite of [-1,0,1]){
  const u=seite*(Math.max(w,d)/2-.36)
  if(w>d)strecke([x+u,z-.62],[x+u,z+.62])
  else strecke([x-.62,z+u],[x+.62,z+u])
 }
}
// Feste Geländer in der Mitte und auf beiden Seiten prüfen.
for(const [x,z,u,v,y] of m.rails){
 for(const t of [.05,.5,.95]){
  const p={x:x+t*(u-x),y,z:z+t*(v-z)}
  assert(!stand(s,p.x,p.y,p.z,.32),'Offenes Geländer '+ort(p))
 }
}
for(const platz of [m.nodes.Seeausflug,m.nodes.Landefeld]){
 const {x,z,w,d}=platz
 for(const seite of [-1,1])for(const n of [-1,0,1]){
  const sx=(w/2-.5)*seite,sz=(d/2-.5)*seite
  assert(stand(s,x+n*sx,0,z+sz,.32),'Längskante '+platz.name)
  assert(stand(s,x+sx,0,z+n*sz,.32),'Querkante '+platz.name)
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,b=(i+1)*Math.PI/24
  gehen({x:x+Math.cos(a)*6.2,y:0,z:z+Math.sin(a)*6.2},{x:x+Math.cos(b)*6.2,y:0,z:z+Math.sin(b)*6.2})
 }
}
for(const [x,z] of [[9.8,0],[0,10.8],[0,-10.8],[2782,0],[2800,-15],[2783,42]])
 assert(untergrund(m,x,z,0)<0,'Falscher Boden über Wasser '+x+'/'+z)
assert.equal(untergrund(m,2929,0,0),0)
assert.equal(untergrund(m,2929,0,3.1),3.1)
console.log('Bodenprobe ·',wege,'Strecken ·',spruenge,'Sprünge · lichte Höhe ab',minimum.toFixed(2),'m')
