// Alle laufenden Ereignisse verwenden Weltzeit. Die grafische Auflösung
// ändert weder den Zeitpunkt eines Lecks noch einen Fahrweg.
import {sound,move,clamp} from './space.js'
import {pendelZ} from './schicht-orte.js'
import {editions} from './extras.js'
import {impact} from './environment.js'

export function zuruf(s,emit,key){
 if(s.flags[key])return
 s.flags[key]=true
 emit({type:'say',key})
}

function leitung(s,emit,x,z){
 if(s.clouds.length>=8)return
 const dampf={x,y:1.18,z,steam:true,works:true,kuehlmittel:true,until:s.t+6}
 s.clouds.push(dampf)
 sound(emit,'steam',dampf)
}

// Der erste Druckverlust trifft den kurzen Ring. Wer bereits mit dem
// Band unterwegs ist, sieht die Schwaden an der Rückleitung zur Rampe.
export function kuehlung(s,emit){
 const {flags:f,p,t}=s
 if(s.leckAt==null){
  if(p.x<18&&!s.stats.alarms&&t<12)return
  s.leckAt=t
  sound(emit,'metal',{x:31,y:3.7,z:55})
 }
 if(!f.notnetz&&(t-s.leckAt>=.78||f.bankrot)){
  f.notnetz=true
  sound(emit,'lever',{x:31,y:2,z:55})
  if(!f.bankrot)zuruf(s,emit,p.z<31?'kuehlA':'kuehlB')
 }
 if(!f.notnetz)return
 if(f.bankrot){
  const age=t-s.actionAt.bankrot
  // Die Schnellspur bleibt bis zur Druckentlastung offen. Ein Durchbruch
  // durch das bereits schliessende Schott darf niemanden einklemmen.
  if(age>=2.1&&(s.klappe??0)<1){
   const imTor=q=>q.hp>0&&q.y<3.71&&Math.abs(q.z-31)<.69&&Math.abs(q.x-57.5)<3.23
   const blockiert=imTor(p)||s.enemies.some(imTor)
   if(!blockiert){
    if(!s.klappe)sound(emit,'door',{x:57.5,y:3,z:31})
    s.klappe=Math.min(1,(s.klappe??0)+1/(120*1.68))
   }
  }
 }
 if(!f.bankrot&&t>=(s.dampfAb??0)){
  leitung(s,emit,31,55)
  s.dampfAb=t+9.6
 }else if(f.bankrot&&!f.rueckleitung&&t-s.actionAt.bankrot>.64){
  f.rueckleitung=true
  leitung(s,emit,51.6,35)
  leitung(s,emit,54.85,27.4)
 }
}

// Vor- und Rückfahrt teilen sich die Lichtschranke. Das Pendel hält vor
// einer Person auf den Schienen an und gibt den Weg nach der Ausfahrt frei.
export function bahnsteig(s,emit){
 const {p,t,flags:f}=s
 const u=s.gleisZeit??0,z=pendelZ(u),next=pendelZ(u+1/120)
 const besetzt=q=>q.hp>0&&q.y<3.74&&Math.abs(q.x-23.4)<1.99&&
   (next>z?q.z>=z-.08&&q.z<=next+.46:q.z<=z-38.92&&q.z>=next-39.46)
 const halt=z!==next&&(besetzt(p)||s.enemies.some(besetzt))
 if(halt&&!s.gleisHalt)sound(emit,'bell',{x:23.4,y:1.58,z:next>z?z:z-39})
 s.gleisHalt=halt
 if(!halt)s.gleisZeit=u+1/120
 if(s.schutzAt==null&&(s.stats.shots||s.stats.alarms||s.alert>.4))s.schutzAt=t
 if(f.emilWeg&&p.z<67&&p.x<21)zuruf(s,emit,'zugangHB')
 else if(!f.emilWeg&&z>19&&p.x>24&&p.z<53)zuruf(s,emit,'gleisFrei')
}
// Der Posten kommt vom Seebalkon. Eine Alarmmeldung benennt das Geschoss,
// die Route zum Fenster ist fest. Von der Lobby aus sieht er Martin nicht.
function balkon(s,emit){
 const e=s.enemies.find(e=>e.posten==='hotel/Balkonfront'),f=s.flags
 if(!s.stats.alarms||!f.hotelLift||s.damage.balkon2||!e?.hp||e.resigned||e.escaped||
    e.assisting!=null||e.rescuedBy!=null||e.y<4.7||e.y>5.3||e.z<39.7||e.stun>s.t){
  delete s.balkonAt
  return
 }
 if(!f.ueberBalkon){
  if(e.visible||e.state==='combat')return
  f.ueberBalkon=true
  e.state='inspect';e.goal={x:19.62,y:5,z:40.68};e.think=0;e.route=[]
  e.until=s.t+22;e.heardUntil=s.t+10;e.evidence='radio'
 }
 if(Math.abs(e.x-19.78)>.84||e.z>41.2){
  delete s.balkonAt
  return
 }
 const pane=editions.hotel.breakables.find(b=>b.damageId==='balkon2')
 const at={x:pane.x,y:6.45,z:pane.z+.026}
 if(s.balkonAt==null){
  s.balkonAt=s.t
  sound(emit,'metal',at)
 }else if(s.t-s.balkonAt>=.68){
  delete s.balkonAt
  impact(s,{body:pane,at},{id:'bar'},emit)
  e.think=0;e.route=[]
  if(!e.visible){e.state='inspect';e.goal={x:20,y:5,z:35.6};e.until=s.t+12;e.heardUntil=s.t+6}
 }
}
export function glasfront(s,emit){
 balkon(s,emit)
 if(s.p.y<4.7||s.p.y>9.5)return
 if(!s.flags.hotelGlas&&(s.damage.ostglas1||s.damage.ostglas2||s.damage.balkon1||s.damage.balkon2))zuruf(s,emit,'hotelGlas')
 else if(s.flags.laraWeg&&s.p.x<15&&s.p.z>28&&s.p.z<39)zuruf(s,emit,'hotelKontakt')
}

