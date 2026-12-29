// Ausbauten am alten Knotenplan. Sämtliche zusätzlichen Wegpunkte werden
// erst nach den vorhandenen Tür-, Treppen-, Glas- und Zimmeranschlüssen
// angehängt. Die Nummern bereits gespeicherter Geräte bleiben unverändert.
import {achse} from './swiss-mittelland-achse.js'

const werkzeug=new WeakMap()
const schiefer=0x344449,alu=0x94a5a6,licht=0xffe3ad,weiss=0xe5ece8,senf=0xffb830,
 blau=0x184565,see=0x216967,papier=0xf3e4c5,ziegel=0x983d2a,holz=0x986337,
 sand=0xcfc3aa,moos=0x465934,schwarz=0x212e34,glas=0x96c3cc,R=Math.PI/2
export function wegeStadt54(m,tools){
 if(m.n>=1&&m.n<=4)werkzeug.set(m,tools)
}

// Rechteckige Bodenfelder nur an Stellen ohne bestehende Decke ergänzen.
// Die neuen Verbindungen nutzen diese Flächen in beiden Laufrichtungen.
function station(m,{P,W,N}){
 const y=m.n===1||m.n===4?4:0
 const punkte=m.stadt54=[]
 function punkt(name,x,z,phase,w=0,d=0,h=3.6,mat='tile'){
  const p=P(name,x,z,y,phase)
  punkte.push(p)
  if(w&&d){
   Object.assign(p,{w,d,h,inside:true,mat,offen:true,stadt54:true})
   m.rooms.push(p)
  }
  return p
 }
 function weg(...namen){
  for(let j=1;j<namen.length;j++){
   const k=W(namen[j-1],namen[j],1.92,'indoor')
   k.stadt54=true
  }
 }
 function boden(name,l,r,n,s){
  const f={name,x:(l+r)/2,y,z:(n+s)/2,w:r-l,d:s-n,phase:N[name].phase,mat:'concrete',farbe:0x797e7f,stil:17}
  ;(m.podeste??=[]).push(f)
  m.decks.push([l,r,n,s,y])
 }
 function teil(id,x,v,z,w,h,d,farbe,mat='metal',stil=mat==='wood'?19:mat==='concrete'?17:6){
  const b={kind:mat==='glass'?'sglass':'sbau',bau:true,id,x,y:y+v+h/2,z,w,h,d,mat,farbe,stil,stadt54:true}
  m.solids.push(b)
  return b
 }
 function dach(id,l,r,n,s,h,farbe=schiefer){
  const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n
  teil(id,x,h,z,w,.16,d,farbe)
  m.schutz.push({x,y:y+h/2,z,w,h,d,klang:'office'})
 }
 // a, b sind die Enden des Wandabschnitts. Eine lichte Öffnung erhält
 // nur einen Sturz. Festverglasung sitzt auf einem realen Sockel.
 function wand(quer,ort,a,b,h,farbe,felder=[],tiefe=.16){
  const feld=(id,l,r,v,o,c,mat='concrete')=>{
   if(r-l<.001||o-v<.001)return
   const u=(l+r)/2
   teil(id,quer?u:ort,v,quer?ort:u,quer?r-l:tiefe,o-v,quer?tiefe:r-l,c,mat)
  }
  let p=a
  for(const [l,r,sockel,oben=2.64] of felder){
   feld('Laibung',p,l,0,h,farbe)
   if(sockel!==undefined){
    feld('Fensterbank',l,r,0,sockel,farbe)
    feld('Fenster',l,r,sockel,oben,glas,'glass')
   }else{
    feld('Zarge',l,l+.065,0,oben,schiefer,'metal')
    feld('Zarge',r-.065,r,0,oben,schiefer,'metal')
   }
   feld('Sturz',l,r,oben,h,farbe)
   p=r
  }
  feld('Seitenwand',p,b,0,h,farbe)
 }
 const quer=(...a)=>wand(true,...a),laengs=(...a)=>wand(false,...a)
 // Vorgefundene Wandkörper an den tatsächlichen Öffnungsflächen teilen.
 // Es werden ausschliesslich geschlossene, unbeschädigbare Wände gekürzt.
 function durchgang(b,l,r){
  const a=b.z-b.d/2,o=b.z+b.d/2,oben=b.y+b.h/2
  m.solids.push({...b,y:2.64+(oben-2.64)/2,h:oben-2.64,z:(l+r)/2,d:r-l},
   {...b,z:(r+o)/2,d:o-r})
  b.z=(a+l)/2;b.d=l-a
 }
 // Bekannte Möbel greifen auf dieselben Modelle und Materialregeln wie
 // die Haupträume zurück. Die Stützen bleiben von der Lauflinie frei.
 function prop(room,type,x,z,seite=0){
  const [a,h,b,mat]=formen[type],quer=seite%2===0
  const q={kind:'sprop',type,x,y:y+h/2,z,w:quer?a:b,h,d:quer?b:a,mat,angle:seite*R,room,stadt54:true}
  m.props.push(q);m.solids.push(q)
 }
 return {punkt,weg,boden,teil,dach,quer,laengs,durchgang,prop}
}
const formen={
 regal:[1.26,1.94,.39,'wood'],tresen:[3.31,1.06,.87,'wood'],stuhl:[.49,.92,.51,'wood'],
 koffer:[1.37,.95,.63,'metal'],wagen:[.67,.98,1.13,'metal'],akten:[1.4,1.12,.58,'metal'],
 spind:[1.38,1.91,.51,'metal'],steuer:[2.26,1.22,.94,'metal'],palette:[1.62,1.31,1.26,'wood'],
 werkbank:[2.51,.95,.83,'metal'],rollen:[1.66,1.34,1.34,'paper'],motor:[1.93,1.51,1.32,'metal'],
 reifen:[.92,1.12,.92,'metal'],kiste:[1.13,1.02,.94,'wood'],
 bank:[1.93,.86,.62,'wood'],pflanze:[.51,.89,.51,'wood'],blumen:[2.26,.81,.7,'concrete'],
 pult:[1.92,.85,.82,'wood'],schrank:[1.81,2.12,.72,'wood']
}
export function bauStadt54(m){
 const t=werkzeug.get(m)
 if(!t)return
 werkzeug.delete(m)
 ;[null,zuerich,kloten,werkhof,meggen][m.n](m,station(m,t))
 eckpunkte(m,t)
}

