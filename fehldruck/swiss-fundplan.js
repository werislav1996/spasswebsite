import {indexiere} from './swiss-karte.js'
import {profil} from './swiss-profil.js'
import {thunerFund} from './swiss-thun-funde.js'
import {luzernerFund} from './swiss-luzern-funde.js'
// Je Mission Depots auf gemeinsamen Wegen oder pro Abzweig. Danach je Zeile nach
// Priorität die fünf optionalen Orte für Gesundheit, Schutz und Munition.
const orte=[
 null, // Zürich legt jeden Bestand auf eine eigene Auflage im Bauplan.
 [['Wartung','Standplatz'],
  ['Abflughalle','Werkstatt','Personalkontrolle','Pausenraum Crew','Hangarwerkstatt'],
  ['Schalter','Ankunftshalle','Frachthangar','Geräteausgabe','Gepäckzüge'],
  ['Personalkontrolle','Zwischenlager','Hangarwerkstatt','Motorenprüfung','Abflughalle']],
 [['Parkfelder','Gastraum'],
  ['Servicehalle','Küche','Werkhof','WC','Windfang'],
  ['Lieferhof','Werkhof','Servicehalle','Reifendienst','Lieferflur'],
  ['Lieferhof','Werkhof','Schichtbüro','Ersatzteillager','Servicehalle'],
  (m,raum,typ)=>m.hofFunde[raum+'/'+typ]],
 [['Waldtor','Dachflur'],
  ['Familienbad','Wohnküche','Waschraum','Bootshaus','Entrée'],
  ['Pförtnerloge','Gästeplatz','Doppelgarage','Requisite','Galerie'],
  ['Doppelgarage','Pförtnerloge','Seitengang','Bootshaus','Bibliothek']],
 [['Kornmarkt','Brückenbogen','Hallenstiege'],
  ['Bootssteg','Brückenkopf','Zollhalle','Konditorei','Alte Markthalle'],
  ['Alte Markthalle','Brückenkopf','Kaiweg','Materialraum','Kehrplatz'],
  ['Bäckergasse','Alte Markthalle','Zollhalle','Abschlepphof','Brückenkopf'],
  luzernerFund],
 [['Flughalle','Aussentor'],
  ['Werkbank','Flugstand','Kaimauer','Umkleide','Hallensteg'],
  ['Stegaufgang','Kaimauer','Kranstand','Schichtbüro','Hoftor'],
  ['Boot auf Böcken','Werkzeugraum','Kranstand','Segelmacherei','Werkbank']],
 [['Alte Strasse','Wendeplatz'],
  ['Strassengalerie','Bauhof','Mittelpodest','Bauhütte','Brückenansatz'],
  ['Bauhof','Oberer Lauf','Obere Galerie','Pförtnerhaus','Strassengalerie'],
  ['Materiallager','Strassengalerie','Steinbrücke','Werkbude','Obere Galerie']],
 [['Kantine','Schaltgang'],
  ['Schlaftrakt','Pumpenraum','Unterkunft','Sanität','Maschinensaal'],
  ['Prüfstand','Werkstatt','Schaltnische','Schichtzimmer','Kabelgang'],
  ['Druckschleuse','Materialgang','Maschinensaal','Schichtausgabe','Kabelgang'],
  (m,raum,typ)=>m.reduitFunde[raum+'/'+typ]],
 [['Talstation','Empfang'],
  ['Skiverleih','Gasthaus','Hotelbar','Bergrettung','Bergstation'],
  ['Bergstation','Hotelbar','Dachtreppe','Garderobe','Skiverleih'],
  ['Gasthaus','Dachgarten','Dachtreppe','Skikeller','Bergstation'],
  (m,raum,typ)=>m.oberalpFunde[m.id+'/'+raum+'/'+typ]],
 [['Westhangar','Nordhalle'],
  ['Wetterhütte','Werkbucht','Waschraum','Ruheraum','Verbindungsgang'],
  ['Spinde','Tankhof','Begleitgarage','Hofbus','Werkbucht'],
  ['Werkbucht','Tankhof','Spinde','Begleitgarage','Leiterhaus'],
  (m,raum,typ)=>m.schattenriedFunde[raum+'/'+typ]],
 [['Personalgang','Kulissenbau','Montage'],
  ['Umkleide','Pausenraum','Requisite','Portierloge','Reifentreppe'],
  ['Umkleide','Requisite','Glasdach','Fundus','Prüfstand'],
  ['Werkzeug','Pausenraum','Glasdach','Malersaal','Reifentreppe'],thunerFund],
 [['Passage','Bühne','Hofeingang'],
  ['Café','Setzerei','Publikumsfoyer','Maske','Dachatelier'],
  ['Pförtnerraum','Innenhof','Kulissen','Schaltraum','Rang'],
  ['Dachatelier','Zeitungsbüro','Kulissen','Presselounge','Rang'],
  (m,raum,typ)=>m.bernAblagen.get(raum+'/'+typ).ort]
]

