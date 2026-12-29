// Kosten, Grundriss und Sicherheitsabstände für die Einsatzkarte, das
// Hologramm und den geladenen Pausenstand kommen aus derselben Prüfung.
import {hqEtagen,hqHoehe,hofBoden,stationen} from './werkhof-plan.js'
import {buche,credits} from './werkhof-kasse.js'
import {posten84,neupreis} from './werkhof-posten84.js'
import {posten85,aktiv85} from './werkhof-posten85.js'
import {sperren84,hoch85,schrank85,pult85} from './werkhof-hqbau84.js'
import {bezirke84,revier85,raster85,kapazitaet85,anzahl85} from './werkhof-felder85.js'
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
 {name:'Festungskomplex',hp:15000,preis:25000,info:'Vier Ecktürme, Kommandoschutz, zweites Deck und verbesserte Reserve.'}
]
export const hqStufe=h=>Math.max(1,stufen83.filter(q=>q.hp<=h.maxHp).length)
export const bauLimit=12
export const platzLimit=h=>h.maxHp>=15000?36:h.maxHp>=10000?30:bauLimit+2*(hqStufe(h)-1)
const maximal=(h,art)=>art==='wache'?3+Math.floor((hqStufe(h)-1)/2):module82[art].limit??platzLimit(h)
export const module82={
 draht:{name:'Stacheldraht',zeichen:'S',preis:165,radius:1.7,vorrat:24,einheit:'s',
  info:'Bremst Fusstrupps um 60 % für insgesamt 24 Sekunden Kontakt.'},
 sensor:{name:'Blitzsensor',zeichen:'B',preis:310,radius:5,vorrat:6,einheit:'Blitze',
  info:'Blendet sichtbare Eindringlinge auf der Etage. Meldet die Position.'},
 wache:{name:'Dreibein-MG',zeichen:'M',preis:640,radius:17,vorrat:36,einheit:'Schuss',
  info:'Automatische Rundumverteidigung mit freier Schusslinie.'},
 sack:{name:'Sandsackwand',zeichen:'D',preis:150,radius:1.1,vorrat:85,einheit:'Halt',höhe:.92,
  info:'Niedrige Deckung, über die du im Stehen feuern kannst. Angreifer tragen die Säcke ab.'},
 stahl:{name:'Stahlbarriere',zeichen:'P',preis:250,radius:1.1,vorrat:180,einheit:'Halt',höhe:1.65,
  info:'Hoher ballistischer Schutz. Hält Gegner bis zum Durchbruch auf.'},
 kamera:{name:'Überwachungskamera',zeichen:'K',preis:350,radius:38,vorrat:90,einheit:'Scans',
  info:'Markiert sichtbare Ziele im 120°-Sektor auf der Karte. Verbraucht nur bei Sichtkontakt Energie.'},
 licht:{name:'Suchscheinwerfer',zeichen:'L',preis:400,radius:30,vorrat:75,einheit:'Impulse',
  info:'Verfolgt und blendet nachts sichtbare Gegner im vorderen Halbkreis.'},
 munition:{name:'Munitionskiste',zeichen:'A',preis:450,radius:2,vorrat:6,einheit:'Pakete',
  info:'Gibt in der Welle alle drei Sekunden bis zu ein Magazin der gewählten Sorte aus.'},
 melder:{name:'Bewegungsmelder',zeichen:'R',preis:500,radius:14,vorrat:40,einheit:'Signale',
  info:'Meldet Bewegungen auf der eigenen Etage auch hinter Wänden.'},
 sani:{name:'Sanitätsstation',zeichen:'+',preis:750,radius:2.6,vorrat:100,einheit:'HP',
  info:'Heilt in der Welle je 10 Gesundheit pro Sekunde in Reichweite.'},
 mg:{name:'Schweres MG',zeichen:'H',preis:1200,radius:130,vorrat:150,einheit:'Schuss',limit:3,
  info:'Manuell bedienen. Mit F einsteigen, zielen und schiessen. Erneut F zum Verlassen.'},
 granat:{name:'Automatischer Granatwerfer',zeichen:'G',preis:1800,radius:34,vorrat:12,einheit:'Granaten',limit:2,
  info:'Bekämpft sichtbare Bodentrupps ab sieben Metern. Vier Meter Explosionsradius.'},
 generator:{name:'Feldgenerator',zeichen:'E',preis:2000,radius:1,vorrat:150,einheit:'s',limit:2,
  info:'Speist die Beleuchtung und elektrische Posten bei Stromausfall. Zwei Generatoren laufen nacheinander.'},
 flak:{name:'Flugabwehrgeschütz',zeichen:'F',preis:2500,radius:90,vorrat:40,einheit:'Schuss',limit:2,
  info:'Sichert den Luftraum gegen Helikopter und abspringende Trupps. Auf dem Dach besonders wirksam.'},
 ...posten84,...posten85
}
const grundriss={hof:{wagen:[]},damage:{}}
const eben=(x,y,z)=>Math.abs(hofBoden(x,z,y)-y)<.01
const winkel=(a,max)=>Number.isFinite(a)&&Math.abs(a)<=max
const ort=(x,y,z)=>hqEtagen.includes(y)&&Number.isInteger(x)&&Number.isInteger(z)&&Math.abs(x)<=30&&
 Math.abs(z-7)<=25&&(!y||(y===hqHoehe?Math.abs(x)<=12&&z>=-3&&z<=17:Math.abs(x)<=8&&z>=1&&z<=13))