// Zwischen Türmitte und Raummitte führt die direkte Diagonale stellenweise
// durch die Zarge. Erst gerade eintreten, dann in den Raum abbiegen.
// Der Belag im Verladehof bleibt als durchgehende befahrbare Fläche erhalten.
const ecken={
 1:[[11,'Diele',5.5,5.25],[13,'Diele',11.5,5.5],[17,'Hofstiege',17.25,7.5]],
 2:[[77,'Verladehof',217.5,231.5]],
 4:[[41,'Esszimmer',9.75,8.25],[58,'Galerie',4,5.75],[60,'Galerie',12,6.25],[85,'Regie',8.75,7.75]]
}
function eckpunkte(m,{P,W,N}){
 for(const [i,name,x,z] of ecken[m.n]||[]){
  const a=m.points[i],b=N[name],alt=m.ways.find(e=>e.a===a&&e.b===b)
  if(!alt)continue
  for(const [p,q] of [[a,b],[b,a]])m.links[p.i]=m.links[p.i].filter(([n])=>n!==q.i)
  if(alt.kind==='indoor')m.ways.splice(m.ways.indexOf(alt),1)
  const mitte=P('',x,z,a.y,b.phase)
  W(a,mitte,1.1,'indoor').ecke54=true
  W(mitte,b,1.1,'indoor').ecke54=true
 }
}
export function bildStadt54(k,m,bewegt){
 if(!m.stadt54)return
 ;[null,zuerichBild,klotenBild,werkhofBild,meggenBild][m.n](k,m,bewegt)
}

// Zürich. Die Hauptachse behält die Sicht zum Passageneingang. Westlich
// arbeitet eine kleine Buchbinderei, östlich liegt die frühe Abholausgabe.
function zuerich(m,{punkt,weg,teil,dach,quer,laengs,prop}){
 const p=(n,x,z,w,d)=>punkt(n,x,z,4,w,d,3.35,'wood')
 p('Arkadenausgang',143,155);p('Passagenbrunnen',143,166);p('Schaufensterplatz',143,179)
 p('Binderei Nord',134,155);p('Buchbinderei',134,166,10.8,18);p('Binderei Süd',134,179)
 p('Frühverkauf',150,155);p('Zeitungsschalter',150,166,6.6,18);p('Warenrückgabe',150,179)
 weg('Arkaden','Arkadenausgang','Passagenbrunnen','Schaufensterplatz','Ladenpassage')
 weg('Arkadenausgang','Binderei Nord','Buchbinderei','Binderei Süd','Schaufensterplatz')
 weg('Arkadenausgang','Frühverkauf','Zeitungsschalter','Warenrückgabe','Schaufensterplatz')
 weg('Buchbinderei','Passagenbrunnen','Zeitungsschalter')
 for(const [l,r,x,c] of [[128.6,139.4,134,sand],[146.7,153.3,150,see]]){
  for(const z of [157,175])quer(z,l,r,3.35,c,[[l+.38,x-1.26,.87],[x-1,x+1],[x+1.28,r-.38,.87]])
  laengs(x===134?l:r,157.08,174.92,3.35,c)
  laengs(x===134?r:l,157.08,174.92,3.35,c,[[158.1,164.25,.61],[164.84,167.16],[167.75,173.9,.61]])
  dach('Vordach',l-.23,r+.23,156.23,175.77,3.35,schiefer)
 }
 // Der verleimte Block steht zwischen Schneidetisch und Papierregal.
 for(const z of [159,160.4,161.8,165.5,166.9,170.7,172.1])prop('Buchbinderei','regal',129.03,z,1)
 for(const z of [159.65,162.8,170.3])prop('Buchbinderei','werkbank',138.66,z,-1)
 for(const z of [160.2,172.25])prop('Buchbinderei','rollen',131.13,z)
 teil('Buchpresse',131.41,0,166,1.61,.88,1.66,schiefer)
 for(const z of [165.29,166.71])teil('Pressführungen',131.41,.88,z,1.49,1.32,.12,see)
 teil('Pressholm',131.41,2.2,166,1.52,.2,1.6,see)
 teil('Papierblock',131.41,.88,166,1.28,.41,1.21,papier,'paper')
 for(const z of [160.6,171.2])prop('Zeitungsschalter','tresen',148.3,z,1)
 for(const z of [158.45,160.4,162.35,168.8,170.75,172.7])prop('Zeitungsschalter','regal',152.9,z,-1)
 prop('Zeitungsschalter','stuhl',147.55,160.35)
 prop('Zeitungsschalter','kiste',151.94,174.1)
 teil('Trinkbrunnen',141.26,0,163.7,1.09,.83,1.33,0x788684,'concrete')
 teil('Brunnenstele',141.26,.83,163.24,.31,.62,.29,schiefer)
 for(const [x,z] of [[145.16,160],[141.1,170.4]])prop('Passagenbrunnen','bank',x,z,x===145.16?1:-1)
}


