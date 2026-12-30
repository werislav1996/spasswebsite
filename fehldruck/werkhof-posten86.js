import {posten88} from './werkhof-posten88.js'
// Kauf, Lager, Bauprüfung und Simulation greifen auf dieselben Daten zu.
import {dachtypen} from './werkhof-dach.js'
import {etagen87} from './werkhof-hqbau84.js'
import {posten87} from './werkhof-posten87.js'
import {posten82} from './werkhof-posten82.js'
import {posten84} from './werkhof-posten84.js'
import {posten85} from './werkhof-posten85.js'

export const posten86={
 poller:{name:'Ausfahrbare Strassenblockade',kurz:'Strassensperre',zeichen:'p',preis:850,radius:1.1,vorrat:420,einheit:'Halt',höhe:1.22,
  info:'Drei versenkbare Sperrpoller stoppen auch Kolonnen. Mit F umschalten.'},
 nest:{name:'Gepanzerte Schützenstellung',kurz:'Schützennest',zeichen:'n',preis:1800,radius:32,vorrat:390,einheit:'Halt',höhe:1.15,takt:.34,limit:4,
  info:'Niedrige Scharte mit automatischem MG im vorderen 120°-Sektor. Jeder Schuss kostet einen Punkt Halt. Eigenstrom.'},
 mauer:{name:'Modulare Betonmauer',kurz:'Betonmauer',zeichen:'m',preis:750,radius:1.1,vorrat:650,einheit:'Halt',höhe:2.26,
  info:'Drei massive Wandelemente. Blockiert Sicht und Geschosse, zeigt Schäden an den Betonplatten.'},
 festungstor:{name:'Schweres Festungstor',kurz:'Festungstor',zeichen:'t',preis:2400,radius:1.1,vorrat:920,einheit:'Halt',höhe:2.37,limit:5,
  info:'Doppelter Stahlverschluss mit Handbetrieb. Mit F entriegeln oder schliessen. Der Durchgang muss frei sein.'},
 zwilling:{name:'Automatische Zwillingslafette',kurz:'Zwillingslafette',zeichen:'z',preis:5500,radius:62,vorrat:380,einheit:'Schuss',takt:.1,limit:3,ab:8,strom:true,
  info:'Feuert abwechselnd aus beiden Läufen auf Fusstrupps und Fahrzeuge. Zielwahl Luft schaltet auch Flugziele frei. Kühlpause nach 20 Schüssen. Benötigt Strom.'},
 kanone:{name:'Schwerer 20-mm-Geschützturm',kurz:'20-mm-Turm',zeichen:'k',preis:7500,radius:95,vorrat:125,einheit:'Granaten',takt:.28,limit:2,ab:11,strom:true,
  info:'Bekämpft Fahrzeuge und schwere Trupps ab 9 m. Zielwahl Luft schaltet auch Flugziele frei. Schwere Treffer wirken im Umkreis von 2,4 m. Benötigt Strom.'},
 salve:{name:'Automatischer Granatwerferturm',kurz:'Granatturm',zeichen:'g',preis:4800,radius:50,vorrat:36,einheit:'Granaten',takt:2.4,limit:3,ab:8,strom:true,
  info:'Dreiersalve gegen Gruppen ab 10 m. Die Flugbahn muss über der Stellung frei sein. Benötigt Strom.'},
 panzerabwehr:{name:'Panzerabwehr-Lenkwaffenturm',kurz:'Panzerabwehr',zeichen:'a',preis:6500,radius:116,vorrat:12,einheit:'Raketen',takt:3.2,limit:2,ab:11,strom:true,
  info:'Lenkt schwere Raketen auf Bodenfahrzeuge ab 12 m. Bevorzugt Panzer. Benötigt Strom.'},
 ciws:{name:'Nahbereichs-Flugabwehrsystem',kurz:'Flugabwehr',zeichen:'c',preis:8500,radius:84,vorrat:640,einheit:'Schuss',takt:.066,limit:2,ab:11,strom:true,
  info:'Rotationskanone gegen Drohnen, Helikopter und Fallschirmjäger. Kühlpause nach 30 Schüssen. Benötigt Strom.'},
 flickdrohne:{name:'Reparaturdrohnenstation',kurz:'Reparaturbasis',zeichen:'r',preis:3500,radius:31,vorrat:22,einheit:'Flüge',takt:3.7,limit:3,strom:true,
  info:'Entstört und repariert erreichbare Deckungen um 135 Halt, auch über mehrere Ebenen. Benötigt Strom.'},
 kurier:{name:'Munitionsdrohnenstation',kurz:'Munitionsdrohne',zeichen:'u',preis:3200,radius:34,vorrat:24,einheit:'Flüge',takt:3.4,limit:3,strom:true,
  info:'Fliegt erreichbare Geschütze an. Füllt ein Viertel der Kapazität auf, zuerst beim leersten Posten. Benötigt Strom.'},
 stoerer:{name:'Elektronischer Störsender',kurz:'Störsender',zeichen:'s',preis:2800,radius:30,vorrat:32,einheit:'Impulse',takt:2.6,limit:3,strom:true,
  info:'Unterbricht Drohnen, Zielmarkierer und elektronische Störtrupps im Umkreis. Benötigt Strom.'},
 rauch:{name:'Automatische Rauchschutzanlage',kurz:'Rauchschutz',zeichen:'w',preis:1500,radius:22,vorrat:8,einheit:'Kartuschen',takt:4.8,limit:3,
  info:'Legt zwischen einem sichtbaren Fernschützen und dem eigenen Standort eine Rauchwand. Auch eigene Sichtlinien sind betroffen.'},
 mobil:{name:'Mobile Sanitätsstation',kurz:'Sanitätswagen',zeichen:'h',preis:2200,radius:10,vorrat:24,einheit:'Behandlungen',takt:2,limit:3,
  info:'Versorgt dich bei Sichtkontakt mit bis zu 16 Gesundheit und 6 Panzerung je Behandlung. Eigenstrom.'},
 fern:{name:'Ferngesteuerter Geschützturm',kurz:'Fernturm',zeichen:'f',preis:4500,radius:160,vorrat:230,einheit:'Schuss',takt:.112,limit:4,ab:8,strom:true,
  info:'Bediene ihn in der Welle vor Ort mit F oder per Leitstelle. F beendet die Verbindung. Dein Körper bleibt am Ausgangsort. Benötigt Strom.'},
 kommando:{name:'Gepanzerter Kommandobunker',kurz:'Kommandobunker',zeichen:'b',preis:9000,radius:29,vorrat:1350,einheit:'Halt',höhe:1.94,takt:2.4,limit:1,ab:12,
  info:'Gepanzerter Beobachtungsstand mit eigener Stromversorgung. Markiert Ziele und beschleunigt die Abwehr im Umkreis um 20 %.'}
}

