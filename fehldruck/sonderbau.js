import {beratung} from './einsatzorte.js'
// Ortsmasse in Metern. Jede Laibung ist die Lücke zwischen zwei tragenden
// Wangen. Sturz und Wand haben getrennte Höhen für Schüsse und Durchgänge.
function ausbau(m){
 function feld(quer,y,achse,von,bis,tueren=[],h=4.8){
  function stueck(art,a,b,oben,hoch,titel){
   if(b-a<.02)return
   const mitte=(a+b)/2
   m.block(art,quer?mitte:achse,y+oben,quer?achse:mitte,quer?b-a:.265,hoch,quer?.265:b-a,'tile',{titel})
  }
  let ende=von
  for(const [mitte,titel,breite=1.25] of tueren){
   stueck('bauWand',ende,mitte-breite/2,0,h)
   stueck('bauSturz',mitte-breite/2,mitte+breite/2,2.43,h-2.43,titel)
   ende=mitte+breite/2
  }
  stueck('bauWand',ende,bis,0,h)
 }
 const quer=(...a)=>feld(true,...a),lang=(...a)=>feld(false,...a)
 const sitz=(x,y,z,w=2.17)=>m.block('sitzreihe',x,y,z,w,1.03,.82,'wood')
 const licht=(x,y,z,w=3.21)=>m.block('lichtleiste',x,y+3.74,z,w,.11,.31)
 const arbeitsplatz=(x,y,z,art)=>m.block('dienstplatz',x,y,z,2.41,.8,1.13,'wood',{art})
 return {quer,lang,sitz,licht,arbeitsplatz}
}

export function verlag(m){
 const {quer,lang,sitz,licht,arbeitsplatz}=ausbau(m)
 const {block,decks,rails,desk,shelf}=m
 // Die Südfassade rückt elf Meter zurück. Die Tragachsen führen bis zum
 // Technikdach, unter dem Lichtschacht steht der Sitzungstisch der Direktion.
 for(const y of [5,10])decks.push([0,58,48,59,y])
 decks.push([0,58,48,50,15],[0,20,50,56,15],[38,58,50,56,15],[0,58,56,59,15])
 rails.push([20,50,38,50,15],[20,56,38,56,15],[20,50,20,56,15],[38,50,38,56,15])
 // Festes Oberlicht im Stahlrahmen. Unter dem Geländer liegt die
 // Glasplatte knapp unter Dachniveau, über ihr die Tragprofile.
 block('dachglas',29,14.898,53,18,.084,6,'glass')
 for(let x=20;x<=38;x+=3)block('glasrippe',x,14.853,53,.16,.164,6)
 for(const x of [14,44]){
  block('pier',x,0,56.5,.73,15,.73)
  block('fan',x,15,53,4.73,2.6,2.8)
  block('duct',x,15,49.7,.91,1.13,5.3)
 }
 for(const y of [0,5,10])for(const x of [7,19,39,52])licht(x,y,52.2)
 // Die Poststelle zwischen Loge und Warteraum gibt die Hauspost nach innen aus.
 quer(0,48,0,58,[[8,'POSTSTELLE',1.8],[20,'BESUCH',2.2],[37,'EMPFANG',2.2],[47,'KONTROLLE',1.6]])
 lang(0,15,48,59,[[54,'POST']]);lang(0,42,48,59,[[54,'DIENST']])
 desk(8,0,51.3,4.3,1.13,'loge')
 for(const x of [3.6,5.31,7.02,8.73])block('postfach',x,0,58.32,1.68,1.57,.49,'metal')
 for(const x of [21,27,33,39])sitz(x,0,55.4,3.08)
 for(const x of [24,36])block('planter',x,0,51,1.92,1.05,.82)
 arbeitsplatz(48,0,52,'kontrolle');arbeitsplatz(53,0,52,'kontrolle')
 block('schirm',49.53,1.2,58.5,.89,.47,.124,'metal',{anzeige:'kamera',seite:-1})
 // Der Gang hinter der Negativausgabe ist an beiden Enden offen.
 quer(5,48,0,58,[[8,'MAGAZIN',1.7],[19,'RÜCKGABE',1.55],[30,'FOTO',1.6],[46,'LESESAAL',2.15]])
 quer(5,51,0,39,[[8,'',1.6],[24,'',1.33],[36,'',1.55]])
 lang(5,17,51,59,[[55,'']])
 for(const x of [3,6,10,13])shelf(x,5,55,.83,5.35)
 for(const x of [22,27,32])arbeitsplatz(x,5,54.5,'negative')
 for(const x of [39,46,53]){
  arbeitsplatz(x,5,54,'lesen');sitz(x,5,56.2)
 }
 for(const x of [23,33])arbeitsplatz(x,5,35,'lesen')
 // Die beiden Bürofolgen kommen unter dem verglasten Dach wieder zusammen.
 quer(10,48,0,58,[[7,'WEST',1.63],[16,'DIREKTION',1.69],[28,'SITZUNG',2.24],[42,'SCHNITT',1.51],[52,'REGIE',1.63]])
 lang(10,18,48,59,[[53,'SITZUNG',1.55]])
 lang(10,39,48,59,[[53,'STUDIO',1.55]])
 lang(10,48,48,56,[[52,'TON']])
 quer(10,56,39,58,[[41,'',1.45],[53,'',1.45]])
 arbeitsplatz(10,10,52,'direktion');sitz(10,10,55)
 desk(29,10,53,10.43,2.1,'sitzung')
 for(const x of [23,28,33])sitz(x,10,55.4)
 for(const x of [42,45,52])arbeitsplatz(x,10,53,x===52?'ton':'schnitt')
}

