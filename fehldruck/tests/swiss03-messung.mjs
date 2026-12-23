// Die gleiche Messsonde kann auch die unveränderten Module eines anderen
// Worktrees ausführen. Ausschliesslich beobachten, keine Eingaben ersetzen.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const basis=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../',import.meta.url)
const laden=p=>import(new URL(p,basis))
const {newGame}=await laden('mission.js'),{spielen}=await laden('tests/swiss-weg.mjs')
const {karte}=await laden('swiss-karte.js'),{eigeneFahrt}=await laden('swiss-fuhrpark.js')
const {sichtfenster}=await laden('tests/swiss-fahrer.mjs'),{face,angle}=await laden('space.js')
const {fahrtBlick}=await laden('swiss-fahrt.js')
const m=karte('swiss03'),r=x=>+x.toFixed(2)
for(const obst of [false,true])for(const ufer of [false,true]){
 const s=newGame(false,m.id),teile={},kurse={car1:ufer?'ufer':'car1',car2:obst?'obst':'car2'}
 s.difficulty='normal'
 let km=0,t=0,still=0,lang=0,strecke=0,gesamt=0,gerade=0,letzter,letzteHP
 const fahrten={},kontrollen=[],orte={}
 const lauf=spielen(s,0,(e,s)=>{if(e.type==='swissSave')kontrollen.push([r(s.t),e.landung||e.einstieg||s.stage])},{ufer,obst,vorTakt(s,i){
  const v=eigeneFahrt(s)
  if(v.state!=='fahrt')return
  if(letzter!==v){letzter=v;km=v.km;still=strecke=0;letzteHP=v.hp}
  const f=fahrten[v.id]??={ab:r(s.sw.active),dauer:0,schuss:s.sw.ride.schuss,schuesse:0}
  f.dauer=r(s.sw.active-f.ab);f.schuesse=s.sw.ride.schuss-f.schuss;f.hp=r(v.hp)
  const route=m.routes[kurse[v.id]]
  let abstand=Infinity,seite,teil
  for(const p of route)if(p.name){
   const d=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z)
   if(d>12||d>=(orte[p.name]?.d??Infinity))continue
   const b=fahrtBlick(s,m)
   orte[p.name]={d,t:r(s.t),ort:[v.x,v.y,v.z].map(r),blick:r(b.yaw*180/Math.PI),neigung:r(b.pitch*180/Math.PI)}
  }
  for(let n=1;n<route.length;n++){
   const a=route[n-1],b=route[n],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
   const u=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.z-a.z)*dz)/(L*L)))
   const d=Math.hypot(a.x+u*dx-v.x,a.z+u*dz-v.z)
   if(d<abstand){abstand=d;seite=((v.z-a.z)*dx-(v.x-a.x)*dz)/L;teil=b}
  }
  const a=teile[v.id+' / '+(teil.anzeige||teil.name)]??={ab:r(s.sw.active),takte:0,weg:0,tempo:0,bremse:0,links:0,rechts:0,
   gerade:0,schnell:0,passiv:0,meter:0,sicht:0,feuer:0,beschuss:0,schaden:0,entscheidung:null}
  a.ort=[v.x,v.y,v.z].map(r);a.blick=r(s.p.yaw*180/Math.PI)
  a.takte++;a.tempo+=v.speed;a.weg+=v.km-km
  const bremse=i.z<0||i.jump||i.crouch
  if(bremse)a.bremse++
  if(seite<-1)a.links++
  if(seite>1)a.rechts++
  if(v.speed>5){
   gesamt++;a.schnell++
   if(Math.abs(i.x||0)<.05){
    a.gerade++;gerade++;still++;strecke+=v.km-km
    lang=Math.max(lang,still);a.passiv=Math.max(a.passiv,still);a.meter=Math.max(a.meter,strecke)
   }else still=strecke=0
  }else still=strecke=0
  if(i.fire)a.feuer++
  if(s.sw.ride.beschuss?.length)a.beschuss++
  a.schaden+=Math.max(0,letzteHP-v.hp);letzteHP=v.hp
  if(a.entscheidung===null&&(bremse||Math.abs(i.x||0)>=.05||i.fire))a.entscheidung=r(s.sw.active)
  if(t++%12===0&&s.sw.konvoi.some(w=>{
   const fenster=sichtfenster(s,m,w)
   return fenster&&fenster.d<=260&&Math.abs(angle(face(fenster.b,w)-fenster.b.yaw))<Math.PI/4
  }))a.sicht+=.1
  km=v.km
 }})
 assert.equal(s.mode,'report')
 const abschnitte=Object.entries(teile).map(([name,a])=>({name,ort:a.ort,blick:a.blick,ab:a.ab,dauer:r(a.takte/120),weg:r(a.weg),tempo:r(a.tempo/a.takte),
  bremszeit:r(a.bremse/120),links:r(a.links/120),rechts:r(a.rechts/120),gerade:r(100*a.gerade/Math.max(1,a.schnell)),
  passiv:r(a.passiv/120),meter:r(a.meter),sicht:r(a.sicht),feuer:r(a.feuer/120),beschuss:r(a.beschuss/120),schaden:r(a.schaden),entscheidung:a.entscheidung}))
 for(const a of Object.values(orte))a.d=r(a.d)
 if(!process.argv[2]){
  for(const id of Object.values(kurse))for(const p of m.routes[id])if(p.name)assert(orte[p.name],p.name)
  assert(lang<3600,'30 Sekunden minimale Lenkung')
  assert(s.sw.passed.car1&&s.sw.passed.car2&&s.sw.done)
  for(const ort of [ufer?'Uferkurve':'Röhre',obst?'Mosterei':'Dorfplatz'])assert(abschnitte.some(a=>a.name.endsWith(' / '+ort)))
 }
 console.log(JSON.stringify({ufer,obst,fahrten,kontrollen,gerade:r(100*gerade/gesamt),passiv:r(lang/120),meter:Math.max(...abschnitte.map(a=>a.meter)),lauf,orte,abschnitte}))
}
