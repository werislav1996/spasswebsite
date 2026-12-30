import {posten88} from './werkhof-posten88.js'
// Kosten, Grundriss und Sicherheitsabstände für die Einsatzkarte, das
// Hologramm und den geladenen Pausenstand kommen aus derselben Prüfung.
import {hqEtagen,hqHoehe,hofBoden,stationen} from './werkhof-plan.js'
import {dachtypen,dachplatz,amDach,dachlimit} from './werkhof-dach.js'
import {buche,credits} from './werkhof-kasse.js'
import {posten87} from './werkhof-posten87.js'
import {posten82} from './werkhof-posten82.js'
import {posten86,tor86,vorrat86,nachfuehren86} from './werkhof-posten86.js'
import {posten84,neupreis} from './werkhof-posten84.js'
import {posten85,aktiv85} from './werkhof-posten85.js'
import {aufbau88,helipad88,flugdeck87,karte88,pult87,pult88,sani88,turmorte87,express87,sperren84,ausstieg86,hoch85,schrank85,pult85} from './werkhof-hqbau84.js'
import {bezirke84,revier85,raster85,rabatt86,imHaus86,kapazitaet85,anzahl85} from './werkhof-felder85.js'
import {stand,dist,angle} from './space.js'

export const stufen83=[
 {name:'Werkhof',hp:1000},
 {name:'Gesicherter Stützpunkt',hp:1300,preis:1000,info:'Panzerplatten und Sandsäcke schützen die Fassade.'},
 {name:'Befestigtes HQ',hp:1700,preis:1650,info:'Verstärkte Fenster und Platz für ein viertes Dreibein-MG.'},
 {name:'Festung',hp:2200,preis:2450,info:'Panzerschutz und vier Brückenpoller mit je 60 Halt.'},
 {name:'Kommandozentrum',hp:3000,preis:3600,info:'Radar, Notstrom, Poller mit 96 Halt und ein fünfter MG-Platz.'},
 {name:'Festungszentrale',hp:4000,preis:5500,info:'Gepanzerte Fensterläden, elektrische Tore und verstärkte Dachdeckung.'},
 {name:'Militärstützpunkt',hp:5500,preis:8500,info:'Dachplattform, Turmabwehr und Drohnenstation.'},
 {name:'Zitadelle',hp:7500,preis:13000,info:'Gepanzerter Kommandoraum, redundanter Funkkern und Notfallverteidigung.'},
 {name:'Hochsicherheitsbasis',hp:10000,preis:18000,info:'Zweiter Generator, Sprinkler, Leitstelle und verstärkte Verteidigung.'},
 {name:'Festungskomplex',hp:15000,preis:25000,info:'Vier Ecktürme, Kommandoschutz, zweites Deck und verbesserte Reserve.'},
 {name:'Militärfestung',hp:20000,preis:35000,info:'Lastenaufzug, vier Seilrutschen, einzeln schaltbare Läden und ausfahrbare Plattformen.'},
 {name:'Kommandofestung',hp:30000,preis:50000,info:'Kommandobunker, verstärkte Verteidigung und 48 Bauplätze am HQ.'},
 {name:'Militärkommando',hp:40000,preis:70000,info:'Mannschaftsquartier, Expresslift, gepanzerte Scharten und vier steuerbare Dachgeschütze.'},
 {name:'Strategische Festung',hp:55000,preis:95000,info:'Kommandobunker, Flugdeck, Schleusen, Etagenstrom, Lösch- und Reparaturautomatik.'},
 {name:'Hochsicherheitskommando',hp:75000,preis:135000,info:'Rundumplattform, schwere Geschütze, Reservekern, Eingreiftrupp und automatische Versorgung.'},
 {name:'Militärhauptquartier',hp:100000,preis:180000,info:'Kommandozentrale mit Einsatzkarte, Flugpult, Lazarett und Fahrzeughalle am Südausgang.'},
 {name:'Strategisches Oberkommando',hp:135000,preis:245000,info:'Helikopterlandeplatz, zweites Flugpult, Munitionslift und automatische Verteilung.'},
 {name:'Zentralfestung',hp:180000,preis:320000,info:'Offene Rundumplattform, vier Oerlikon-Zwillingsgeschütze, Notlicht und verstärkte Reparaturteams.'}
]
export const hqStufe=h=>Math.max(1,stufen83.filter(q=>q.hp<=h.maxHp).length)
export const bauLimit=12
export const platzLimit=h=>h.maxHp>=180000?128:h.maxHp>=135000?112:h.maxHp>=100000?96:h.maxHp>=75000?80:h.maxHp>=55000?64:h.maxHp>=40000?56:h.maxHp>=30000?48:h.maxHp>=20000?42:h.maxHp>=15000?36:h.maxHp>=10000?30:bauLimit+2*(hqStufe(h)-1)
export const maximal=(h,art)=>art==='wache'?3+Math.floor((hqStufe(h)-1)/2):module82[art].limit??platzLimit(h)
export const module82={...posten82,...posten84,...posten85,...posten86,...posten87,...posten88,...dachtypen}
export const ziele86=['nah','stark','spezial','luft']
const zaehler=n=>n===undefined||Number.isSafeInteger(n)&&n>=0&&n<1e9
const grundriss={hof:{wagen:[]},damage:{}}
const eben=(x,y,z,s)=>Math.abs(hofBoden(x,z,y,s.damage,s.hof)-y)<.01
const winkel=(a,max)=>Number.isFinite(a)&&Math.abs(a)<=max
const ort=(x,y,z)=>hqEtagen.includes(y)&&Number.isInteger(x)&&Number.isInteger(z)&&Math.abs(x)<=30&&
 Math.abs(z-7)<=25&&(!y||(y===hqHoehe?Math.abs(x)<=12&&z>=-3&&z<=17:Math.abs(x)<=8&&z>=1&&z<=13))
