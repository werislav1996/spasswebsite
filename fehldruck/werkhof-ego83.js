import {ort87} from './werkhof-abwehr87.js'
import {feuer,bewegung86} from './werkhof-abwehr86.js'
// Die Vorschau löst weder eine Buchung aus noch erzeugt sie Deckung.
import {amDach,dachtypen,dachplatz,sockel} from './werkhof-dach.js'
import {dachHand,dachstand,loslassen} from './werkhof-dachfeuer.js'
import {aktiv85} from './werkhof-posten85.js'
import {torFokus84,schalten84} from './werkhof-abwehr84.js'
import {bauEtagen88} from './werkhof-hqbau84.js'
import {bauPause,richtung,bauen,bauplan,module82} from './werkhof-basis82.js'
import {aimHit} from './combat.js'
import {posten86,tor86,vorrat86,strom86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {credits} from './werkhof-kasse.js'
import {dist,clear,eyes,angle,clamp,vec,add,sound,wall} from './space.js'
import {resetTrigger} from './weapons.js'
import {eingabeart} from './eingabeart.js'
import {station} from './werkhof-handel.js'

const sperre={inputLocked:true,focusEnabled:false}
function verlassen(s,emit){
 if(amDach(s.hof.mg83)){
  loslassen(s.hof,s.hof.mg83)
  sound(emit,'latch')
 }
 const sitz=s.hof.fernblick86
 if(sitz){
  s.p.yaw=sitz.yaw;s.p.pitch=sitz.pitch
  delete s.hof.fernblick86
 }
 delete s.hof.ego83
 delete s.hof.mg83
 s.hof.sperre=true
 resetTrigger(s.w)
 return {...sperre}
}
// Das optische Ziel folgt dem Geschütz, der Körper bleibt am Ausgangsort.
// Nach einem Strom- oder Signalverlust wird der vorherige Blick hergestellt.
export function dachEnde(s,emit){
 const h=s.hof,b=h.mg83
 if(amDach(b)&&(h.phase!=='welle'||s.p.hp<=0||h.hp<=0||!b.rest||!strom86(h,b)||b.ausBis83>h.zeit))verlassen(s,emit)
}
const fernbedienbar=b=>amDach(b)||b?.art==='fern'||!!module82[b?.art]?.optik
const dachbatterie=h=>h.phase==='welle'&&h.dachwelle87===h.welle&&h.batterie87?.[0]?.art==='oerlikon'?h.batterie87:null
const vorhanden=(h,b)=>h.versorgung.bauten?.includes(b)||dachbatterie(h)?.includes(b)
const getrennt=(h,b)=>module82[b.art].strom&&!strom86(h,b)||ort87(b).hp===0
const bereit=(h,b)=>b.rest>0&&aktiv85(h,b)&&!(b.ausBis83>h.zeit)&&!getrennt(h,b)
// Vom Nordwestsockel aus im Uhrzeigersinn, unabhängig von der Kaufreihenfolge.
const umlauf=['NW','N','NO','O1','O2','O3','SO','S','SW','W3','W2','W1']
function wechseln(h,schritt,emit){
 const alt=h.mg83,start=umlauf.indexOf(dachplatz(alt)?.id)
 for(let i=1;i<umlauf.length;i++){
  const id=umlauf[(start+schritt*i+umlauf.length)%umlauf.length]
  const b=h.versorgung.bauten.find(q=>amDach(q)&&dachplatz(q)?.id===id)
  if(!b||!bereit(h,b))continue
  loslassen(h,alt);loslassen(h,b)
  h.mg83=b
  sound(emit,'latch')
  return
 }
 h.meldung='Kein weiteres Dachgeschütz bereit';h.warnBis=h.zeit+1.8
}
export function visier88(b){
 const q=ort87(b)
 return {x:q.x,y:q.y+(module82[b.art].achse||1.56),z:q.z}
}
export function fern86(s,b){
 const h=s.hof,p=s.p
 if(!h||!fernbedienbar(b)||!vorhanden(h,b)||h.phase!=='welle'||
  !['paused','play'].includes(s.mode)||s.pose||!p.ground||p.hp<=0||h.hp<=0||s.w.reload||s.w.install||
  h.ego83||h.shop||h.luft||h.fahrt84||h.mg83||!bereit(h,b))return false
 h.fernblick86={pitch:p.pitch,yaw:p.yaw}
 if(module82[b.art].optik)Object.assign(h.fernblick86,{optik:true,waerme:0,zoom:false})
 h.mg83=b
 resetTrigger(s.w)
 if(amDach(b)){
  loslassen(h,b)
  h.sperre=true
  return true
 }
 p.yaw=b.yaw;p.pitch=b.pitch
 return true
}
export const werkzeuge={
 drehen:{name:'Drehen',info:'Einen Posten anvisieren und um 90° drehen.'},
 versetzen:{name:'Versetzen',info:'Erst den Posten, dann den neuen Platz im selben Gebiet mit Feuer bestätigen.'},
 verkauf:{name:'Verkaufen',info:'Je nach Restvorrat bekommst du bis zur Hälfte des Kaufpreises zurück.'},
 service:{name:'Auffüllen',info:'Einen leeren oder beschädigten Posten vor Ort versorgen.'}
}
export function startEgo83(s,art,yaw=0,serie=false,bucht=null){
 if(!bauPause(s)||s.hof.fahrt84||s.pose||!Object.hasOwn(module82,art)&&!Object.hasOwn(werkzeuge,art))return false
 s.hof.ego83={art,yaw:richtung(yaw),serie:serie&&!!module82[art],bucht}
 vorschau(s,s.hof.ego83)
 resetTrigger(s.w)
 return true
}
// Das Werkzeug trifft auch einen Geschützkopf über dem anvisierten Boden.
// Eine feste Wand vor dem Posten begrenzt die Auswahl.
function zielposten(s,a,y){
 const p=s.p,v=vec(p.yaw,p.pitch),strahl=wall(s,a,v,6.5)
 let ziel=strahl.body?.b,nah=strahl.d
 const vor=vec(p.yaw)
 for(const b of s.hof.versorgung.bauten){
  if(b.y!==y||module82[b.art].höhe)continue
  const x=b.x-p.x,z=b.z-p.z,d=x*vor.x+z*vor.z
  if(d<0||d>=nah*Math.cos(p.pitch)||Math.abs(x*vor.z-z*vor.x)>.68)continue
  const dy=a.y+d*Math.tan(p.pitch)-y
  if(dy<0||dy>1.95)continue
  ziel=b;nah=d/Math.cos(p.pitch)
 }
 return ziel
}
function vorschau(s,e){
 const p=s.p,a=eyes(p),h=s.hof
 const y=bauEtagen88.find(y=>Math.abs(y-p.y)<.1)
 const d=clamp((a.y-p.y)/Math.tan(Math.max(.15,-p.pitch)),1.5,6)
 const ort=add(a,vec(p.yaw),d)
 const auswahl=!!werkzeuge[e.art]&&!e.ursprung
 let x=Math.round(ort.x),z=Math.round(ort.z),yaw=e.yaw
 if((amDach(e)||amDach(e.ursprung))&&y===bauEtagen88[3]){
  const platz=sockel.filter(q=>dist(q,ort)<=2.4&&dist(q,p)<=6.75).sort((a,b)=>dist(a,ort)-dist(b,ort))[0]
  if(platz){x=platz.x;z=platz.z;if(!e.gedreht&&!e.ursprung)yaw=platz.yaw}
 }
 if(e.bucht&&dist(ort,e.bucht)<=2.4){x=e.bucht.x;z=e.bucht.z}
 // Bei Deckung trifft das Fadenkreuz die Vorderseite statt den Fuss im Raster.
 const treffer=auswahl&&zielposten(s,a,y)
 const q=treffer&&treffer.y===y?{x:treffer.x,z:treffer.z,y,yaw}:{x,z,y:y??p.y,yaw}
 const neu=!e.punkt||['x','y','z','yaw'].some(k=>q[k]!==e.punkt[k])||e.geld!==h.geld||e.nr!==h.bauNr||e.rabatt!==h.rabatt84||e.defekt!==h.netzDefekt84||e.reviere!==h.reviere84||e.ausbau!==h.versorgung.erweitert85
 if(neu||auswahl){
  const plan=bauplan(s,e.art,q,e.ursprung)
  Object.assign(e,{punkt:q,teil:plan.teil,alt:plan.alt,preis:plan.preis,grund:plan.sperre,geld:h.geld,nr:h.bauNr,rabatt:h.rabatt84,defekt:h.netzDefekt84,reviere:h.reviere84,ausbau:h.versorgung.erweitert85})
 }
 e.sperre=y===undefined?'Auf die Etage gehen':e.grund
 if(e.bucht&&(q.y!==e.bucht.y||dist(e.bucht,q)>.01||dist(p,e.bucht)>6.75))e.sperre='Stellplatz '+(e.bucht.x===4?'West':'Ost')+' anvisieren'
 const ziel=auswahl?e.teil:q
 if(!e.sperre&&ziel&&!(auswahl&&treffer&&treffer===e.alt)&&!clear(s,a,{...ziel,y:y+.46}))e.sperre='Keine Sicht auf die Position'
}
function erreichbar(s){
 const h=s.hof,p=s.p
 if(!h.versorgung?.bauten?.length&&!dachbatterie(h)||!p.ground||s.pose||s.w.reload||s.w.install||h.shop||h.luft||h.fahrt84||station(s))return
 const dach=dachbatterie(h),liste=h.versorgung.bauten||[]
 const nahe=dach&&Math.abs(dach[0].y-p.y)<.3?[...dach,...liste]:liste
 let ziel,abstand=Infinity
 for(const b of nahe){
  if(b.art!=='mg'&&!fernbedienbar(b)&&!tor86(b)||!aktiv85(h,b))continue
  const d=dist(p,ort87(b)),tor=tor86(b)
  if(d>=abstand)continue
  if(tor?!torFokus84(s,b):Math.abs(b.y-p.y)>=.3||d>=1.75||!clear(s,eyes(p),visier88(b)))continue
  ziel=b;abstand=d
 }
 return ziel
}
// Touch hält über zielId denselben Bedienplatz fest. Der Blick ins
// Gefecht darf aus einem laufenden Abbruch keinen Schrankkauf machen.
export function bauFokus83(s){
 const h=s.hof
 if(!h||h.shop||h.luft)return
 const ziel=(key,text)=>({key,text,count:1,index:1})
 if(h.ego83)return ziel('bauEnde','Ego-Bau beenden')
 if(h.mg83)return ziel('mgEnde',amDach(h.mg83)?'Verlassen':h.fernblick86?.optik?'Geschütz verlassen':h.fernblick86?'Fernturm verlassen':'M2 verlassen')
 const mg=erreichbar(s)
 if(fernbedienbar(mg))return ziel('mgStart',(module82[mg.art].kurz||module82[mg.art].name)+' · '+(h.phase!=='welle'?'Im Angriff verfügbar':getrennt(h,mg)?'Ausser Betrieb':mg.ausBis83>h.zeit?'Gestört':mg.rest?amDach(mg)?'Übernehmen · '+mg.rest:mg.rest+' Schuss':'Leer'))
 if(tor86(mg))return ziel('bauTor84',(mg.art==='schiebetor'?'Schiebetor':module82[mg.art].kurz)+' '+(mg.offen84?'schliessen':'öffnen'))
 if(mg&&mg.rest&&!(mg.ausBis83>h.zeit))return ziel('mgStart','M2 bedienen · '+mg.rest+' Schuss')
}
export function bauHinweis83(s){
 const h=s.hof,e=h?.ego83,b=h?.mg83
 if(e){
  const a=module82[e.art],drehen=eingabeart==='touch'?'Nachladen':eingabeart==='pad'?'X':'R'
  const name=a?.name||werkzeuge[e.art].name
  const platz=dachplatz(e.punkt)?.name
  const ziel=!a&&e.teil?module82[e.teil.art].name:platz
  const kosten=e.preis?(e.preis<0?'+':'')+credits(Math.abs(e.preis)):''
  const aktion=e.art==='versetzen'&&!e.ursprung?'Feuer zum Auswählen':a?'Feuer zum Bauen':'Feuer bestätigt'
  return [name,ziel,e.sperre||kosten,!e.sperre&&aktion,(a||e.ursprung)&&drehen+' drehen'].filter(Boolean).join(' · ')
 }
 if(amDach(b)){
  const a=dachstand(h,b),m=dachtypen[b.art]
  const status=a.kuehlt>h.zeit&&b.zeit?'Kühlung '+b.zeit.toFixed(1)+' s':
   b.zeit>.35?'Lädt '+b.zeit.toFixed(1)+' s':''
  return ['HAND',m.name,dachplatz(b).name,b.rest+' / '+vorrat86(b),status].filter(Boolean).join(' · ')
 }
 if(b&&h.fernblick86?.optik){
  const a=bewegung86(b),m=module82[b.art]
  const bereit=b.zeit&&(a?.heiss||b.zeit>.5)?' · Lädt '+b.zeit.toFixed(1)+' s':a?.anlauf&&b.zeit?' · Anlauf':''
  return m.name+' · '+b.rest+' / '+vorrat86(b)+bereit
 }
 if(b)return (h.fernblick86?'Fernsteuerung':'M2')+' · '+b.rest+' / '+vorrat86(b)
 if(!h?.versorgung.bauten?.some(b=>b.art==='mg'))return ''
 const mg=erreichbar(s)
 return mg?.art!=='mg'?'':mg.ausBis83>h.zeit?'M2 gestört':!mg.rest?'M2 leer · Karte zum Versorgen':''
}
function schuss(s,b,emit){
 const pos={x:b.x,y:b.y+1.56,z:b.z}
 const hit=aimHit(s,pos,vec(b.yaw,b.pitch),module82[b.art].radius)
 const {at,body,victim,contact}=hit
 b.rest--
 const fern=b.art==='fern',quelle=fern?'posten_fern':'m2'
 b.zeit=fern?posten86.fern.takt:.105
 s.stats.shots++
 sound(emit,fern?'hofFern86':'hofMG',pos)
 emit({type:'hostile',id:'m2',pos:{...pos,y:pos.y-.17},end:at,time:s.t})
 if(victim){
  schaden86(b,s,victim,fern?138:112,at,'m2',emit,{owner:'player',direct:true,source:pos,distance:hit.d,contact,hofWaffe:quelle})
 }else if(body){
  if(body.fahrzeug)wagen86(b,s,body.fahrzeug,fern?82:64,'m2',at,emit,null,false,quelle)
  emit({type:'impact',pos:at,mat:body.mat||'concrete',force:5})
 }
}
export function bauEingabe83(s,i,dt,emit){
 const h=s.hof,e=h.ego83,b=h.mg83,p=s.p
 if(e){
  if(i.use||i.cancel||!bauPause(s))return verlassen(s,emit)
  if(i.reload&&(module82[e.art]||e.ursprung)){
   e.yaw=richtung((e.punkt?.yaw??e.yaw)+Math.PI/2);e.gedreht=true
  }
  vorschau(s,e)
  if(i.pressed&&!i.inputLocked&&!e.sperre){
   if(e.art==='versetzen'&&!e.ursprung){
    e.ursprung=e.teil;e.yaw=e.teil.grundwinkel??0;e.punkt=null
    vorschau(s,e)
   }else if(bauen(s,e.art,e.punkt,e.ursprung)){
    sound(emit,e.bucht?'hofWagenhalle88':'hofFeld85',e.punkt)
    if(!e.serie)return verlassen(s,emit)
    vorschau(s,e)
   }
  }
  return {...sperre,x:i.x,z:i.z,dx:i.dx,dy:i.dy}
 }
 if(b){
  if(i.use||i.cancel||!aktiv85(h,b)||b.ausBis83>h.zeit||!vorhanden(h,b)||
   (fernbedienbar(b)?getrennt(h,b)||h.phase!=='welle'||!b.rest:dist(p,b)>2))return verlassen(s,emit)
  if(amDach(b)){
   if(!i.inputLocked&&(i.dachWechsel===1||i.dachWechsel===-1)){
    wechseln(h,i.dachWechsel,emit)
    if(h.mg83!==b){
     h.sperre=!!(i.fire||i.pressed)
     return {...sperre}
    }
   }
   dachHand(h,b,i,dt)
   return {...sperre}
  }
  const sitz=h.fernblick86,zoom=sitz?.optik&&i.aim ? .4 : 1
  const dx=(i.dx||0)*zoom,dy=clamp(p.pitch+(i.dy||0)*zoom,-1.1,1.17)-p.pitch
  b.yaw=angle(p.yaw+dx);b.pitch=p.pitch+dy
  if(sitz?.optik){
   sitz.zoom=!!i.aim
   if(i.reload&&!i.inputLocked){sitz.waerme=(sitz.waerme+1)%3;sound(emit,'camera')}
   const abzug=!i.inputLocked&&!b.zeit&&(i.pressed||i.fire)
   if(abzug||!(sitz.messung>h.zeit)){
    const pos=visier88(b),hit=aimHit(s,pos,vec(b.yaw,b.pitch),module82[b.art].radius)
    sitz.messung=h.zeit+.08;sitz.meter=Math.round(hit.d)
    sitz.nah=!!module82[b.art].spreng&&hit.d<8
    if(abzug)feuer(s,b,pos,emit,hit)
   }
  }else if(h.phase==='welle'&&b.rest&&!b.zeit&&(i.fire||i.pressed))schuss(s,b,emit)
  return {...sperre,dx,dy}
 }
 if(!i.use||i.inputLocked)return
 const mg=erreichbar(s)
 if(fernbedienbar(mg)){
  if(fern86(s,mg))sound(emit,'latch',p)
  return {...sperre}
 }
 if(tor86(mg)){
  schalten84(s,mg,emit)
  return {...sperre}
 }
 if(!mg||!mg.rest||mg.ausBis83>h.zeit)return
 h.mg83=mg
 resetTrigger(s.w)
 p.yaw=mg.yaw;p.pitch=mg.pitch
 sound(emit,'latch',mg)
 return {...sperre}
}
