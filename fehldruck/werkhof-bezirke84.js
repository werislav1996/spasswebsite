// Besitz bleibt in der Wellenpause erhalten. Eine Patrouille kann ein
// unverteidigtes Relais nur vor Ort erobern. Der Spieler kann den Vorgang
// im Umkreis von neun Metern unterbrechen.
import {active} from './combat.js'
import {clear,dist,eyes,sound} from './space.js'
import {buche} from './werkhof-kasse.js'
import {maxReserve,current,variantFor} from './weapons.js'
import {capacity} from './ausruestung.js'
import {reserveOf,addReserve} from './munition.js'

export const bezirke84=[
 {id:0,k:'N',name:'Rangierbahnhof',x:-10,z:-70,y:1.27,nutzen:'Ein Reservemagazin je Wellenpause'},
 {id:1,k:'W',name:'Busdepot',x:-86,z:-19,y:1.27,nutzen:'15 % Rabatt auf neue Posten'},
 {id:2,k:'O',name:'Umspannwerk',x:82,z:-19,y:1.27,nutzen:'30 s Notstrom und stärkeres Radar'},
 {id:3,k:'S',name:'Hafen',x:-40,z:68,y:1.27,nutzen:'350 Cr je Wellenabschluss'}
]
export const imBesitz=(h,r)=>!!((h.reviere84||0)&1<<r.id)
export function vorteile84(h){
 if(h.reviere84!==undefined&&(!Number.isInteger(h.reviere84)||h.reviere84<0||h.reviere84>15))return false
 h.rabatt84=imBesitz(h,bezirke84[1]);h.umspann84=imBesitz(h,bezirke84[2])
 return true
}
export function bezirkspraemie84(s,emit){
 const h=s.hof
 if(h.reviere84&8)buche(h,350,'Verladekai · Ertrag','aufgabe','hafen')
 if(!(h.reviere84&1))return
 const w=s.w,waffen=[current(w),...w.slots]
 for(const g of waffen){
  if(!g||g.under?.active)continue
  const n=Math.min(maxReserve(g.id)-reserveOf(g),capacity(g,variantFor(w,g)))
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
export function revierSchritt84(s,dt,emit){
 const h=s.hof,a=h.erobern84
 if(a){
  if(!isNah(s,a.r)||s.p.hp<=0||s.pose||h.luft)delete h.erobern84
  else{
   const umkaempft=s.enemies.some(e=>active(s,e)&&!e.hang83&&Math.abs(e.y)<1&&dist(e,a.r)<6)
   if(!umkaempft)a.zeit+=dt
   a.blockiert=umkaempft
   if(a.zeit>=3-1e-8){
    h.reviere84=(h.reviere84||0)|1<<a.r.id;vorteile84(h)
    delete h.erobern84
    if(h.marke83?.x===a.r.x&&h.marke83.z===a.r.z)delete h.marke83
    melden(h,a.r.name+' gesichert · '+a.r.nutzen)
    sound(emit,'hofBezirk84')
   }
  }
 }
 if(!h.reviere84)return
 const druck=h.druck84??=[0,0,0,0]
 if(h.phase!=='welle'){druck.fill(0);return}
 for(const r of bezirke84){
  const j=r.id
  if(!imBesitz(h,r))continue
  let drang=0
  if(Math.abs(s.p.y)>2||dist(s.p,r)>9)for(const e of s.enemies){
   if(Math.abs(e.y)>1||Math.abs(r.x-e.x)>10||Math.abs(r.z-e.z)>10||!active(s,e)||e.hang83||e.stun>s.t)continue
   if(dist(e,r)<10&&clear(s,eyes(e),r,.2))drang+=e.typ==='techniker'?2:1
  }
  if(!druck[j]&&drang){melden(h,r.name+' · Relais angegriffen');sound(emit,'hofRelais84')}
  druck[j]=Math.max(0,druck[j]+dt*(drang?Math.min(drang,2):-.5))
  if(druck[j]<10)continue
  h.reviere84&=~(1<<j);druck[j]=0;vorteile84(h)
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
}
export function verkehr84(s,dt,emit){
 const h=s.hof
 if(!h.mobil84)verkehrStart84(h)
 for(let i=0;i<2;i++){
  const m=h.mobil84[i],dauer=i?18:38
  const t=((m.t||0)+dt)%(dauer*2),f=Math.min(1,Math.max(0,(t%dauer-2)/(dauer-4)))
  const u=t<dauer?f:1-f,k=u*u*(3-2*u),x=i?-93+6*k:-43+20*k
  const low=i?4.8*Math.sin(Math.PI*u):0
  const stop=p=>p.y>=-.4&&p.y<m.h+low+.15&&Math.abs(p.x-x)<m.w/2+.79&&Math.abs(p.z-m.z)<m.d/2+.79
  const halt=stop(s.p)||s.enemies.some(e=>e.hp>0&&!e.escaped&&stop(e))
  if(halt)continue
  if((m.t||0)%dauer<=2&&t%dauer>2&&dist(m,s.p)<52)sound(emit,i?'hofKran84':'hofZug84',m)
  m.t=t
  if(x!==m.x||m.low!==low)Object.assign(m,last(x,m.z,m.w,m.d,low,m.h))
 }
}
