import {kurse,ort} from './swiss-adlerauge-talplan.js'
import {wagen,signale} from './swiss-adlerauge-zug.js'
import {abfahrt,ausladen,protokoll} from './swiss-konvoi.js'
import {achse,sitz,fahrzeugMasse,vorOrt,wrackKontur} from './swiss-fuhrpark.js'
import {kettenweg} from './swiss-strassenantrieb.js'
import {rotorLauf} from './swiss-heligeschuetz.js'
import {len,angle,face,clamp,clear,sound,dist} from './space.js'
const kfz=v=>v.id.slice(8)
const punkt=({x,y,z})=>({x,y,z})
const soll=v=>v.kind==='apc'?3:2
const aktiv=v=>vorOrt(v)&&v.hp>0&&!v.abbruch&&v.zustand!=='abdrehen'
const schwer=v=>v.kind==='apc'||v.kind==='heli'
export const talGefahr=s=>s.sw.konvoi.filter(v=>aktiv(v)&&schwer(v)).map(v=>({...v,bedarf:soll(v)-v.treffer}))
export function talKoerper(s){
 const q=s.sw.adlerauge.zug
 const fahrzeuge=s.sw.konvoi.filter(vorOrt).map(v=>{
  const m=fahrzeugMasse(v.kind),h=v.kind==='heli'?2.72:m.h-.25
  return {id:v.id,x:v.x,y:v.y+h*.5,z:v.z,w:m.w,h,d:m.d,yaw:v.yaw,aktiv:schwer(v)&&aktiv(v)}
 })
 return q?[...fahrzeuge,wagen(q,0),wagen(q,1)]:fahrzeuge
}
export function talSchranken(s){
 const q=s.sw.adlerauge?.zug
 if(!q)return []
 const r=[wagen(q,0),wagen(q,1),{x:59,y:10.45+4.9*q.tor,z:-76,w:.32,h:4.9,d:4.82}]
 if(q.galerie<1)r.push({x:-68-2.34*q.galerie,y:17.6,z:-96.25,w:2.34,h:3.2,d:.18})
 if(q.pforte<1)r.push({x:64,y:9.6,z:-68+2.14*q.pforte,w:.18,h:3.2,d:2.14})
 return r.map(({x,y,z,w,h,d,id})=>({kind:id?'werksbahn':'schutztor',mat:'metal',x,y,z,w,h,d,
   left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2}))
}
function rueckzug(v){
 if(v.zustand==='abdrehen'||v.zustand==='Wrack'||v.escaped)return
 v.angriff=false;v.zustand='abdrehen';v.fahrt=0;v.speed=0
 if(v.kind==='heli'){
  const osten=kfz(v)==='heliAngriff'
  v.kurs=[{x:v.x,y:Math.max(40,v.y+9),z:v.z},
   {x:Math.max(74,v.x+14),y:53,z:osten?-46:-129},punkt(v.ursprung)]
 }else{
  // Rückwärts zur letzten Kurve, dann wieder durch die eigene Strassengalerie.
  const hin=kurse[kfz(v)].map(ort)
  let nah=0
  for(let i=1;i<hin.length;i++)if(len(hin[i],v)<len(hin[nah],v))nah=i
  v.kurs=hin.slice(0,nah+1).reverse()
 }
}
import {bestaetigen} from './swiss-trefferbild.js'
function ausfall(s,v,emit,ursache){
 const fliegt=v.kind==='heli'&&v.y>10.1
 v.abbruch=true;v.angriff=false;v.hit=s.t
 const pos=achse(v,0,0,1.4),r=s.sw.reserve.find(q=>q.wagen===v.id)
 if(r){r.status=r.ids.some(i=>s.enemies[i].ausstieg!=null)?'vor Ort':'ausgefallen';r.ruf??=s.t}
 if(ursache==='Barrett'||fliegt){
  // Ein Treffer am fliegenden Heli erzwingt den Ausweichkurs. Niemand
  // springt dabei aus und keine Wrackkopie erscheint am Landeort.
  rueckzug(v)
  if(ursache!=='Barrett'){v.defekt=true;v.hp=0}
 }else{
  v.hp=0;v.defekt=true;v.zustand='Wrack';v.speed=0
 }
 if(ursache==='Predator')bestaetigen(s,v,'zerstoert',pos,emit)
 protokoll(s,v.id,'Abgefangen · '+ursache,v)
 sound(emit,ursache==='Barrett'?'metal':'explode',pos,{klasse:2,ball:1.3})
 emit({type:'boom',pos,klasse:fliegt?2:1,ball:ursache==='Barrett'?.62:fliegt?1.74:2.35,mat:'metal'})
 emit({type:'hint',text:v.kind==='apc'?'Panzerfahrzeug abgewehrt':v.kind==='van'?'Transport gestoppt':
   kfz(v)==='R2'?'Transportheli abgefangen':'Angriffsheli dreht ab',duration:2.1})
 return true
}
export function talAbfangen(s,id,emit=()=>{}){
 const v=s.sw.konvoi.find(o=>o.id===id)
 return !!v&&aktiv(v)&&schwer(v)&&ausfall(s,v,emit,'Predator')
}
export function talTreffer(s,v,schaden,emit=()=>{},waffe){
 if(!v||!aktiv(v)||!(schaden>0)||!Number.isFinite(schaden))return false
 v.hit=s.t
 if(waffe==='m82'&&schwer(v)){
  v.treffer++
  // Gegen leichte Panzerung zählt ein bestätigter Körpertreffer genau einmal.
  v.hp=Math.min(v.hp,Math.max(1,v.maxHP*(1-v.treffer/soll(v))))
  if(v.treffer>=soll(v))return ausfall(s,v,emit,'Barrett')
  emit({type:'hint',text:'Motortreffer · noch '+(soll(v)-v.treffer),duration:1.55})
 }else{
  v.hp=Math.max(0,v.hp-schaden*(schwer(v)&&schaden<66?.15:1))
  if(!v.hp)return ausfall(s,v,emit,'Treffer')
 }
 return true
}
function ankunft(s,v,emit){
 v.speed=0;v.stand=s.t;v.bremslicht=true
 if(v.zustand==='abdrehen'){
  v.zustand='abgefahren';v.escaped=true;wrackKontur(s)
  for(const id of v.sitze)if(s.enemies[id].board)s.enemies[id].escaped=true
 }else{
  v.zustand=v.bleiben?'Posten':'öffnen'
  sound(emit,'airValve',punkt(v))
 }
 protokoll(s,v.id,v.zustand,v)
}
function unterwegs(s,v,dt,emit){
 const ziel=v.kurs[v.fahrt]
 if(!ziel){ankunft(s,v,emit);return}
 const luft=v.kind==='heli',heim=v.zustand==='abdrehen',d=len(ziel,v),eben=dist(ziel,v)
 // Im senkrechten Endanflug dreht die Transportmaschine die Schiebetür
 // zum gelb markierten Ausstiegsstreifen südlich der Rotorscheibe.
 const a=eben<.02?(luft&&!heim?Math.PI/2:v.yaw):face(v,ziel)+(heim&&!luft?Math.PI:0)
 const winkel=clamp(angle(a-v.yaw),-1.52*dt,1.52*dt)
 v.yaw+=winkel
 const limit=luft?(eben<.02?3.2:heim?15.7:8.6):v.fahrt===0?8.15:4.86
 const zieltempo=Math.min(limit,Math.sqrt((v.fahrt+1===v.kurs.length?0:10)+2*v.bremse*d))
 v.bremslicht=zieltempo<v.speed-.01
 v.speed=clamp(zieltempo,Math.max(0,v.speed-v.bremse*dt),v.speed+v.beschl*dt)
 const schritt=Math.min(d,dt*v.speed)
 for(const k of ['x','y','z'])v[k]+=(ziel[k]-v[k])*schritt/Math.max(1e-8,d)
 if(luft)v.bank=(v.bank||0)+(clamp(-winkel/dt*.28,-.23,.23)-(v.bank||0))*(1-Math.exp(-dt*2.3))
 if(v.kind==='apc')kettenweg(v,heim?-schritt:schritt,winkel,dt)
 v.strecke+=schritt
 if(!heim)v.zustand='unterwegs'
 if(schritt>=d-1e-7&&++v.fahrt===v.kurs.length)ankunft(s,v,emit)
}
export function meldung(s,nr,emit,text){
 const r=s.sw.reserve[nr-1]
 if(!r||r.status!=='bereit')return
 r.ruf=s.t;r.status=r.ids.some(i=>s.enemies[i].hp>0)?'bestellt':'ausgefallen'
 if(r.status==='ausgefallen')return
 r.quelle='Evakuierung';sound(emit,'radio')
 emit({type:'hint',text,duration:2.8})
}
function ausstiegAbbrechen(s,v,dt){
 const a=v.ausstieg,e=s.enemies[a.figur]
 a.u=Math.max(0,a.u-dt/a.dauer)
 for(const k of ['x','y','z'])e[k]=a.von[k]+(a.nach[k]-a.von[k])*a.u
 e.duck=.39*(1-a.u);e.eye=1.56-e.duck
 if(!a.u)delete v.ausstieg
}
function befehl(s,v,emit){
 const q=s.sw.adlerauge.zug,id=kfz(v)
 if(q.zeit<5||v.hp<=0)return
 if(id==='R1')meldung(s,1,emit,'Transporter an der Westgalerie')
 else if(id==='R2'&&q.x>=-30)meldung(s,2,emit,'Rotoren · Transportheli von Nordost')
 else if(id==='apcWest'&&q.x>=-38||id==='apcOst'&&q.x>=1||id==='heliAngriff'&&q.x>=21){
  emit({type:'hint',text:id==='heliAngriff'?'Angriffsheli über der Schlucht':'Panzerfahrzeug · Drohnenpult im Leitstand',duration:3})
 }else return
 abfahrt(s,v,emit)
}
export function fahrzeuge(s,dt,emit){
 const q=s.sw.adlerauge.zug
 for(const v of s.sw.konvoi){
  if(v.escaped)continue
  if(v.zustand==='bereit')befehl(s,v,emit)
  if(!vorOrt(v))continue
  if(v.kind==='heli'){
   rotorLauf(v,v.zustand!=='Wrack',dt)
   if(!v.speed)v.bank=(v.bank||0)*Math.exp(-dt*3)
  }
  if(v.zustand==='abdrehen'&&!v.ausstieg)v.door=Math.max(0,v.door-dt*1.7)
  if(v.ausstieg&&v.abbruch)ausstiegAbbrechen(s,v,dt)
  else if(['anfahren','unterwegs','abdrehen'].includes(v.zustand))unterwegs(s,v,dt,emit)
  else if(v.zustand==='öffnen'){
   ausladen(s,v,dt,emit)
   if(v.blockiert){
    v.stau??=s.t
    if(s.t-v.stau>3&&!v.ausstieg)v.zustand='abgesetzt'
   }else delete v.stau
  }
  if(v.zustand==='abgesetzt'){
   const r=s.sw.reserve.find(a=>a.wagen===v.id)
   if(r){r.status='vor Ort';r.ankunft??=s.t}
   v.door=Math.max(0,v.door-dt*1.18)
   if(!v.door)rueckzug(v)
  }
  for(const id of v.sitze){
   const e=s.enemies[id]
   if(!e.board||v.ausstieg?.figur===id)continue
   Object.assign(e,sitz(v,e.seat));e.duck=.39;e.eye=1.17;e.walk=0
  }
  const sollPhase=kfz(v)==='apcWest'?1:2,bezogen=v.angriff
  v.angriff=false
  if(v.zustand!=='Posten')continue
  if(q.phase>sollPhase){rueckzug(v);continue}
  // Der Strahl beginnt an der Rohrmündung vor dem eigenen Turm bzw.
  // unter der Kanzel. Der grosse Hüllkörper darf die Mündung nicht schlucken.
  // Während der Vorwarnung schwenkt das Geschütz auf den belegten
  // Wagen. Den ersten freien Kontakt prüft der Angriff bis zum Einschlag.
  const aufZug=q.angriff?.quelle===v.id
  const ziel=aufZug?wagen(q,q.angriff.ziel):signale[sollPhase]
  const von=v.kind==='heli'?achse(v,0,0,-.14):achse({...v,yaw:v.turret},0,-2.96,2.78)
  const punkt=aufZug?{...ziel,y:ziel.y+.32}:{...ziel,y:ziel.y+1.32,z:ziel.z+(von.z<ziel.z?-.26:.26)}
  const delta=angle(face(v,ziel)-v.turret)
  v.turret+=clamp(delta,-dt*1.35,dt*1.35)
  v.pitch=Math.atan2(punkt.y-von.y,dist(v,ziel))
  const e=s.enemies[v.sitze[1]]
  if(q.phase!==sollPhase||s.t-v.stand<1.35||!e.hp||!e.board||e.stun>s.t||e.burn||e.disarmed)continue
  if(aufZug||bezogen&&Math.abs(delta)>.045){v.angriff=true;continue}
  if(Math.abs(delta)>.045||!clear(s,von,punkt))continue
  v.angriff=true
  if(s.t>=(v.salvo??0)){
   v.salvo=s.t+1.7
   sound(emit,'heavyWarn',von,'lmg')
   emit({type:'hostile',id:'lmg',pos:von,end:punkt})
   emit({type:'boom',pos:punkt,klasse:1,ball:.32,mat:'metal'})
  }
 }
}