import {bahn} from './gueterzug.js'
export function trennung(s,emit){
 const {kupplung:k,mitte:x}=bahn
 const {t,flags:f,p}=s
 if(s.trennWarnung==null&&(t>1.6||p.z<k+2.3)){
  s.trennWarnung=t
  sound(emit,'bell',{x,y:2,z:k});zuruf(s,emit,'zugTrennt')
 }
 if(s.trennWarnung==null||t-s.trennWarnung<3.8)return
 if(!f.wagenAb){
  // Beide Brücken bleiben ausgelegt, solange jemand im Postwagen oder
  // auf der Schwelle steht. Eine gescheiterte Flucht trennt niemanden ab.
  if(p.z>k-.91||s.transit||s.enemies.some(e=>(e.hp>0||e.state==='ko')&&e.z>k-.91))return
  f.wagenAb=true;s.trennungAt=t
  sound(emit,'crash',{x,y:.55,z:k})
  zuruf(s,emit,'zugAb')
 }
 const zuvor=s.wagenWeg??0
 s.wagenWeg=Math.min(46,(t-s.trennungAt)**2*.82)
 const dz=s.wagenWeg-zuvor
 if(dz>0)for(const q of s.enemies){
  // Die Waffen können schon vor dem Wechsel den Besitzer verloren haben.
  if(q.drop?.z>=k+zuvor)q.drop.z+=dz
  if(q.hp>0||q.z<k+zuvor)continue
  q.z+=dz
  if(q.stain?.z>=k+zuvor)q.stain.z+=dz
  for(const n of q.bodyFall?.nodes||[])n.z+=dz
  if(q.bodyFall?.stop)q.bodyFall.stop.z+=dz
 }
}

// Auf dem schwimmenden Steg bewegen sich Boden und beide Bordwände
// mit den Fusssohlen. In der Mitte bleibt immer ein freier Durchgang.
export function boee(s,emit){
 const {p,t}=s,phase=(t+2)%8.6
 const stoss=Math.sin(Math.PI*clamp((phase-1.7)/2.26))**2
 const alt=s.stegVersatz??0,z=.52*Math.sin(t*1.41)+.36*stoss
 const anBord=q=>q.y>4.69&&q.x>33&&q.x<42
 const klemme=q=>q.hp>0&&q.y>4.5&&q.x>32.53&&q.x<42.47&&Math.abs(q.z-12)<3.48&&
   // Am festen Ufer halten die Führungsrollen vor einem belegten Ende.
   (!anBord(q)&&Math.abs(q.z-12-z)>1.56||anBord(q)&&(q.x<33.49||q.x>41.51)&&Math.abs(q.z+z-alt-12)>1.56)
 if(!klemme(p)&&!s.enemies.some(klemme)){
  s.stegVersatz=z
  if(anBord(p)&&p.ground)p.z+=z-alt
  for(const q of s.enemies)if(anBord(q))q.z+=z-alt
 }
 if(p.y>.2&&p.x<42&&p.z<30){
  if(!s.flags.stegBoee){zuruf(s,emit,'stegBoee');sound(emit,'metal',{x:36,y:5,z:12})}
  if(p.ground&&stoss>.015)move(s,p,0,(p.crouch?.17:1.12)*stoss/120,.32)
 }
}
