import {achse91} from './werkhof-schussfeld91.js'
import {posten} from './werkhof-schutz.js'
import {ausserBetrieb} from './werkhof-module83.js'
import {ort87} from './werkhof-abwehr87.js'
import {feuer,bewegung86,mindestabstand86} from './werkhof-abwehr86.js'
// Die Vorschau löst weder eine Buchung aus noch erzeugt sie Deckung.
import {amDach,dachtypen,dachplatz,sockel} from './werkhof-dach.js'
import {dachHand,dachstand,loslassen} from './werkhof-dachfeuer.js'
import {aktiv85} from './werkhof-posten85.js'
import {torFokus84,schalten84} from './werkhof-abwehr84.js'
import {bauEtagen88,aktivDeck86} from './werkhof-hqbau84.js'
import {bauPause,richtung,bauen,bauplan,module82,deckungNeu} from './werkhof-basis82.js'
import {aimHit} from './combat.js'
import {posten86,tor86,vorrat86,geschuetz86} from './werkhof-posten86.js'
import {schaden86,wagen86} from './werkhof-treffer86.js'
import {credits} from './werkhof-kasse.js'
import {dist,clear,eyes,angle,clamp,vec,add,sound,wall} from './space.js'
import {resetTrigger} from './weapons.js'
import {eingabeart} from './eingabeart.js'
import {station} from './werkhof-handel.js'

const sperre={inputLocked:true,focusEnabled:false}
export function verlassen(s,emit){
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
 if(h.fernblick86&&(h.phase!=='welle'||s.p.hp<=0||h.hp<=0||!vorhanden(h,b)||!bereit(h,b)))verlassen(s,emit)
}
// Der Adapter teilt Munition, Ausrichtung und Abklingzeit mit der Torautomatik.
// Keine zweite Kopie der Stellung im Spielstand.
const tore=new WeakMap()
function torwaffe(seite,q){
 if(!tore.has(q)){
  const p=posten[seite],b={art:'wache',torRecord:q,seite,x:p.x+.45*p.dx,z:p.z+.45*p.dz,y:1.02}
  for(const k of ['zeit','yaw','pitch','schuss'])Object.defineProperty(b,k==='schuss'?'rest':k,{get:()=>q[k],set:v=>q[k]=v})
  tore.set(q,b)
 }
 return tore.get(q)
}
// Die Patrouillen haben einen unbegrenzten Bordvorrat und einen gemeinsamen
// Timer für Automatik und Handbetrieb. Die Kamera folgt dem Fahrzeug.
const patrouillen=new WeakMap()
function bordwaffe(h,w,id){
 if(!patrouillen.has(w)){
  const panzer=id===4
  const b={art:'mg',revier85:panzer?0:id,patrouille:w,id,rest:Infinity,pitch:0,
   bezeichnung10:panzer?'Panzerzug':id===3?'Patrouillenboot':'Zuggeschütz',
   get x(){return w.pos.x},get z(){return w.pos.z},get y(){return w.pos.y-1.56},
   get yaw(){return w.yaw},set yaw(v){w.yaw=v},
   get zeit(){return Math.max(0,(w.bis||0)-h.zeit)},set zeit(t){w.schuss=h.zeit;w.bis=h.zeit+t}
  }
  patrouillen.set(w,b)
 }
 return patrouillen.get(w)
}
const fernbedienbar=b=>geschuetz86.has(b?.art)||['nest','bunker'].includes(b?.art)
const dachbatterie=h=>h.phase==='welle'&&h.dachwelle87===h.welle?h.batterie87:null
const deck=h=>h.phase==='welle'&&h.welle86===h.welle?h.kanonen86:null
const vorhanden=(h,b)=>b?.patrouille?h.wache86?.[b.id]===b.patrouille:b?.torRecord?b.torRecord===h.versorgung.posten[b.seite]&&b.torRecord.geschütz:
 h.versorgung.bauten?.includes(b)||dachbatterie(h)?.includes(b)||deck(h)?.includes(b)&&aktivDeck86(h,deck(h).indexOf(b))
