import {fahrzeuge88,verkehr88} from './werkhof-verkehr88.js'
// Besitz bleibt in der Wellenpause erhalten. Eine Patrouille kann ein
// unverteidigtes Relais nur vor Ort erobern. Der Spieler kann den Vorgang
// im Umkreis von zwölf Metern bei freier Sicht unterbrechen.
import {active} from './combat.js'
import {clear,dist,eyes,sound} from './space.js'
import {buche} from './werkhof-kasse.js'
import {maxReserve,current,variantFor} from './weapons.js'
import {capacity} from './ausruestung.js'
import {reserveOf,addReserve} from './munition.js'

import {besetzen86} from './werkhof-vorstoss86.js'
import {besatzung86,lieferung86} from './werkhof-felddienst86.js'
import {bezirke84,imBesitz,ausbau86,ertrag86,nutzen86,relaisLimit} from './werkhof-felder85.js'
import {strom86} from './werkhof-posten86.js'
import {deckungNeu} from './werkhof-basis82.js'
export {bezirke84,imBesitz}
export function vorteile84(h){
 if(h.reviere84!==undefined&&(!Number.isInteger(h.reviere84)||h.reviere84<0||h.reviere84>15))return false
 h.rabatt84=imBesitz(h,bezirke84[1]);h.umspann84=imBesitz(h,bezirke84[2])
 return true
}
export function bezirkspraemie84(s,emit){
 const h=s.hof
 if(h.reviere84&8)buche(h,ertrag86(h),'Verladekai · Ertrag','aufgabe','hafen',3)
 if(h.plan?.blockade88)return
 let geliefert=0
 for(const id of [0,1,3])geliefert+=lieferung86(h,id)
 if(geliefert)sound(emit,'hofFracht86')
 if(!(h.reviere84&1))return
 const w=s.w,waffen=[current(w),...w.slots]
 for(const g of waffen){
  if(!g||g.under?.active)continue
  const n=Math.min(maxReserve(g.id)-reserveOf(g),capacity(g,variantFor(w,g))*(ausbau86(h.versorgung,0)>=5?3:ausbau86(h.versorgung,0)>=3?2:1))
  if(!Number.isInteger(n)||n<=0)continue
  addReserve(g,g.selected??'normal',n)
  melden(h,'Güterzug · +'+n+' Reserve');sound(emit,'latch')
  break
 }
}
function melden(h,text){h.meldung=text;h.warnBis=h.zeit+2.7}
const isNah=(s,r)=>Math.abs(s.p.y)<.4&&dist(s.p,r)<2.8&&clear(s,eyes(s.p),r,.3)
export function revierFokus84(s){
 if(!s.hof||s.hof.fahrt84||s.hof.mg83||s.hof.ego83||s.hof.erobern84)return
 const r=bezirke84.find(v=>isNah(s,v))
 if(r&&!imBesitz(s.hof,r))return {key:'revier84',pos:r,index:1,count:1,text:r.name+' · Einnehmen · 3 s'}
}
export function einnehmen84(s,i,emit){
 const h=s.hof
 if(!i.use||i.inputLocked||s.pose||s.w.reload||h.luft)return false
 const r=revierFokus84(s)?.pos
 if(!r)return false
 h.erobern84={r,zeit:0}
 sound(emit,'hofRelais84',r)
 return true
}
function feind(s,e,r,radius){
 return Math.abs(e.y)<1&&!e.hang83&&!(e.stun>s.t)&&Math.abs(r.x-e.x)<radius&&Math.abs(r.z-e.z)<radius&&
  dist(e,r)<radius&&active(s,e)&&clear(s,eyes(e),r,.2)
}
export function sichern87(h,r,emit){
 const bit=1<<r.id,zurueck=!!(h.besetzt86&bit)
 h.reviere84=(h.reviere84||0)|bit
 if(zurueck){
  h.besetzt86&=~bit;besatzung86(h)
  // Einmalige Prämie pro Standort und Welle, kein wiederholter Verkauf.
  if(!((h.geborgen86||0)&bit)){
   h.geborgen86=(h.geborgen86||0)|bit
   buche(h,400,r.name+' · Rückeroberung','aufgabe',null,r.id)
  }
 }
 vorteile84(h);deckungNeu(h)
 if(h.erobern84?.r===r)delete h.erobern84
 if(h.marke83?.x===r.x&&h.marke83.z===r.z)delete h.marke83
 melden(h,r.name+' gesichert · '+nutzen86(h,r))
 sound(emit,zurueck?'hofBefreit86':'hofBezirk84')
}
export function revierSchritt84(s,dt,emit){
 const h=s.hof,a=h.erobern84
 if(a){
  if(!isNah(s,a.r)||s.p.hp<=0||s.pose||h.luft)delete h.erobern84
  else{
   const umkaempft=s.enemies.some(e=>feind(s,e,a.r,6))
   if(!umkaempft)a.zeit+=dt
   a.blockiert=umkaempft
   if(a.zeit>=3-1e-8){
    sichern87(h,a.r,emit)
   }
  }
 }
 if(!h.reviere84)return
 const druck=h.druck84??=[0,0,0,0],tempo=h.tempo86??=[0,0,0,0]
 if(h.phase!=='welle'){druck.fill(0);tempo.fill(0);return}
 for(const r of bezirke84){
  const j=r.id
  if(!imBesitz(h,r))continue
  let drang=0,nahe=false
  const schutz=Math.abs(s.p.y)<2&&dist(s.p,r)<=12&&clear(s,eyes(s.p),r,.2)
  if(!schutz)for(const e of s.enemies){
   if(!feind(s,e,r,45))continue
   nahe=true
   if(dist(e,r)<10)drang+=['techniker','rueckeroberer'].includes(e.typ)?1.5:1
  }
  if(nahe&&!drang&&!druck[j]&&!(h.vorwarn85?.[j]>h.zeit)){
   ;(h.vorwarn85??=[])[j]=h.zeit+22
   melden(h,r.name+' · Trupp im Anmarsch');sound(emit,'hofVorwarn85')
  }
  if(!druck[j]&&drang){melden(h,r.name+' · Relais angegriffen');sound(emit,'hofRelais84')}
  let wachen=0
  if(drang)for(const b of h.versorgung.bauten||[]){
   if(b.revier85===j&&b.rest>0&&!(b.ausBis83>h.zeit)&&!b.offen84&&
    (strom86(h,b)||['beton','sack','draht','hesco','mauer','stahl','nest'].includes(b.art)))wachen++
  }
  const trupp=drang?h.soldaten87?.filter(b=>b.hp>0&&dist(b,r)<10&&Math.abs(b.y)<2).length||0:0
  tempo[j]=Math.min(drang,1.5)*(1-.06*Math.min(wachen,5)-.09*Math.min(4,trupp))
  druck[j]=Math.max(0,druck[j]+dt*(drang?tempo[j]:-.5))
  if(druck[j]<relaisLimit-1e-8)continue
  h.reviere84&=~(1<<j);druck[j]=tempo[j]=0
  h.besetzt86=(h.besetzt86||0)|1<<j
  vorteile84(h);deckungNeu(h);besatzung86(h);besetzen86(s,r,emit)
  melden(h,r.name+' verloren · Relais zurückerobern');sound(emit,'hofVerlust84')
 }
}

