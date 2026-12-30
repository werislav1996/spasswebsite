import {einsatz86,marsch86,stoerimpuls86,umstieg86} from './werkhof-vorstoss86.js'
import {ertrag86} from './werkhof-felder85.js'
import {truppSchritt87,truppPause87,abwehrTrupp87} from './werkhof-trupp87.js'
import {konvoiSchritt87} from './werkhof-nachschub87.js'
import {felddienst86} from './werkhof-felddienst86.js'
import {schacht85} from './werkhof-schacht85.js'
import {standort88} from './werkhof-lager88.js'
import {nachladen91,nachschub85,wellenpause86} from './werkhof-logistik85.js'
import {einnehmen84,verkehrStart84,verkehr84,revierSchritt84,bezirkspraemie84} from './werkhof-bezirke84.js'
import {hqBedienen84,hqSchritt84,hqRettung84,hqSperre84} from './werkhof-zitadelle84.js'
import {versorgungStart,versorgungSchritt,barriere,sabotageSchaden} from './werkhof-versorgung.js'
import {neuesKonto} from './werkhof-kasse.js'
import {statistik,stufen,wellenziel,abrechnen,ergebnis} from './werkhof-erfolg.js'
import {feldposten} from './dienst.js'
import {active,enemies,hurt} from './combat.js'
import {observe} from './dienst-trupp.js'
import {gehfaehig,haende} from './impact-pose.js'
import {stand,clear,eyes,dist,angle,face,move,path,clamp,sound} from './space.js'
import {resetTrigger} from './weapons.js'
import {hqHoehe,aggregat,plaetze,tore,punkt,routen,dachrouten,dachflanken,aussenposten,ausserhalbHof} from './werkhof-plan.js'
import {bauEingabe83,dachEnde} from './werkhof-ego83.js'
import {aufnehmen,aussenSchritt} from './werkhof-aussen83.js'
import {kranStellen,kranBewegen,kranSchritt} from './werkhof-kran83.js'
import {tauchplatz85,tauchen85,taktik85} from './werkhof-verbaende85.js'
import {grossbrand85,nachbrand} from './werkhof-brand82.js'
import {trupp84,fensterweg84,einstieg84,abstandTempo} from './werkhof-vorstoss84.js'
import {hausroute,durchbruch,umgehen} from './werkhof-wege81.js'
import {rolle83,abwurf83,leine83,sinken83,spezial83,unterbrechen83,nachglut83} from './werkhof-spezial83.js'
import {hofSicht,horchen} from './werkhof-sicht.js'
import {plan,platz,fern,verzeichnis,lage83} from './werkhof-wellen.js'
import {fahrdienst,fahrzeug,ausstiege,spuren,kreuzung,kurveBelegt} from './werkhof-fahrzeuge.js'
import {luftSchritt,endeLuft,blick} from './werkhof-luft.js'
import {station} from './werkhof-handel.js'
import {flak} from './werkhof-abwehr.js'