const getrennt=(h,b)=>ausserBetrieb(h,b)||ort87(b).hp===0
export const bereit=(h,b)=>b.rest>0&&!getrennt(h,b)
const umlauf=['NW','N','NO','O1','O2','O3','SO','S','SW','W3','W2','W1']
export function stellungen(h){
 const liste=(h.versorgung.bauten||[]).filter(fernbedienbar)
 const rang=b=>amDach(b)?umlauf.indexOf(dachplatz(b)?.id):umlauf.length
 liste.sort((a,b)=>rang(a)-rang(b))
 for(const [seite,q] of Object.entries(h.versorgung.posten||{}))if(q.geschütz)liste.push(torwaffe(seite,q))
 if(h.phase==='welle')h.wache86?.forEach((w,id)=>{
  if(w?.pos&&aktiv85(h,{revier85:id===4?0:id}))liste.push(bordwaffe(h,w,id))
 })
 liste.push(...dachbatterie(h)||[],...(deck(h)||[]).filter((b,i)=>aktivDeck86(h,i)))
 return liste
}
function übernehmen(s,b){
 const h=s.hof,p=s.p,f=h.fernblick86
 h.mg83=b
 Object.assign(f,{optik:!amDach(b),waerme:0,zoom:false,zoom90:1,messung:0,nah:false,wechsel:stellungen(h).length>1})
 if(amDach(b))loslassen(h,b)
 else{p.yaw=b.yaw;p.pitch=b.pitch}
}
function wechseln(s,schritt,emit){
 const h=s.hof,alt=h.mg83,liste=stellungen(h),start=liste.indexOf(alt)
 for(let i=1;i<liste.length;i++){
  const b=liste[(start+schritt*i+liste.length)%liste.length]
  if(!bereit(h,b))continue
  if(amDach(alt))loslassen(h,alt)
  übernehmen(s,b)
  sound(emit,'latch')
  return
 }
 h.meldung='Kein weiteres Geschütz bereit';h.warnBis=h.zeit+1.8
}
export function visier88(b){
 const q=ort87(b)
 return {x:q.x,y:q.y+(b.torRecord?1.56:achse91(b.art)),z:q.z}
}
export function fern86(s,b){
 const h=s.hof,p=s.p
 if(!h||!fernbedienbar(b)||!vorhanden(h,b)||h.phase!=='welle'||
  !['paused','play'].includes(s.mode)||s.pose||!p.ground||p.hp<=0||h.hp<=0||s.w.reload||s.w.install||
  h.ego83||h.shop&&!h.tablet10||h.luft||h.fahrt84||h.mg83||!bereit(h,b))return false
 h.fernblick86={pitch:p.pitch,yaw:p.yaw}
 übernehmen(s,b)
 resetTrigger(s.w)
 if(amDach(b))h.sperre=true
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
 if(mg?.art!=='mg'&&fernbedienbar(mg))return ziel('mgStart',(module82[mg.art].kurz||module82[mg.art].name)+' · '+(h.phase!=='welle'?'Im Angriff verfügbar':getrennt(h,mg)?'Ausser Betrieb':mg.ausBis83>h.zeit?'Gestört':mg.rest?amDach(mg)?'Übernehmen · '+mg.rest:mg.rest+' Schuss':'Leer'))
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
  if(b.patrouille)return b.bezeichnung10+' · Bordvorrat'+bereit
  return (b.seite?'Steinwächter '+b.seite:m.name)+' · '+b.rest+' / '+(b.seite?60:vorrat86(b))+bereit
 }
 if(b)return (h.fernblick86?'Fernsteuerung':'M2')+' · '+b.rest+' / '+vorrat86(b)
 if(!h?.versorgung.bauten?.some(b=>b.art==='mg'))return ''
 const mg=erreichbar(s)
 return mg?.art!=='mg'?'':mg.ausBis83>h.zeit?'M2 gestört':!mg.rest?'M2 leer · Karte zum Versorgen':''
}
// Ältere Modelle ohne die universelle Feuersteuerung. Dieselben Vorräte
// und dieselben Projektile wie im selbständigen Betrieb verwenden.
export const einfach={
 wache:[30,.32],mg:[112,.105],fern:[138,posten86.fern.takt],flak:[54,.24],turm:[52],flamme:[18],
 schrot:[95],praezision:[192],minigun:[32],bunker:[48],granat:[185,2.2],rakete:[435],moerser:[245],abfang:[220]
}
function schuss(s,b,emit,treffer){
 const pos=visier88(b),m=module82[b.art]
 const hit=treffer||aimHit(s,pos,vec(b.yaw,b.pitch),m.radius)
 const {at,body,victim,contact}=hit
 const st=s.hof.versorgung.fest86?.[b.revier85]
 const [kraft,takt=m.takt]=b.patrouille?(b.id===4?[175,st>=8?.88:1.3]:[48,st>=8?.24:st>=4?.38:.6]):einfach[b.art],d=hit.d
 const bogen=b.art==='granat'||b.art==='moerser',rakete=b.art==='rakete'||b.art==='abfang'
 if(d<mindestabstand86(b.art))return
 b.rest--;b.zeit=takt;s.stats.shots++
 if(m.höhe&&!b.rest)deckungNeu(s.hof)
 const quelle=b.art==='mg'?'m2':b.art==='wache'?'steinwaechter':'posten_'+b.art
 sound(emit,bogen||rakete?'hofGranate':b.art==='fern'?'hofFern86':'hofMG',pos)
 if(bogen){
  const t=d/34,v={x:(at.x-pos.x)/t,y:(at.y-pos.y)/t+4.905*t,z:(at.z-pos.z)/t}
  if(b.art==='granat')(s.hof.granaten83??=[]).push({pos,v,rest:t,b})
  else (s.hof.flug85??=[]).push({art:b.art,pos,v,rest:t,b})
  return
 }
 if(rakete){
  ;(s.hof.flug85??=[]).push({art:b.art,typ:'punkt',end:at,pos,v:vec(b.yaw,b.pitch),rest:3,b,schaden:kraft})
  return
 }
 emit({type:'hostile',id:'m2',pos:{...pos,y:pos.y-.17},end:at,time:s.t})
 if(victim){
  schaden86(b,s,victim,kraft,at,'m2',emit,{owner:'player',direct:true,source:pos,distance:d,contact,hofWaffe:quelle,thermal:b.art==='flamme'})
 }else if(body){
  if(body.fahrzeug)wagen86(b,s,body.fahrzeug,b.art==='fern'?82:b.patrouille?b.id===4?340:72:b.art==='mg'?64:kraft,'m2',at,emit,null,false,quelle)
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
   (h.fernblick86?getrennt(h,b)||h.phase!=='welle'||!b.rest:dist(p,b)>2))return verlassen(s,emit)
  if(h.fernblick86){
   if(!i.inputLocked&&(i.dachWechsel===1||i.dachWechsel===-1)){
    wechseln(s,i.dachWechsel,emit)
    if(h.mg83!==b){
     h.sperre=!!(i.fire||i.pressed)
     return {...sperre}
    }
   }
  }
  if(amDach(b)){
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
    const radius=b.torRecord?22:b.patrouille?b.id===4?80:62:module82[b.art].radius
    const pos=visier88(b),hit=aimHit(s,pos,vec(b.yaw,b.pitch),radius)
    sitz.messung=h.zeit+.08;sitz.meter=Math.round(hit.d)
    sitz.nah=hit.d<mindestabstand86(b.art)
    if(abzug){
     if(einfach[b.art])schuss(s,b,emit,hit)
     else feuer(s,b,pos,emit,hit)
    }
   }
  }else if(h.phase==='welle'&&b.rest&&!b.zeit&&(i.fire||i.pressed))schuss(s,b,emit)
  return {...sperre,dx,dy}
 }
 if(!i.use||i.inputLocked)return
 const mg=erreichbar(s)
 if(mg?.art!=='mg'&&fernbedienbar(mg)){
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