function schliessweg(p){
 if(ausstieg86(p)||p.revier85===undefined&&dist(p,express87)<(module82[p.art]?.höhe?1.8:1.13))return true
 const r=module82[p.art]?.höhe?1.02:.46
 if(module82[p.art]?.höhe&&(hoch85.some(b=>p.y===b.unten.y&&dist(p,b.unten)<1.47)||
    p.y===0&&dist(p,schrank85)<1.9||pult85.some(q=>q.y===p.y&&dist(q,p)<1.45)))return true
 return sperren84.some(t=>p.y===t.y&&Math.abs(t.x-p.x)<r+t.w/2&&Math.abs(t.z-p.z)<r+t.d/2)
}
// Für die sechs Aufbauebenen gilt die physische Grundplatte der
// jeweiligen Stufe. Die feste Batterie zieht bei jedem Ausbau höher.
const frei88=[...pult87,...pult88,sani88,karte88]
function grund(p,bauten,h){
 const {x,y,z,art}=p
 const id=revier85(p)
 if(amDach(p)){
  if(!dachplatz(p))return 'Einen Sockel auf dem HQ-Dach anvisieren'
  const nachbar=bauten.find(q=>q!==p&&q.y===y&&(dist(q,p)<2.3||amDach(q)&&dachplatz(q)===dachplatz(p)))
  if(nachbar)return 'Blockiert durch '+module82[nachbar.art].name
 }
 const oben=y>hqHoehe&&aufbau88.find(f=>f.y===y)
 if(oben){
  if(!(h?.maxHp>=oben.hp))return 'Etage noch nicht ausgebaut'
  if(!Number.isInteger(x)||!Number.isInteger(z)||x< -9||x>oben.rand-1||z<0||z>13)return 'Ausserhalb des Baufelds'
  if(frei88.some(t=>t.y===y&&dist(t,p)<2.2)||dist(express87,p)<1.96||turmorte87({maxHp:oben.hp}).some(t=>dist(t,p)<1.91))return 'Zugang und Dachgeschütze freihalten'
  if(y===flugdeck87.y&&dist(flugdeck87,p)<4.23||y===helipad88.y&&dist(helipad88,p)<6.11)return 'Landefläche freihalten'
 }else if(!ort(x,y,z)&&id===undefined)return 'Ausserhalb des Baufelds'
 if(id!==p.revier85)return 'Falscher Bezirk'
 if(id!==undefined&&!raster85(p,bezirke84[id]))return 'Relais und Fahrwege freihalten'
 if(schliessweg(p))return 'Schliessbereich freihalten'
 if(y===hqHoehe&&Object.values(stationen).some(q=>dist(q,p)<2.35))return 'Station freihalten'
 if(y===0&&[[0,1],[-8,7],[8,7],[0,-1.6],[-10.6,7],[10.6,7]].some(([u,v])=>Math.hypot(x-u,z-v)<1.3))return 'Türschutz freihalten'
 if(y&&(module82[art]?.mobil||art==='graben'||art==='wachtturm'))return 'Nur am Boden einsetzbar'
 const deckung=module82[art].höhe
 if(deckung&&y===hqHoehe&&Math.hypot(x+5.18,z-2.32)<1.7)return 'Startposition freihalten'
 const r=amDach(p)?.67:art==='draht'||art==='zaun'||deckung?1.02:posten88[art]&&!module82[art].schaden?.82:module82[art]?.mobil?1:module82[art]?.schaden?.76:['generator','flak','mg','turm','flamme','rakete','foerderer','flutlicht','abfang','moerser','minigun','schrot','praezision','werkstatt','radar','loescher','zwilling','kanone','salve','panzerabwehr','ciws','flickdrohne','kurier','fern','mobil'].includes(art)?.67:.46
 const kollision=oben?{hof:{wagen:[],maxHp:oben.hp},damage:{}}:grundriss
 if(!stand(kollision,x,y,z,r,deckung||1.5))return 'Kein freier Platz'
 for(const dx of [-r,r])for(const dz of [-r,r])if(!eben(x+dx,y,z+dz,kollision))return 'Treppen und Kanten freihalten'
 if(bauten.some(q=>q!==p&&q.y===y&&dist(q,p)<2.3))return 'Zu nahe am Nachbarposten'
 return ''
}

