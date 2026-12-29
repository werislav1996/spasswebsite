import {profil} from './waffenprofil.js'

// Gemeinsame Spielwerte für Simulation, Werkstatt und Vergleich.
export const ladeDauer138=g=>g.zubehoer==='spule'?.85:1.25
export const kuehlDauer138=g=>g.beschlag==='kuehler'?1.45:2.3
// 80 Einheiten reichen für 80 MG-Schüsse, 10 EMP-Impulse oder 8 Granaten.
// Ein Rest unter einer Granate bleibt für die anderen Module verfügbar.
export const modulKosten138={normal:1,emp:8,explosive:10}
export const modulKapazitaet138=80
export function bordmunition138(g){
 const a=g.geraet142
 if(!a?.rest)return a?.munition??modulKapazitaet138
 // Alte Stände enthalten drei Restzähler. Bereits abgegebene Schüsse
 // werden einmalig aus dem gemeinsamen Startvorrat abgezogen.
 let rest=modulKapazitaet138
 for(const [k,kosten] of Object.entries(modulKosten138))rest-=modulKapazitaet138-a.rest[k]*kosten
 return Math.max(0,rest)
}
export const modulVorrat138=(g,load)=>Math.floor(bordmunition138(g)/modulKosten138[load])
export function raupe138(g,load='normal'){
 return {limit:g.beschlag==='akku'?105:70,panzer:g.zubehoer==='panzer'?150:100,radius:112,
  vorrat:modulKapazitaet138/modulKosten138[load]}
}
export const arsenal138={
 murmeltier:{art:'tube',...profil('Bodendrohne Murmeltier',3150,'Werkzeuge',{standard:1},
  [.68,.179,1.1,.09,2.09,2.41,35,.001,.62,112],
  'Feuer setzt die Drohne ab und nutzt ihr Modul. B wechselt die Sicht. T wechselt zwischen Wache, Folgen und Fernsteuerung. R ruft sie zurück. Nach der Bergung wartet T das Gerät.',
  {stock:'none',griff:'rubber tape wet contour',visier:'iron dot reflex',laser:true,reserve:2})},
 gotthard:{art:'stick',...profil('Elektromagnetisches Gewehr Gotthard',3650,'Präzision',{standard:6,long:9,light:4},
  [.44,.338,9.7,.42,2.12,2.61,185,.003,.99,174],
  'Zum Aufladen Feuer halten und zum Schuss loslassen. Mehr Ladung verstärkt den Durchschlag. Nach einem voll geladenen Schuss muss das Gewehr abkühlen.',
  {stock:'factory pad skeleton',griff:'rubber tape target contour',visier:'iron dot prism scope thermal',zoom:[4,8],
   lauf:'SVPH',stuetze:'none vertical bipod',laser:true,reserve:24})}
}
export const neu138=Object.keys(arsenal138)
export const sorten138={murmeltier:['normal','emp','explosive'],gotthard:['normal','hard','tracer']}
export const namen138={murmeltier:'MG-Modul',gotthard:'Magnetgeschoss'}
