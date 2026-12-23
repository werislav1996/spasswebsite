// Isolierter Fahrprüfstand. Die Aufstellung mit querstehendem Geleitwagen
// ist absichtlich strenger als ein Ausrollen am Rand. Keine Missionszeit,
// keine Wegprüfung und keine KI-Zeitmessung. Die Fahrphysik läuft mit 120 Hz.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {achse as streckenachse} from '../swiss-mittelland-achse.js'
import {transportTreffer} from '../swiss-konvoi.js'
import {fuhrparkSperre,fahrzeugMasse} from '../swiss-fuhrpark.js'
import {fahren,fahrtBlick} from '../swiss-fahrt.js'
import {dachAchse} from '../swiss-dachstation.js'
import {angle,clamp,dist,face,len,point,stand,vec,wall} from '../space.js'

const map=karte('swiss03'),dt=1/120,r=n=>+n.toFixed(3)
const ort=p=>[r(p.x),r(p.y),r(p.z)]
function aufstellung(id,a,t){
 const s=newGame(false,'swiss03')
 s.difficulty='normal'
 const v=s.sw.ride.flotte.find(q=>q.id===id)
 for(const w of s.sw.ride.flotte)w.state=w===v?'fahrt':'abgestellt'
 s.sw.seat=s.sw.belegt=id
 const p=point(a.ort(t)),yaw=face(p,point(a.ort(t+1)))
 Object.assign(v,p,{yaw,turret:yaw})
 Object.assign(s.p,p,{yaw,pitch:0})
 const ereignisse=[]
 function tick(i){
  s.t+=dt;s.moveTime=s.t
  fahren(s,map,i,dt,dt,e=>ereignisse.push(e))
 }
 return {s,v,tick,ereignisse}
}
// Die Projektion benutzt die tatsächlich erreichte Position. Ein Hindernis
// kann den Fahrer anhalten, die Vorschau läuft dann nicht von selbst weiter.
function meter(a,t,v){
 let abstand=Infinity,weg
 for(const q of a.seg){
  if(q.t>t+27||q.t+q.L<t-27)continue
  const x=v.x-q.a.x,z=v.z-q.a.z,d=clamp(q.X*x+q.Z*z,0,q.L)
  const seitlich=Math.hypot(x-d*q.X,z-d*q.Z)
  if(seitlich<abstand){weg=q.t+d;abstand=seitlich}
 }
 return weg
}
function fahrenBis(probe,a,start,ziel,seite,wrack){
 const {v,tick}=probe
 let t=start,min=Infinity,ab=0,max=0,vorbei=false
 for(let n=0;n<28*120&&t<ziel;n++){
  const ort=point(a.ort(t+7+v.speed*.34,seite(t)))
  const alt={...v}
  tick({z:.39,x:clamp(angle(face(v,ort)-v.yaw)*3.25,-1,1),aim:true})
  t=meter(a,t,v)
  assert(len(alt,v)<.13&&Math.abs(v.y-alt.y)<.08,'Sprung '+t+' '+len(alt,v))
  ab+=Math.max(0,alt.y-v.y);max=Math.max(max,v.speed)
  if(wrack)min=Math.min(min,dist(wrack,v))
  if(v.hp<v.maxHP)break
  vorbei=t>=ziel
 }
 return {vorbei,ab:r(ab),max:r(max),abstand:wrack?r(min):undefined,weg:r(t-start),ort:ort(v)}
}
for(const [ast,name,gegner] of [['tunnel','Röhre','R1'],['obst','Mosterei','vorhut']]){
 const a=streckenachse(null,map.mittellandWege[ast]),t=a.km(name)
 const p=point(a.ort(t)),yaw=face(point(a.ort(t-4)),point(a.ort(t+4)))
 for(const id of ['car1','car2']){
  const versuche=[]
  for(const seite of [0,-1,1]){
   const probe=aufstellung(id,a,t-70),{s,v}=probe
   const w=s.sw.konvoi.find(q=>q.id==='swiss03/'+gegner)
   Object.assign(w,p,{yaw:angle(yaw+Math.PI/2),speed:0})
   assert(transportTreffer(s,w,w.hp))
   assert(w.defekt&&!w.hp&&!w.gone&&!w.escaped)
   assert(fuhrparkSperre(s).some(b=>b.fahrzeug===w.id))
   assert(!stand(s,p.x,p.y,p.z,.8,1.9))
   const spur=weg=>seite*4.31*clamp((48-Math.abs(weg-t))/27)
   const f=fahrenBis(probe,a,t-70,t+48,spur,w)
   if(!seite)assert(!f.vorbei&&v.hp<v.maxHP&&v.speed===0,'Wrack ohne Kollision durchquert')
   else{
    assert(f.vorbei&&v.hp===v.maxHP,JSON.stringify({ast,id,seite,f}))
    assert(f.abstand>fahrzeugMasse(w.kind).d/2+fahrzeugMasse(v.kind).w/2)
   }
   assert(!w.gone&&!w.escaped&&w.hp===0&&len(p,w)===0)
   assert(fuhrparkSperre(s).some(b=>b.fahrzeug===w.id))
   versuche.push({seite,...f})
  }
  // Echte Unterkante über der Streckenmitte, mit ausgefahrener Optik.
  const probe=aufstellung(id,a,t),{s,v,tick}=probe
  for(let j=0;j<42;j++)tick({aim:true})
  const blick=fahrtBlick(s,map),oben=wall(s,blick,{x:0,y:1,z:0},12)
  assert.equal(oben.body?.id||oben.body?.kind,ast==='tunnel'?'Tunneldecke':'Hofbogen')
  assert(dachAchse(v).basis.y+.21<oben.at.y&&oben.d>1)
  console.log(JSON.stringify({name,id,wrack:gegner,position:ort(p),lichteHoehe:r(oben.at.y-v.y),ueberOptik:r(oben.d),versuche}))
 }
}
for(const id of ['car1','car2']){
 const a=streckenachse(null,map.mittellandWege.ufer),t=a.km('Steilhang'),ziel=a.km('Felssporn')
 const probe=aufstellung(id,a,t)
 const abfahrt=fahrenBis(probe,a,t,ziel,()=>0)
 assert(abfahrt.vorbei&&abfahrt.ab>4&&probe.v.hp===probe.v.maxHP)
 const obst=streckenachse(null,map.mittellandWege.obst)
 const {s,v,tick,ereignisse}=aufstellung(id,obst,obst.km('Mosterei')+7)
 const haus=map.solids.find(b=>b.id==='Mosterei'),{basis}=dachAchse(v)
 s.p.yaw=v.turret=face(basis,haus)
 const kontakt=wall(s,basis,vec(v.turret),45)
 assert.equal(kontakt.body?.id,'Mosterei')
 tick({fire:true})
 for(let j=0;j<8;j++)tick({})
 const einschlaege=ereignisse.filter(e=>e.type==='impact')
 assert.equal(einschlaege.length,1)
 assert.equal(einschlaege[0].mat,'wood')
 assert(len(einschlaege[0].pos,kontakt.at)<.001)
 console.log(JSON.stringify({id,abfahrt,haus:kontakt.body.id,einschlag:ort(kontakt.at)}))
}
