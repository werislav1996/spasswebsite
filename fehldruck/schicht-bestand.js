// Alte Sicherungen dürfen weder eine Etage noch eine geschlossene Tür überqueren.
// Die Suche sieht nur durch die am Ausgangsort neu hinzugekommenen Möbel hindurch.
import {stand} from './space.js'
import {floorAt} from './layout.js'

function ausweichen(s,q,r,h,neu,ziel){
 if(stand(s,q.x,q.y,q.z,r,h))return true
 // Bewegte Wagen liefern für jeden Kollisionsaufruf einen neuen Quader.
 // Zusammen versetzte Teile (z.B. Veloständer und Rückwand) können
 // beim Ausweichen dieselbe Kennung vom Filter erhalten.
 const schluessel=(b,gruppe)=>typeof gruppe==='string'?gruppe:b.nachlauf&&b.ausbau||b.kind==='roll'&&b.damageId||b
 const alt=new Set()
 const erstumbau=!neu&&s.schutzplan===1&&!s.umgestellt
 const ursprung=stand(s,q.x,q.y,q.z,r,h,b=>{
  const neuHier=neu?neu(b):b.mobiliar&&(erstumbau||s.schichtWeg===2&&b.kind==='detail')||
   s.schichtWeg<4&&(b.detail==='zeitungsstand'||b.detail==='dachbeet'||
     s.op==='villa'&&(b.key==='ammo2'||b.key==='med2'||b.damageId==='villa-paper1'))
  if(!neuHier)return false
  alt.add(schluessel(b,neu&&neuHier))
  return true
 })
 if(!alt.size&&!erstumbau)return true
 if(!ursprung||!alt.size)return q!==s.p
 if(q.motion?.kind==='dive'&&q===s.p)return false
 const {x,y,z}=q
 const boden=floorAt(x,z,y,s)
 const andere=[s.p,...s.enemies].filter(e=>e!==q&&e.hp>0&&Math.abs(e.y-y)<1.7)
 const frei=b=>alt.has(schluessel(b,neu?.(b)))
 // Ringsuche in 10-cm-Schritten. Rechteckige Möbel lösen sich am schnellsten
 // entlang einer Achse. Diagonalen helfen neben Pfosten und am Türrahmen.
 for(let i=1;i<=24;i++)for(let j=0;j<16;j++){
  const dx=.1*i*Math.cos(j*Math.PI/8),dz=.1*i*Math.sin(j*Math.PI/8)
  const X=x+dx,Z=z+dz
  if(ziel&&!ziel(q,X,Z))continue
  if(!stand(s,X,y,Z,r,h)||andere.some(e=>(X-e.x)**2+(Z-e.z)**2<.48))continue
  let sicher=true
  for(let k=1;k<=i;k++){
   const u=x+dx*k/i,v=z+dz*k/i
   if(Math.abs(floorAt(u,v,y,s)-boden)>.035||!stand(s,u,y,v,r,h,frei)){
    sicher=false
    break
   }
  }
  if(!sicher)continue
  q.x=X;q.z=Z
  if(q.route){q.route=[];q.think=0}
  for(const n of q.bodyFall?.nodes??q.bodyFall?.simple??[]){n.x+=dx;n.z+=dz}
  if(q.bodyFall?.stop){q.bodyFall.stop.x+=dx;q.bodyFall.stop.z+=dz}
  return true
 }
 return false
}
// Vor Kartenstand 1 konnte am heutigen Botenstand, in der neuen
// Deckung und am versetzten Rand der Thuner Werkspur gespeichert werden.
// Für die Zweite Schicht bleibt schichtWeg für die Migration zuständig.
const ortsdetail=b=>b.kind==='botenstand'||b.kind==='ortsdetail'||b.alltag||
 b.id==='Tunnelnische'||b.damageId==='werk-341'||b.damageId==='werk-559'
export function alteStandorte(s){
 if(s.schichtWeg||s.sw&&s.sw.n>7&&s.sw.n!==11)return true
 return platzSchaffen(s,ortsdetail)
}
export function platzSchaffen(s,neu,ziel,radius=neu?.33:.308){
 if(!s.transit&&!s.sw?.seat&&!ausweichen(s,s.p,radius,s.p.crouch?1.1:1.74,neu,ziel))return false
 for(const e of s.enemies){
  if(!ausweichen(s,e,.32,e.hp<=0?.51:1.71,neu,ziel))return false
  for(const q of [e.drop,e.sideDrop,...Object.values(e.parts||{})])if(q&&!ausweichen(s,q,.16,.36,neu,ziel))return false
 }
 return true
}

