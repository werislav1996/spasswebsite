import {posten88,klang88} from './werkhof-posten88.js'
// Auftrag, Schussablauf und Dienste arbeiten unabhängig von der sichtbaren
// Detailstufe. Für den Spielstand zählen Vorrat, Ausrichtung und Wartezeit.
import {posten87,klang87} from './werkhof-posten87.js'
import {aktiv85} from './werkhof-posten85.js'
import {posten86,vorrat86,grad86,geschuetz86,rang86,strom86} from './werkhof-posten86.js'
import {wagen86,schaden86} from './werkhof-treffer86.js'
import {module82,deckungNeu} from './werkhof-basis82.js'
import {active} from './combat.js'
import {clear,smokeFree,dist,len,angle,face,wall,vec,sound,eyes} from './space.js'

const oben=(b,dy)=>({x:b.x,y:b.y+dy,z:b.z})
const mitte=e=>oben(e,1.06-(e.duck||0))
const flug=e=>e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85
const sichtbar=(s,a,z,id=null)=>clear(s,a,z,.03,false,id)&&smokeFree(s,a,z)
const schwenken=(b,p,z)=>{
 b.yaw=face(p,z)
 b.pitch=Math.atan2(z.y-p.y,dist(p,z))
}
const ablauf=new WeakMap()
export const bewegung86=b=>ablauf.get(b)
export const hoehe86={nest:1.38,zwilling:1.49,kanone:1.73,salve:1.46,panzerabwehr:1.63,ciws:1.65,
 flickdrohne:1.44,kurier:1.44,stoerer:1.77,rauch:1,mobil:1.05,fern:1.56,kommando:2.19}