function kloten(m,{punkt,weg,boden,teil,dach,quer,laengs,durchgang,prop}){
 // Der technische Gang läuft hinter dem bestehenden Förderband. Die
 // beiden Öffnungen liegen am unverglasten Kopf der jeweiligen Halle.
 const a=m.solids.find(q=>q.kind==='swall'&&q.x===-121.5&&q.z===46.75)
 const b=m.solids.find(q=>q.id==='Eckwand'&&q.x===-52.93&&q.z===16.875)
 durchgang(a,44.68,47.32);durchgang(b,15.53,18.22)
 const p=(n,x,z,w,d,h=3.65)=>punkt(n,x,z,x<-72?2:3,w,d,h)
 p('Gepäckschalter Ost',-127,54);p('Schalterbogen',-127,46);p('Gepäckabholung',-101,46)
 p('Sperrgepäck',-101,42,18,10);p('Fundbüro',-83,42,18,10)
 p('Kontrollschalter',-83,34,18,6);p('Sperrgutband',-101,34,18,6)
 p('Zollvorraum',-68,42);p('Zollkontrolle',-63,36,10,12)
 p('Wagenrückgabe',-63,23,10,13);p('Dienstausgang',-63,16.875)
 weg('Ankunftshalle','Gepäckschalter Ost','Schalterbogen','Gepäckabholung','Sperrgepäck',
  'Fundbüro','Zollvorraum','Zollkontrolle','Wagenrückgabe','Dienstausgang','Annahme West')
 weg('Sperrgepäck','Sperrgutband','Kontrollschalter','Fundbüro')
 weg('Kontrollschalter','Zollkontrolle')
 boden('Sperrgepäck',-121.5,-57.5,30,47.7)
 boden('Zollkontrolle',-68.5,-57.5,14.35,30)
 boden('Dienstausgang',-57.5,-52.93,14.35,19.375)
 dach('Sperrgutverteilung',-121.5,-57.5,30,47.7,3.65,alu)
 dach('Zollgang',-68.5,-57.5,14.35,30,3.65,alu)
 dach('Zollsturz',-57.5,-52.93,14.35,19.375,3.65,alu)
 laengs(-121.5,30,42,3.65,weiss)
 quer(47.7,-121.5,-57.5,3.65,alu)
 quer(30,-121.5,-68.5,3.65,schiefer,[[-114,-104,1.14],[-100,-88,1.14],[-82,-71,1.14]])
 laengs(-68.5,14.35,30,3.65,alu)
 quer(14.35,-68.5,-52.93,3.65,schiefer)
 quer(19.375,-57.5,-52.93,3.65,blau)
 laengs(-57.5,19.375,47.7,3.65,blau)
 quer(37,-110,-74,3.65,weiss,[[-109,-103,.88],[-102.4,-99.6],[-99,-97.07,.88],[-96.8,-94.2,undefined,3.49],[-93.93,-86,.88],[-84.4,-81.6],[-81,-75,.88]])
 // Offene Rückgabeklappe. Eine Raupe passt unter die Platte, auf einer
 // Schaumrampe erreicht Martin die Öffnung darüber. Beide Türen bleiben frei.
 teil('Gepäckdurchreiche',-95.5,.67,37,2.54,.45,.68,blau)
 laengs(-92,37.08,47.62,3.65,blau,[[39.8,43.14]])
 laengs(-74,37.08,47.62,3.65,blau,[[40.76,43.24],[44,47,1.03]])
 laengs(-110,30,37,3.65,alu,[[32.7,35.3]])
 for(const [x,z] of [[-118,41],[-115,41],[-112,41],[-118,35.4],[-115,35.4]])prop('Sperrgepäck','koffer',x,z)
 for(const x of [-117.95,-114.95,-111.95])prop('Sperrgepäck','bank',x,39.85)
 for(const x of [-107,-104,-97.3])prop('Sperrgepäck','wagen',x,44.7,1)
 for(const z of [39,45])prop('Sperrgepäck','akten',-92.63,z,1)
 for(const x of [-88.6,-86.65,-81.1,-79.12,-77.15])prop('Fundbüro','schrank',x,47.17,2)
 prop('Fundbüro','tresen',-87.8,44.1)
 prop('Fundbüro','stuhl',-88.4,45.3)
 prop('Fundbüro','pult',-78,39.3)
 prop('Fundbüro','stuhl',-78.43,38.31)
 for(const x of [-106,-90,-87,-78])prop('Kontrollschalter','steuer',x,31.06)
 // Echter, unten offener Kontrollbogen mit einem separaten Rollenbett.
 for(const x of [-64.54,-61.46]){
  teil('Kontrollbogen',x,0,29,.22,2.45,.75,blau)
  teil('Lichtleiste',x,1.71,29.39,.14,.53,.04,0x62e9ba,'metal',12)
 }
 teil('Kontrollbogen',-63,2.45,29,3.32,.19,.76,blau)
 teil('Rollenbett',-59.87,.64,29,1.92,.24,11.24,schiefer)
 for(const z of [24.2,27.3,30.7,33.8])teil('Bandfuss',-59.87,0,z,1.67,.64,.24,alu)
 for(const x of [-60.78,-58.96])teil('Röntgenscanner',x,.88,29,.1,1.34,2.65,senf)
 teil('Röntgenscanner',-59.87,2.22,29,1.92,.16,2.65,senf)
 prop('Zollkontrolle','steuer',-66.36,29,1)
 for(const z of [22,23.6,25.2])prop('Wagenrückgabe','wagen',-67.1,z)
 for(const z of [36.7,39.45,42.2,44.95])prop('Zollkontrolle','palette',-58.71,z)
 // Koffer am Rückweg unterbrechen die Tiefenwirkung des 97-m-Flurs.
 // Umlauf und Lampen der Gepäcksortierung bleiben frei.
 for(const x of [-112,-87,-69])prop('Gepäckpassage','bank',x,55.92)
 prop('Gepäckpassage','wagen',-98,55.71,1)
 prop('Gepäckpassage','wagen',-66.63,55.84,1)
}

