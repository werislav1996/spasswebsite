import {posten88,klang88} from './werkhof-posten88.js'
import {posten87,klang87} from './werkhof-posten87.js'
// Eindeutige Kartensymbole. Reichweiten in Metern, Takt und Flugzeiten
// in Spielsekunden. Ausserhalb des eigenen Bezirks ruhen die Systeme.
export const aktiv85=(h,b)=>b.revier85==null||!!(h.reviere84&(1<<b.revier85))
export const deckungTon85=art=>posten88[art]?klang88(art):posten87[art]?klang87(art):art==='sack'?'wood':art==='beton'?'hofBeton85':art==='hesco'?'hofHesco85':art==='mauer'?'hofMauer86':art==='kommando'?'hofKommando86':'metal'
export const posten85={
 beton:{name:'Betonbarrikade',zeichen:'1',preis:450,radius:1.1,vorrat:310,einheit:'Halt',höhe:1.06,
  info:'Massive niedrige Strassensperre. Im Stehen kannst du darüber feuern.'},
 hesco:{name:'HESCO-Schutzwall',zeichen:'2',preis:650,radius:1.1,vorrat:500,einheit:'Halt',höhe:1.84,
  info:'Zwei erdgefüllte Drahtkörbe sperren Schusslinien und halten auch Pioniere länger auf.'},
 beobachter:{kurz:'Beobachtung',name:'Gepanzerter Beobachtungsposten',zeichen:'3',preis:1200,radius:62,vorrat:100,einheit:'Meldungen',takt:1.6,limit:4,
  info:'Markiert sichtbare Fussgruppen im vorderen 120°-Sektor. Hält Saboteure kurz auf. Eigenstrom.'},
 schrot:{kurz:'Schrotturm',name:'Automatischer Schrotflintenturm',zeichen:'4',preis:1600,radius:13,vorrat:26,einheit:'Patronen',takt:.72,limit:4,
  info:'Bekämpft mehrere nahe Gegner im Schrotkegel. Sichtlinien und Distanz bestimmen die Wirkung. Benötigt Strom.'},
 praezision:{kurz:'Präzisionsturm',name:'Automatischer Scharfschützenturm',zeichen:'5',preis:2800,radius:100,vorrat:20,einheit:'Schuss',takt:2.35,limit:3,
  info:'Einzelschuss ab zwölf Metern gegen markierte Ziele, Techniker und Fernschützen. Benötigt Strom.'},
 minigun:{kurz:'Minigun',name:'Schwerer Minigun-Turm',zeichen:'6',preis:4500,radius:52,vorrat:360,einheit:'Schuss',takt:.075,limit:2,ab:9,
  info:'Sechsläufiges Geschütz. Läuft kurz an und kühlt nach jeder Salve. Benötigt Strom.'},
 moerser:{kurz:'Mörser',name:'Automatische Mörserstellung',zeichen:'7',preis:3800,radius:78,vorrat:9,einheit:'Granaten',takt:4.2,limit:2,ab:9,
  info:'Ab 16 m gegen sichtbare oder markierte Feinde. Braucht eine freie Bogenbahn. Benötigt Strom.'},
 abfang:{kurz:'Flugabwehr',name:'Erweiterte Flugabwehr',zeichen:'8',preis:4200,radius:125,vorrat:14,einheit:'Raketen',takt:1.84,limit:3,ab:9,
  info:'Lenkwaffen gegen Helikopter, Drohnen und Fallschirmjäger. Braucht freie Sicht und Strom.'},
 werkstatt:{name:'Reparaturstation',zeichen:'9',preis:2200,radius:16,vorrat:24,einheit:'Reparaturen',takt:2.3,limit:3,
  info:'Entstört bis zu drei Posten auf ihrer Etage und repariert je 75 Halt. Benötigt Strom.'},
 radar:{name:'Mobiler Radarturm',zeichen:'O',preis:1800,radius:75,vorrat:80,einheit:'Scans',takt:2.6,limit:3,
  info:'Ortet auch durch Rauch und Wände bewegte Gegner, Fahrzeuge und Drohnen. Benötigt Strom.'},
 loescher:{name:'Brandlöschanlage',zeichen:'Q',preis:1100,radius:12,vorrat:16,einheit:'Stösse',takt:1.1,limit:4,
  info:'Löscht nahe Wrack- und Lagerbrände und beendet Nachbrand. Eigener Druckspeicher.'},
 bunker:{kurz:'Wachbunker',name:'Gepanzerter Wachbunker',zeichen:'N',preis:3500,radius:43,vorrat:680,einheit:'Halt',höhe:1.66,limit:3,takt:.22,ab:9,
  info:'Gepanzerte Deckung mit automatischem MG im vorderen 120°-Sektor. Ein Schuss kostet einen Punkt Halt. Das MG benötigt Strom.'}
}