export function alterGrundriss(s){
 if(s.umgestellt!=null&&(s.schutzplan!==1||s.umgestellt!==true))return false
 if(s.schichtWeg===4&&(s.schutzplan!==1||s.umgestellt))return true
 if(!platzSchaffen(s))return false
 if(s.schutzplan===1)s.umgestellt=true
 return true
}

// Alte Posten werden nur bei eindeutig passender Dienstnummer umgesetzt.
// Die frühere West- und Osttreppe bleiben jeweils auf ihrer Gebäudeseite.
// Ein bereits einmal geladener Stand bleibt bis auf die laufende Physik exakt.
const altHotel=[
 [11,0,32],[38,0,30],[28,0,25],[18,0,13],[18,5,10],[33,5,13],[8,5,19],[10,5,34],
 [21,5,37],[34,5,45],[43,5,33],[42,5,17],[33,10,7],[17,10,15],[13,10,5],[5,10,18]
]
export function alterSeefluegel(s,initial){
 if(Object.hasOwn(s,'seefluegel'))return s.seefluegel===1
 if(!Array.isArray(s.enemies)||s.enemies.length!==initial.enemies.length||!s.p||!s.flags)return false
 const valid=q=>q&&[q.x,q.y,q.z].every(Number.isFinite)&&q.x>=0&&q.x<=48&&q.z>=0&&q.z<=54&&q.y>=0&&q.y<=12
 if(!valid(s.p))return false
 const occupied=[]
 function passend(q,home){
  const {x,y,z}=q
  if(y>9.7)return [Math.max(5,x),10,Math.max(5,Math.min(35,z))]
  if(y>5.15&&y<=9.7)return x<17?[6,y,40-(y-5)*2.4]:[39,y,40.5-(y-5)*1.8]
  if(y>4.6){
   if(z<=5&&x>=21&&x<=27)return [x,5,z+23]
   if(z>=40)return [x<8?6:Math.min(42,x),5,41]
   if(z>=22)return x<16?[10,5,35]:x<34?[20,5,36]:[42,5,34]
   return [8.8+.674*x,5,30.3]
  }
  if(home)return [home.x,home.y,home.z]
  if(z<=5&&x>=21&&x<=27)return [x,y,z+23]
  if(z>43)return [24,0,Math.max(1,52.7-z)]
  return [x,0,Math.min(50,z)]
 }
 function setzen(q,t,figur=true){
  const [x,y,z]=t
  for(let n=0;n<=35;n++)for(let i=0;i<(n?16:1);i++){
   const X=x+.16*n*Math.cos(i*Math.PI/8),Z=z+.16*n*Math.sin(i*Math.PI/8)
   if(Math.abs(floorAt(X,Z,y,s)-y)>.038||!stand(s,X,y,Z,figur?.337:.16,figur?1.76:.39))continue
   if(figur&&occupied.some(a=>Math.abs(a.y-y)<1.67&&Math.hypot(a.x-X,a.z-Z)<.74))continue
   const dx=X-q.x,dz=Z-q.z,dy=y-q.y
   Object.assign(q,{x:X,y,z:Z})
   if(figur)occupied.push(q)
   const teile=q.bodyFall?.nodes??q.bodyFall?.simple??[]
   if(!Array.isArray(teile))return false
   for(const a of teile){a.x+=dx;a.y+=dy;a.z+=dz}
   if(q.bodyFall?.stop){q.bodyFall.stop.x+=dx;q.bodyFall.stop.z+=dz}
   return true
  }
  return false
 }
 if(s.transit?.kind==='lift'){
  if(!valid(s.transit.from)||!valid(s.transit.to))return false
  s.p.z+=23;s.transit.from.z+=23;s.transit.to.z+=23
 }else if(!setzen(s.p,passend(s.p)))return false
 for(const [i,e] of s.enemies.entries()){
  const neu=initial.enemies[i],alt=altHotel[neu.slot]
  if(!valid(e)||!e.home||![e.home.x,e.home.y,e.home.z].every((v,j)=>v===alt[j]))return false
  const ort= Math.hypot(e.x-e.home.x,e.z-e.home.z)<.68?[neu.home.x,neu.home.y,neu.home.z]:passend(e,neu.home)
  if(!setzen(e,ort))return false
  for(const q of [e.drop,e.sideDrop,...Object.values(e.parts||{})])
   if(q&&(!valid(q)||!setzen(q,passend(q),false)))return false
  e.home={...neu.home};e.route=[];e.think=0
  if(e.goal&&valid(e.goal)){
   const [x,y,z]=passend(e.goal)
   e.goal={...e.goal,x,y,z}
  }
 }
 s.seefluegel=1
 return true
}