function werkhof(m,{punkt,weg,boden,teil,dach,quer,laengs,prop}){
 const p=(name,x,z,w,d)=>punkt(name,x,z,4,w,d,4.75,'concrete')
 p('Prüfzufahrt',2839,49);p('Prüfspur',2855,49,16,14)
 p('Diagnosetor',2870,49);p('Diagnoseplatz',2870,57,14,14)
 p('Werkzeugfenster',2855,66,16,14);p('Materialausgang',2870,66)
 p('Teilelager',2888,66,20,16);p('Hofquerung',2888,88)
 p('Bremsenprüfstand',2888,49,20,14)
 // Zwischen zwei echten Stützen des Waschportals hindurch, statt
 // gerade auf die Mittelstütze zu laufen. Das Fundament liegt im Hofdeck.
 const alt=m.ways.find(e=>e.a===m.nodes.Servicehalle&&e.b===m.nodes.Waschplatz)
 for(const [a,b] of [[alt.a,alt.b],[alt.b,alt.a]])m.links[a.i]=m.links[a.i].filter(([i])=>i!==b.i)
 m.ways.splice(m.ways.indexOf(alt),1)
 p('Wascheinfahrt',2840,81);p('Waschbucht',2840,85.18)
 weg('Servicehalle','Prüfzufahrt','Wascheinfahrt','Waschbucht','Waschplatz')
 weg('Prüfzufahrt','Prüfspur','Diagnosetor','Diagnoseplatz','Materialausgang','Teilelager','Hofquerung','Waschplatz')
 weg('Prüfspur','Werkzeugfenster','Materialausgang')
 weg('Diagnosetor','Bremsenprüfstand','Teilelager')
 weg('Hofquerung','Anlieferung')
 // Betongefälle und Entwässerung des Waschplatzes bleiben unberührt.
 boden('Prüfspur',2857,2904,33,78)
 dach('Prüfhalle',2847,2898,42,74,4.75)
 quer(42,2847,2898,4.75,alu,[[2849,2860,1.42,3.94],[2867,2873,1.42,3.94],[2880,2895,1.42,3.94]])
 quer(74,2847,2898,4.75,alu,[[2850,2861,1.11],[2864,2875,1.11],[2885.4,2890.6,undefined,4]])
 laengs(2847,42,74,4.75,blau,[[46.4,51.6,undefined,4],[55,64,1.18]])
 laengs(2898,42,74,4.75,blau,[[46,60,1.47,3.89]])
 laengs(2863,42.08,73.92,4.75,blau,[[46.2,51.8,undefined,4],[53,60.3,.84],[64.6,67.4]])
 laengs(2877.6,42.08,73.92,4.75,blau,[[46.2,51.8,undefined,4],[52.36,53.99,.84],[54.28,56.89,undefined,3.6],[58.6,60.3,.84],[64.6,67.4]])
 teil('Werkzeugdurchreiche',2877.6,.67,55.585,.68,.45,2.54,senf)
 quer(58,2847.08,2862.92,4.75,sand,[[2848,2852,.93],[2853.6,2856.4],[2857,2862,.93]])
 quer(58,2877.68,2897.92,4.75,alu,[[2886,2890,undefined,3.7]])
 for(const x of [2850,2853,2856,2859,2866,2869,2872,2883,2886,2889])prop('Prüfspur','werkbank',x,42.73,2)
 prop('Prüfspur','motor',2850,54.4)
 prop('Prüfspur','steuer',2859,54.4)
 for(const x of [2867.42,2872.58]){
  teil('Hebesäule',x,0,57,.46,3.64,.46,ziegel)
  teil('Grundplatte',x,0,57,1.34,.11,1.51,schiefer)
  for(const z of [55.35,58.65])teil('Schwenkarm',x,.21,z,.38,.18,3.3,senf)
 }
 teil('Hochtraverse',2870,3.64,57,5.62,.34,.46,ziegel)
 for(const x of [2864.1,2875.9]){
  prop('Diagnoseplatz','wagen',x,54.41)
  prop('Diagnoseplatz','steuer',x,61.5,x<2870?1:-1)
 }
 for(const z of [61,62.6,64.2,65.8,67.4,69,70.6])prop('Werkzeugfenster','spind',2847.58,z,1)
 for(const x of [2850,2853.8,2857.6])prop('Werkzeugfenster','werkbank',x,73.17)
 prop('Werkzeugfenster','stuhl',2857.5,72.36)
 for(const z of [46.4,51.6])for(const x of [2883.5,2892.5]){
  teil('Prüfbank',x,0,z,5.6,.65,1.42,blau)
  teil('Drehrolle',x,.65,z,3.34,.15,1.38,schiefer)
 }
 for(const x of [2882,2884,2892,2894])for(const z of [61,71]){
  prop('Teilelager','palette',x,z)
  prop('Teilelager','reifen',x,z+(z===61?1.54:-1.54))
 }
 // Das Prüfpersonal kann den Motorplatz aus dem Lager umgehen.
 prop('Teilelager','motor',2896.68,66,1)
 prop('Teilelager','werkbank',2896.68,71.65,1)
 for(const x of [2850.1,2852,2862.53,2877.98,2894.55])prop('Waschplatz','palette',x,92)
 for(const x of [2859,2879,2898.94])prop('Waschplatz','reifen',x,83.25)
 strassenSignale(null,m)
}

