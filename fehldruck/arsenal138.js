import {profil} from './waffenprofil.js'

// Gemeinsame Spielwerte für Simulation, Werkstatt und Vergleich.
export const ladeDauer138=g=>g.zubehoer==='spule'?.85:1.25
export const kuehlDauer138=g=>g.beschlag==='kuehler'?1.45:2.3
export function raupe138(g,load='normal'){
 return {limit:g.beschlag==='akku'?105:70,panzer:g.zubehoer==='panzer'?150:100,radius:112,
  vorrat:load==='normal'?80:load==='emp'?10:8}
}
export const arsenal138={
 murmeltier:{art:'tube',...profil('Bodendrohne Murmeltier',3150,'Werkzeuge',{standard:1},
  [.68,.179,1.1,.09,2.09,2.41,35,.001,.62,112],
  'Feuer setzt die Drohne ab. Mit Bewegung fahren, mit dem Blick den Turm drehen. B wechselt zwischen Normal-, Nacht- und Wärmebild. Feuer nutzt das Modul. R ruft die Drohne zurück.',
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