const alle={...posten82,...posten84,...posten85,...posten86,...posten87,...posten88,...dachtypen}
export const tor86=b=>b?.art==='schiebetor'||b?.art==='poller'||b?.art==='festungstor'||b?.art==='schleuse'||b?.art==='drehbruecke'||b?.art==='schutzwand'
export const grad86=b=>(b.stufe86||1)-1
export function vorrat86(b){
 const m=alle[b.art],n=grad86(b)
 return m.vorrat+n*Math.ceil(m.vorrat*(m.höhe?.32:.25))
}
export function upgradePreis86(b){
 const n=grad86(b)
 return n>=5?0:Math.ceil(alle[b.art].preis*(5+n*3)/10)
}
export const geschuetz86=new Set([...Object.keys(alle).filter(k=>alle[k].schaden),'wache','mg','flak','granat','turm','rakete','flamme','schrot','praezision','minigun','moerser','abfang','zwilling','kanone','salve','panzerabwehr','ciws','fern'])
export const nachfuehren86=new Set([...geschuetz86,'nest','bunker','licht','beobachter','kamera','koeder','rauch']
 .filter(art=>art!=='mg'&&art!=='fern'))
const spezial=new Set(['operator','sprenger','elektroniker','kommandeur','mechaniker','rueckeroberer','beobachter','techniker','stoersender','flak','drohne','pionier','ausguck','sniper'])
// Ein ausgewählter Vorrang sortiert nur unter Zielen, die dieses Modul
// wirklich erreichen kann. Der Abstand löst jeden Gleichstand auf.
export function rang86(b,e,d,normal=d){
 switch(b.prio86){
  case 'nah':return d
  case 'stark':return d-(e.hp||0)*200
  case 'spezial':return d-(e.auftrag||e.kind==='boss'||spezial.has(e.typ)||e.typ==='tank'||e.typ==='apc'?200:0)
  case 'luft':return d-(e.front==='Luft'||e.hang83&&!e.hang83.einstieg84&&!e.hang83.schwimmen85||e.typ==='drohne'||e.typ==='operator'?200:0)
  default:return normal
 }
}

const notstrom88=new WeakMap()
export function puffern88(h,b){notstrom88.set(b,h.zeit+2.5)}
export function strom86(h,b){
 if(h.maxHp>=55000&&h.quartier84?.strom87&&b?.revier85==null&&Number.isFinite(b?.y)){
  const stock=etagen87.findLastIndex(f=>b.y>=f.y-.03)
  if(stock>=0&&h.quartier84.strom87&1<<stock)return false
 }
 if(h.phase==='welle'&&notstrom88.get(b)>h.zeit)return true
 if(!h.dunkel83&&!(h.netzAus88&1<<(b?.revier85??4)))return true
 return !!(h.umspann84&&h.versorgung.fest86?.[2]>=4&&(h.versorgung.fest86[2]>=7||h.versorgung.verteilung86===(b?.revier85??4)))
}
