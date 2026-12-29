// Dieselben drei Kennungen vom Vorfeld über den Sitz bis unter das Hallendach.
// Die erste Fahrt endet an der Stopplinie. Ab da bewegt sich jeder
// einzeln entlang der Betriebsstrasse, auch nach einem früheren Nothalt.
import {clamp,angle,dist,face,len,stand} from './space.js'
import {sitz,vorOrt} from './swiss-fuhrpark.js'
import {freieSicht,freieSchussbahn} from './dienst-sicht.js'
import {ausP2} from './swiss-luftdienst.js'
import {tore} from './swiss-schattenried-feld.js'

export const angreifer=['begleitheli','transportheli','westheli']
const namen=['Rollweg','Nordhalle','Westhangar']
const ziel=id=>'swiss10/'+id
const wach=s=>s.sw.flugplatz
const holen=(s,id)=>s.sw.konvoi.find(q=>q.id===ziel(id))
const lebt=e=>e&&e.hp>0&&!e.escaped&&!e.ko&&!e.resigned&&!e.disarmed
const posten=[0,1,2]
const einsatz=(s,w)=>vorOrt(w)&&w.hp>0&&!w.waffenausfall&&lebt(s.enemies[w.sitze[1]])&&s.enemies[w.sitze[1]].board===w.id
const torP2=tore.find(t=>t.id==='panzer2')
export function bedroht(s){
 // Das Laufwerk zählt hier ausdrücklich nicht. Beide Feuerstellungen
 // können den Hauptweg auch bei stillstehenden Ketten sperren.
 // Der zweite Wagen erhält den Fahrbefehl erst mit der Crew. Aus
 // seiner Halle kann er die Fahrbahn weder sperren noch beschiessen.
 const reserve=holen(s,'panzer2')
 return einsatz(s,holen(s,'panzer1'))||einsatz(s,reserve)&&(!ausP2(reserve)||reserve.z>=torP2.z)
}
export function truppStart(){
 return {abfahrt:null,abstieg:null,halt:0,schaden:[0,0,0],sicher:[null,null,null],feuer:[0,0,0],warnung:[null,null,null]}
}
export function gerettet(f){return f.trupp.sicher.filter(t=>t!=null).length}
function strecke(liste){
 const weg=[]
 for(const [x,z] of liste){
  const p={x,y:0,z,m:0},a=weg.at(-1)
  if(a)p.m=a.m+dist(p,a)
  weg.push(p)
 }
 return weg
}
const wege=new WeakMap()
function weg(f,i){
 const r=f.trupp
 let plan=wege.get(r)
 if(!plan)wege.set(r,plan=[])
 if(plan[i])return plan[i]
 const seite=i===0?-1:1,x=seite*(i===2?.68:1.26),z=f.wagen.z,quer=f.kurs==='schutz'?27:59
 return plan[i]=strecke([[-31+seite*1.7,z+(i===2?-.3:-1.45)],[-31+x,z-4],
  [-31+x,quer+3],[-34,quer-x],[-63,quer-x],[-67+x,quer-3],[-67+x,-15.9],
  [-67+x,-23.5],[-69,-27-x],[-96,-27-x],[-106-i*1.58,-27-x]])
}
function stelle(weg,m){
 let j=1
 while(j<weg.length-1&&m>weg[j].m)j++
 const a=weg[j-1],b=weg[j],u=clamp((m-a.m)/(b.m-a.m))
 return {x:a.x+(b.x-a.x)*u,y:0,z:a.z+(b.z-a.z)*u,yaw:face(a,b)}
}
export function truppOrt(f,i){
 const r=f.trupp,w=f.wagen,m=f.fuss[i]
 if(r.abstieg==null){
  const p=sitz(w,i)
  // Während des Fusswegs steht der Trupp am Dienstwagen. In den ersten
  // Sekunden der Fernsicht steigen B2 und B3 nacheinander rechts ein.
  const u=clamp((f.sekunden-2.4-i*1.6)/1.6)
  if(u===1||r.abfahrt!=null)return {...p,duck:.48,schritt:0}
  const seite=i===0?-1:1,start=w.x+seite*(i===2?2.4:2.06)
  const t=u*u*(3-2*u),heben=clamp((u-.15)/.48)
  return {x:start+(p.x-start)*t,y:p.y*heben,z:p.z,
   yaw:-seite*Math.PI*.5*(1-t),duck:.48*heben,schritt:u*Math.PI*4}
 }
 const pfad=weg(f,i),u=clamp((f.ausladen-.7-i*.83)/.91)
 if(u<1){
  const a=sitz(w,i),b=pfad[0]
  return {x:a.x+(b.x-a.x)*u,y:a.y*(1-u),z:a.z+(b.z-a.z)*u,
   yaw:face(a,b),duck:.48*(1-u),schritt:u*Math.PI*3}
 }
 const schutz=r.halt>f.sekunden&&!r.sicher[i]
 return {...stelle(pfad,m),duck:schutz?.39:0,schritt:schutz||r.sicher[i]?0:m*3.65}
}
export function truppZiel(f){
 const r=f.trupp
 if(r.abstieg==null)return {...f.wagen,y:2.69}
 const i=posten.findLast(i=>r.schaden[i]<100&&!r.sicher[i])??posten.findLast(i=>r.sicher[i])??0
 const q=truppOrt(f,i)
 return {x:q.x,y:q.y+1.62-q.duck,z:q.z}
}
function freigeben(f,t){
 f.trupp.abfahrt=Math.min(110,t)
 f.abmarsch=f.trupp.abfahrt+75
}
function sicherheit(s,f,emit,melden){
 const r=f.trupp,n=gerettet(f)
 if(f.ergebnis!=='offen'||posten.some(i=>r.schaden[i]<100&&r.sicher[i]==null))return
 f.ergebnis=n===3?'sicher':n?'teilweise':'ausfall'
 if(n===3)melden(s,emit,'sicher')
 else emit({type:'hint',text:n?n+' von 3 im Westhangar geschützt':'Bodentrupp ausgefallen',duration:3})
}
export function truppSchritt(s,dt,emit,melden,sperrposten){
 const f=wach(s),r=f.trupp,w=f.wagen,t=f.sekunden
 if(f.ende!=null||f.ergebnis!=='offen')return
 if(r.abfahrt==null){
  if(t<72)return
  if(t<110&&(bedroht(s)||t<91&&sperrposten(s).length))return
  freigeben(f,t)
  melden(s,emit,'fahrt')
 }
 if(r.abstieg==null){
  const rest=33-w.strecke
  if(rest>.001&&w.hp&&f.stau<2.2){
   const tempo=Math.min(4.3,w.speed+dt*1.85,Math.sqrt(5*rest)+.09)
   const dz=Math.min(rest,tempo*dt)
   if([-1,0,1].every(x=>stand(s,w.x+x,0,w.z-dz-2.57,.15,2.38,b=>b.fahrzeug===w.id))){
    w.bremslicht=tempo<w.speed;w.speed=tempo;w.strecke+=dz;w.z=108-w.strecke;f.stau=0
   }else{w.speed=0;w.bremslicht=true;f.stau+=dt}
   return
  }
  w.speed=0;w.bremslicht=true
  const besetzt=bedroht(s)||sperrposten(s).length>0
  if(besetzt&&w.hp&&t-r.abfahrt<16){
   f.blockiert=true;melden(s,emit,'sperre');return
  }
  f.kurs=besetzt?'schutz':'rollweg';f.blockiert=false;r.abstieg=t
  if(besetzt)melden(s,emit,'umweg')
  else emit({type:'hint',text:'Rollweg frei · Trupp steigt aus',duration:2.8})
 }
 f.ausladen=t-r.abstieg
 w.door=clamp(f.ausladen/.74)
 for(const i of posten){
  if(r.sicher[i]!=null||r.schaden[i]>=100||f.ausladen<1.61+i*.83||r.halt>t)continue
  const pfad=weg(f,i),m=pfad.at(-1).m
  const tempo=w.hp?1.94:2.42
  f.fuss[i]=Math.min(m,f.fuss[i]+tempo*dt)
  if(f.fuss[i]>=m)r.sicher[i]=t
 }
 sicherheit(s,f,emit,melden)
}
function imFeuer(f,i){return f.trupp.schaden[i]<100&&f.trupp.sicher[i]==null}
export function truppBeschuss(s,v,e,src,dt,emit,log){
 const f=wach(s),r=f.trupp,j=angreifer.indexOf(v.id.slice(8))
 if(j<0||f.ende!=null||f.ergebnis!=='offen'||r.abfahrt==null||v.y<7||!einsatz(s,v))return
 const t=f.sekunden
 if(r.warnung[j]==null){
  r.warnung[j]=t
  emit({type:'hint',text:'Heli '+(j+1)+' · '+namen[j],duration:3})
 }
 const index=posten.map(i=>(i+j)%3).find(i=>imFeuer(f,i))
 if(index==null||r.feuer[j]>=2)return
 const q=truppOrt(f,index),wagen=r.abstieg==null,ort=wagen?f.wagen:q
 const p={x:ort.x,y:wagen?1.68:1.24-q.duck,z:ort.z}
 const winkel=face(src,p),delta=angle(winkel-v.turret)
 v.turret=angle(v.turret+clamp(delta,-dt*1.75,dt*1.75))
 v.pitch+=clamp(Math.atan2(p.y-src.y,dist(src,p))-v.pitch,-dt*.91,dt*.91)
 if(t-r.warnung[j]<7||len(src,p)>160||Math.abs(angle(winkel-v.yaw))>1.54||
    Math.abs(delta)>.14||s.t<(v.laden||0)||t-r.warnung[j]>32)return
 // Erst die wirkliche Sichtstrecke bis zum Trupp prüfen. Der Senderumpf
 // wird übersprungen, der Dienstwagen schützt dagegen ausgestiegene Personen.
 const ziel=wagen?{...p,y:2.68}:p
 if(!freieSicht(s,src,ziel,false,v.id,.09)||!freieSchussbahn(s,e,src,ziel))return
 emit({type:'hostile',pos:src,end:ziel,time:s.t,attacker:e.id,id:'lmg',suppressing:true})
 emit({type:'impact',pos:ziel,mat:wagen?'metal':'stone',force:5})
 log(s,v.id,'Angriff auf B'+(index+1),ziel,e.id)
 v.laden=s.t+2.33;r.feuer[j]++
 if(wagen){
  f.wagen.hit=s.t;f.wagen.hp=Math.max(0,f.wagen.hp-79)
  if(!f.wagen.hp){f.wagen.speed=0;emit({type:'boom',pos:ziel,klasse:2,ball:1.55,mat:'metal'})}
 }else{
  r.halt=Math.max(r.halt,t+1.26)
  r.schaden[index]=Math.min(100,r.schaden[index]+54)
 }
}
export function truppMarker(s,marker){
 const f=wach(s),r=f.trupp,t=f.sekunden
 if(r.abfahrt==null||f.ergebnis!=='offen')return
 for(const i of posten)if(imFeuer(f,i)&&r.abstieg!=null){
  const q=truppOrt(f,i)
  marker.push({id:'B'+(i+1),art:'freund',text:'B'+(i+1),x:q.x,y:q.y+1.47-q.duck,z:q.z})
 }
 for(const [i,id] of angreifer.entries()){
  const v=holen(s,id),ab=r.warnung[i]
  if(ab==null||t-ab>7.5||!einsatz(s,v)||v.defekt)continue
  marker.push({id:v.id,art:'angriff',text:'HELI '+(i+1),x:v.x,y:v.y+3.6,z:v.z})
 }
}
export function pruefeTrupp(f){
 const r=f.trupp,w=f.wagen
 const zahl=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max
 const t=f.sekunden+.02
 if(!r||![r.schaden,r.sicher,r.feuer,r.warnung,f.fuss].every(a=>Array.isArray(a)&&a.length===3)||
    !zahl(r.halt,t+1.3)||r.abfahrt!==null&&(!zahl(r.abfahrt,Math.min(t,110.04))||r.abfahrt<72)||
    r.abstieg!==null&&(r.abfahrt==null||!zahl(r.abstieg,t)||r.abstieg<r.abfahrt)||
    (r.abstieg===null)!==(f.kurs==='vorfeld')||r.abfahrt==null&&(w.strecke||f.blockiert)||
    r.abstieg===null&&f.ausladen||!zahl(f.ausladen,170)||r.abstieg!=null&&f.ausladen>t-r.abstieg||
    !zahl(w.strecke,33)||w.x!==-31||Math.abs(w.z+w.strecke-108)>.002||w.y!==0||!zahl(w.speed,4.31)||
    r.abstieg!=null&&w.speed||Math.abs(w.door-clamp(f.ausladen/.74))>.002)return false
 for(const i of posten){
  const m=r.abstieg==null?0:weg(f,i).at(-1).m
  if(!zahl(r.schaden[i],100)||!zahl(r.feuer[i],3)||!Number.isInteger(r.feuer[i])||
    r.warnung[i]!==null&&(r.abfahrt==null||!zahl(r.warnung[i],t)||r.warnung[i]<r.abfahrt)||
    r.feuer[i]&&r.warnung[i]==null||!zahl(f.fuss[i],Math.min(m+.001,2.42*f.ausladen+.03))||
    (r.sicher[i]!==null)!==(m>0&&f.fuss[i]>=m)||
    r.sicher[i]!=null&&(!zahl(r.sicher[i],t)||r.sicher[i]<r.abstieg||r.schaden[i]>=100))return false
 }
 const n=gerettet(f)
 return (f.ergebnis==='sicher')===(n===3)&&(f.ergebnis!=='teilweise'||n===1||n===2)
}