// Ein Möbelstück des Umbaus kann auf dem alten Raster stehen. Nur diese
// in 8.2 nachweislich gültigen Punkte dürfen beim Laden ausweichen.
function altRaster({x,y,z,art}){
 if(!ort(x,y,z))return false
 const draht=art==='draht'
 if(y===0)return draht?x>=24&&z<=-16:x>=25&&z<=-17
 if(y!==hqEtagen[1])return false
 if(!draht)return Math.abs(x)===5&&(z===5||z===9)
 return x===6&&(z===4||z===5)||x===-6&&(z===9||z===10)
}
export function verschiebeAlt(v){
 const liste=v.bauten
 if(!Array.isArray(liste)||liste.length>8||liste.some(b=>!b||!['draht','wache','sensor'].includes(b.art)))return
 if(liste.some((p,i)=>liste.some((q,j)=>i!==j&&p.y===q.y&&dist(p,q)<2.3)))return
 for(const b of liste){
  if(!altRaster(b)||!grund(b,liste))continue
  for(let d=1;d<=18;d++){
   let beste
   for(let x=b.x-d;x<=b.x+d;x++)for(let z=b.z-d;z<=b.z+d;z++){
    if(Math.max(Math.abs(b.x-x),Math.abs(b.z-z))!==d)continue
    const p={...b,x,z}
    if((!beste||dist(p,b)<dist(beste,b))&&!grund(p,liste.filter(q=>q!==b)))beste=p
   }
   if(beste){Object.assign(b,beste);break}
  }
 }
}
// Zwei alte Sensorplätze lagen direkt im Nordtor. Auch den Schwenkraum
// der Treppensperren bei der Übernahme eines Pausenstands freiräumen.
export function torplaetze85(v,alt=true){
 const liste=v?.bauten
 if(!Array.isArray(liste)||liste.length>(alt?26:112)||liste.some(b=>!b||!Number.isInteger(b.x)||!Number.isInteger(b.z)||(!ort(b.x,b.y,b.z)&&(alt||revier85(b)===undefined))||!Object.hasOwn(module82,b.art)))return
 for(const b of liste){
  // Neue Stadtbauten ragen stellenweise in die alten Feldraster.
  // Nur geometrisch blockierte Plätze im selben Bezirk neu suchen.
  const feld=b.revier85!==undefined&&revier85(b)===b.revier85
  if(!schliessweg(b)&&!imHaus86(b)&&!(feld&&['Kein freier Platz','Relais und Fahrwege freihalten','Treppen und Kanten freihalten'].includes(grund(b,[]))))continue
  for(let d=1;d<=16;d++){
   let ziel
   for(let x=b.x-d;x<=b.x+d;x++)for(let z=b.z-d;z<=b.z+d;z++){
    if(Math.max(Math.abs(x-b.x),Math.abs(z-b.z))!==d)continue
    const q={...b,x,z}
    if((!ziel||dist(b,q)<dist(b,ziel))&&!grund(q,liste.filter(p=>p!==b)))ziel=q
   }
   if(ziel){Object.assign(b,ziel);break}
  }
 }
}
export function gueltigeBasis(v,maxHp=1000){
 const {bauten=[],wartung}=v,h={maxHp}
 if(wartung!==undefined&&(!Number.isSafeInteger(wartung)||wartung<0))return false
 if(v.erweitert85!==undefined&&(!Number.isInteger(v.erweitert85)||v.erweitert85<0||v.erweitert85>15))return false
 if(v.fest86!==undefined&&(!Array.isArray(v.fest86)||v.fest86.length!==4||
   v.fest86.some((n,i)=>![1,2,3,4,5,6,7,8,9,10].includes(n)||(n>1)!==!!(v.erweitert85&1<<i))))return false
 if(v.verteilung86!==undefined&&(![0,1,2,3,4].includes(v.verteilung86)||!(v.fest86?.[2]>=4)))return false
 if(!Array.isArray(bauten)||bauten.length>platzLimit(h)+256||bauten.some(p=>!p||typeof p.art!=='string'))return false
 if(v.modellstufen!==undefined){
  if(!v.modellstufen||typeof v.modellstufen!=='object'||Array.isArray(v.modellstufen)||
   Object.entries(v.modellstufen).some(([art,n])=>!Object.hasOwn(module82,art)||![2,3,4,5,6].includes(n)||module82[art].ab>hqStufe(h))||
   bauten.some(b=>(b.stufe86??1)!==(v.modellstufen[b.art]??1)))return false
 }
 if(bauten.filter(amDach).length>dachlimit)return false
 if(anzahl85(v)>platzLimit(h)||bezirke84.some(r=>anzahl85(v,r.id)>kapazitaet85(v,r.id)))return false
 return bauten.every(p=>{
  if(!Object.hasOwn(module82,p.art)||bauten.filter(q=>q.revier85===p.revier85&&q.art===p.art).length>maximal(h,p.art))return false
  const m=module82[p.art]
  if(p.kauf86!==undefined&&(!p.depot84||![15,20,25].includes(p.kauf86)))return false
  if(p.stufe86!==undefined&&![1,2,3,4,5,6].includes(p.stufe86)||p.prio86!==undefined&&(!nachfuehren86.has(p.art)||!ziele86.includes(p.prio86)||amDach(p)&&p.prio86==='luft')||
    !zaehler(p.treffer86)||!zaehler(p.abschuss86))return false
  return !(m.ab>hqStufe(h))&&(p.depot84===undefined||p.depot84===true)&&
   (p.offen84===undefined||tor86(p)&&typeof p.offen84==='boolean')&&
   Number.isFinite(p.rest)&&p.rest>=0&&p.rest<=vorrat86(p)&&
   (p.art==='draht'||p.art==='generator'||m.höhe||Number.isInteger(p.rest))&&
   Number.isFinite(p.zeit)&&p.zeit>=0&&p.zeit<=5&&winkel(p.yaw,Math.PI)&&winkel(p.pitch,Math.PI/2)&&
   (p.ausBis83===undefined||winkel(p.ausBis83,1e10)&&p.ausBis83>=0)&&
   (p.grundwinkel===undefined||[0,Math.PI/2,Math.PI,-Math.PI/2].includes(p.grundwinkel))&&!grund(p,bauten,h)
 })
}

