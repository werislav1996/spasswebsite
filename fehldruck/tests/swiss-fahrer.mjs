// Testfahrer über die normalen Analogachsen. Keine Positions- oder Statuskorrekturen.
// Kurven werden von der aktuellen Fahrspur aus angeschnitten. Bremsen vor dem
// Haltepunkt sowie ein blockierter Seitenwechsel gehen durch die Fahrzeugphysik.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {angle,clamp,dist,face,wall,len,vec,add} from '../space.js'
import {eigeneFahrt} from '../swiss-fuhrpark.js'
import {fahrtZiel,pruefeFahrt,fahrtBlick} from '../swiss-fahrt.js'
import {sperrposten} from '../swiss-flugplatz.js'
import {bordDaten,optikFaktor} from '../swiss-bord.js'

function peilung(a,b,p){
 const x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z)
 return {x:x/L,z:z/L,L,vor:((p.x-a.x)*x+(p.z-a.z)*z)/L}
}
const log=(...werte)=>{if(process.env.FAHRT)console.log(...werte)}
const ort=p=>[p.x,p.y,p.z].map(x=>+x.toFixed(2))
// Optische Messung. Nur freier Erstkontakt mit dem Rumpf zählt als Sicht.
// Die Seitenkanzel hat dieselben Schwenkgrenzen wie in fliegen().
export function sichtfenster(s,map,w){
 const v=eigeneFahrt(s)
 if(!v||v.state!=='fahrt'||!w?.hp||w.escaped||w.defekt)return
 const b=fahrtBlick(s,map),d=len(b,w)
 if(d>({tank:192,heli:282,ac:614})[v.kind]||d<3)return
 const z={x:w.x,y:w.y+(w.kind==='boat'?.45:w.kind==='heli'?.85:['tank','apc'].includes(w.kind)?1.34:.65),z:w.z}
 const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z))
 if(v.kind==='heli'){
  const rel=angle(yaw-v.yaw-Math.PI/2)
  if(rel < -1.32||rel>1.27||pitch < -1.29||pitch>.47)return
 }
 const h=wall(s,b,vec(yaw,pitch),d+7)
 if(h.body?.fahrzeug!==w.id)return
 return {b,z,d,yaw,pitch}
}
function fernstation(s,map,v,optionen){
 const liste=optionen.ziele??['crew','escort','R3']
 const b=fahrtBlick(s,map),f=s.sw.flugplatz,schuetzen=liste.includes('crew')||liste.includes('verteidigung')
 const ziele=liste.flatMap(key=>['crew','verteidigung'].includes(key)?['ausladen','hofbus']:key)
 let wahl,sicht
 for(const id of ziele){
  const w=s.sw.konvoi.find(q=>q.id==='swiss10/'+id)
  if(!w||w.weiter&&w.zustand==='bereit'||w.door===1)continue
  const test=sichtfenster(s,map,w)
  if(test){wahl=w;sicht=test;break}
 }
 if(!wahl&&schuetzen&&f.kurs==='vorfeld')for(const e of sperrposten(s)){
  const z={x:e.x,y:e.y+1-(e.duck||0),z:e.z},d=len(b,z)
  const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z))
  if(dist(f.wagen,e)<9||wall(s,b,vec(yaw,pitch),d-.3).body)continue
  wahl=e;sicht={b,z,d,yaw,pitch};break
 }
 if(!wahl)return {}
 const id=optionen.acWaffe??(wahl.sw?'spreng':'schwer')
 const g=v.bord[id],{z,d}=sicht,tempo=bordDaten[id][2]
 const ziel=add(z,vec(wahl.yaw),(wahl.sw?wahl.walk:wahl.speed)*d/tempo)
 const yaw=face(b,ziel),pitch=Math.atan2(ziel.y-b.y,dist(b,ziel)),dx=angle(yaw-b.yaw),dy=pitch-b.pitch
 const genau=Math.abs(dx)*d<.75&&Math.abs(dy)*d<.82,alt=v.waffe!==id
 const fire=genau&&!alt&&!g.reload&&!g.hot&&!g.takt&&!v.sperre&&(id!=='schwer'||!v.abzug)
 if(fire){
  if(wahl.sw)optionen.abwehr?.(s,wahl,sicht)
  else optionen.abzug?.(s,wahl,sicht)
 }
 const faktor=optikFaktor(s)
 return {dx:clamp(dx/faktor,-.039,.039),dy:clamp(dy/faktor,-.033,.033),aim:Math.abs(dx)<.12&&Math.abs(dy)<.11,alt,fire}
}
export function bordEingabe(s,map,optionen={},lenkziel){
 const v=eigeneFahrt(s)
 if(!v||v.state!=='fahrt'||!['ac','heli','tank'].includes(v.kind))return {}
 if(v.kind==='ac')return fernstation(s,map,v,optionen)
 const ca=v.kind==='tank'
 const suchliste=optionen.ziele??(ca?['gegenpanzer','schuetze']:['boot3','leitung','R3','boot1','raupe1','raupe2','R1'])
 let best=Infinity,sicht,wahl
 for(const w of s.sw.konvoi){
  const rang=suchliste.indexOf(w.id.split('/')[1])
  if(rang<0)continue
  const test=sichtfenster(s,map,w)
  if(test&&rang<best){best=rang;sicht=test;wahl=w}
 }
 if(!wahl)return lenkziel?{dx:angle(face(v,lenkziel)-s.p.yaw),dy:-s.p.pitch}:{}
 const {b,z,d}=sicht,sek=ca&&(optionen.mg===true||optionen.gemischt&&s.sw.ride.schuss>0&&wahl.hp<=160)||
  v.kind==='heli'&&wahl.kind==='boat'&&optionen.granate===true
 const ziel=add(z,vec(wahl.yaw),wahl.speed*d/(ca?(sek?708:464):sek?264:818))
 const yaw=angle(face(b,ziel)-(ca&&sek?.353/d:0)),pitch=Math.atan2(ziel.y+(ca?sek?.209:.28:.095)-b.y,dist(b,ziel))
 const dx=angle(yaw-s.p.yaw),dy=pitch-s.p.pitch
 const genau=Math.abs(angle(yaw-b.yaw))*d<1.24&&Math.abs(pitch-b.pitch)*d<1.08
 const feuer=genau&&v.secondary===sek&&!v.hot&&(v.kind==='heli'&&!sek||v.reload<=1/120)
 if(feuer)optionen.abzug?.(s,wahl,sicht)
 return {dx:clamp(dx,-.039,.039),dy:clamp(dy,-.033,.033),fire:feuer,aim:d>69,alt:v.secondary!==sek}
}
export function steuern(s,map,tick,alt=false,optionen={}){
 const v=eigeneFahrt(s),tank=v.kind==='tank',id=v.id
 if(id==='car1')alt=optionen.ufer??alt
 if(id==='car2')alt=optionen.obst??alt
 if(tank)alt=optionen.ostring??alt
 const name=alt?({car1:'ufer',car2:'obst',tank:'ostring'})[id]:id
 const route=tank&&optionen.waschplatz?[...map.routes.tank.slice(0,4),map.nodes.Waschplatz,...map.routes.tank.slice(-3)]:map.routes[name]||map.routes[id]
 assert(route?.length>1,'Fahrbahn '+name)
 let n=1,stop=0,stau=0,vor=v.km,rueckzug=0
 for(let j=0;j<420*120&&s.mode==='play'&&s.sw.seat;j++){
  if(v.state!=='fahrt'){tick({});continue}
  let q=peilung(route[n-1],route[n],v)
  if(q.vor>q.L-1.5&&n+1<route.length){
   n++;q=peilung(route[n-1],route[n],v)
   log('→',route[n].name,ort(v),v.speed.toFixed(1),v.hp)
  }
  const last=n===route.length-1,rest=q.L-q.vor
  const seitlich=tank?2.7:last&&id==='car2'?4.35:0,bremse=tank?8:12
  let voraus=Math.max(6,(tank?7:10)+Math.abs(v.speed)*.37)
  let a=route[n-1],h=q.vor+voraus
  if(h>q.L&&!last){
   a=route[n];h-=q.L;q=peilung(a,route[n+1],v)
  }
  const ziel={x:a.x+q.x*h-q.z*seitlich,z:a.z+q.z*h+q.x*seitlich}
  const winkel=angle(face(v,ziel)-v.yaw)
  const max=tank?13.4:35
  const soll=Math.min(optionen.tempo??(tank?11.5:29.4),last?Math.sqrt(Math.max(0,2*bremse*(rest-1))):Infinity)
  const i={x:clamp(winkel*(tank?2.86:2.42),-1,1),z:soll/max}
  if(soll<v.speed-.5)i.z=-1
  if(soll<.72&&last){i.z=0;i.jump=true}
  if(tank){
   // Vor der Querung bremsen, beim ersten Blick auf das Westtor hinter
   // den Pfeiler zurücksetzen, dann erneut auf den Innenhof vorrücken.
   if(optionen.schutz&&!alt&&v.x>map.nodes.Innenhof.x-30&&!rueckzug)rueckzug=1
   if(rueckzug===1){
    i.z=-1;i.x=0
    if(v.x<map.nodes.Innenhof.x-58)rueckzug=2
   }else Object.assign(i,bordEingabe(s,map,optionen,ziel))
  }
  if(last&&rest<(tank?6:2)&&Math.abs(v.speed)<1.05&&fahrtZiel(s,map)){
   i.use=true;stop++
  }
  tick(i)
  if(v.km-vor>.32){vor=v.km;stau=0}
  if(++stau>300||stop>7){
   const um=s.sw.konvoi.filter(k=>dist(k,v)<20).map(k=>[k.id,...ort(k),k.zustand])
   throw Error('Fahrt stockt '+id+' → '+route[n].name+' '+ort(v)+' h='+v.yaw.toFixed(3)+' '+JSON.stringify(um))
  }
 }
 log('Halt',id,ort(v),ort(s.p),v.km.toFixed(2),s.t.toFixed(2),s.mode)
 assert(s.sw.passed[id]&&!s.sw.seat,'Aussteigen '+id+' '+s.mode+' '+ort(v))
 assert(pruefeFahrt(s,map),'Fahrzeugzustand am Ziel')
}
if(process.argv[1]?.endsWith('swiss-fahrer.mjs')){
 for(const alt of [false,true]){
  const s=newGame(false,'swiss03'),m=karte(s.op)
  steuern(s,m,i=>step(s,i,1/120),alt)
  console.log(alt?'Uferstrasse':'Tunnel',s.sw.ride.flotte[0].km.toFixed(1)+' m',s.t.toFixed(2)+' s',s.mode)
 }
}