const klang=art=>'hof'+art[0].toUpperCase()+art.slice(1)+'86'
function einsatz(h,b,p,z,emit,n=1){
 const a={ab:h.zeit,ziel:z}
 ablauf.set(b,a)
 if(z)schwenken(b,p,z)
 b.rest=Math.max(0,b.rest-n)
 b.zeit=module82[b.art].takt
 if(module82[b.art].höhe&&!b.rest)deckungNeu(h)
 sound(emit,posten88[b.art]?klang88(b.art):posten87[b.art]?klang87(b.art):klang(b.art),p)
 return a
}
const zieltyp=new Set(['pionier','techniker','sprenger','rueckeroberer','mechaniker','kommandeur'])
export function imFeuerbereich86(b,z,d){
 const m=module82[b.art],art=b.art
 const innen=m.spreng?8:art==='kanone'?9:art==='salve'?10:art==='panzerabwehr'?12:0
 return d<=m.radius&&d>=innen&&(art!=='nest'||Math.abs(angle(face(b,z)-(b.grundwinkel||0)))<=Math.PI/3)
}
export function mindestabstand86(art){
 const m=module82[art]
 return m.spreng||m.lenkung||['granat','salve','kanone','panzerabwehr','rakete','moerser','abfang'].includes(art)?8:0
}
export function feuer(s,b,p,emit,treffer){
 const h=s.hof,m=module82[b.art],art=b.art
 const nest=art==='nest',kanone=art==='kanone',rakete=art==='panzerabwehr',salve=art==='salve',luft=art==='ciws'||!!m.luft
 // Nur die schwenkbaren Kanonen können im Modus Luft zusätzlich den
 // Luftraum abdecken. Die CIWS bleibt ausschliesslich für Flugziele frei.
 const gemischt=b.prio86==='luft'&&(art==='zwilling'||kanone||m.schaden&&!luft)
 let ziel,wert=Infinity
 function pruefe(e,z,typ,obj){
  const d=len(p,z)
  if(!imFeuerbereich86(b,z,d))return
  const bonus=typ==='wagen'?(kanone||rakete||m.spreng?e.typ==='tank'?125:80:0):zieltyp.has(e.typ)?10:0
  const fliegend=typ==='drohne'||typ==='schwarm'||flug(e)||e.front==='Luft'
  const rang=gemischt?d-(fliegend?200:0):rang86(b,e,d,d-bonus-(e.markiert83>h.zeit?6:0))
  if(rang>=wert||m.lenkung&&h.flug85?.some(g=>g.obj===(obj||e))||!sichtbar(s,p,z,typ==='wagen'?e.id:null))return
  ziel={e,z,typ,obj,d};wert=rang
 }
 if(treffer){
  const z=treffer.at,d=len(p,z),id=treffer.body?.fahrzeug
  if(d<mindestabstand86(art))return
  ziel={z,d,typ:id?'wagen':treffer.victim?'soldat':'wand',e:id?h.wagen.find(v=>v.id===id)||{id}:treffer.victim}
 }
 if(!treffer&&!nest&&!salve)for(const v of h.wagen){
  if(v.hp<=0||!gemischt&&luft!==(v.front==='Luft')||rakete&&h.flug85?.some(g=>g.obj===v))continue
  pruefe(v,oben(v,1.1),'wagen')
 }
 if(!treffer&&!rakete)for(const e of s.enemies){
  if(!active(s,e))continue
  if(luft||gemischt){
   if(e.typ==='drohne'&&e.salven83)pruefe(e,e.salven83.pos,'drohne',e.salven83)
   for(const q of e.aktion85?.drohnen||[])if(q.hp>0)pruefe(e,q,'schwarm',q)
  }
  if(gemischt||!!flug(e)===luft)pruefe(e,mitte(e),'soldat')
 }
 if(!ziel){
  b.yaw=angle((b.grundwinkel||0)+.72*Math.sin(h.zeit*(luft?1.56:.73)));b.pitch=0
  return
 }
 const {e,z,typ,obj,d}=ziel
 if(salve){
  // Kurze Staffelung der drei Einschlagpunkte. Jede Flugbahn wird später
  // kontinuierlich gegen Türen und Deckung getestet.
  const bahnen=[]
  for(let j=0;j<Math.min(b.rest,3);j++){
   const t=d/31+j*.11,seite=[0,-1.2,1.2][j]
   const v={x:(z.x-p.x+seite*(z.z-p.z)/d)/t,y:(z.y-p.y)/t+4.905*t,z:(z.z-p.z-seite*(z.x-p.x)/d)/t}
   const q={x:p.x+v.x*.15,y:p.y+(v.y-4.905*.15)*.15,z:p.z+v.z*.15}
   if(!clear(s,p,q))continue
   bahnen.push({pos:p,v,rest:t,b})
  }
  if(!bahnen.length)return
  einsatz(h,b,p,z,emit,bahnen.length)
  const v=bahnen[0].v
  b.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
  ;(h.granaten83??=[]).push(...bahnen)
  return
 }
 if(m.lenkung){
  einsatz(h,b,p,z,emit)
  const typflug=typ==='wagen'?'heli':typ==='soldat'?'schirm':typ
  ;(h.flug85??=[]).push({art,typ:typflug,e,obj:obj||e,end:z,pos:p,v:vec(b.yaw,b.pitch),rest:2.5,b,tempo:m.lenkung,schaden:m.schaden})
  return
 }
 if(rakete){
  einsatz(h,b,p,z,emit)
  ;(h.flug85??=[]).push({art,typ:typ==='wagen'?'panzer':'punkt',e,obj:e,end:z,pos:p,v:vec(b.yaw,b.pitch),rest:2.6,b})
  return
 }
 const alt=ablauf.get(b),reihe=m.serie||(luft?30:kanone?7:nest?0:20)
 if((art==='ciws'||art==='m134paar'||m.rotor)&&(!alt||alt.ab+.53<h.zeit)){
  schwenken(b,p,z)
  ablauf.set(b,{ab:h.zeit,anlauf:true,folge:0})
  b.zeit=.31
  return
 }
 const a=einsatz(h,b,p,z,emit)
 a.folge=(alt&&(m.optik||h.zeit-alt.ab<.6)&&!alt.heiss?alt.folge||0:0)+1
 if(reihe&&a.folge>=reihe){b.zeit=Math.max(b.zeit,kanone||m.spreng?1.68:1.05);a.heiss=true}
 if(treffer){
  s.stats.shots++
  if(a.heiss&&b.rest)sound(emit,'hofLaden88',p)
 }
 if(m.bogen){
  // Zielpunkt und Flugzeit bleiben beim Wechsel in die Optik identisch.
  // Die Parabel nutzt die fortlaufende Kollisionsprüfung der Mörser.
  const t=d/m.bogen
  const v={x:(z.x-p.x)/t,y:(z.y-p.y)/t+4.905*t,z:(z.z-p.z)/t}
  a.erhoehung=Math.atan2(v.y,Math.hypot(v.x,v.z))
  ;(h.flug85??=[]).push({art,typ:'bogen',pos:p,v,b,rest:t})
  return
 }
 emit({type:'hostile',id:'steinwaechter',pos:p,end:z,time:s.t})
 const quelle='posten_'+art
 if(typ==='wand'){
  if(treffer.body)emit({type:'impact',pos:z,mat:treffer.body.mat||'concrete',force:6})
 }else if(typ==='wagen')wagen86(b,s,e.id,m.schaden||(kanone?173:luft?55:34),kanone||m.spreng?'rocket':'m2',z,emit,null,false,quelle)
 else if(typ==='drohne'||typ==='schwarm'){
  if(typ==='drohne'){delete e.salven83;e.pause83=s.t+10}
  else obj.hp=0
  b.treffer86=(b.treffer86||0)+1;b.abschuss86=(b.abschuss86||0)+1
  emit({type:'boom',pos:{...z},id:'grenade',klasse:1,ball:.51})
 }else schaden86(b,s,e,m.schaden||(kanone?152:nest?41:luft?75:53),z,'m2',emit,{owner:'player',source:p,direct:true,hofWaffe:quelle})
 if(!kanone&&!m.spreng)return
 const radius=m.spreng||2.4
 emit({type:'boom',pos:z,id:'grenade',klasse:2,ball:radius*.57})
 for(const q of s.enemies){
  if(q===e||!active(s,q))continue
  const at=mitte(q),d=len(at,z)
  if(d>=radius||!clear(s,z,at,.03,false,typ==='wagen'?e.id:null))continue
  const druck=Math.ceil((m.spreng?m.schaden*.72:90)*(1-d/radius))
  schaden86(b,s,q,druck,at,'grenade',emit,{owner:'player',source:z,explosive:true,environment:true,druck,hofWaffe:quelle})
 }
}

