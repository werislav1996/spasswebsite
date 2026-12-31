// Marktgasse, Huttwil. Wände in Metern wie in fronts.js, jeweils von der
// Strasse aus gesehen. Schaufensterachsen und Farben sind angenähert.
// Die Ortsbilder stammen aus verschiedenen Jahren. Sie belegen die Ansicht,
// keine einheitliche Momentaufnahme aller Mietverhältnisse.
const stadthausZeile='https://commons.wikimedia.org/wiki/File:Marktgasse_in_Huttwil_BE.jpg'
const niederhauser={
 name:'Niederhauser',kind:'fashion',style:'script',frame:0x88857d,
 detail:'Früheres Modehaus. Getrennte Markisen und helle Lichtschienen nach Street View vom November 2022 und Fotos des Verkaufsobjekts.',
 sign:0xe8e3d7,stone:0xd6cabb,ink:0x156b60,awning:0x298776,sill:.12,height:3.24,
 ref:'https://www.niederhauser-mode.ch/',image:'https://immomax.ch/de/listing/wohn-und-geschaftsliegenschaft-im-stadtkern-44fffec68d',photo:true
}
const apotheke={
 kind:'pharmacy',frame:0x96958c,stone:0xb8b4af,sign:0xf4f1eb,sill:.42,height:3.25,
 photo:true
}
const optik={
 kind:'optics',frame:0x52524d,stone:0xd4c8b1,sign:0x423f35,ink:0xf2be36,sill:.58,
 height:3.16,ref:'https://www.huttwil.ch/wirtschaft/gewerbe.html/121/company/283',
 image:'https://c.nau.ch/i/WbaNO/1360/680/der-dorfbrunnen-am-brunnenplatz-im-zentrum-von-huttwil.jpg',photo:true
}
const caspar={
 name:'CASPAR',frame:0x5c584f,stone:0xc9bba4,sign:0x252523,ink:0xf5c546,sill:.54,
 height:3.19,ref:'https://unter-emmentaler.ch/news-details/die-philosophie-bleibt-ueber-die-gasse.html',photo:true
}
const pizza={
 name:'PIZZA KEBAB HAUS',kind:'pizza',frame:0x8b8781,stone:0xc6bbab,sign:0xddd0b4,
 ink:0x98291b,sill:.42,height:3.13,photo:true,ref:'https://www.huttwil.ch/wirtschaft/gewerbe.html/121/company/209'
}