function meggen(m,{punkt,weg,teil,dach,quer,laengs,prop}){
 const p=(name,x,z,w,d)=>punkt(name,x,z,1,w,d,3.28,'tile')
 p('Orangerie West',-17,-47);p('Orangerie',0,-47,16,14)
 p('Pflanztisch',11,-47,6,14);p('Heckendurchlass',17.8,-60);p('Gartenversand',17.8,-47)
 p('Orangenhain',0,-35);p('Lindengang',-11,-35)
 weg('Heckenweg','Orangerie West','Orangerie','Pflanztisch','Gartenversand','Heckendurchlass','Seitentor')
 weg('Orangerie','Orangenhain','Lindengang','Garagenrampe')
 // Die Glasflächen und ihre Rahmen sind dieselben wie in der Villa.
 // Die Passage hat drei offene Schwellen. Keine zusätzliche Sturmtür.
 dach('Orangeriedach',-8.36,14.36,-54.36,-39.64,3.28,0x396660)
 quer(-54,-8,14,3.28,see,[[-7.6,-.17,.54,3.1],[.17,7.54,.54,3.1],[8.35,13.62,.54,3.1]])
 quer(-40,-8,14,3.28,see,[[-7.6,-1.83,.54,3.1],[-1.4,1.4],[1.83,7.53,.54,3.1],[8.35,13.62,.54,3.1]])
 for(const x of [-8,8,14])laengs(x,-53.92,-40.08,3.28,see,[[-53.54,-48.53,.63,3.09],[-48.24,-45.76],[-45.47,-40.46,.63,3.09]])
 for(const x of [-6,-3.8,3.8,6]){
  for(const z of [-52.3,-41.7]){
   teil('Terrakottakübel',x,0,z,.89,.71,.89,0x945338,'concrete')
   teil('Zitronenstamm',x,.71,z,.116,1.1,.116,holz,'wood')
  }
 }
 prop('Orangerie','bank',-5.12,-49.55)
 prop('Orangerie','bank',4.45,-44.37,2)
 prop('Pflanztisch','werkbank',11,-52.77)
 prop('Pflanztisch','regal',8.42,-51.98,1)
 prop('Pflanztisch','regal',8.42,-50.46,1)
 prop('Pflanztisch','wagen',12.59,-43.69)
 prop('Pflanztisch','blumen',11,-40.67)
 // Das verdeckte Westende liegt unter der bestehenden Linde. Ein
 // durchgehender Kiesstreifen dient bei Alarm als Rückweg zur Rampe.
 for(const x of [-12.8,4.3])teil('Rosenhecke',x,0,-42.5,4.13,1.34,.72,moos,'wood',23)
 for(const z of [-52.56,-51.18,-43.65])prop('Orangerie West','pflanze',-14,z)
 for(const x of [-7,-4.5])prop('Lindengang','blumen',x,-36.72)
 teil('Wasseranschluss',18.98,0,-54.88,1.12,.97,.8,see)
}

