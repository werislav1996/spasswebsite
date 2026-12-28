// Nur Martins Wohnung. Die Slotwahl bleibt samt Kammer, Aufsätzen und
// Reserven im normalen Waffenbestand. Der Koffer schaltet ihn einmal frei.
import {clear,eyes,vec,len,sound} from './space.js'
import {aufnahme} from './audio/swiss-aufnahme.js'
export const sendestart=.18
export const antwort=sendestart+aufnahme.swissNachricht[1]/16000
export const rufDauer=28800/32000
export const koffer=Object.freeze({x:14.02,y:13.075,z:2.8304})
export const zieltext='Waffen aus dem Schlafzimmer holen'
export const unbewaffnet=s=>s.op==='swiss01'&&!!s.sw?.auftakt&&!s.sw.auftakt.ausgeruestet
export const ausgang=(s,q)=>unbewaffnet(s)&&(q.to==='Stockflur'&&q.from==='Diele'||q.to==='Hofstiege'&&q.from==='Garderobe')

export function auftaktLaden(s,alt){
 if(s.op!=='swiss01')return s.sw.auftakt===undefined
 if(alt)s.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 const a=s.sw.auftakt
 for(const key of ['vorhangAb','fluchtAb','ansageAb']){
  const t=s.sw[key]
  if(t!==undefined&&(!Number.isFinite(t)||t<0||t>s.t))return false
 }
 if(!a||!['tv','nei','ausgeruestet'].every(k=>typeof a[k]==='boolean')||a.nei&&!a.tv||a.ausgeruestet&&!a.nei)return false
 if(!a.ausgeruestet&&(s.stage!==1||s.sw.doors[6]?.ziel||s.sw.doors[7]?.ziel||s.sw.doors[6]?.open||s.sw.doors[7]?.open))return false
 return true
}
export function auftaktSchritt(s,emit){
 const a=s.sw.auftakt,t=s.uiTime??s.t
 if(!a.tv&&t>=antwort){
  a.tv=true
  emit({type:'swissSave',auftakt:'tv'})
 }
 if(!a.nei&&t>=antwort+rufDauer){
  a.nei=true
  emit({type:'swissSave',auftakt:'nei'})
 }
}
export function kofferGriff(s){
 if(!unbewaffnet(s)||!s.sw.auftakt.nei)return null
 const p=s.p,a=eyes(p),v=vec(p.yaw,p.pitch),d=len(a,koffer)
 const blick=v.x*(koffer.x-a.x)+v.y*(koffer.y-a.y)+v.z*(koffer.z-a.z)
 if(d>2.12||blick<d*.72||!clear(s,a,koffer,.035))return null
 return {key:'waffenkoffer',pos:koffer,text:'Waffen nehmen'}
}
export function ausruesten(s,emit){
 if(!kofferGriff(s))return false
 s.sw.auftakt.ausgeruestet=true
 sound(emit,'pickup',koffer)
 emit({type:'hint',text:'Kurz zielen, dann feuern · in Deckung nachladen. Die gelbe Raute zeigt den Weg.',duration:5})
 emit({type:'swissSave',auftakt:'waffen'})
 return true
}
