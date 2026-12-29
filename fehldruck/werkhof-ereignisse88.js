import {trassen88,verteiler88,orte88} from './werkhof-stadt88.js'
import {werkhof,ausserhalbHof,hofBoden} from './werkhof-plan.js'
import {wetterlage} from './werkhof-wetter82.js'
import {buche} from './werkhof-kasse.js'
import {sound,overlaps,stand} from './space.js'

export function trasseFrei88(s,id){
 return !!trassen88[id]&&!s.damage?.[trassen88[id].damageId]?.level
}
export function stadtstand88(h,s){
 if(s)netz88(s)
 return h.krater88===undefined||Array.isArray(h.krater88)&&h.krater88.length<=16&&
 h.krater88.every(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&!ausserhalbHof(q.x,q.z)&&q.r>=1&&q.r<=6&&Number.isFinite(q.r))
}
function netz88(s){
 const h=s.hof
 let aus=0,wege=0
 for(const q of verteiler88)if(s.damage[q.damageId]?.level)aus|=1<<q.ort
 for(const q of trassen88)if(!trasseFrei88(s,q.id))wege|=1<<q.id
 h.netzAus88=aus;h.strassenAus88=wege
 h.flut88=!!(aus&8)||wetterlage(h).himmel==='Gewitter'
}
// Nur Einschläge am Boden hinterlassen einen Trichter. Wiederholte
// Treffer verbreitern ihn, ohne den Speicher einer Dauerpartie zu füllen.
export function trichter88(h,{x,y,z},reichweite,staerke){
 if(staerke<3||reichweite<5.5||Math.abs(y)>1.6||ausserhalbHof(x,z))return
 const q=h.krater88??=[],r=Math.min(6,reichweite*.27)
 const alt=q.find(k=>(k.x-x)**2+(k.z-z)**2<k.r*k.r)
 if(alt){alt.r=Math.min(6,Math.max(alt.r+.24,r));return}
 if(q.length===16)q.shift()
 q.push({x,z,r})
}
function meldung(h,text){h.meldung=text;h.warnBis=h.zeit+3.7}
export function stadtbruch88(s,b,emit){
 const h=s.hof,k=b.typ88
 if(k==='strasse'||k==='netz'){
  netz88(s)
  const q=(k==='netz'?verteiler88:trassen88)[b.ort88]
  const umweg=h.konvoi87?.some(w=>w.bezirk===q.id&&w.hp&&!w.fertig)
  const text=k==='strasse'?(umweg?'Konvoi nimmt Umweg':'F am Brückenkopf'):b.ort88===3?'Unterführung überflutet':'Strom unterbrochen'
  meldung(h,q.name+' ausgefallen · '+text)
  sound(emit,k==='netz'?'hofBogen88':'hofEinsturz88',b)
 }else if(b.floor||k==='riegel'){
  sound(emit,'hofEinsturz88',b)
  if(!s.enemies.length&&!h.soldaten87?.length)return
  const bauteil=werkstatt().find(q=>q.b.damageId===b.damageId)
  if(!bauteil)return
  const {x,z,u,v,boden,dach}=bauteil
  for(const e of [...s.enemies,...(h.soldaten87||[])]){
   if(e.x<x||e.x>u||e.z<z||e.z>v||e.y<boden||e.y>dach+.1||e.hang83||e.lift88||e.fahrzeug88)continue
   const ziel=hofBoden(e.x,e.z,e.y,s.damage,h)
   if(ziel>=e.y-.01)continue
   const fall=h.sturz88??=new Map()
   fall.set(e,{ab:s.t,y:e.y})
   e.walk=0
   if(e.rolle){e.weg=[];e.schuss=Math.max(e.schuss||0,s.t+Math.sqrt((e.y-ziel)/7))}
   else e.stun=Math.max(e.stun||0,s.t+Math.sqrt((e.y-ziel)/7))
  }
 }
}
// Gleiches Fallgesetz wie bei der Spielfigur. Nur bei einem tatsächlichen
// Einsturz an den betroffenen Figuren arbeiten, sonst keine Bodentests.
function einsturz(s){
 const h=s.hof
 for(const [e,f] of h.sturz88){
  if(e.lift88||e.fahrzeug88){h.sturz88.delete(e);continue}
  const ziel=hofBoden(e.x,e.z,e.y,s.damage,h)
  e.y=Math.max(ziel,f.y-7*(s.t-f.ab)**2)
  if(e.y>ziel)continue
  if(!stand(s,e.x,e.y,e.z)){
   // Der Absturz kann auf eine Werkbank oder eine Zwischenwand führen.
   // In diesem Fall den nächsten freien Fussboden derselben Ebene nehmen.
   suche:for(let i=1;i<=6;i++)for(let j=0;j<8;j++){
    const x=e.x+i*.47*Math.cos(j*Math.PI/4),z=e.z+i*.47*Math.sin(j*Math.PI/4)
    if(Math.abs(hofBoden(x,z,e.y,s.damage,h)-e.y)>.35||!stand(s,x,e.y,z))continue
    e.x=x;e.z=z;break suche
   }
  }
  if(e.befehl==='halten')e.basis={x:e.x,y:e.y,z:e.z}
  h.sturz88.delete(e)
 }
 if(!h.sturz88.size)delete h.sturz88
}
export function lage88(s){
 const h=s.hof
 if(h.sturz88)einsturz(s)
 if(h.stadtProbe88>h.zeit)return
 h.stadtProbe88=h.zeit+.5
 const vor=h.flut88
 netz88(s)
 if(vor===false&&h.flut88&&h.phase==='welle')meldung(h,'Starkregen · Unterführung am Hafen überflutet')
}
// Gruppen wie Treppen haben genau einen gespeicherten Schadenswert.
// Beim Wiederaufbau aber den ganzen Raum prüfen, nicht nur Stufe eins.
let bauteile
function werkstatt(){
 if(bauteile)return bauteile
 bauteile=[]
 const gruppen=new Map()
 for(const t of werkhof.solids)if(t.fabrik84){
  if(!gruppen.has(t.damageId))gruppen.set(t.damageId,[])
  gruppen.get(t.damageId).push(t)
 }
 for(const b of werkhof.bruch){
  const typ=b.typ88
  if(!(b.stufe84||b.steg86||b.art==='rohrsteg84'||['dach','strasse','netz'].includes(typ)))continue
  const teile=gruppen.get(b.damageId)
  const x=Math.min(...teile.map(t=>t.x-t.w/2)),u=Math.max(...teile.map(t=>t.x+t.w/2))
  const z=Math.min(...teile.map(t=>t.z-t.d/2)),v=Math.max(...teile.map(t=>t.z+t.d/2))
  const boden=Math.min(...teile.map(t=>t.y-t.h/2)),dach=Math.max(...teile.map(t=>t.y+t.h/2))
  const name=typ==='netz'?verteiler88[b.ort88].name:typ==='strasse'?trassen88[b.ort88].name:
   b.stufe84?'Aufgang':typ==='dach'?'Dach':'Steg'
  const preis=typ==='netz'?90:b.stufe84?105:typ==='strasse'?180:140
  bauteile.push({teile,b,x,u,z,v,boden,dach,name,preis})
 }
 return bauteile
}
export function stadtFokus88(s){
 const p=s.p,h=s.hof
 if(h.phase==='welle'&&Math.abs(p.y)<.2&&p.hp<100&&h.versorgungKlinik88!==h.welle){
  const klinik=orte88[0]
  if(Math.abs(p.z-klinik.z-3.9)<1.96&&Math.abs(Math.abs(p.x-klinik.x)-7.6)<2.4)
   return {key:'klinik88',text:'OP · Behandeln · +'+Math.min(60,100-p.hp)+' Gesundheit',pos:p,count:1,index:1}
 }
 if(Math.abs(p.x)<20&&Math.abs(p.z)<25)return
 for(const q of werkstatt()){
  const {x,z,u,v,boden,dach,b,name,preis}=q
  if(p.x<x-2||p.x>u+2||p.z<z-2||p.z>v+2||p.y<boden-.9||p.y>dach+.5||!s.damage[b.damageId]?.level)continue
  return {key:'flicken88',text:name+' reparieren · '+preis+' Cr',pos:b,count:1,index:1,q}
 }
}
export function stadtBenutzen88(s,f,emit){
 const h=s.hof
 if(f.key==='klinik88'){
  const heil=Math.min(60,100-s.p.hp)
  s.p.hp+=heil;h.versorgungKlinik88=h.welle
  meldung(h,'Spital · +'+heil+' Gesundheit');sound(emit,'hofLazarett87',s.p)
  return true
 }
 const {teile,b,name,preis}=f.q
 const drin=e=>e.hp>0&&teile.some(t=>overlaps(t,e.x,e.y,e.z,.38,1.8))
 if(drin(s.p)||s.enemies.some(drin)||h.soldaten87?.some(drin))meldung(h,'Zum Reparieren den Bereich freihalten')
 else if(!buche(h,-preis,name+' instand gesetzt','reparatur',null,Number.isInteger(b.ort88)?b.ort88:4))
  meldung(h,name+' · '+preis+' Cr benötigt')
 else{
  delete s.damage[b.damageId];netz88(s)
  if(b.typ88==='strasse'&&h.krater88)h.krater88=h.krater88.filter(q=>Math.abs(q.x-b.x)>b.w/2||Math.abs(q.z-b.z)>b.d/2)
  meldung(h,name+' wieder verfügbar');sound(emit,'hofStadtbau88',b)
 }
 return true
}