export const marktshops=[
 {id:1441556,address:'Marktgasse 1',wall:[110.92,-194.52,119.38,-191.49],
  name:'PRO REGIO HUTTWIL',kind:'office',frame:0xa2998c,sign:0xe2dec9,ink:0x345d74,stone:0xe2dec9,
  bays:[-.54,'D',-.21,2.31,-.57,3.53,-1.51],sill:.43,height:2.89,photo:true,pano:[47.1139451,7.8485296,43],
  detail:'Linke Tür, zwei und drei Fensterfelder, Plakate und das blaue i nach Street View vom November 2022.',
  ref:'https://www.regio-huttwil.ch/de/Regio/Kontakt'},

 // Street View November 2022. Nr. 4 mit leicht nach rechts versetzter
 // Mitteltür, Nr. 6 mit drei Rundbogenfeldern und Tür rechts aussen.
 // Bei Nr. 8 ist das linke Fenster durchgehend.
 {id:9017434,address:'Marktgasse 4',wall:[162.72,-160.27,154.29,-163.32],
  name:'AXA',kind:'office',frame:0x7c766c,sign:0xeee7d5,ink:0x24296f,
  bays:[3.51,-.17,'D',-.17,2.83],sill:.24,blade:true,stone:0xbfb8aa,photo:true,
  ref:'https://www.axa.ch/de/ueber-axa/standorte/agenturen/huttwil_50002451.html',image:stadthausZeile},
 {id:1441602,address:'Marktgasse 6',wall:[170.59,-157.42,162.72,-160.27],
  name:'STÖCKLI',sub:'Kunsthandwerk',kind:'gifts',style:'serif',
  frame:0x203d33,sign:0x26493e,ink:0xd4b279,stone:0xd9b27c,
  bays:[-.44,1.91,-.29,1.47,-.31,1.91,-.78,'D'],sill:.43,ref:stadthausZeile,photo:true,pano:[47.1137889,7.8492748,178],
  detail:'Drei geschwungene Fenster und Tür nach der Ansicht vom November 2022. Kunsthandwerk frei ergänzt.'},

 // Die beiden Haushälften haben getrennte Markisen. Der gemeinsame
 // Eingang liegt unter dem geteilten Balkon. Historische Ladenansicht
 // vor dem Ende des Modeverkaufs (https://www.niederhauser-mode.ch/).
 {...niederhauser,id:9017436,pano:[47.1137581,7.8494005,52],view:[189.5,-158,.197],address:'Marktgasse 7a',wall:[176.21,-170.99,184.25,-168.06],
  bays:['D',2.12,-.77,3.21,-.42,'D']},
 {...niederhauser,id:502116807,pano:[47.1137269,7.8495247,45],address:'Marktgasse 7b',wall:[184.24,-168.06,192.96,-164.9],
  sub:'Trachten',bays:[-.86,3.31,-.77,2.46,'D']},

 {id:1441544,address:'Marktgasse 8',wall:[178.89,-154.39,170.59,-157.42],
  name:'Prima',sub:'BECK  Birrer',kind:'bakery',style:'script',
  frame:0x948b7c,sign:0x92b73f,ink:0xffffde,
  bays:[4.65,-.61,'DD',-.49],sill:.39,blade:true,stone:0xb4a491,photo:true,
  ref:'https://www.huttwil.ch/wirtschaft/gewerbe.html/121/company/34',image:stadthausZeile},
 {...apotheke,id:1441545,address:'Marktgasse 10',wall:[188.88,-150.81,178.89,-154.39],
  name:'BENU Apotheke',ink:0x2e2897,blade:true,
  bays:[-.6,2.64,-.42,'D',-.48,2.6,-.48,'D'],ref:stadthausZeile},
 {...apotheke,id:1441545,address:'Marktgasse 10',wall:[183.66,-136.34,188.88,-150.81],
  name:'Apotheke',style:'serif',ink:0x723930,
  bays:[-1.14,1.19,-1.4,1.19,-1.65,1.22,-2.36,2.95,-1.34],
  ref:'https://c.nau.ch/i/83QaJ/1024/huttwil.jpg'},

 // Die seitlichen Auslagen stehen zum Kirchenvorplatz und zum Brunnen.
 {...optik,id:1441600,address:'Marktgasse 11',wall:[226.96,-152.52,235.11,-149.54],
  name:'WEGMÜLLER  OPTIK',bays:[3.12,-.55,'D',-.55,3.12]},
 {...optik,id:1441600,address:'Marktgasse 11',wall:[232.45,-167.67,226.96,-152.52],
  name:'OPTIK',bays:[-1.3,1.35,-1.41,1.35,-1.41,'D',-1.5,1.35,-1.31,3.12,-.55]},
 // Die beiden mittigen Türen der Nr. 12 und die schmalen Alurahmen
 // sind im Berner Bauinventar beschrieben (Eintrag 18423).
 {...pizza,id:1441550,address:'Marktgasse 12',wall:[230.41,-135.80,221.80,-138.84],
  bays:[2.94,-.37,'D',-.37,2.94],blade:true},
 {...pizza,id:1441550,address:'Marktgasse 12',wall:[221.80,-138.84,216.56,-124.48],
  bays:[-.56,2.83,-.46,2.83,-.33,'D',-.33,2.83,-.46,2.83,-.56],awning:0xbc5c30,
  ref:'https://www.denkmalpflege.apps.be.ch/de/collection/item/18423/'},

 // Bei Nr. 13 ist die breite Durchfahrt mittig, bei Nr. 15 eine
 // schmale Glastür zwischen zwei Schaufenstern.
 {...caspar,id:1441601,address:'Marktgasse 13',wall:[235.11,-149.54,245.15,-145.85],
  kind:'shoes',sub:'SCHUHCAFÉ',arch:true,bays:[2.94,-.72,'DD',-.72,2.94]},
 // Bächlerhaus, Berner Bauinventar Nr. 19482. Die Galerie ist an der
 // Adresse belegt. Die genaue Zuordnung ihrer Auslagen ist geschätzt.
 {id:1441548,address:'Marktgasse 14',wall:[242.99,-131.14,230.49,-135.71],
  name:'Galerie Artdirekt',kind:'gifts',style:'serif',frame:0x544e45,sign:0xe6decb,
  ink:0x682d29,sill:.65,pano:[47.113567,7.8502333,164],
  detail:'Bei der Vergleichsaufnahme ist ein anderer Betrieb sichtbar. Galerie geschätzt, die Landschaftsbilder sind eigene Entwürfe.',
  bays:[-.6,2.05,-.64,2.05,-.58,'D',-.58,2.05,-.64,2.05,-.6],
  ref:'https://www.local.ch/de/d/huttwil/4950/service/galerie-artdirekt-8h5XK8VD2-pblEJOlF6Y_A'},
 {...caspar,id:1441603,address:'Marktgasse 15',wall:[245.15,-145.85,254.67,-142.36],
  kind:'cafe',sub:'SCHUHCAFÉ',bays:[2.95,-.98,'D',-.98,2.95]},

 // Zur Sonne, mit separatem Eingang östlich der Mittelachse. Die Namen
 // der Wirtschaften und der Metzg entsprechen den historischen Schildern.
 {id:1441554,address:'Marktgasse 16',wall:[263.51,-123.64,242.99,-131.14],
  name:'Zur Sonne',kind:'cafe',style:'serif',frame:0x655241,sign:0xe2d6ba,
  ink:0x64442a,sill:.75,blade:true,stone:0xcac1ae,pano:[47.1132856,7.8506851,298],
  detail:'Historischer Bau nach dem Berner Bauinventar. Die genaue Erdgeschosseinteilung ist geschätzt.',
  bays:[-.74,1.31,-.91,1.31,-.91,1.31,-.91,'D',-.91,'D',-.91,2.37,-.94,2.37,-.94,1.49,-.74],
  ref:'https://www.denkmalpflege.apps.be.ch/de/collection/item/16009/'},
 {id:1441604,address:'Marktgasse 17',wall:[260.95,-140.09,271.07,-136.52],to:.298,
  pano:[47.1132856,7.8506851,337],
  detail:'Die ehemalige Metzgerei und die Wirtschaft sind auf dem Ortsfoto der Kirchenvisite zu erkennen.',
  image:'https://kirchenvisite.ch/fileadmin/user_upload/Kirchenbilder/115_9.jpg',
  name:'Rössli - Metzg',kind:'food',frame:0x928e7b,sign:0x0e5346,ink:0xfff1d3,
  bays:[1.85,'D'],sill:.23,height:2.91,photo:true,
  ref:'https://unter-emmentaler.ch/news-details/restaurant-und-metzgerei-schliessen.html'},
 {id:1441604,address:'Marktgasse 17',wall:[260.95,-140.09,271.07,-136.52],from:.298,
  pano:[47.1132856,7.8506851,346],
  detail:'Frühere Wirtschaft mit grünen Klappläden und rundem Ausleger nach dem Ortsfoto der Kirchenvisite.',
  name:'Wirtschaft Rössli',kind:'cafe',style:'serif',frame:0x716654,sign:0xe7dfc6,ink:0x754825,stone:0xcab48d,
  bays:[-.43,1.01,-.73,1.01,-.67,'D',-.67,1.01,-.42],sill:.78,height:2.91,photo:true,
  ref:'https://kirchenvisite.ch/fileadmin/user_upload/Kirchenbilder/115_9.jpg'}
]
