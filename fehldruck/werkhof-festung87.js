// Die Schalter und der Zustand des Reservekerns gehören zum Pausenstand.
// Nachführung, Nachschub und das letzte Aufgebot laufen nur im Gefecht.
import {etagen87,dach87,flugdeck87,turmorte87,kern87} from './werkhof-hqbau84.js'
import {strom86,vorrat86,geschuetz86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {haustechnik88} from './werkhof-festung88.js'
import {abwehr87} from './werkhof-abwehr87.js'
import {module82} from './werkhof-basis82.js'
import {loeschen85} from './werkhof-abwehr85.js'
import {sound,dist} from './space.js'

export const zielarten87={auto:'Automatik',nah:'Nächstes Ziel',stark:'Panzerung',spezial:'Spezialisten',luft:'Luftziele',aus:'Sichern'}
export const richtungen87=['Nordwest','Nordost','Südost','Südwest']
export const geschuetz87=h=>h.maxHp>=180000?'oerlikon':h.maxHp>=75000?'bofors':'mk30'
export const schalter87=h=>h.quartier84??={tore:{}}
export const kreisAn87=(h,n)=>!(h.quartier84?.strom87&1<<n)
export function gueltig87(h,q){
 if(q.turm87!==undefined&&(h.maxHp<40000||!Array.isArray(q.turm87)||q.turm87.length!==4||
    q.turm87.some(a=>typeof a!=='string'||!Object.hasOwn(zielarten87,a))))return false
 if(q.strom87!==undefined&&(h.maxHp<55000||!Number.isSafeInteger(q.strom87)||q.strom87<0||q.strom87>=1<<(etagen87.findLastIndex(f=>f.y<=dach87(h))+1)))return false
 if(q.kern87!==undefined&&(h.maxHp<75000||typeof q.kern87!=='boolean'))return false
 return true
}
export function schalte87(s,art,n,wert,emit){
 const h=s.hof
 if(!h||h.hp<=0||h.phase==='niederlage'||s.p.hp<=0||!Number.isInteger(n))return
 if(art==='turm'&&h.maxHp>=40000&&n>=0&&n<=3&&Object.hasOwn(zielarten87,wert)){
  const q=schalter87(h)
  ;(q.turm87??=Array(4).fill('auto'))[n]=wert
  sound(emit,'hofRichten87')
  h.bauNr=(h.bauNr||0)+1
  return richtungen87[n]+' · '+zielarten87[wert]
 }
 if(art==='strom'&&h.maxHp>=55000&&etagen87[n]?.y<=dach87(h)){
  const q=schalter87(h)
  q.strom87=(q.strom87||0)^1<<n
  sound(emit,'hofSchalter87')
  h.bauNr=(h.bauNr||0)+1
  return etagen87[n].name+' · Strom '+(kreisAn87(h,n)?'ein':'aus')
 }
}
export function letzterStand87(h,emit){
 if(h.maxHp<75000||h.hp>h.maxHp*.2||h.phase!=='welle'||h.stand87===h.welle)return
 h.stand87=h.welle;h.letzteWehr87=h.zeit+18
 h.eingreif87=true
 h.meldung='Letztes Aufgebot · Eingreiftrupp und Schnellfeuer';h.warnBis=h.zeit+3
 sound(emit,'hofStand87',kern87)
}
function dachwehr(s,dt,emit){
 const h=s.hof,art=geschuetz87(h),y=dach87(h)
 if(h.dachwelle87!==h.welle||h.batterie87?.[0].y!==y){
  h.dachwelle87=h.welle
  h.batterie87=turmorte87(h).map(p=>{
   const yaw=Math.atan2(p.x<0?-1:1,p.z<1?1:-1)
   return {...p,art,rest:module82[art].vorrat,zeit:0,grundwinkel:yaw,yaw,pitch:0}
  })
 }
 for(const b of h.batterie87){
  const prio=h.quartier84?.turm87?.[b.id]||'auto'
  if(!b.rest||!strom86(h,b)||prio==='aus'&&b!==h.mg83)continue
  b.zeit=Math.max(0,b.zeit-dt*(h.stand87===h.welle&&h.letzteWehr87>h.zeit?1.65:1))
  if(b===h.mg83||b.zeit)continue
  b.prio86=prio==='auto'?undefined:prio
  b.zeit=.22
  abwehr87(s,b,emit)
 }
}
function hausdienst(s,emit){
 const h=s.hof
 // Getrennte Sicherungen für Sanität, Kern, Geschütze und Löschkreise.
 if(h.wracks?.length||h.gluht83)for(let i=0;i<etagen87.length;i++){
  const {y}=etagen87[i]
  if(y>dach87(h)||!kreisAn87(h,i))continue
  const p={x:0,y,z:7}
  if(!loeschen85(s,p,16))continue
  h.wasser85={ab:h.zeit,p}
  sound(emit,'hofWasser87',p)
 }
 if(kreisAn87(h,7)&&!h.radarDefekt84){
  const markieren=e=>{if(e.hp>0&&dist(e,flugdeck87)<158)e.markiert83=Math.max(e.markiert83||0,h.zeit+2)}
  for(const v of h.wagen)if(v.front==='Luft')markieren(v)
  for(const e of s.enemies)if(e.typ==='drohne'||e.aktion85?.drohnen?.length||e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85)markieren(e)
 }
 if(!(h.flickdienst87>h.zeit)&&kreisAn87(h,0)){
  h.flickdienst87=h.zeit+5
  let b,klein=1
  for(const q of h.versorgung.bauten||[]){
   if(q.revier85!=null||!q.rest||!aktiv85(h,q))continue
   if(!(q.ausBis83>h.zeit)&&!module82[q.art].höhe)continue
   const rest=q.ausBis83>h.zeit?-1:q.rest/vorrat86(q)
   if(rest<klein){b=q;klein=rest}
  }
  if(b){
   delete b.ausBis83
   if(klein>=0)b.rest=Math.min(vorrat86(b),b.rest+95)
   h.geflickt86=h.zeit
   sound(emit,'hofFlicken87',b)
  }
 }
 if(h.plan?.blockade88||h.maxHp<75000||!kreisAn87(h,6)||h.nachschub87>h.zeit)return
 h.nachschub87=h.zeit+9
 const liste=[...h.batterie87,...h.kanonen86||[],...h.versorgung.bauten||[]]
 let n=0
 for(const b of liste)if(b.revier85==null&&geschuetz86.has(b.art)&&b.rest<vorrat86(b)*.75){
  b.rest=Math.min(vorrat86(b),b.rest+Math.ceil(vorrat86(b)*.15))
  if(++n>=5)break
 }
 if(n)sound(emit,'hofVorrat87',kern87)
}
export function festung87(s,dt,emit){
 const h=s.hof
 if(h.maxHp<40000||h.phase!=='welle'||h.hp<=0)return
 letzterStand87(h,emit)
 dachwehr(s,dt,emit)
 if(h.maxHp<55000||h.hausdienst87>h.zeit)return
 h.hausdienst87=h.zeit+1
 haustechnik88(s,emit)
 if(strom86(h,{}))hausdienst(s,emit)
}