// Der freie Streckenabschnitt liegt zwischen den abgestellten Wagen.
// Zug und Kran benutzen dieselben AABB für Körper, Strahlen und Bild.
function last(x,z,w,d,low,hoehe){
 return {x,z,w,d,h:hoehe,y:low+hoehe*.5,mat:'metal',kind:'hof',
  left:x-w/2,right:x+w/2,low,high:low+hoehe,front:z+d/2,back:z-d/2}
}
export function verkehrStart84(h){
 h.mobil84=[last(-43,-80,18,3.42,0,3.42),last(-93,74,2.4,5.7,0,2.54)]
 fahrzeuge88(h,last)
}
export function verkehr84(s,dt,emit){
 const h=s.hof
 if(!h.mobil84)verkehrStart84(h)
 verkehr88(s,dt,emit)
 for(let i=0;i<2;i++){
  const m=h.mobil84[i],dauer=i?18:38
  const t=((m.t||0)+dt)%(dauer*2),f=Math.min(1,Math.max(0,(t%dauer-2)/(dauer-4)))
  const u=t<dauer?f:1-f,k=u*u*(3-2*u),x=i?-93+6*k:-43+20*k
  const low=i?4.8*Math.sin(Math.PI*u):0
  const stop=p=>p.y>=-.4&&p.y<m.h+low+.15&&Math.abs(p.x-x)<m.w/2+.79&&Math.abs(p.z-m.z)<m.d/2+.79
  const halt=stop(s.p)||s.enemies.some(e=>e.hp>0&&!e.escaped&&stop(e))||h.soldaten87?.some(e=>e.hp>0&&stop(e))
  if(halt)continue
  if((m.t||0)%dauer<=2&&t%dauer>2&&dist(m,s.p)<52)sound(emit,i?'hofKran84':'hofZug84',m)
  m.t=t
  if(x!==m.x||m.low!==low)Object.assign(m,last(x,m.z,m.w,m.d,low,m.h))
 }
}
