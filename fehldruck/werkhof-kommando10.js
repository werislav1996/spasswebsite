import {hauptstufen,rang10,bezirksrang} from './werkhof-stufen10.js'
import {bauPause,deckungNeu,module82,hqStufe,gueltigeBasis} from './werkhof-basis82.js'
import {bezirke84,imBesitz,ausbau86} from './werkhof-felder85.js'
import {geschuetz86,vorrat86} from './werkhof-posten86.js'
import {aktiv85} from './werkhof-posten85.js'
import {neupreis} from './werkhof-posten84.js'
import {buche} from './werkhof-kasse.js'
import {sound} from './space.js'

// Pro Rolle eine Einstiegswahl. Die übrigen Baupläne erscheinen unter dem
// passenden Modell und bleiben auch für alte Stellungen direkt erreichbar.
export const katalog10={
 Dach:{tacker:['aktenwolf'],aktenwolf:['rotation'],durchschlag:['feierabend'],kleister:[],rotation:[],kurzschluss:[],feierabend:[]},
 Boden:{wache:['mg','fern','turm','nest','bunker'],schrot:['flamme','minigun','zwilling','m2paar','m134paar'],
  praezision:['kanone','mk30','bofors','vulcan','oerlikon'],granat:['salve','mk19','ags30'],rakete:['panzerabwehr'],
  jeep:['schuetzenpanzer','stryker','bradley','abrams','leopard']},
 Flugabwehr:{flak:['gepard','flakmobil'],abfang:['stinger','abfangrampe','nasams','iris','patriot'],ciws:['phalanx']},
 Artillerie:{moerser:[],l118:['m777'],m109:['caesar']},
 Sperren:{sack:['stahl','beton','hesco','mauer'],draht:['zaun','panzerigel','graben','schuetzengraben'],schiebetor:['poller','festungstor','schleuse','drehbruecke','schutzwand'],claymore:[]},
 Versorgung:{munition:['foerderer','kurier','depot'],sani:['mobil','lazarett','unterstand'],generator:['umspann'],werkstatt:['reparatur','loescher','flickdrohne','garage','fahrzeugdepot','kran']},
 Spezial:{sensor:['melder','kamera','licht','flutlicht','beobachter','radar','luftradar','wachtturm'],koeder:['rauch','stoerer'],kommando:['kaserne','funkbus','drohnenhangar']}
}
export const gruppen10=Object.values(katalog10).flatMap(g=>Object.entries(g))
export const varianten10=id=>gruppen10.find(([k])=>k===id)?.[1]||[]
export const rolle10=id=>gruppen10.find(([k])=>k===id)?.[0]||gruppen10.find(([,a])=>a.includes(id))?.[0]
// Neben der Basisform können bestehende Lafetten direkt zum nächsten
// Kaliber wechseln. Die Typprüfung unten bleibt für jeden Ort verbindlich.
const nachfolger={kanone:'mk30',mk30:'bofors',m2paar:'m134paar',m134paar:'vulcan',vulcan:'oerlikon',schuetzenpanzer:'bradley',stinger:'nasams',nasams:'patriot'}
export function quellen10(h,art){
 return [...new Set(h.versorgung.bauten.map(b=>b.art))].filter(id=>nachfolger[id]===art||varianten10(id).includes(art))
}
export function ausbau10(h,id){
 if(id===4){
  const ziel=hauptstufen[rang10(h)]
  if(!ziel)return
  // Bereits gekaufte Zwischenstufen anteilig anrechnen.
  const vorher=hauptstufen[rang10(h)-1]
  const preis=Math.ceil(ziel.preis*(ziel.hp-h.maxHp)/(ziel.hp-vorher.hp))
  return {ziel,preis}
 }
 if(!bezirke84[id])return
 const alt=ausbau86(h.versorgung,id),rang=bezirksrang(alt)
 if(rang===3)return
 const ziel=rang===1?4:10,preis=(ziel-alt)*(rang===1?1200:4200)
 return {ziel,preis}
}
export function erweitern10(s,id,emit){
 const h=s.hof,v=h.versorgung,angebot=ausbau10(h,id)
 if(!angebot||!bauPause(s)||id!==4&&!imBesitz(h,bezirke84[id]))return false
 const {preis,ziel}=angebot
 if(!buche(h,-preis,id===4?ziel.name:bezirke84[id].name+' · Ausbau','ausbau',null,id))return false
 if(id===4){
  h.hp+=ziel.hp-h.maxHp;h.maxHp=ziel.hp
 }else{
  v.fest86??=bezirke84.map(r=>ausbau86(v,r.id))
  v.fest86[id]=ziel;v.erweitert85=(v.erweitert85||0)|1<<id
  h.feldbau86={id,ab:h.zeit}
 }
 h.bauNr=(h.bauNr||0)+1
 sound(emit,'hofAusbau86')
 return true
}