function zuerichBild(k,m,bewegt){
 const {box:B,cyl:C,sign:S}=k
 for(const [x,schild,c] of [[134,'BUCHBINDEREI  /  KERN',ziegel],[150,'FRÜHVERKAUF',see]]){
  for(const j of [-1,1]){
   const z=166+j*9.3,b=x===134?8.4:5.75
   B(x,6.99,z,b,.63,.27,c,6)
   S(schild,x,6.99,z+j*.15,b-.28,.49,j>0?0:Math.PI,papier,c)
   for(const s of [-1,1])B(x+s*1.17,5.61,z,.069,2.94,.086,schiefer,6)
  }
  for(let i=0;i<4;i++){
   const z=159.3+i*4.45
   B(x,7.25,z,3.14,.13,.52,schiefer,6)
   B(x,7.157,z,3.02,.063,.39,licht,12)
  }
 }
 // Gefaltete Umschläge, Schnürbänder und die fahrende Platte der Presse.
 for(const z of [159.55,162.66,170.3])for(const j of [-1,1]){
  const h=z===159.55?.23:j===1?.31:.14
  B(138.65,4.96+h/2,z+j*.49,.52,h,.76,papier,14)
  B(138.65,4.974+h,z+j*.49,.53,.018,.77,j>0?ziegel:see)
  B(138.65,4.96+h/2,z+j*.49,.55,h+.056,.054,0xbc9458,19)
 }
 const stempel=k.begin(131.41,5.4,166)
 B(131.41,5.4,166,1.36,.14,1.27,see,6)
 C(131.41,5.78,166,.24,.71,.24,alu,6)
 k.end()
 bewegt.push((s,o)=>{stempel.position.y=5.4+(o.motion ? .18 : .221*(1-Math.cos(s.t*2.17)))})
 for(const z of [160.6,171.2]){
  B(148.3,5.17,z,.68,.21,1.05,weiss,14)
  S('MORGENROT',148.65,5.17,z,.94,.15,R,papier,ziegel)
  B(148.33,5.18,z+.93,.37,.24,.39,schwarz,6)
  B(148.523,5.21,z+.93,.028,.073,.31,0x95e8ab,12)
 }
 C(141.26,4.848,163.7,.88,.035,.88,0x74a8b9,8)
 B(141.26,5.39,163.44,.082,.082,.54,alu,6)
 C(141.26,5.096,163.7,.017,.503,.017,0xadd3d6,8)
 // Eine quer auf den Weg gerichtete Uhr ist vom Markt aus zu lesen.
 B(140.2,6.8,167.9,1.67,.067,.067,schiefer)
 C(140.85,6.8,167.9,1.04,.21,1.04,ziegel,6,R)
 C(140.85,6.8,167.9,.94,.23,.94,papier,6,R)
 B(140.85,6.8,167.9,.031,.79,.246,schwarz,6,0,0,R)
 B(140.96,6.91,167.9,.05,.34,.248,schwarz,6,0,0,-.82)
 S('VERSAND   →',143,7.1,181.908,3.4,.52,Math.PI,papier,see)
}