function schliessweg(p){
 const r=module82[p.art]?.höhe?1.02:.46
 if(module82[p.art]?.höhe&&(hoch85.some(b=>p.y===b.unten.y&&dist(p,b.unten)<1.47)||
    p.y===0&&dist(p,schrank85)<1.9||pult85.some(q=>q.y===p.y&&dist(q,p)<1.45)))return true
 return sperren84.some(t=>p.y===t.y&&Math.abs(t.x-p.x)<r+t.w/2&&Math.abs(t.z-p.z)<r+t.d/2)
}
function grund(p,bauten){
 const {x,y,z,art}=p
 const id=revier85(p)
 if(!ort(x,y,z)&&id===undefined)return 'Ausserhalb des Baufelds'
 if(id!==p.revier85)return 'Falscher Bezirk'
 if(id!==undefined&&!raster85(p,bezirke84[id]))return 'Relais und Fahrwege freihalten'
 if(schliessweg(p))return 'Schliessbereich freihalten'
 if(y===hqHoehe&&Object.values(stationen).some(q=>dist(q,p)<2.35))return 'Station freihalten'
 if(y===0&&[[0,1],[-8,7],[8,7],[0,-1.6],[-10.6,7],[10.6,7]].some(([u,v])=>Math.hypot(x-u,z-v)<1.3))return 'Türschutz freihalten'
 const deckung=module82[art].höhe
 if(deckung&&y===hqHoehe&&Math.hypot(x+5.18,z-2.32)<1.7)return 'Startposition freihalten'
 const r=art==='draht'||art==='zaun'||deckung?1.02:['generator','flak','mg','turm','flamme','rakete','foerderer','flutlicht','abfang','moerser','minigun','schrot','praezision','werkstatt','radar','loescher'].includes(art)?.67:.46
 if(!stand(grundriss,x,y,z,r,deckung||1.5))return 'Kein freier Platz'
 for(const dx of [-r,r])for(const dz of [-r,r])if(!eben(x+dx,y,z+dz))return 'Treppen und Kanten freihalten'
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
export function torplaetze85(v){
 const liste=v?.bauten
 if(!Array.isArray(liste)||liste.length>26||liste.some(b=>!b||!ort(b.x,b.y,b.z)||!Object.hasOwn(module82,b.art)))return
 for(const b of liste){
  if(!schliessweg(b))continue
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
 if(!Array.isArray(bauten)||bauten.length>platzLimit(h)+32||bauten.some(p=>!p||typeof p.art!=='string'))return false
 if(anzahl85(v)>platzLimit(h)||bezirke84.some(r=>anzahl85(v,r.id)>kapazitaet85(v,r.id)))return false
 return bauten.every(p=>{
  if(!Object.hasOwn(module82,p.art)||bauten.filter(q=>q.revier85===p.revier85&&q.art===p.art).length>maximal(h,p.art))return false
  const m=module82[p.art]
  return !(m.ab>hqStufe(h))&&(p.depot84===undefined||p.depot84===true)&&
   (p.offen84===undefined||p.art==='schiebetor'&&typeof p.offen84==='boolean')&&
   Number.isFinite(p.rest)&&p.rest>=0&&p.rest<=m.vorrat&&
   (p.art==='draht'||p.art==='generator'||m.höhe||Number.isInteger(p.rest))&&
   Number.isFinite(p.zeit)&&p.zeit>=0&&p.zeit<=5&&winkel(p.yaw,Math.PI)&&winkel(p.pitch,Math.PI/2)&&
   (p.ausBis83===undefined||winkel(p.ausBis83,1e10)&&p.ausBis83>=0)&&
   (p.grundwinkel===undefined||[0,Math.PI/2,Math.PI,-Math.PI/2].includes(p.grundwinkel))&&!grund(p,bauten)
 })
}

export function deckungNeu(h){
 h.deckung83=[]
 for(const b of h.versorgung.bauten||[]){
  const höhe=module82[b.art].höhe
  if(!höhe||!b.rest||b.offen84||!aktiv85(h,b))continue
  const quer=Math.abs(b.grundwinkel)===Math.PI/2
  const w=quer?.27:1,d=quer?1:.27
  h.deckung83.push({kind:'hof',mat:['sack','beton','hesco'].includes(b.art)?'concrete':'metal',b,
   left:b.x-w,right:b.x+w,back:b.z-d,front:b.z+d,low:b.y,high:b.y+höhe})
 }
}
export const bauPause=s=>(s.mode==='paused'||s.mode==='play'&&!!s.hof?.ego83)&&s.p.hp>0&&s.hof?.hp>0&&
 !s.hof.shop&&!s.hof.luft&&!s.hof.mg83&&['vorbereitung','pause'].includes(s.hof.phase)
export const anPosten=(bauten,p)=>p&&bauten.find(q=>q.y===p.y&&dist(q,p)<1.15)
export const preisService=b=>{
 const m=module82[b.art]
 return Math.ceil(m.preis*.45*(1-b.rest/m.vorrat))
}
export function preisAlle(v,h){
 const gurt=Object.values(v.posten).reduce((n,q)=>n+(q.geschütz?4*(60-q.schuss):0),0)
 return (v.bauten||[]).reduce((n,b)=>n+(!h||aktiv85(h,b)?preisService(b):0),gurt)
}
export function alleAuffüllen(h){
 for(const q of Object.values(h.versorgung.posten))if(q.geschütz)q.schuss=60
 for(const b of h.versorgung.bauten||[])if(aktiv85(h,b))b.rest=module82[b.art].vorrat
 deckungNeu(h)
}
export function bauplan(s,art,p,ursprung=null){
 const h=s.hof,bauten=h.versorgung.bauten||[]
 if(!bauPause(s))return {sperre:'Nur in der Baupause am Boden'}
 if(!p)return {sperre:'Punkt auf der Karte wählen'}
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
  const {name,vorrat}=module82[alt.art]
  const wert=neupreis({rabatt84:alt.depot84},module82[alt.art])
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
  const yaw=richtung(p.yaw)
  teil={x:p.x,y:p.y,z:p.z,art,rest:angebot.vorrat,zeit:0,yaw,pitch:0,grundwinkel:yaw}
  const limit=maximal(h,art)
  if(id!==undefined)teil.revier85=id
  if(h.rabatt84)teil.depot84=true
  const sperre=angebot.ab>hqStufe(h)?'Ab HQ-Stufe '+angebot.ab:
   art==='generator'&&h.maxHp>=3000&&!h.netzDefekt84&&!h.plan?.totalausfall85?'Notstrom des HQ bereits aktiv':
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
  const sperre=grund(teil,alt?bauten.filter(b=>b!==alt):bauten)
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
 if(preis&&!buche(h,-preis,text,preis<0?'verkauf':'abwehr'))return false
 if(art==='abbau'||art==='verkauf')v.bauten.splice(v.bauten.indexOf(teil),1)
 else if(art==='service')teil.rest=module82[teil.art].vorrat
 else if(alt)Object.assign(alt,teil)
 else (v.bauten??=[]).push(teil)
 h.bauNr=(h.bauNr||0)+1
 h.montage83={teil:alt||teil,ab:h.zeit}
 deckungNeu(h)
 return true
}