// Alle Exemplare gemeinsam oder keines. Bestand und Fehlmengen werden
// proportional übernommen. Ein Umbau darf weder Gratis-Munition erzeugen
// noch am falschen Standort eine gesperrte Bauform einschleusen.
export function umrüsten10(s,von,art,emit){
 const h=s.hof,v=h.versorgung,m=module82[art]
 if(!m||!bauPause(s)||!quellen10(h,art).includes(von)||m.ab>hqStufe(h))return
 const alt=v.bauten.filter(b=>b.art===von)
 if(!alt.length||alt.some(b=>!aktiv85(h,b)||m.höhe&&Math.abs(s.p.y-b.y)<1.8&&Math.hypot(s.p.x-b.x,s.p.z-b.z)<1.65))return
 const preis=alt.length*Math.max(100,neupreis(h,m)-Math.floor(module82[von].preis*.45))
 const stufe=v.modellstufen?.[art]||1
 const bauten=v.bauten.map(b=>{
  if(b.art!==von)return b
  const q={...b,art,stufe86:stufe,zeit:0}
  delete q.prio86;delete q.offen84
  q.rest=Math.floor(vorrat86(q)*b.rest/vorrat86(b))
  return q
 })
 if(!gueltigeBasis({...v,bauten},h.maxHp))return
 if(!emit)return {preis,n:alt.length}
 if(!buche(h,-preis,m.name+' · '+alt.length+' Umbauten','abwehr'))return
 v.bauten=bauten;h.bauNr=(h.bauNr||0)+1
 deckungNeu(h);sound(emit,'hofStufe86')
 return true
}
export function empfehlung10(h){
 const liste=h.versorgung.bauten.filter(b=>aktiv85(h,b)&&geschuetz86.has(b.art))
 const leer=liste.filter(b=>!b.rest).length+Object.values(h.versorgung.posten).filter(q=>q.geschütz&&!q.schuss).length
 if(leer)return ['Service',leer+' Geschütz'+(leer>1?'e sind':' ist')+' leer. Vor dem Angriff auffüllen.']
 const pflicht=h.plan?.pflicht||[]
 if(pflicht.some(k=>/heli|drohne|fallschirm|luft/.test(k))&&!liste.some(b=>module82[b.art].luft||['flak','abfang','ciws'].includes(b.art)))
  return ['flak','Luftziele im Anflug. Flugabwehr mit freier Sicht aufstellen.']
 if(pflicht.some(k=>['tank','apc'].includes(k))&&!liste.some(b=>['rakete','kurzschluss','durchschlag','panzerabwehr'].includes(b.art)))
  return ['rakete','Gepanzerte Fahrzeuge erwartet. Die Zufahrt mit Raketen sichern.']
 if(!liste.length)return ['tacker','Erste Verteidigung aufbauen. Das M240B feuert vom Dach automatisch.']
 if(h.hp<h.maxHp*.65)return ['HQ','HQ beschädigt. Den Kern vor dem nächsten Angriff reparieren.']
 return [liste[0].art,'Mehr Feuerkraft. Ein Modellupgrade gilt auch für alle späteren Käufe.']
}