export function montage(m){
 const {quer,lang,sitz,licht,arbeitsplatz}=ausbau(m)
 const {block,ramps,decks,rails}=m
 // Die Grube des zweiten Prüfstands liegt im angehobenen Werkstattboden.
 // Der Quergang auf Hallenniveau unterquert das offene Gleis.
 lang(0,94,0,88,[[18,'TEILE',3.4],[43,'PAUSE',2.67],[58,'WERK II',2.6],[74,'WERKZEUG',2.3]],5)
 quer(0,31,94,112,[[98,'LAGER',2.8],[108,'TEILE',2.6]],10.9)
 quer(0,61,94,112,[[98,'GRUBE',2.4],[108,'WERK II',2.6]])
 quer(0,70,94,112,[[98,'PRÜFSTAND',1.7],[108,'WERKZEUG',1.95]])
 lang(0,102,70,88,[[75,'',2.2],[84,'',2.2]])
 for(const z of [7,14,22,28])m.shelf(103,0,z,8.79,1.23)
 for(const z of [38,43]){sitz(97,0,z,2.64);arbeitsplatz(97,0,z-1.31,'pause')}
 for(const x of [99,108]){
  m.desk(x,0,80,4.55,1.46,'werkbank')
  block('werkzeug',x,.91,79.44,3.97,1.15,.137)
  for(const z of [14,45,67,78])licht(x,0,z)
 }
 // Von der unteren Pausentür hinauf, dann über Wagen 84 ins Stellwerk.
 ramps.push([99.4,102.4,42,58,'z',5,0])
 decks.push([76,111,38,42,5],[103,111,42,58,5],[96,111,58,62,5],[96,102,62,73,5],[105,111,62,73,5],[96,111,73,78,5])
 const r=rails.find(a=>a[0]===76&&a[1]===37)
 r[3]=38
 rails.push([76,42,76,43,5],[76,38,111,38,5],[76,42,99.4,42,5],[111,38,111,78,5],[103,42,103,58,5],
  [96,58,103,58,5],[96,58,96,78,5],[96,78,111,78,5],
  [102,62,102,73,5],[105,62,105,73,5],[102,62,105,62,5],[102,73,105,73,5])
 for(const x of [97,110])for(const z of [39.4,62.6,71.8,77])block('pier',x,0,z,.29,4.8,.31)
 for(const x of [99,108])arbeitsplatz(x,5,70,'werkstatt')
 for(const z of [54,68,75])licht(107,5,z)
 for(const x of [102.65,104.35])block('pruefgleis',x,4.751,67.5,.14,.248,11)
}