function klotenBild(k,m,bewegt){
 const {box:B,cyl:C,sign:S}=k
 for(const [text,x,z,seite,breite] of [
  ['SPERRGEPÄCK   /   04',-121.61,46,-R,4.6],['FUNDSTELLE',-92.106,41.5,-R,3.2],
  ['ZOLL    /    CUSTOMS',-74.118,42,-R,4.1],['DIENST   /   NORD',-52.994,16.87,-R,3.28]
 ])S(text,x,3.06,z,breite,.56,seite,weiss,blau)
 for(const x of [-118,-109,-100,-91,-82,-73,-64]){
  for(const z of [33.6,42.6]){
   B(x,3.51,z,.27,.23,6.23,alu,6)
   B(x,3.36,z,.19,.08,6.14,weiss,12)
  }
  B(x,3.4,38.8,.34,.43,17.51,blau,6)
 }
 for(const x of [-84.16,-81.84,-99.86,-102.14])B(x,1.27,36.88,.067,2.54,.074,senf,6)
 for(const z of [45,46.89])B(-110,.012,z,22,.018,.064,senf,4)
 for(let j=0;j<24;j++)B(-110+j*.64,.013,43.72,.13,.022,.51,weiss,4)
 for(let j=0;j<16;j++){
  const x=-87.83+(j%4)*.42,z=43.9+Math.floor(j/4)*.133
  B(x,1.074,z,.381,.012,.127,[papier,senf,ziegel,weiss][j%4],14)
 }
 // Die Sicherheitsposten sehen dieselbe Förderlinie wie die Person
 // im Nebenraum. Das Kontrolllicht folgt dem realen Weg des Gepäcks.
 for(let i=0;i<38;i++)C(-59.87,.868,23.62+i*.29,.13,1.73,.13,alu,6,0,0,R)
 for(let i=0;i<3;i++){
  const kiste=k.begin(-59.87,1.18,24)
  B(-59.87,1.18,24,1.18,.49,.74,[ziegel,blau,see][i],6)
  B(-59.59,1.18,24,.15,.51,.77,papier,14)
  B(-59.87,1.45,24,.34,.054,.14,schwarz,6)
  k.end()
  bewegt.push((s,o)=>{kiste.position.z=25.04+3.84*i+(o.motion?0:1.05*Math.sin(s.t*1.48))})
 }
 B(-59.87,1.78,27.59,1.71,.79,.04,schwarz,7)
 B(-59.87,1.78,30.41,1.71,.79,.04,schwarz,7)
 S('AUSGANG  →',-62.94,2.91,14.441,5,.66,0,weiss,see)
 for(const z of [40,34,26,20]){
  B(-63,3.5,z,5.8,.16,.46,schiefer,6)
  B(-63,3.39,z,5.69,.064,.36,weiss,12)
 }
}

function werkhofBild(k,m,bewegt){
 const {box:B,cyl:C,sign:S}=k
 strassenSignale(k,m,bewegt)
 for(const x of [2849,2855,2861,2867,2873,2879,2885,2891,2897]){
  B(x,4.52,58,.29,.45,31.88,schiefer,6)
  for(const z of [49,65]){
   B(x,4.24,z,.46,.11,6.48,schwarz,6)
   B(x,4.149,z,.34,.092,6.34,weiss,12)
  }
 }
 for(const x of [2847,2863,2877.6]){
  S(x===2847?'PRÜFLINIE   2':x===2863?'ABGASE':'BREMSEN',x-.112,4.34,49,4.93,.55,-R,weiss,blau)
  for(const z of [46.04,51.96]){
   B(x,2,z,.26,4,.27,schiefer,6)
   for(let j=0;j<6;j++)B(x,.21+j*.39,z,.285,.184,.292,senf,7)
  }
 }
 for(const z of [47.55,50.45])B(2861,.019,z,56,.014,.081,senf,4)
 for(const x of [2868.4,2871.6,2886.5,2889.5])B(x,.016,62,.078,.015,23,senf,4)
 for(const z of [46.4,51.6])for(const x of [2883.5,2892.5]){
  for(let i=0;i<9;i++)C(x+(i-4)*.37,.822,z,.276,1.24,.276,schiefer,6,R)
  for(const j of [-1,1])B(x,.748,z+j*.689,3.92,.18,.074,senf,6)
 }
 // Die Hebevorrichtung bleibt eingefahren. Die Tafel des Bremstests
 // wechselt von der linken auf die rechte Achse.
 B(2897.84,2.19,49,.12,1.67,5.9,schwarz,6)
 S('PRÜFSTAND  •  02',2897.769,2.62,49,4.65,.57,-R,weiss,schwarz)
 for(const j of [-1,1]){
  const z=49+j*1.38
  B(2897.76,2,z,.03,.38,2.37,schiefer,7)
  const n=k.begin(2897.723,2,z)
  B(2897.723,2,z,.028,.22,2.29,j===-1?senf:0x58d093,12)
  k.end()
  bewegt.push((s,o)=>{n.scale.z=o.motion ? .68 : .56+.415*Math.sin(s.t*1.65+j)})
 }
 for(const x of [2867.42,2872.58]){
  B(x,1.64,56.701,.33,.55,.14,schiefer)
  for(let j=0;j<3;j++)C(x,1.46+j*.17,56.615,.076,.046,.076,[ziegel,senf,see][j],6,R)
 }
 for(const j of [-1,1])S('AUSLIEFERUNG',2888,4.29,74+j*.1,5.02,.49,j<0?Math.PI:0,weiss,blau)
 S('WERKSTATTWAGEN   →',2888,4.13,58.094,5.38,.47,0,schwarz,senf)
}