export function deckungNeu(h){
 h.deckung83=[]
 for(const b of h.versorgung.bauten||[]){
  const höhe=module82[b.art].höhe
  if(!höhe||!b.rest||b.offen84||!aktiv85(h,b))continue
  const quer=Math.abs(b.grundwinkel)===Math.PI/2
  const w=quer?.27:1,d=quer?1:.27
  h.deckung83.push({kind:'hof',mat:['sack','graben','schuetzengraben','kaserne','beton','hesco','mauer','kommando'].includes(b.art)?'concrete':'metal',b,
   left:b.x-w,right:b.x+w,back:b.z-d,front:b.z+d,low:b.y,high:b.y+höhe})
 }
}
export const bauPause=s=>(s.mode==='paused'||s.mode==='play'&&!!(s.hof?.ego83||s.hof?.tablet10))&&s.p.hp>0&&s.hof?.hp>0&&
 (!s.hof.shop||s.hof.tablet10)&&!s.hof.luft&&!s.hof.mg83&&['vorbereitung','pause'].includes(s.hof.phase)
export const anPosten=(bauten,p)=>p&&bauten.find(q=>q.y===p.y&&dist(q,p)<1.15)
export const preisService=b=>{
 const m=module82[b.art]
 return Math.ceil(m.preis*.45*(vorrat86(b)-b.rest)/m.vorrat)
}
export function serviceKosten87(v,h){
 const gurt=Object.values(v.posten).reduce((n,q)=>n+(q.geschütz?4*(60-q.schuss):0),0)
 const kosten=[0,0,0,0,gurt]
 for(const b of v.bauten||[])if(!h||aktiv85(h,b))kosten[b.revier85??4]+=preisService(b)
 return kosten
}
export function preisAlle(v,h){
 return serviceKosten87(v,h).reduce((n,k)=>n+k,0)
}
export function alleAuffüllen(h){
 for(const q of Object.values(h.versorgung.posten))if(q.geschütz)q.schuss=60
 for(const b of h.versorgung.bauten||[])if(aktiv85(h,b))b.rest=vorrat86(b)
 deckungNeu(h)
}
export function bauplan(s,art,p,ursprung=null){
 const h=s.hof,bauten=h.versorgung.bauten||[]
 if(!bauPause(s))return {sperre:'Nur in der Baupause am Boden'}
 if(!p)return {sperre:'Platz anvisieren'}
 if(p.yaw!==undefined&&!Number.isFinite(p.yaw))return {sperre:'Ungültige Ausrichtung'}
 let preis=0,text,teil,alt
 const id=revier85(p),lokal=bauten.filter(b=>b.revier85===id)
 const kapazitaet=id===undefined?platzLimit(h):kapazitaet85(h.versorgung,id)
 if(id!==undefined&&!(h.reviere84&1<<id))return {sperre:'Zuerst das Relais sichern'}
 const drehen=art==='drehen',versetzen=art==='versetzen'
 if(['service','abbau','verkauf','drehen','versetzen'].includes(art)){
  alt=anPosten(bauten,versetzen&&ursprung?ursprung:p)
  if(!alt)return {sperre:'Vorhandenen Posten wählen'}
  if(alt.revier85!==id)return {sperre:'Nur innerhalb eines Baufelds versetzen'}
  const {name}=module82[alt.art],vorrat=vorrat86(alt)
  const wert=neupreis({rabatt84:alt.depot84,kauf86:alt.kauf86},module82[alt.art])
  teil=alt
  if(drehen||versetzen){
   if(versetzen&&!ursprung)return {teil,alt,text:'Ziel wählen',preis}
   const winkel=drehen?(alt.grundwinkel??0)+Math.PI/2:p.yaw??alt.grundwinkel
   teil={...alt,x:drehen?alt.x:p.x,y:drehen?alt.y:p.y,z:drehen?alt.z:p.z,grundwinkel:richtung(winkel)}
   teil.yaw=teil.grundwinkel
   text=name+(drehen?' drehen':' versetzen')
  }else{
   if(art==='service'&&teil.rest===vorrat)return {sperre:'Posten vollständig versorgt',teil}
   if(art==='service')preis=preisService(teil)
   if(art==='verkauf')preis=-Math.floor(wert*.5*teil.rest/vorrat)
   text=name+({service:' auffüllen',abbau:' abbauen',verkauf:' verkaufen'})[art]
  }
 }else{
  if(!Object.hasOwn(module82,art))return {sperre:'Unbekannter Posten'}
  const angebot=module82[art]
  const yaw=richtung(p.yaw??(angebot.dach?dachplatz(p)?.yaw:0))
  teil={x:p.x,y:p.y,z:p.z,art,rest:angebot.vorrat,zeit:0,yaw,pitch:angebot.dach?-.28:0,grundwinkel:yaw}
  if(h.versorgung.modellstufen?.[art]){
   teil.stufe86=h.versorgung.modellstufen[art]
   teil.rest=vorrat86(teil)
  }
  const limit=maximal(h,art)
  if(id!==undefined)teil.revier85=id
  if(h.rabatt84){teil.depot84=true;teil.kauf86=rabatt86(h)}
  const sperre=angebot.ab>hqStufe(h)?'Ab HQ-Stufe '+angebot.ab:
   art==='generator'&&h.maxHp>=3000&&!h.netzDefekt84&&!h.plan?.totalausfall85?'Notstrom des HQ bereits aktiv':
   angebot.dach&&bauten.filter(amDach).length>=dachlimit?'Maximal '+dachlimit+' Dachgeschütze':
   lokal.length>=kapazitaet?'Alle Bauplätze belegt':
   lokal.filter(q=>q.art===art).length>=limit?'Limit erreicht · '+limit+' × '+angebot.name:''
  if(sperre)return {sperre,teil}
  preis=neupreis(h,angebot);text=angebot.name
 }
 if(!alt||versetzen||drehen){
  if(!alt||versetzen){
   if(teil.y===hqHoehe&&(Math.hypot(Math.abs(teil.x)-8.6,Math.abs(teil.z-7)-7.68)<1.15||
     Math.hypot(teil.x+4.72,teil.z+1.75)<1.15))return {teil,sperre:'Turmzugang freihalten'}
   if((teil.y===0||teil.y===hqHoehe)&&Math.hypot(Math.abs(teil.x)-2.7,teil.z-14.75)<1.55)return {teil,sperre:'Aufzug und Leiter freihalten'}
   if(teil.y===hqHoehe&&(Math.hypot(teil.x-4.4,teil.z-12)<1||Math.hypot(teil.x+4.65,teil.z-2)<1.35))return {teil,sperre:'Zugang zum Dachdeck freihalten'}
  }
  const sperre=grund(teil,alt?bauten.filter(b=>b!==alt):bauten,h)
  if(sperre)return {teil,sperre}
 }
 if(module82[teil.art].höhe&&!['verkauf','abbau'].includes(art)&&Math.abs(s.p.y-teil.y)<1.8&&dist(s.p,teil)<1.65)return {teil,sperre:'Eigenen Standort freihalten'}
 return {teil,alt,text,preis,sperre:preis>h.geld?'Es fehlen '+credits(preis-h.geld):''}
}
export function richtung(a=0){
 const r=Math.round(angle(a)*2/Math.PI)
 return (Math.abs(r)===2?2:r)*Math.PI/2
}
export function bauen(s,art,p,ursprung=null){
 const {teil,alt,text,preis,sperre}=bauplan(s,art,p,ursprung)
 if(sperre||art==='versetzen'&&!ursprung)return false
 const h=s.hof,v=h.versorgung
 if(preis&&!buche(h,-preis,text,preis<0?'verkauf':'abwehr',null,teil.revier85))return false
 if(art==='abbau'||art==='verkauf')v.bauten.splice(v.bauten.indexOf(teil),1)
 else if(art==='service')teil.rest=vorrat86(teil)
 else if(alt)Object.assign(alt,teil)
 else (v.bauten??=[]).push(teil)
 h.bauNr=(h.bauNr||0)+1
 h.montage83={teil:alt||teil,ab:h.zeit}
 deckungNeu(h)
 return true
}
