// Kein Versetzen der Spielfigur. Jeder Absprung zweigt von einem tatsächlich
// erreichten Takt des Rundgangs ab, mit denselben Gegnern und offenen Türen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte,untergrund} from '../swiss-karte.js'
import {gang} from '../swiss-wege.js'
import {stand,wall,dist,angle} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const s=newGame(false,'swiss04'),m=karte(s.op),N=m.nodes,laeufe=m.meggenStiegen
s.difficulty='easy'
const ort=p=>[p.x,p.y,p.z].map(x=>+x.toFixed(3)).join('/')
const hoch={x:0,y:1,z:0},tief={x:0,y:-1,z:0}
const probe=(p,hoehe=2.47)=>{
 const h=untergrund(m,p.x,p.z,p.y)
 assert(Math.abs(h-p.y)<.018,'Standhöhe '+ort(p)+' → '+h)
 assert(stand(s,p.x,h,p.z,.32,hoehe),'Kopf oder Körper '+ort(p))
 assert(Math.abs(wall(s,{...p,y:h+.4},tief,1).d-.4)<.018,'Trefferfläche '+ort(p))
 return wall(s,{...p,y:h+.12},hoch,7).d+.12
}
function bau(){
 assert.equal(laeufe.length,18)
 let min=Infinity,proben=0
 for(const {a,b,t,v,y,dy,l,r} of laeufe){
  assert(gang(s,a,b)&&gang(s,b,a),a.name+' ↔ '+b.name)
  for(const x of [l+.46,(l+r)/2,r-.46])for(let i=0;i<=60;i++){
   const h=probe({x,y:y+dy*i/60,z:t+(v-t)*i/60})
   min=Math.min(min,h);proben++
  }
 }
 assert(min>2.47,'Kopffreiheit beim Sprung '+min)
 for(let i=1;i<=5;i++){
  const a=N['Podest '+i],b=N['Kehre '+i]
  assert.equal(a.y,b.y)
  for(const z of [-9.1,-9.4,-10.18])for(let j=0;j<=20;j++)probe({x:a.x+(b.x-a.x)*j/20,y:a.y,z})
  for(const k of [a,b])assert.equal(untergrund(m,k.x,k.z,k.y),a.y)
 }
 // Die zweiseitigen Anschlüsse führen über die volle lichte Breite.
 for(const [name,w] of [['Kellerstiege',4.8],['Entréestiege',4.8],['Familienstiege',4.8],
  ['Kellertreppe',3.9],['Küchenstiege',3.9],['Dachstiege',3.9],['Studioaufgang',3.9],
  ['Garten oben',3.4],['Garten unten',2.8],['Dachausgang',2.5]]){
  const p=N[name],ost=p.x===24
  for(const dk of [-1,0,1])for(const dir of [-1,1])for(let j=-10;j<=10;j++){
   const quer=dk*(w/2-.39),schritt=dir*j*.06
   probe({x:p.x+(ost?schritt:quer),y:p.y,z:p.z+(ost?quer:schritt)})
  }
 }
 for(const z of [13.37,13.7,14.2])for(let x=24.35;x<32;x+=.1)probe({x,y:0,z})
 for(const x of [3,21.5]){
  // Unter dem rechts hochführenden zweiten Lauf bleibt der UG-Boden frei.
  for(let z=-2.4;z>=-5.8;z-=.2)probe({x:x+1.12,y:0,z})
  assert(!stand(s,x+1.12,0,-9.4,.32,2.12),'Zwischenpodest ohne Untersicht')
  assert(!stand(s,x,0,-10.62,.32),'Stirnverglasung ohne Kollision')
 }
 for(const z of [16.6,24,30.3,36,43])probe({x:40,y:0,z},2.12)
 for(const e of m.ways.filter(e=>e.a===N.Uferkies||e.a===N.Bootshausweg))assert(gang(s,e.a,e.b)&&gang(s,e.b,e.a),e.a.name)
 console.log({laeufe:laeufe.length,proben,kopffreiheit:+min.toFixed(3),wenden:5,schwellen:10})
}
bau()
if(process.argv.includes('--bau'))process.exit(0)

const leitweg=['Waldtor','Garagenrampe','Doppelgarage','Waschraum','Kellertreppe',
 'Garten unten','Garten oben','Wintergarten','Garten oben','Garten unten',
 'Kellertreppe','Küchenstiege','Kellertreppe','Kellerstiege','Entréestiege','Familienstiege',
 'Entréestiege','Kellerstiege','Kellertreppe','Küchenstiege','Dachstiege','Studioaufgang',
 'Dachstiege','Küchenstiege','Dachstiege','Studioaufgang','Dachflur','Aufnahmeraum',
 'Seitengang','Aussentreppe','Dachausgang','Aussenpodest','Seeabsatz','Seeweg',
 'Seeabsatz','Aussenpodest','Dachausgang','Aussenpodest','Seeabsatz','Seeweg','Badesteg']