// Abstände von den Raumankern in Metern. Die Fahrzeuge in Werkhof,
// Begleitgarage und Aussentor belegen die Mitte der jeweiligen Stellfläche.
const abstand={
 Werkhof:[[-1.05,3.6],[0,3.6],[1.05,3.6]],Abschlepphof:[[5.2,1]],
 Aussentor:[[-3.1,-.96],[-3.1,0],[-3.1,.96]],Begleitgarage:[[3.5,0],[3.5,1]],Hofbus:[[-3.4,0]],
 WC:[[.74,.74]],Dachflur:[[.97,.4],[.74,-.74],[-.4,-.97]],Familienbad:[[1.05,0]],'4.Requisite':[[.97,.4]],
 Stegaufgang:[[-.4,-.97]],'Alte Strasse':[[-.4,-.97],[-1.18,-.49],[0,-1.95]],Materiallager:[[.4,.97]],
 Mittelpodest:[[-.4,-.97]],Kulissen:[[0,1.05],[-1.05,0]],
 Verbindungsgang:[[.97,.4]],Spinde:[[.97,.4],[.74,-.74]]
}
const standard=[[0,1.05],[.97,.4],[.74,-.74]]
const arten={
 hp:['verband','verband','set','station','verband'],
 armor:['platte','platte','ersatz','weste','platte'],
 ammo:['klein','klein','mittel','mittel','klein']
}
const planCache=new WeakMap()
import {adlerFunde} from './swiss-adlerauge-funde.js'
function depotsUndExtras(m){
 if(m.n===13)return adlerFunde(m)
 const [depots,...extras]=orte[m.n-1],belegt=new Map(),alle=[]
 function setze(raum,typ,art,rang=0){
  const {x,y,z,phase}=m.nodes[raum],index=belegt.get(raum)||0
  const [dx,dz]=(abstand[m.n+'.'+raum]||abstand[raum]||standard)[index]
  belegt.set(raum,index+1)
  alle.push(Object.freeze({id:m.id+'/'+raum+'/'+typ,raum,typ,art,rang,phase,x:x+dx,y,z:z+dz,
   ...extras[3]?.(m,raum,typ)}))
 }
 for(const [i,raum] of depots.entries()){
  setze(raum,'hp',i?'koffer':'set')
  setze(raum,'armor',i?'weste':'ersatz')
  setze(raum,'ammo',i?'gross':'mittel')
 }
 for(const [i,typ] of Object.keys(arten).entries())
  extras[i].forEach((raum,j)=>setze(raum,typ,arten[typ][j],j+1))
 if(m.n===2)for(const [i,f] of alle.entries())alle[i]=Object.freeze({...f,...m.klotenFunde[f.id]})
 if(m.n===4)for(const [i,f] of alle.entries())alle[i]=Object.freeze({...f,...m.meggenFunde[f.id]})
 // In der Schöllenen bleiben die IDs und das Budget der alten Depots erhalten.
 if(m.n===7)return alle.map(f=>Object.freeze({...f,...m.bergablagen.get(f.id).ort}))
 return alle
}
function bauen(m){
 const alle=m.n===1?m.ablagen.map(a=>a.f).filter(f=>f.typ!=='waffe'):depotsUndExtras(m)
 // In 06 ändern die Ablagen nur die Lage. ID, Rang und Art bleiben erhalten.
 if(m.n===6)for(const [i,f] of alle.entries())alle[i]=Object.freeze({...f,...m.werftAblagen.get(f.id).ort})
 const proStufe=new Map()
 for(const difficulty of ['easy','normal','hard']){
  const anzahl=Math.round(profil({difficulty}).orte*4)
  const funde=Object.freeze(alle.filter(f=>f.rang<=anzahl))
  proStufe.set(difficulty,{funde,nah:indexiere(funde,f=>[f.x-2.46,f.x+2.46,f.z-2.46,f.z+2.46],6)})
 }
 return proStufe
}
// Der Cache enthält ausschliesslich unveränderliche Ortsdaten. Alle
// einlösbaren Bestände und Zähler gehören dem jeweiligen Spielstand.
export function fundplan(m,difficulty='normal'){
 if(!planCache.has(m))planCache.set(m,bauen(m))
 return planCache.get(m).get(difficulty)
}