export function nachtpost(m){
 const {quer,lang,licht}=ausbau(m)
 const {block,ramps,decks,rails}=m
 // Die mittleren Tore führen direkt zur Sortierung. Rechts davon verläuft
 // ein gegen die Postbahn abgeschirmter Weg zur oberen Kesselgalerie.
 quer(0,80,0,47,[[9,'ANNAHME',3.5],[20,'PAKETE',3.5],[31,'BRIEFE',3.5],[38,'TECHNIK',1.6]],11)
 for(const x of [9,20,31]){
  block('rolltor',x,0,91.78,5.9,4.36,.24,'metal')
  block('mailCart',x-3.41,0,86.82,2.2,1.57,3.4)
  licht(x,0,85)
 }
 for(const x of [14,25,36])block('sorter',x,0,84.22,2.44,2.47,5.55)
 lang(0,47,80,92,[[86,'PUMPEN',2.5]],11)
 lang(0,54,40,92,[[45,'ABGANG',2.8],[76,'QUERSTOLLEN',2.47],[86,'SORTIERUNG',2.41]],11)
 for(const x of [66,87,102]){
  block('sorter',x,0,85,4.88,2.77,1.74)
  block('mailCart',x+4,0,88,2.2,1.57,3.4)
  licht(x,0,86)
 }
 for(const z of [68,73,79,89])block('stollenpumpe',48.29,0,z,1.38,1.76,1.55)
 ramps.push([49,52,42,61,'z',5,0])
 decks.push([48,54,28,36,5],[48,53,36,42,5],[100,109,28,34,5])
 rails.push([48,28,48,42,5],[48,28,54,28,5],[53,36,53,42,5],[48,42,49,42,5],[52,42,53,42,5],[53,36,54,36,5],
  [100,28,109,28,5],[109,28,109,34,5],[100,34,109,34,5])
 // Zwischen den Stegstücken bleibt die Verbindung offen.
 for(const x of [54,100])rails.find(r=>r[0]===x&&r[2]===x&&r[1]===28)[1]=34
 for(const z of [44,65,82])licht(51,z===44?5:0,z)
}

export function banktrakt(m){
 const {quer,lang,sitz,licht,arbeitsplatz}=ausbau(m)
 const {block}=m
 // Der Gang für die Kapselannahme verläuft hinter den Beratungszimmern.
 // Durchgehende Trennwände schützen die Wertseite vor dem Publikumsverkehr.
 quer(0,86,0,112,[[9,'ARCHIV',1.6],[29,'KAPSELSTELLE',1.8],[54,'PERSONAL',1.8],[97,'BERATUNG',1.72]],12)
 lang(0,112,24,86,[[32,'KONTEN'],[44,'PERSONAL'],[55,'PERSONAL'],[66,'PERSONAL'],[77,'PERSONAL']],12)
 lang(0,101,24,86,[[32,'BERATUNG 1',1.48],[44,'BERATUNG 2',1.48],[55,'BERATUNG 3',1.48],[66,'BERATUNG 4',1.48],[77,'BERATUNG 5',1.48]],12)
 for(const z of [38,50,61,72])quer(0,z,101,112,[],12)
 for(const z of beratung){
  arbeitsplatz(106,0,z-1,'beratung')
  sitz(106,0,z+1.44)
  block('planter',109.55,0,z+2,.89,1.21,.91)
  licht(106,0,z);licht(114,0,z)
 }
 for(const x of [7,20,39,59,76,94,108]){
  block('deposit',x,0,94.21,4,2.92,.82)
  licht(x,0,90.74)
 }
 // Die Schleuse fasst den Wagen an der Nordseite ein. Der Kontrollraum
 // und die Zählerei haben je einen geschützten Rückweg zum Übergabefenster.
 quer(0,24,104,117,[[114.5,'PERSONAL',2.05]],12)
 block('shutter',114.5,0,24,2.05,2.43,.265,'metal',{dynamic:'diensttor'})
 lang(0,104,0,24,[[8,'ÜBERGABE',2.18],[20.8,'ZÄHLRAUM',2.51]],12)
 quer(0,14,104,117,[[113,'KASSE',1.34]],12)
 for(const z of [6,17]){
  arbeitsplatz(109,0,z,'zaehlen')
  block('strongbox',114,0,z,2.31,1.18,1.18)
  licht(110,0,z)
 }
 block('panzerwange',22,0,21.09,.46,3.7,4.73)
 block('panzerwange',29,0,23.17,.46,3.7,1.21)
 block('panzerwange',29,0,18.74,.46,3.7,.32)
 block('bauSturz',25.5,2.43,18.74,7.46,1.27,.31,'metal',{titel:'WERTSCHLEUSE'})
}