const proben=new Map(),rueckwaerts=new Set()
let vor
const ergebnis=spielen(s,0,()=>{},{leitweg,
 zuFuss({p},i){
  vor={x:p.x,y:p.y,z:p.z}
  if(i.fire||i.use||i.pressed||i.aim||i.z!==1)return
  if(p.z<0&&p.z>-11&&p.x>0&&p.x<24||p.x>24&&p.x<42&&p.z>11&&p.z<54){
   i.dx=angle(i.dx+Math.PI)
   i.z=-1
  }
 },
 nachTakt(q,i){
  const {p}=q,d=Math.sign(p.z-vor.z)
  if(!p.ground||Math.abs(p.z-vor.z)<.019)return
  for(const [j,f] of laeufe.entries()){
   const u=(p.z-f.t)/(f.v-f.t)
   if(Math.abs(u-.5)>.006||Math.abs(p.x-f.a.x)>.52||Math.abs(p.y-f.y-u*f.dy)>.02)continue
   const key=j+'/'+d
   if(i.z===-1)rueckwaerts.add(key)
   if(!proben.has(key))proben.set(key,{j,d,stand:JSON.stringify(q)})
  }
 }
})
assert.equal(s.mode,'report')
assert(s.sw.evidence&&s.sw.done)
console.log({rundgang:ergebnis.meter,s:ergebnis.sekunden,hp:ergebnis.hp,rueckwaerts:rueckwaerts.size})
for(let j=0;j<laeufe.length;j++)for(const d of [-1,1]){
 assert(proben.has(j+'/'+d),laeufe[j].a.name+' Richtung '+d+' nicht erfasst')
 assert(rueckwaerts.has(j+'/'+d),laeufe[j].a.name+' Richtung '+d+' nicht rückwärts gelaufen')
}
const dt=1/60
let landungen=0,minRueckweg=Infinity
const fehler=[]
const direkt=[[-1,0],[1,0]]
function sprung({j,d,stand:raw},quer,vor,sprint){
 const q=JSON.parse(raw),{p}=q,f=laeufe[j]
 const yaw=Math.atan2(quer,-vor)
 if(!vor){
  // Bis an die Innen- bzw. Aussenverglasung, dann in Blickrichtung springen.
  for(let i=0;i<36;i++)step(q,{dx:angle(yaw-p.yaw),z:1},dt)
  assert(Math.abs(p.x-(quer<0?f.l:f.r))<.47,'Holm nicht erreicht '+ort(p))
 }
 const start=ort(p)
 const name=f.a.name+' '+start+' Richtung '+[quer,d]+' Sprint '+sprint
 for(let i=0;i<110;i++){
  step(q,{dx:angle(yaw-p.yaw),z:1,jump:i===0,sprint},dt)
  assert(!q.transit&&q.mode==='play','Ausweichbewegung '+name)
  if(!i)assert(!p.ground&&p.vy>0,'Kein Absprung '+name)
  if(p.ground)break
 }
 assert(p.ground&&stand(q,p.x,p.y,p.z,.32,1.76),'Keine freie Landung '+name+' bei '+ort(p))
 // Eine längere Sprungbahn kann bereits den nächsten Lauf erreichen.
 // Jede Landung muss zum Längsschnitt derselben Treppe gehören.
 const flaeche=laeufe.find(a=>Math.abs(a.a.x-f.a.x)<.01&&p.z>=a.t&&p.z<=a.v&&
  Math.abs(p.y-a.y-(p.z-a.t)/(a.v-a.t)*a.dy)<.018)
 const ende=f.y+(d>0?f.dy:0)
 // Hinter den letzten Pfosten weitet sich der ebene Garten- bzw. Seeweg.
 const auslauf=d<0&&f.t===14.7&&p.z<f.t?'Gartenweg':d>0&&f.v===53.5&&p.z>f.v?'Seeweg':null
 const imLauf=p.x>=f.l&&p.x<=f.r
 const aufWeg=auslauf&&p.y===0&&untergrund(m,p.x,p.z,p.y,true)?.name===auslauf
 assert(aufWeg||imLauf&&(flaeche&&Math.abs(flaeche.y-f.y)<=2||Math.abs(p.y-ende)<.018),
  'Falsche Ebene '+name+' bei '+ort(p))
 const ortLandung={x:p.x,z:p.z}
 for(let i=0;i<12;i++)step(q,{z:-1},dt)
 const weg=dist(ortLandung,p)
 assert(weg>.41,'Fest nach Landung '+name+' bei '+ort(p))
 minRueckweg=Math.min(minRueckweg,weg);landungen++
}
for(const p of proben.values()){
 const faelle=[...direkt,...[0,-.84,.84].flatMap(x=>[[x,p.d,false],[x,p.d,true]])]
 for(const fall of faelle)try{sprung(p,...fall)}catch(e){fehler.push(e.message)}
}
assert.deepEqual(fehler,[])
assert.equal(landungen,288)
console.log({landungen,minRueckweg:+minRueckweg.toFixed(3)})