function meggenBild(k,m,bewegt){
 const {box:B,ell:E,cyl:C,sign:S}=k
 for(const x of [-6,-3.8,3.8,6])for(const z of [-52.3,-41.7]){
  B(x,4.726,z,.97,.115,.97,0xb4704d,17)
  B(x,4.796,z,.89,.041,.89,0x3e3732,23)
  E(x,5.996,z,1.53,1.24,1.53,0x355c3b,23)
  for(let i=0;i<6;i++){
   const u=x+.58*Math.cos(i*1.047),v=z+.58*Math.sin(i*1.047)
   E(u,5.91+i%3*.15,v,.61,.58,.61,i%2?0x497840:0x507841,23)
   E(u+.23,5.72+i%3*.15,v,.162,.173,.156,0xff9e33,17)
  }
 }
 for(let j=0;j<=7;j++){
  const x=-7.5+j*3
  B(x,7.18,-47,.098,.17,13.82,see,6)
  B(x,7.48,-47,.13,.09,14.59,see,6)
 }
 for(const x of [-5,1,6,11]){
  B(x,7.07,-47,.16,.14,4.22,schiefer,6)
  B(x,6.962,-47,.113,.09,4.07,licht,12)
 }
 for(const x of [10.24,10.62,11,11.38,11.76]){
  C(x,5.079,-52.72,.331,.239,.331,0xb46844,17)
  E(x,5.29,-52.72,.29,.28,.29,moos,23)
 }
 // Kiesbett und Trittplatten liegen nur auf Rasen. Die im Park
 // ausgemessenen Querachsen bleiben einschliesslich Hecke unangetastet.
 for(const x of [-17,17.8]){
  B(x,4.014,-53.57,1.37,.013,13.47,0xad9e84,22)
  for(let j=0;j<16;j++)B(x,4.027,-58.93+j*.737,1.19,.011,.647,sand,5)
 }
 for(const [x,w] of [[-12.5,9],[15.9,3.8]])B(x,4.014,-47,w,.014,1.76,sand,22)
 B(0,4.014,-37.5,1.76,.014,5,sand,22)
 B(-6.07,4.014,-35,12.14,.014,1.76,sand,22)
 B(-16,4.014,-33.5,10.63,.014,1.76,sand,22,0,.29)
 S('ORANGERIE',14.091,6.94,-47,3.52,.4,R,licht,see)
 B(19.03,5.21,-54.91,.073,.71,.081,see)
 B(19.03,5.46,-54.91,1.59,.36,.073,see)
 S('GÄSTE    →',19.03,5.46,-54.958,1.52,.31,Math.PI,weiss,see)
 // Die Leuchte der Wärmepumpe kippt bei Alarm auf den Notbetrieb.
 for(const j of [-1,1]){
  const q=k.begin(14.19,6.22,-48.39)
  E(14.19,6.22,-48.39,.149,.24,.21,j>0?0xed5129:0x87df98,12)
  k.end()
  bewegt.push(s=>{q.visible=!!s.stats?.alarms===(j>0)})
 }
}


// Signalbrücken vor den beiden Entscheidungen. Träger und Schilder besitzen
// dieselbe lokale Achse wie die gebogene Fahrbahn. Der lichte Raum für
// beide Fahrspuren bleibt unabhängig von der Anzeige unverändert.
function strassenSignale(k,m,bewegt){
 for(const [ast,ab,h,texte,ids] of [
  ['rampe',82,12.1,['VIADUKT   /   TUNNEL','HAFEN   /   SEE'],['kolonne','verfolger']],
  ['anlauf',58,11.2,['MILCHHOF   /   DORF','MOSTEREI   /   HOF'],['dorf','hof']]
 ]){
  const str=achse(k,m.mittellandWege[ast]),t=str.L-ab
  if(!k){
   for(const j of [-1,1])str.sperre(m,'Signalpfeiler',t,j*h,3.94,.52,7.88,.52,'metal')
   str.sperre(m,'Signalausleger',t,0,7.68,.58,.45,h*2,'metal')
   for(const j of [-1,1])str.sperre(m,'Wegtafel',t-.38,j*4.9,6.01,.21,2.9,9.63,'metal')
   continue
  }
  for(const j of [-1,1]){
   const l=j===-1?0:1
   str.B(t,j*h,3.94,.52,7.88,.52,alu,6)
   str.B(t-.38,j*4.9,6.01,.21,2.9,9.63,schiefer,6)
   str.text(texte[l],t-.51,j*4.9,6.56,9.33,1.39,weiss,l?blau:see)
   str.text(l?'↗':'↖',t-.52,j*4.9,5.1,2.54,1.02,weiss,schiefer)
   const ort=str.ort(t-.64,j*8.82,5.1),warnung=k.begin(...ort)
   k.ell(...ort,.55,.55,.55,senf,12)
   k.end()
   bewegt.push((s,o)=>{
    const gegner=s.sw?.konvoi?.find(q=>q.id==='swiss03/'+ids[l])
    warnung.visible=!!gegner?.hp&&(o.motion||s.t%1<.58)
   })
  }
  str.B(t,0,7.68,.58,.45,h*2,alu,6)
 }
}