const rekord='nassfutter.fehldruck.werkhof.v1'
let lokal=0
export function bestwelle(){
 try{const n=Number(localStorage.getItem(rekord));if(Number.isSafeInteger(n))lokal=Math.max(lokal,n)}catch{}
 return lokal
}
function merken(n){
 if(n<=bestwelle())return
 lokal=n
 try{localStorage.setItem(rekord,String(n))}catch{}
}
export function werkhofStart(s,seed=Math.floor(Math.random()*4294967296),optionen={}){
 Object.assign(s.p,{x:-5.18,y:hqHoehe,z:2.32,yaw:-1.57,pitch:-.06,armor:30})
 Object.assign(s,{enemies:[],items:{},difficulty:'normal',flags:{},rules:[]})
 s.difficulty=Object.hasOwn(stufen,optionen.stufe)?optionen.stufe:'normal'
 s.hof={seed,maxHp:1000,stufe:s.difficulty,modus:{tempo:!!optionen.tempo,ohneHeilung:!!optionen.ohneHeilung},
  konto:neuesKonto(),statistik:statistik(),zeit:0,phase:'vorbereitung',bis:30,hp:1000,geld:1000,verdient:0,kasse:0,
  fertig:0,welle:1,plan:plan(seed,1),lauf:0,version:0,nach:[],wagen:[],ladungen:[],systeme:{},soldaten87:[],konvoi87:[],bereit:{predator:0,ac:0,apache:0,a10:0,reaper:0,blackhawk:0,littlebird:0}}
 versorgungStart(s);wellenziel(s.hof);kranStellen(s.hof);verkehrStart84(s.hof)
 return s
}
export function rest(s){
 const h=s.hof
 return h.plan.menge-h.lauf+h.nach.length+s.enemies.filter(e=>active(s,e)).length+h.wagen.filter(v=>v.hp>0).length
}
export function starten(s){
 const h=s.hof
 if(s.mode!=='play'||!['vorbereitung','pause'].includes(h.phase)||s.p.hp<=0||h.hp<=0)return false
 if(h.welle!==h.plan.n)return false
 einsatz86(h)
 h.phase='welle';h.naechste=h.zeit;h.rufe=0;h.etappe83=1
 return true
}
function nachruf(s,front,emit,wagen=null,rolle='patrol'){
 const h=s.hof
 if(h.rufe>=(lage83(h.plan,'Luftbrücke')?4:2))return
 h.rufe++
 const ruf={id:rolle,weg:h.rufe%2,platz:1,front,sabotage:true,ab:h.zeit+3}
 if(wagen){
  wagen.haltezeit=wagen.seil83?3.8:1.35;ruf.transport=wagen.id;ruf.ab=h.zeit+.6
  h.naechste=Math.min(h.naechste,ruf.ab)
 }
 h.nach.push(ruf)
 h.meldung=wagen?.dach84?'Dachlandung · '+(wagen.ostflug?'Lager':'Fahrzeughalle'):wagen?.typ==='transportheli'?wagen.ostflug?'Luftlandung · Osthof':'Luftlandung · Werkhalle':'Nachschub · '+front;h.warnBis=h.zeit+3
 sound(emit,'radio')
}
function imBild(s,k,p){
 if(!k)return false
 const x=p.x-k.x,z=p.z-k.z,y=p.y-k.y
 const vor=x*Math.sin(k.yaw)-z*Math.cos(k.yaw)
 const d=vor*Math.cos(k.pitch)+y*Math.sin(k.pitch)
 const rand=Math.tan(k.fov*Math.PI/360)*d
 return d>0&&Math.abs(x*Math.cos(k.yaw)+z*Math.sin(k.yaw))<rand*(s.hof.format||2)+2&&
  Math.abs(y*Math.cos(k.pitch)-vor*Math.sin(k.pitch))<rand+2
}
function verdeckt(s,q){
 if(q.front==='Luft')return true
 if(dist(q,s.p)<10||dist(q,aggregat)<18)return false
 const b=blick(s.hof)
 const r=q.box?q.box.w/2:.44
 for(const x of [q.x-r,q.x+r])for(const y of [q.y+.22,q.box?.high??q.y+1.92]){
  const p={x,y,z:q.z}
  if(clear(s,eyes(s.p),p,.03,true)||imBild(s,b,p)&&clear(s,b,p,.03,true))return false
 }
 return true
}
function folge(e){
 if(e.haus)return e.haus.route
 if(e.dach)return (e.aussen?aussenposten:e.flankendach?dachflanken:dachrouten)[e.front]
 return e.umweg||routen[e.front][e.weg]
}
function figur(s,auftrag,q,front,etappe=0){
 const h=s.hof,id=auftrag.id,profil=verzeichnis[id][3]
 const kind=id==='sturmtrupp'||id==='bastionsschild'?'shield':id==='fernwache'?'sniper':['boss','melee','radio','sniper','shield'].includes(id)?id:'guard'
 const e=enemies([[[q.x,q.y,q.z,kind]]])[0]
 const alt=s.enemies.find(o=>o.abgerechnet&&s.t-o.aus>3)
 const index=alt?.id??s.enemies.length
 // Die Sicherung kann erhöhte Ziele über die Stege verfolgen. Im
 // Gewitter nutzt auch ein Teil der Saboteure den seitlichen Einstieg.
 const dach=auftrag.steg||!auftrag.sabotage&&(fern(id)||id==='beobachter'||id!=='mechaniker'&&s.p.y>=4&&index%3===0)
 const aussen=!!(dach&&!auftrag.steg&&aussenposten[front]&&dist(s.p,punkt(aussenposten[front].at(-1)))<33)
 const flankendach=!!(dach&&!auftrag.steg&&!aussen&&dachflanken[front]&&
  (dist(s.p,punkt(dachflanken[front].at(-1)))<30||fern(id)&&auftrag.weg>=2))
 const ziel=punkt(folge({dach,aussen,flankendach,front,weg:auftrag.weg})[etappe])
 const rang={advance:{name:'Vorhut',advance:true},elite:{name:'Werkselite'},villa:{name:'Hausschutz'},leader:{name:'Wachleitung',leader:true},kommandant:{name:'Kommandant',leader:true}}[id]
 const job=feldposten[profil]
 Object.assign(e,{id:index,slot:index,generation:++h.version,posten:'Hof/'+id,typ:id,profil,rang,front,
  trupp84:auftrag.trupp84,leiter84:auftrag.leiter84,
  antritt:s.t,sturm:auftrag.sturm,dach,aussen,flankendach,weg:auftrag.weg,etappe,platz:auftrag.platz,auftrag:auftrag.sabotage,
  yaw:face(q,ziel),state:'combat',goal:ziel,letzterOrt:q,probe:s.t+3,
  ammo:job?.ammo||0,visor:id==='leader'?2:0,vest:rang?.leader?46:rang?23:0})
 if(id==='watch')e.hp=65
 if(auftrag.schildpaar){
  e.schildpaar=auftrag.schildpaar
  if(id==='breach'||id==='sprenger'){
   const vor=s.enemies.find(a=>a.schildpaar===e.schildpaar&&a.front===front&&a.shield&&active(s,a))
   if(vor)e.vorhut=vor.generation
  }
 }
 rolle83(h,e)
 marsch86(s,e,auftrag)
 if(alt)for(const a of s.enemies)for(const feld of ['watch','wing','edge','support','fetch'])if(a[feld]?.id===index)delete a[feld]
 s.enemies[index]=e
 return e
}
function eintritt(s,emit){
 const h=s.hof,p=h.plan
 if(h.zeit<h.naechste)return
 stoerimpuls86(s,emit)
 grossbrand85(s,emit)
 h.naechste=h.zeit+.24
 const aktiv=s.enemies.filter(e=>active(s,e))
 if(aktiv.length+h.wagen.filter(v=>v.hp>0).length>=p.limit)return
 const fernBesetzt=aktiv.filter(e=>fern(e.typ)).length>=2
 const index=h.nach.findIndex(q=>q.ab<=h.zeit&&!(fernBesetzt&&fern(q.id))&&
  (verzeichnis[q.id][6]?spuren(h,q,aktiv).length:q.transport||!kurveBelegt(h,q.front))),reserve=index>=0
 if(!reserve&&h.lauf>=p.menge)return
 // Die Zwischenpause unterbricht nur den Zustrom. Bereits laufende
 // Trupps und das reservierte Absetzen an einem Fahrzeug gehen weiter.
 if(!reserve&&h.etappe83<p.etappen&&h.lauf>=Math.floor(h.etappe83*p.menge/p.etappen)){
  h.etappe83++;h.naechste=h.zeit+3.5
  h.meldung='Angriff '+h.etappe83+' / '+p.etappen+' · Nachschub';h.warnBis=h.naechste
  sound(emit,'radio');return
 }
 const a=reserve?h.nach[index]:platz(p,h.lauf),id=a.id
 let rolle=id
 if(verzeichnis[id][6]){
  const tore=spuren(h,a,aktiv)
  if(!tore.length){
   if(!reserve){h.nach.push({...a,ab:h.zeit+.5});h.lauf++}
   return
  }
  const v=tore.map(tor=>fahrzeug(id,h.version+1,tor,id==='transportheli'&&h.welle>=20,id==='transportheli'&&h.welle>=22)).find(q=>
   !aktiv.some(e=>dist(e,q)<6)&&!h.wagen.some(b=>kreuzung(q.box,b.box))&&verdeckt(s,q))
  if(!v)return
  h.version++;h.wagen.push(v)
 }else{
  if(id==='boss'&&aktiv.some(e=>e.typ==='boss'))return
  if(!reserve&&(fernBesetzt&&fern(id)||kurveBelegt(h,a.front))){
   // Ein dritter Beobachter oder die hinter einem Fahrzeug wartende
   // Infanterie hält den übrigen Angriff nicht an.
   h.nach.push({...a,ab:h.zeit+.5});h.lauf++
   return
  }
  if(s.enemies.length>=p.limit+5&&!s.enemies.some(e=>e.abgerechnet&&s.t-e.aus>3))return
  let da=false
  // Ein belegter oder bereits verlassener Haltepunkt fällt auf den
  // normalen, verdeckten Einstieg zurück. Es entsteht kein zweiter Trupp.
  const wagen=a.transport&&h.wagen.find(v=>v.id===a.transport&&v.hp>0&&v.haltezeit>0)
  if(id==='schwimmer'){
   const q=tauchplatz85(s,aktiv)
   if(q){
    const e=figur(s,a,q,'Süd',1)
    tauchen85(s,e,emit);da=true
   }
  }
  if(id==='fallschirm'||id==='luftjaeger'){
   const sprung=abwurf83(s,a,aktiv)
   if(sprung){
    const e=figur(s,{...a,weg:sprung.weg},sprung.q,a.front,sprung.etappe)
    leine83(s,e,null,emit);da=true
   }
  }
  if(wagen?.dach84){
   const y=dachrouten[a.front][5][2]
   // Zum offenen Bereich auf der Südseite aussteigen. Ist die Stelle
   // belegt, nur die reguläre Ersatzreserve am Tor zulassen.
   const q=[0,1.55,-1.55].map(dx=>({x:wagen.x+dx,z:wagen.box.front+.84,y})).find(p=>
    stand(s,p.x,y,p.z,.48,2.14)&&dist(p,s.p)>4&&!aktiv.some(e=>dist(e,p)<2.15))
   if(q){
    const e=figur(s,{...a,id:'abseiler',steg:true,weg:0},q,a.front,6)
    e.rang.name='Dachkommando';e.vomDach84=true;e.stun=s.t+.33;da=true;rolle=e.typ
    sound(emit,'hofVormarsch',q)
   }
  }else if(wagen?.seil83){
   const q={x:wagen.x,y:0,z:wagen.z},ost=wagen.ostflug
   if(stand(s,q.x,0,q.z,.5,2.14)&&dist(q,s.p)>4&&!aktiv.some(e=>dist(e,q)<2.15)&&
    clear(s,{...q,y:.1},{...q,y:wagen.y-.2})){
    const e=figur(s,{...a,id:'abseiler',weg:ost?1:0},q,a.front,5)
    wagen.haltezeit=Math.max(wagen.haltezeit,2.4)
    leine83(s,e,wagen,emit);da=true;rolle=e.typ
   }
  }else if(wagen){
   const q=ausstiege(wagen).find(q=>stand(s,q.x,0,q.z,.48,2.14)&&dist(q,s.p)>4&&
    !aktiv.some(e=>dist(e,q)<2.15))
   if(q){
    const folge=routen[a.front][0]
    const naechste=folge.findIndex(k=>dist(punkt(k),aggregat)<dist(q,aggregat)-1)
    figur(s,{...a,weg:0},q,a.front,naechste);da=true
   }
  }
  // Eine blockierte Zufahrt wartet auf einen freien, verdeckten Platz
  // derselben Seite. Auf der Karte angekündigte Seiten gelten verbindlich.
  if(!da){
   const q=tore[a.front].map(punkt).find(q=>stand(s,q.x,0,q.z,.48,2.14)&&verdeckt(s,q)&&
    !aktiv.some(e=>dist(e,q)<2.15))
   if(!q)return
   figur(s,a,q,a.front)
  }
  if(id==='boss')sound(emit,'hofBoss')
 }
 if(reserve)h.nach.splice(index,1)
 else h.lauf++
 emit({type:'werkhofEintritt',id:rolle})
 h.naechste=h.zeit+(h.modus.tempo ? .68 : 1)*(h.lauf%2?.68:Math.max(.85,3.65-h.welle*.18))
}
// Über die Zufahrten führt ein Läufer den Trupp. Die Sicherung folgt
// mit eigener Last und eigenem Antritt. Die Generation bleibt auch beim
// Wiederverwenden eines Gegnerslots eindeutig.
const sturm=new Set(['melee','nahschutz','advance','breach'])
const leicht=new Set(['watch','patrol','escort','pump','hunter'])
function anmarsch(s,e,eng){
 const innen=e.kind==='melee'?4.3:e.shield?(e.schildpaar?2.15:1.95):e.typ==='nahschutz'?3.65:2.55+Math.min(.54,s.hof.welle*.035)
 const d=dist(e,aggregat),dachwache=e.dach&&fern(e.typ)
 if(eng||d<=46||dist(e,s.p)<=35)return dachwache?3.1:innen
 const staffel=(e.generation-1)%3
 const spitze=sturm.has(e.typ)||leicht.has(e.typ)&&staffel===0
 const voraus=spitze&&s.enemies.some(q=>q.front===e.front&&q.generation<e.generation&&
  q.walk>4.45&&active(s,q)&&dist(q,e)<15)
 let tempo
 if(spitze&&!voraus)tempo=d>64?(sturm.has(e.typ)?7.65:6.1):5.1
 else if(e.shield)tempo=e.schildpaar?2.85:2.35
 // Erst hinter dem Tor darf ein abgesetzter Fernschütze die lange
 // freie Strecke zum Aufstieg aufholen. In der Gruppe bleibt er hinten.
 else if(dachwache){
  const allein=e.etappe>0&&!s.enemies.some(q=>q!==e&&q.front===e.front&&active(s,q)&&dist(q,e)<15)
  tempo=allein?6.1:4.4
 }
 else if(fern(e.typ)||e.profil==='heavy'||e.profil==='riegel')tempo=2.8
 else tempo=3.35-.22*staffel
 // Aus dem Schritt beschleunigen. Weder ein künstlicher Stillstand am Tor
 // noch eine durch das Warten ausgelöste Umleitung zum Aggregat.
 const anlauf=clamp((s.t-e.antritt-.32*staffel)/1.15)
 // Spätere Wellen rücken auch mit Last zügiger aus der Tiefe vor.
 // Die Sicherung bleibt unter der Schrittgrenze, der einzelne Läufer
 // behält den Vorsprung. Am Tor, im Nahbereich und auf Treppen unverändert.
 if(s.hof.welle>24&&tempo<4.4){
  const druck=clamp((s.hof.welle-24)/30)*clamp((s.t-e.antritt-3)/2)
  tempo+=druck*((e.shield?3.48:4.36)-tempo)
 }
 return 1.55+(tempo-1.55)*anlauf
}
// Auf derselben Spur den Brecher bis zur Tür hinter dem Schild halten.
// Generationen verhindern eine Bindung an nachbesetzte Gegnerplätze.
function truppTempo(s,e,ziel,a,tempo){
 if(e.vorhut&&!e.haus){
  const q=s.enemies.find(o=>o.generation===e.vorhut)
  if(!q||!active(s,q)||!q.shield||q.haus||q.fest||q.weg!==e.weg||!gehfaehig(q))delete e.vorhut
  else if(e.etappe>=q.etappe){
   const vorsprung=e.etappe>q.etappe?0:dist(e,ziel)-dist(q,ziel)
   tempo=Math.min(tempo,Math.max(0,q.walk+1.6*(vorsprung-1.8)))
  }
 }
 return abstandTempo(s,e,a,tempo)
}
function angriff(s,e,dt,emit){
 const h=s.hof,p=s.p
 if(e.escapeGoal||e.tactic||e.stun>s.t||e.burn||e.resigned||e.escaped||!gehfaehig(e)||!haende(e)){
  unterbrechen83(e);e.sabotage=0;e.erfasst=0;return false
 }
 // Erst aus der Gefahrenzone. Der Auftrag bleibt bestehen und kann
 // nach der Flucht über die reguläre Wegsuche fortgesetzt werden.
 if(e.hazardGoal&&e.hazardUntil>s.t){
  e.sabotage=e.wind=e.burstLeft=0;e.visible=false;e.probe=s.t+3;e.neu=0;unterbrechen83(e)
  return false
 }
 if(e.antritt+2<s.t&&!e.gerufen&&['radio','kommandant'].includes(e.typ)&&dist(e,aggregat)<32){
  e.ruft??=s.t+2.8
  if(s.t>=e.ruft){e.gerufen=true;nachruf(s,e.front,emit)}
  else {e.walk=0;h.warnBis=h.zeit+.3;h.meldung='Funkruf · '+e.front;return true}
 }
 if(e.assisting!=null||e.rescuedBy!=null)return false
 if(!e.route86&&e.suche85!=null&&taktik85(s,e,dt,emit,hurt))return true
 if(hqSperre84(s,e,dt,emit)||barriere(s,e,dt,emit))return true
 if(abwehrTrupp87(s,e,emit))return true
 // Der Saboteur wehrt sich kurz gegen unmittelbaren Sichtkontakt.
 // Ohne erneute Annäherung bleibt Zeit, den Funkkern anzugreifen.
 if(e.auftrag&&(e.abwehrBis>s.t||!(e.auftragBis>s.t))&&dist(e,p)<3.6&&hofSicht(s,e,eyes(e),eyes(p),3.6)){
  if(!(e.abwehrBis>s.t)){
   e.abwehrBis=s.t+1.65;e.auftragBis=s.t+9
   e.route=[];e.think=0;e.neu=0
  }
  e.sabotage=0;e.probe=s.t+3
  observe(s,e);e.visible=true;e.goal={x:p.x,y:p.y,z:p.z};e.lastSeen=s.t;e.state='combat'
  return false
 }
 // Der Funkkern ist nur direkt auf der Plattform angreifbar. Sobald
 // der Blick auf das Gehäuse abreisst, beginnt der Versuch von vorn.
 if(e.auftrag&&dist(e,aggregat)<=2.33&&Math.abs(e.y-hqHoehe)<.35&&clear(s,eyes(e),aggregat,1.27)){
  e.walk=e.wind=0;e.visible=false
  const diff=angle(face(e,aggregat)-e.yaw)
  e.yaw+=clamp(diff,-dt*4,dt*4)
  if(Math.abs(diff)>.25){e.sabotage=0;return true}
  e.sabotage=(e.sabotage||0)+dt
  h.drohung=e.haus?.aufgang||(e.z>8?'Westtreppe':'Osttreppe');h.gefahr=h.zeit+.22;e.raise=s.t
  const dauer=h.stufe==='easy'?3.25:h.stufe==='hard'?2:2.5
  if(e.sabotage+1e-8>=dauer){
   h.schadenWert=Math.min(h.hp,sabotageSchaden(h));h.hp-=h.schadenWert;h.beginn.schaden+=h.schadenWert;e.sabotage=0;h.schaden=h.zeit+1.5
   sound(emit,'metal',aggregat);emit({type:'impact',pos:aggregat,mat:'metal',force:9})
  }
  return true
 }
 e.sabotage=0
 if(!e.route86&&(einstieg84(s,e,emit)||trupp84(s,e,dt,emit)||spezial83(s,e,dt,emit,hurt)))return true
 if(e.typ==='flak'&&flak(s,e,dt,emit))return true
 e.erfasst=0
 // Nur die Suche takten. Bei Sichtverlust darf weder das Ziel noch
 // ein bereits angesetzter Schuss bis zur nächsten Probe nachlaufen.
 if(!e.auftrag&&(e.sicht||s.t>=e.sichtung||e.sichtung==null)){
  e.sichtung=s.t+.12
  e.sicht=hofSicht(s,e,eyes(e),eyes(p),feldposten[e.profil]?.range||29)
 }
 if(!e.auftrag&&e.sicht&&!ausserhalbHof(e.x,e.z)){
  delete e.geraeusch
  observe(s,e);e.visible=true;e.goal={x:p.x,y:p.y,z:p.z};e.lastSeen=s.t;e.state='combat';e.check=s.t+.22
  if(e.typ==='fernwache'&&!e.gewarnt){
   e.gewarnt=true;e.shot=s.t+1.5;sound(emit,'scopeWarn',e,'rifle')
   h.meldung='Fernschütze · '+e.front;h.warnBis=h.zeit+1.5
  }
  return false
 }
 if(e.typ==='grenadier'&&e.lastEdge&&s.t-e.lastSeen<2.3){e.visible=false;return false}
 if(e.assisting!=null||e.rescuedBy!=null||e.impact?.posture==='ground')return false
 e.visible=false;e.state='combat';e.wind=0;e.burstLeft=0
 if(horchen(s,e,dt))return true
 let wege=folge(e)
 let ziel=wege[e.etappe]&&punkt(wege[e.etappe])
 const genau=e.route86||e.haus||e.anlauf84?.route===wege&&e.etappe===1
 if(ziel&&dist(e,ziel)<(genau?.32:1.1)&&Math.abs(e.y-ziel.y)<.5){
  // Nur am Abzweig entscheiden. Keine neue Wegsuche pro Bild und kein
  // Pendeln zwischen zwei Türsperren, die sich im Kampf laufend ändern.
  let neu
  if(e.route86&&e.etappe===wege.length-1){
   umstieg86(s,e,emit)
   return true
  }
  if(!e.route86&&!e.haus&&!e.dach&&!e.anlauf84){
   if(e.etappe===wege.length-2&&!e.flanke&&fensterweg84(s,e,wege,emit)){
    neu=e.anlauf84.route
   }else if(e.etappe===wege.length-2&&!e.flanke&&!e.sturm){
    neu=umgehen(s,e,wege)
    if(neu)e.flanke=true
   }else if(!e.umweg)neu=durchbruch(s,e)
  }
  if(neu){wege=e.umweg=neu;e.etappe=0}
  else e.etappe++
  ziel=wege[e.etappe]&&punkt(wege[e.etappe]);e.route=[];e.neu=0
 }
 // Nach dem Aufstieg kurz die Stellung sichern. Ohne Sichtkontakt auf
 // einen Spieler am Boden denselben Aufstieg in Gegenrichtung nehmen.
 if(!ziel&&e.dach&&!e.auftrag&&(p.y<3.5||(e.aussen||e.flankendach)&&dist(e,p)>35)){
  e.abstieg??=s.t+(fern(e.typ)?6:1)
  if(s.t<e.abstieg){e.walk=0;return true}
  const rueck=wege.findLast(a=>a.length===2)
  if(e.y>.05)ziel=punkt(rueck)
  else {
   e.dach=false;e.etappe=routen[e.front][e.weg].length-2;e.neu=0
   // Nach dem Abstieg vom Aussenposten erst in die freie Quergasse
   // zurückkehren. Von dort setzt die Sicherung den normalen Weg fort.
   if(e.aussen){e.weg=e.front==='West'?0:1;e.etappe=2;e.aussen=false}
   if(e.flankendach){
    e.weg=e.front==='West'?2:3;e.etappe=e.front==='West'?2:3;e.flankendach=false
   }
   ziel=routen[e.front][e.weg][e.etappe]
   if(ziel)ziel=punkt(ziel)
  }
 }
 if(!ziel&&!e.haus&&!e.aussen&&!e.flankendach){
  // Erst den Steg sichern. Bleibt das Dach ohne Sichtkontakt,
  // geht die Sicherung der Vorhut bis zum obersten Podest nach.
  if(e.dach&&fern(e.typ)){
   e.ausblick??=s.t+4
   if(s.t<e.ausblick){e.walk=0;return true}
  }
  e.haus=hausroute(e,folge(e),h);e.dach=false;e.etappe=0;e.route=[];e.neu=0
  ziel=punkt(e.haus.route[0]);e.probe=s.t+3
  if(e.auftrag&&!(h.warnBis>h.zeit)&&!(h.hauswarnung>h.zeit)){
   h.meldung=(e.y>3?'Brücke':'Erdgeschoss')+' · Ziel '+e.haus.aufgang
   h.warnBis=h.zeit+2;h.hauswarnung=h.zeit+6
   sound(emit,'radio')
  }
 }
 // Hat die Sicherung den Verteidiger verloren, übernimmt sie am Ziel
 // selbst die Sabotage. Kein Warten über dem Spieler im Stock darunter.
 if(!ziel&&e.haus&&!e.auftrag)e.auftrag=true
 if(!ziel)ziel=e.auftrag?plaetze[e.platz]:p
 // Wegpunkte haben nur die Ankunftsgrenze oben. Ein früherer Halt
 // vor einem Treppenabsatz würde auch die Fortschrittsprobe überspringen.
 if(ziel===p&&dist(e,ziel)<.36&&Math.abs(e.y-ziel.y)<.5){e.walk=0;return true}
 if(s.t>=e.probe){
  if(dist(e,e.letzterOrt)<.72){
   e.fest=(e.fest||0)+1;e.route=[];e.neu=0
   if(e.fest>=2&&!e.haus&&e.y>=0){
    delete e.route86
    delete e.anlauf84
    e.dach=e.aussen=e.flankendach=e.flanke=false;delete e.umweg
    e.weg=(e.weg+1)%routen[e.front].length
    const neu=routen[e.front][e.weg]
    e.etappe=neu.findIndex(k=>dist(punkt(k),aggregat)<dist(e,aggregat)-1)
    if(e.etappe<0)e.etappe=neu.length
    e.platz=(e.platz+1)%plaetze.length;e.auftrag=true
    ziel=neu[e.etappe]?punkt(neu[e.etappe]):plaetze[e.platz]
   }
   if(e.fest>=4&&ausserhalbHof(e.x,e.z)&&verdeckt(s,e)){
    e.escaped=true;e.ersetzt=true
    h.nach.push({id:e.typ,front:e.front,weg:e.weg,platz:e.platz,sabotage:true,ab:h.zeit+.8})
    return true
   }
  }else e.fest=0
  e.letzterOrt={x:e.x,z:e.z};e.probe=s.t+3
 }
 if(!e.neu||s.t>e.neu||!e.route.length&&e.blockiert>.17){
  e.neu=s.t+(ziel===p?1.1:4)
  // Zwischen den Podesten ist der gerade Weg frei. Das Meter-Raster
  // schneidet dort sonst die Innenecken der schmalen Treppenschächte.
  const gerade=e.haus&&e.etappe>e.haus.treppe&&!e.fest
  e.route=gerade?[]:path(s,e,ziel,Math.abs(ziel.y-e.y)>.5?3400:930,e.kind==='boss'?.46:.34)
  e.blockiert=0
 }
 while(e.route.length&&dist(e,e.route[0])<.25)e.route.shift()
 const a=face(e,e.route[0]||ziel),d=angle(a-e.yaw)
 e.yaw+=clamp(d,-dt*5,dt*5)
 // Die äusseren Treppen beginnen bereits in der Sprintzone. Vor der
 // ersten Stufe abbremsen, bis auch der zweite Fuss das Podest erreicht.
 const stiege=Math.abs(ziel.y-e.y)>.05||e.gang?.stiege>0
 // Auf den schmalen Podesten und Stegen den Richtungswechsel auslaufen,
 // damit der Stützfuss beim Drehen mit dem Körper Schritt hält.
 const eng=e.haus||stiege||e.dach&&e.y>0
 const basis=anmarsch(s,e,eng)
 const gang=!eng&&e.befehl85>s.t?Math.max(basis,Math.min(4.4,basis*1.18)):basis
 let tempo=(eng?Math.min(2.45,gang):gang)*Math.max(0,Math.cos(d))*(e.draht82??1)
 tempo=truppTempo(s,e,ziel,a,tempo)
 // Beim Abbiegen kann der freie Fuss noch in der Luft sein. Während
 // dieser wenigen Takte den verbliebenen Standfuss nicht überstrecken.
 if(eng&&e.gang&&dt>0)for(const f of e.gang.fuesse){
  if(f.boden)tempo=Math.min(tempo,Math.max(.35,(.64-dist(e,f))/dt))
 }
 const x=e.x,z=e.z
 move(s,e,Math.sin(a)*tempo*dt,-Math.cos(a)*tempo*dt,e.kind==='boss'?.46:.32)
 e.walk=Math.hypot(e.x-x,e.z-z)/dt
 if(e.walk>.1)e.travelYaw=face({x,z},e)
 e.blockiert=e.walk<.18?(e.blockiert||0)+dt:0
 return true
}
export function hofAuftrag(s,e,dt,emit){
 if(e.hang83)return true
 if(e.stun>s.t||e.burn){e.sabotage=0;e.erfasst=0;delete e.ruft}
 return angriff(s,e,dt,emit)
}
export function hofEingabe(s,i,dt,emit){
 const h=s.hof
 const sekunden=i.hofDt??dt
 h.zeit+=sekunden
 // Der Einkauf verlängert nur die Baupause. Im Angriff läuft das Spiel weiter.
 if(h.phase!=='welle'){
  if(h.shop)h.bis+=sekunden
  else if(h.zeit>=h.bis-1e-8||i.guide)starten(s)
 }
 const fern=h.luft
 luftSchritt(s,i,sekunden,emit)
 if(fern||h.shop)return {inputLocked:true,focusEnabled:false}
 if(h.sperre){
  if(!i.fire&&!i.pressed&&!i.hold&&!i.use)h.sperre=false
  return {inputLocked:true}
 }
 const bau=bauEingabe83(s,i,dt,emit)
 if(bau)return bau
 if(hqBedienen84(s,i,emit)||schacht85(s,i,emit))return {inputLocked:true,focusEnabled:false}
 if(kranBewegen(s,i,emit)||aufnehmen(s,i,emit)||einnehmen84(s,i,emit))return {...i,use:false,hold:false}
 if(i.use&&!i.inputLocked&&!s.pose&&!s.w.reload&&!s.w.install){
  const q=station(s)
  if(q){
   h.shop=q.key;h.eintritt=s.p.hurt;resetTrigger(s.w);emit({type:'hofShop'})
   return {inputLocked:true,focusEnabled:false}
  }
 }
 return {...i,use:!!(i.use&&s.abgelegt142?.length),hold:false,guide:false,order:null}
}
export function hofSchritt(s,dt,emit){
 const h=s.hof
 hqSchritt84(s,dt,emit)
 verkehr84(s,dt,emit)
 revierSchritt84(s,dt,emit)
 felddienst86(s,emit)
 konvoiSchritt87(h,dt,emit,s);standort88(s,emit);truppSchritt87(s,dt,emit)
 kranSchritt(s,emit)
 nachbrand(s,emit)
 aussenSchritt(s,emit)
 if(h.fundMoeglich&&!h.fund&&h.geld<1450&&!s.w.slots.some(g=>['rocket','quad','sechser','gl','gm94','piat'].includes(g?.id)&&(g.mag||g.reserve)))h.fund=true
 if(h.shop&&(s.p.hurt>h.eintritt||!h.fernkauf90&&station(s)?.key!==h.shop))h.shop=null
 hqRettung84(s,emit)
 if(h.hp<=0||s.p.hp<=0){
  h.ursache=h.hp<=0?'Funkaggregat zerstört':'Im Einsatz gefallen'
  h.phase='niederlage';dachEnde(s,emit);endeLuft(s);h.systeme={};h.ladungen=[];h.shop=null;s.mode='report';return
 }
 versorgungSchritt(s,dt,emit)
 nachladen91(h,emit)
 dachEnde(s,emit)
 // Auch der letzte, in der Luft getroffene Springer fällt zu Boden,
 // wenn sein Abschuss bereits die Wellenpause ausgelöst hat.
 for(const e of s.enemies)if(e.hang83)sinken83(s,e,dt)
 if(h.phase!=='welle')return
 nachglut83(s,hurt,emit)
 for(const e of [...s.enemies,...h.wagen]){
  if(e.abgerechnet)continue
  if(e.typ==='boss'&&h.boss){
   h.boss.hp=e.hp
   if(!e.hp||e.resigned||e.escaped)delete h.boss
   else if(!h.boss.verstärkt&&e.hp<=h.boss.max/2){
    h.boss.verstärkt=true
    const rolle=e.boss83==='Bastionschef'?'sturmtrupp':e.boss83==='Panzerwart'?'pionier':'patrol'
    nachruf(s,e.front,emit,null,rolle)
   }
  }
  if(e.hp>0&&!e.resigned&&!e.escaped){
   if(e.box)fahrdienst(s,e,dt,emit,hurt,nachruf)
   continue
  }
  e.abgerechnet=true;e.aus=s.t
  if(!e.ersetzt&&!e.escaped)abrechnen(h,e,verzeichnis[e.typ][2])
 }
 if(s.p.hp<=0)return hofSchritt(s,0,emit)
 h.wagen=h.wagen.filter(v=>!v.abgerechnet||s.t-v.aus<2.5)
 eintritt(s,emit)
 if(rest(s))return
 h.fertig=h.welle;merken(h.fertig);truppPause87(h);bezirkspraemie84(s,emit)
 const kosten86=nachschub85(h,emit)+(h.ladekosten91||0)
 delete h.ladekosten91;delete h.ladeSuche91
 ergebnis(h)
 h.abschluss.hafen85=ertrag86(h);h.abschluss.service86=kosten86
 if(kosten86>5000)h.abschluss.automatik90=true
 delete h.bauzeit85;delete h.gluht83;delete h.geborgen86
 h.phase='pause';h.lauf=0;h.plan=plan(h.seed,++h.welle);h.bis=h.zeit+wellenpause86(h);wellenziel(h)
 if(h.welle===11)h.fundMoeglich=true
 if(!h.modus.ohneHeilung)s.p.hp=Math.min(100,s.p.hp+25)
 dachEnde(s,emit);delete h.lenkflug90
 emit({type:'hofPause'})
 sound(emit,'latch')
}