// Nur eine Drohne pro Empfänger. Die Ladung trifft erst nach der Anreise
// ein. Bei Kontaktverlust bricht der Flug ab, die Ladung bleibt verbraucht.
function drohne(s,b,p,emit){
 const h=s.hof,reparatur=b.art==='flickdrohne',fluege=h.dienst86??=[]
 // Auch ein beschleunigter Posten muss die Rückkehr abwarten.
 const flug=ablauf.get(b)
 if(flug&&h.zeit<flug.ab+2*flug.dauer)return
 let ziel,wert=1
 for(const a of h.versorgung.bauten){
  if(a===b||!aktiv85(h,a)||len(a,b)>posten86[b.art].radius||fluege.some(f=>f.a===a))continue
  const m=module82[a.art],defekt=reparatur&&a.ausBis83>h.zeit
  if(!defekt&&(reparatur?!m.höhe||!a.rest:!geschuetz86.has(a.art)))continue
  const anteil=defekt?-1:a.rest/vorrat86(a)
  if(anteil>=wert)continue
  const end=oben(a,m.höhe?Math.min(1.72,m.höhe*.77):1.15)
  if(!flugweg(s,p,end,a))continue
  ziel={a,end};wert=anteil
 }
 if(!ziel)return
 const ab=h.zeit,dauer=.34+len(p,ziel.end)/26,aktion=einsatz(h,b,p,ziel.end,emit)
 aktion.dauer=dauer
 fluege.push({b,p,...ziel,bis:ab+dauer})
}
function flugweg(s,p,end,a){
 const d=len(p,end),r=wall(s,p,vec(face(p,end),Math.atan2(end.y-p.y,dist(p,end))),d)
 return !r.body||r.body.b===a
}
export function dienste86(s,emit){
 const h=s.hof,fluege=h.dienst86
 if(!fluege?.length)return
 if(h.phase!=='welle'){
  for(const f of fluege)ablauf.delete(f.b)
  fluege.length=0
  return
 }
 for(let i=fluege.length-1;i>=0;i--){
  const {b,a,p,end,bis}=fluege[i]
  if(!aktiv85(h,b)||!aktiv85(h,a)||!strom86(h,b)||b.ausBis83>h.zeit){
   ablauf.delete(b);fluege.splice(i,1);continue
  }
  if(h.zeit<bis)continue
  fluege.splice(i,1)
  if(!flugweg(s,p,end,a))continue
  const reparatur=b.art==='flickdrohne',max=vorrat86(a)
  if(reparatur)delete a.ausBis83
  if(!reparatur||module82[a.art].höhe&&a.rest>0){
   a.rest=Math.min(max,a.rest+(reparatur?135+30*grad86(b):Math.ceil(max*(.25+.05*grad86(b)))))
  }
  emit({type:'impact',pos:end,mat:'metal',force:1})
  sound(emit,'latch',end)
 }
}
const störziele=new Set(['drohne','operator','elektroniker','beobachter','stoersender','techniker'])
function stoeren(s,b,p,emit){
 let n=0
 for(const e of s.enemies){
  if(!active(s,e)||!störziele.has(e.typ)||len(e,p)>posten86.stoerer.radius)continue
  if(e.typ==='drohne'){delete e.salven83;e.pause83=s.t+5}
  delete e.aktion85
  e.stun=Math.max(e.stun||0,s.t+1.55+.21*grad86(b))
  e.suche85=s.t+3.15;e.sabotage=e.wind=0;e.markiert83=s.hof.zeit+3
  n++
 }
 if(n){einsatz(s.hof,b,p,null,emit);emit({type:'flash',pos:p,mark:true})}
}
function rauch(s,b,p,emit){
 let ziel,wert=Infinity
 for(const e of s.enemies){
  if(!active(s,e)||flug(e)||e.typ==='melee')continue
  const z=eyes(e),d=len(z,p),rang=rang86(b,e,d,d-(e.typ==='sniper'?20:0))
  if(d<7||d>posten86.rauch.radius||rang>=wert||!sichtbar(s,p,z))continue
  ziel={z,d};wert=rang
 }
 if(!ziel||s.clouds.length>=8)return
 const {z,d}=ziel
 const q={x:p.x+(z.x-p.x)*4/d,y:p.y+(z.y-p.y)*4/d-.61,z:p.z+(z.z-p.z)*4/d,until:s.t+4,rauch:true}
 s.clouds.push(q)
 einsatz(s.hof,b,p,q,emit)
}
const befehle=new WeakMap()
export const befehl86=(h,b)=>befehle.get(b)>h.zeit
function kommando(s,b,p,emit){
 const h=s.hof,r=posten86.kommando.radius
 let n=0
 for(const e of s.enemies){
  if(!active(s,e)||len(e,p)>r||!sichtbar(s,p,mitte(e)))continue
  e.markiert83=Math.max(e.markiert83||0,h.zeit+4)
  n++
 }
 if(!n)return
 for(const q of h.versorgung.bauten)if(geschuetz86.has(q.art)&&aktiv85(h,q)&&len(q,b)<=r)befehle.set(q,h.zeit+3)
 einsatz(h,b,p,null,emit)
}
export function abwehr86(s,b,emit){
 const h=s.hof,p=oben(b,hoehe86[b.art]||0)
 switch(b.art){
  case 'nest':case 'zwilling':case 'kanone':case 'salve':case 'panzerabwehr':case 'ciws':
   return feuer(s,b,p,emit)
  case 'flickdrohne':case 'kurier':return drohne(s,b,p,emit)
  case 'stoerer':return stoeren(s,b,p,emit)
  case 'rauch':return rauch(s,b,p,emit)
  case 'kommando':return kommando(s,b,p,emit)
  case 'mobil':{
   const q=s.p
   if(q.hp<=0||len(p,q)>posten86.mobil.radius||!clear(s,p,eyes(q)))return
   const hp=Math.max(0,Math.min(16+grad86(b)*4,100-q.hp))
   const schutz=Math.max(0,Math.min(6+grad86(b)*2,(h.versorgung.weste?60:30)-q.armor))
   if(hp||schutz){q.hp+=hp;q.armor+=schutz;einsatz(h,b,p,eyes(q),emit)}
   return
  }
 }
}
