// Testfahrer über die normalen Analogachsen. Keine Positions- oder Statuskorrekturen.
// Kurven werden von der aktuellen Fahrspur aus angeschnitten. Bremsen vor dem
// Haltepunkt sowie ein blockierter Seitenwechsel gehen durch die Fahrzeugphysik.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {angle,clamp,dist,face,wall,len,vec,add} from '../space.js'
import {eigeneFahrt,vorOrt} from '../swiss-fuhrpark.js'
import {fahrtZiel,pruefeFahrt,fahrtBlick} from '../swiss-fahrt.js'
import {sperrposten} from '../swiss-flugplatz.js'
import {bordDaten,optikFaktor} from '../swiss-bord.js'
import {pilot,sichtbar} from './swiss-pave-pilot.mjs'

// Nur im Eingabespieler. Eine Vorschau über mehrere kurze Sehnen
// funktioniert auch dann, wenn der Bremsweg länger als eine Sehne ist.
function autoPilot(s,map,v,route,optionen){
 const punkte=route.map((p,j)=>({...p,weg:0,yaw:face(p,route[j+1]||p)}))
 for(let j=1;j<punkte.length;j++){
  const a=punkte[j-1],b=punkte[j]
  b.weg=a.weg+dist(a,b)
  if(j===punkte.length-1)b.yaw=a.yaw
 }
 const ende=punkte.at(-1).weg
 let n=1,seite=1.4,bis=-1
 if(v.km>1){
  let minimum=Infinity
  for(let j=1;j<punkte.length;j++){
   const a=punkte[j-1],b=punkte[j],q=peilung(a,b,v),d=clamp(q.vor,0,q.L)
   const abstand=Math.hypot(a.x+d*q.x-v.x,a.z+d*q.z-v.z)
   if(abstand<minimum){n=j;minimum=abstand}
  }
 }
 function peilen(weg,versatz){
  let k=n
  while(k+1<punkte.length&&punkte[k].weg<weg)k++
  const a=punkte[k-1],b=punkte[k],q=peilung(a,b,v)
  return {x:a.x+q.x*(weg-a.weg)-q.z*versatz,z:a.z+q.z*(weg-a.weg)+q.x*versatz}
 }
 function beschuss(){
  const ziele=optionen.ziele??['verfolger','R1','vorhut']
  let beste=135,ziel
  const basis={x:v.x,y:v.y+(v.id==='car1'?2.51:2.65),z:v.z}
  for(const w of s.sw.konvoi){
   if(!ziele.includes(w.id.split('/')[1])||w.escaped||w.defekt||!w.hp||w.gone)continue
   const d=len(v,w)
   if(d>beste||d<9||Math.abs(angle(face(v,w)-v.yaw))>1.12)continue
   const p={x:w.x,y:w.y+1.09,z:w.z}
   if(wall(s,basis,vec(face(basis,p),Math.atan2(p.y-basis.y,dist(basis,p))),d+5,undefined,false,null,null,v.id).body?.fahrzeug!==w.id)continue
   beste=d;ziel=w
  }
  const zielpunkt=ziel&&add({...ziel,y:ziel.y+1.09},vec(ziel.yaw),ziel.speed*beste/(v.id==='car1'?790:670))
  const yaw=ziel?face(basis,zielpunkt):v.yaw,pitch=ziel?Math.atan2(zielpunkt.y-basis.y,dist(basis,zielpunkt)):-.055
  const genau=ziel&&Math.abs(angle(yaw-v.turret))*beste<.85&&Math.abs(pitch-v.pitch)*beste<.48
  return {dx:clamp(angle(yaw-s.p.yaw),-.024,.024),dy:clamp(pitch-s.p.pitch,-.012,.012),
   aim:!!ziel,fire:!!genau&&!v.hot&&v.heat<.82&&!v.look}
 }
 return ()=>{
  let q=peilung(punkte[n-1],punkte[n],v)
  while(q.vor>=q.L-.25&&n+1<punkte.length){
   n++;q=peilung(punkte[n-1],punkte[n],v)
   if(punkte[n].name)log('→',punkte[n].name,ort(v),v.speed.toFixed(1),v.hp)
  }
  const ortung=punkte[n-1].weg+q.vor,rest=ende-ortung
  let soll=Math.min(optionen.tempo??29.4,Math.sqrt(Math.max(0,22*(rest-1))))
  for(let k=n;k<punkte.length-1&&punkte[k].weg-ortung<85;k++){
   const a=punkte[k-1],b=punkte[k],c=punkte[k+1]
   const radius=(c.weg-a.weg)/2/Math.max(.001,Math.abs(angle(b.yaw-a.yaw)))
   soll=Math.min(soll,Math.sqrt(6.8*radius+Math.max(0,b.weg-ortung-15)*19))
  }
  // Ein langsamer Wagen in der eigenen Fahrgasse bleibt ein Hindernis.
  // Die Linie erst wieder freigeben, wenn auch das Heck vorbei ist.
  if(ortung>bis)seite=rest<88?1.4:typeof optionen.spur==='function'?optionen.spur(ortung):optionen.spur??1.4
  for(const w of s.sw.konvoi){
   if(w.gone||w.escaped||dist(w,v)>55||w.speed>v.speed-1&&!w.defekt)continue
   const d=(w.x-v.x)*q.x+(w.z-v.z)*q.z
   // Beim Rangieren braucht der Spurwechsel mindestens den Platz für
   // Lenkvorlauf, beide Wagenlängen und das anschliessende Geradeziehen.
   if(d<0||d>Math.max(w.stand||w.defekt?32:12,v.speed*1.65))continue
   const p=peilen(ortung+d,0),quer=(w.z-p.z)*q.x-(w.x-p.x)*q.z
   if(Math.abs(quer-seite)>3.3||Math.abs(v.y-w.y)>3)continue
   seite=quer>=0?-3.35:3.35;bis=ortung+d+9
  }
  const ziel=peilen(ortung+9+Math.abs(v.speed)*.36,rest<88&&v.id==='car2'?4.35:seite)
  const i={x:clamp(angle(face(v,ziel)-v.yaw)*2.55,-1,1),z:soll<v.speed-.5?-1:soll/35,...beschuss()}
  if(soll<.72&&rest<2){i.z=0;i.jump=true}
  if(rest<2&&Math.abs(v.speed)<1.05&&fahrtZiel(s,map))i.use=true
  return {i,n}
 }
}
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
 if(!v||v.state!=='fahrt'||!vorOrt(w)||!w.hp||w.defekt)return
 if(v.pave)return sichtbar(s,v,fahrtBlick(s,map),w)
 const b=fahrtBlick(s,map),d=len(b,w)
 if(d>({tank:192,heli:282,ac:614})[v.kind]||d<3)return
 const z={x:w.x,y:w.y+(w.kind==='boat'?.45:w.kind==='heli'?.85:['tank','apc'].includes(w.kind)?1.34:.65),z:w.z}
 const yaw=face(b,z),pitch=Math.atan2(z.y-b.y,dist(b,z))
 if(v.kind==='ac'&&(pitch< -1.49||pitch>-.11))return
 if(v.kind==='heli'){
  const rel=angle(yaw-v.yaw-Math.PI/2)
  if(rel < -1.32||rel>1.27||pitch < -1.29||pitch>.47)return
 }
 const h=wall(s,b,vec(yaw,pitch),d+7)
 if(h.body?.fahrzeug!==w.id)return
 return {b,z,d,yaw,pitch}
}
// Messfahrt mit Nachführung auch auf ein vollständig verdecktes Fahrzeug.
// Ob das Projektil wirklich ankommt, entscheidet allein der Spielschritt.
export function nachfuehren(s,map,ziel,kaliber='schwer',stufe=1,feuer=false){
 const b=fahrtBlick(s,map),v=eigeneFahrt(s),k=optikFaktor(s),basis={x:ziel.x,y:ziel.y+(ziel.kind==='heli'?1.05:1.06),z:ziel.z}
 const sek=len(b,basis)/bordDaten[kaliber][2]
 const z=add(basis,vec(ziel.yaw),(ziel.speed||0)*sek),d=len(b,z)
 const dx=angle(face(b,z)-b.yaw),dy=Math.atan2(z.y-b.y,dist(b,z))-b.pitch
 return {dx:clamp(dx/k,-.042,.042),dy:clamp(dy/k,-.042,.042),zoomStep:Math.sign(stufe-v.stufe),
  alt:v.waffe!==kaliber,fire:feuer&&v.waffe===kaliber&&Math.abs(dx)*d<.69&&Math.abs(dy)*d<.69&&!v.abzug}
}
function fernstation(s,map,v,optionen){
 const liste=optionen.ziele??['crew','escort','R3']
 const b=fahrtBlick(s,map),f=s.sw.flugplatz,schuetzen=liste.includes('crew')||liste.includes('verteidigung')
 const ziele=liste.flatMap(key=>['crew','verteidigung'].includes(key)?['ausladen','hofbus']:key)
 let wahl,sicht
 for(const id of ziele){
  const w=s.sw.konvoi.find(q=>q.id==='swiss10/'+id)
  if(!vorOrt(w)||w.door===1||optionen.freigabe&&!optionen.freigabe(s,w))continue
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
 if(v.pave)return pilot(s,map,v,optionen,sichtfenster)
 if(v.kind==='ac')return fernstation(s,map,v,optionen)
 const ca=v.kind==='tank'
 const suchliste=optionen.ziele??(ca?['gegenpanzer','schuetze',...s.sw.konvoi.filter(q=>q.anlass==='werk').map(q=>q.id.split('/')[1])]:['boot3','leitung','R3','boot1','raupe1','raupe2','R1'])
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
 const faktor=ca?optikFaktor(s):1
 return {dx:clamp(dx/faktor,-.039,.039),dy:clamp(dy/faktor,-.033,.033),fire:feuer,aim:d>69,alt:v.secondary!==sek}
}
export function steuern(s,map,tick,alt=false,optionen={}){
 const v=eigeneFahrt(s),tank=v.kind==='tank',id=v.id
 if(id==='car1')alt=optionen.ufer??alt
 if(id==='car2')alt=optionen.obst??alt
 if(tank)alt=optionen.ostring??alt
 const name=alt?({car1:'ufer',car2:'obst',tank:'ostring'})[id]:id
 let route=tank&&optionen.waschplatz?map.routes.waschplatz:map.routes[name]||map.routes[id]
 if(map.n===3&&v.kind==='car'&&optionen.nebenweg&&v.id==='car2'){
  const ast=map.mittellandWege[alt?'hof':'spange']
  route=[...route.slice(0,route.indexOf(ast[0])),...ast,...route.slice(route.indexOf(ast.at(-1))+1)]
 }
 assert(route?.length>1,'Fahrbahn '+name)
 const auto=map.n===3&&v.kind==='car'&&autoPilot(s,map,v,route,optionen)
 let n=1,stop=0,stau=0,vor=v.km,rueckzug=0
 for(let j=0;j<420*120&&s.mode==='play'&&s.sw.seat;j++){
  if(v.state!=='fahrt'){tick({});continue}
  if(auto){
   const {i,n:k}=auto()
   tick(i)
   if(v.km-vor>.32){vor=v.km;stau=0}
   if(++stau>360)throw Error('Fahrt stockt '+id+' → '+(route[k].anzeige||route[k].name)+' '+ort(v)+' '+v.yaw+' '+JSON.stringify(s.sw.konvoi.filter(w=>dist(v,w)<18).map(w=>[w.id,ort(w),w.zustand])))
   continue
  }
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
