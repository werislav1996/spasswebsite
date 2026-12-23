// Sonnrain, oberer Werk- und Wohntrakt. Alle Gebäudemasse in Weltkoordinaten.
// Eigene Kollisionskörper werden vor dem allgemeinen Stellplan eingesetzt.
import {black,charcoal,slate,steel,light,paper,white,red,ox} from './world-ink.js'
import {personenkraftwagen} from './swiss-fahrbild.js'

const R=Math.PI/2,gruen=0x24574c,gelb=0xe3a73b,holz=0xb17e50,chrom=0xa5b3b3
const wagen={x:-269.5,z:-133.65},buehne={x:-214.9,z:-140},ausgabe={x:-150.8,z:-121.65}
const tresen={x:-295.75,z:-70.6}
const tische=[
 // Querwege zu beiden Seiten der langen Tafeln. Der Tisch bei der
 // Rückgabe ist zum Wischen an die Wand geschoben.
 [-136.9,-125.6,6.25],[-136.9,-120.8,6.25],[-148.4,-104.4,5.1],
 [-126.4,-116.4,3.6,'leer'],[-155.2,-120.35,2.36,'stuehle']
]
const torrahmen=[-285.24,-283.94,-282.1,-275.38,-266.12]
// Breite der Wandöffnung, Breite des Stollens und Hallenhöhe.
const tore=[
 [-263,-140,6.4,5,5.6,true],[-228,-140,3.6,5,7,true],
 [-287,-122,6.4,6,5.6,false],[-287,-82,3.6,6,5,false]
]
export function hallenBau(m,B){
 const N=m.nodes
 const modell=(id,x,y,z,w,h,d,mat='metal')=>{
  const b=B(id,x,y,z,w,h,d,steel,6,mat)
  b.modell=true
  return b
 }
 // Der kurze zweite Laster hält vor der Druckluftstation die Umfahrung
 // frei. Unter dem Boden bleibt nur die tatsächliche Achshöhe offen.
 modell('Werkstattwagen',wagen.x,11.54,wagen.z,6.55,2.22,2.36)
 for(const dx of [-2.12,1.28,2.18])modell('Radkasten',wagen.x+dx,10.45,wagen.z,.95,.9,2.52)
 // Bestehende Torrahmen aus swiss-ortsbau. Kein Sperrstreifen dazwischen.
 for(const x of torrahmen)for(const z of [-146.81,-136.79])
  modell('Torstütze',x,11.86,z,.44,3.72,.456)
 // Der niedrige Radabweiser hält auch den Stellplan der parkenden
 // Fahrzeuge aus der rückwärtigen Fahrspur. Kein Hindernis für Martin.
 B('Radabweiser',-280.15,10.052,-146.467,12.9,.104,.16,gelb,11,'metal')
 // Ohne den seitlichen Anfahrschutz schliesst der rückwärts fahrende
 // Laster die kleine Standfläche zwischen Stempel und Parkfeld ein.
 B('Anfahrschutz',-276.27,10.54,-146.77,1.31,1.08,.26,gelb,11,'metal')
 // Die Prüfrollen unter den Reifen sind bereits in swiss-ortsbau sichtbar.
 // Mit ihrer Auflage im Bauplan wird der Radständer ausserhalb abgestellt.
 modell('Prüfrollen',-276,10.03,-145,6.28,.042,.96).boden=true
 // Die geschlossenen Röhren haben 23 cm Wandstärke. Die breitere
 // Öffnung der Halle braucht auf beiden Seiten ein durchgehendes Profil.
 for(const [x,z,tor,gang,h,ost] of tore){
  const innen=Math.min(tor,gang-.23),dicke=Math.max(.19,(tor-innen)/2+.015)
  const profil=(v,y,w,H)=>B('Stahlzarge',x+(ost?0:v),y,z+(ost?v:0),
   ost?.362:w,H,ost?w:.362,0x425356,6,'metal')
  for(const j of [-1,1])profil(j*(innen+dicke)/2,12.18,dicke,4.36)
  profil(0,10+(h+4.36)/2,innen+2*dicke,h-4.36)
 }
 // Volle lichte Höhe in der Mitte, auch wenn sich Martin und eine Wache
 // auf gleicher Höhe begegnen. Nur die zwei Fahrschienen tragen die Räder.
 const {x,z}=buehne
 for(const j of [-1,1]){
  for(const i of [-1,1])modell('Hubstempel',x+2.13*i,11.44,z+j*1.62,.39,2.88,.4)
  B('Fahrschiene',x,12.91,z+j*.89,5.68,.18,.58,gruen,6,'metal')
  B('Querträger',x+2.13*j,12.72,z,.31,.24,3.51,slate,6,'metal')
 }
 modell('Prüfwagen',x,13.89,z,4.67,1.39,2.03)
 modell('Prüfleuchte',-217.6,10.62,-137.44,.54,1.24,.58)
 modell('Werkstattannahme',tresen.x,10.51,tresen.z,3.2,1.02,.9)
 modell('Schublade',tresen.x-1.01,10.71,tresen.z-.69,.81,.21,.48)
 modell('Schlüsselbrett',tresen.x-.28,11.61,tresen.z+.36,1.98,1.21,.095)
 // Im bestehenden Raumnamen und im Dienstplan bleibt «Kantine». Die
 // eigene Möblierungsvariante ersetzt die sechzehn dicht gestellten
 // Zweiertische durch Tafeln. Die Wandobjekte bleiben im Stellplan.
 N.Kantine.roomName='Mannschaftsmesse'
 N.Kantine.inventar='kuecheN32 kuecheN38 kuecheN44 regalN15 tischreiheE22 tischreiheE34 brotS79'
 for(const [x,z,w,art] of tische){
  const b=modell('Frühstückstisch',x,10.41,z,w,.82,art==='leer'?.89:art==='stuehle'?2.14:1.99,'wood')
  // Der Fussradius zählt noch zur Auflage, wenn der Schwerpunkt gerade
  // über die Kante geht. Auf Bodenhöhe ist diese Fläche unerreichbar.
  ;(m.podeste??=[]).push({name:'Kantine',phase:2,x,y:b.y+b.h/2,z,w:w+.6,d:b.d+.6,mat:'wood'})
 }
 const a=ausgabe
 B('Durchreiche',a.x,10.52,a.z,1.08,1.04,7.7,gruen,6,'metal')
 B('Ausgabetheke',a.x,11.085,a.z,1.25,.09,7.84,chrom,6,'metal')
 for(const e of [-1,1])B('Haubenstütze',a.x,11.79,a.z+3.76*e,.94,1.32,.17,steel,6,'metal')
 B('Abzugshaube',a.x,12.56,a.z,1.69,.4,8.01,slate,6,'metal')
 B('Abluftkanal',a.x,13.47,a.z,1.14,1.46,4.26,steel,6,'metal')
 B('Filterregister',-193.34,11.09,-15.61,5.08,2.18,.91,slate,6,'metal')
 B('Kühlgebläse',-167.7,11.38,-16.27,4.15,2.76,1.19,gruen,6,'metal')
}

// Kleine Stationsschilder teilen den vorhandenen Druckbogen. Der Satz
// passt sich der verfügbaren Breite an, die Schrift bleibt aufrecht.
function tafel(k,text,x,y,z,w,h,a=0,hintergrund=gruen,farbe=paper){
 const uv=k.stamp('sonnrain/'+text,w/h,(c,W,H,css)=>{
  c.fillStyle=css(hintergrund);c.fillRect(0,0,W,H)
  c.fillStyle=css(farbe);c.font='900 '+Math.round(H*.85)+'px Arial'
  c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,W/2,H*.54,W*.95)
 },36)
 k.poster(uv,x,y,z,w,h,a)
}

function annahme(k){
 const {box:B,cyl:C,wire:W,flat:F}=k
 const {x,z}=wagen
 k.shade(x,10,z,7.6,3.15)
 B(x,10.67,z,6.55,.49,2.32,charcoal)
 B(x+1.03,11.69,z,4.39,1.72,2.32,0x697476,6)
 B(x-2.2,11.36,z,2.04,1.22,2.35,ox,6)
 B(x-2.2,12.2,z,1.98,.79,2.29,0x355769,6)
 B(x-2.2,12.62,z,2.09,.15,2.37,red,6)
 B(x-3.24,11.28,z,.06,.46,1.37,black,6)
 for(const j of [-1,1]){
  B(x-3.24,11.38,z+.84*j,.09,.18,.29,paper)
  for(const dx of [-2.12,1.28,2.18]){
   C(x+dx,10.48,z+1.09*j,.96,.35,.96,black,0,R)
   C(x+dx,10.48,z+1.09*j,.48,.37,.48,chrom,6,R)
  }
  for(let u=-.93;u<=3.18;u+=.79)B(x+u,11.7,z+j*1.16,.06,1.79,.064,slate,6)
  B(x+1,12.12,z+j*1.2,3.87,.117,.016,paper)
 }
 // Sicherheitsglas vor dem alten Vorraum. Die bestehende Westwand ist
 // der blinde Abschluss. Die Nische bekommt keinen rückwärtigen Zugang.
 B(-310.86,13.66,-140, .12,1.68,8.21,0x314a52,6)
 for(let j=-2;j<=2;j++){
  const t=-140+1.56*j
  B(-310.77,13.69,t,.05,.97,1.41,0x9fcbcf,8)
  B(-310.73,13.69,t+.74,.18,1.34,.09,steel,6)
  B(-310.78,14.19,t,.08,.052,1.21,white,12)
 }
 for(const j of [-1,1])B(-310.72,13.68+j*.63,-140,.18,.11,8.18,steel)
 // Eingangsblick nach Osten, rechts geht es nach Süden zur Annahme.
 B(-275.38,12.914,-140.35,.14,.743,5.64,gruen,6)
 tafel(k,'↑  PRÜFSTAND    /    WERKSTATT  →',-275.46,12.914,-140.35,5.51,.64,-R)
 B(-287,13.46,-122.19,6.4,.77,.26,gruen,6)
 tafel(k,'WERKSTATT  /  ANNAHME',-287,13.46,-122.34,6.15,.65,Math.PI)
 for(const x of [-289.2,-284.8])B(x,14.69,-122.18,.102,1.79,.105,charcoal)
 B(-287,13.019,-122.29,5.91,.105,.28,0xedf9ff,12)
 F(-287,10.02,-124.3,6.33,5.48,0xc9eded,13)
 for(const [x,z,tor,gang,,ost] of tore){
  const innen=Math.min(tor,gang-.23)
  for(const j of [-1,1]){
   const v=j*(innen/2+.09)
   B(x+(ost?0:v),10.86,z+(ost?v:0),ost?.397:.182,1.72,ost?.182:.397,gelb,11)
   B(x+(ost?0:v),12.165,z+(ost?v:0),ost?.396:.187,.51,ost?.187:.396,chrom,6)
  }
  B(x,14.303,z,ost?.366:innen-.12,.135,ost?innen-.12:.366,0xf4e4bd,12)
 }
 for(const ost of [true,false]){
  const x=ost?-245.5:-287,z=ost?-140:-102,L=ost?35:40,d=ost?5:6
  // Der dunkle Fahrweg und der helle Fussweg haben eigene Lichtfolgen.
  for(const i of [-1,1]){
   const v=i*(d/2-.48)
   B(x+(ost?0:v),14.467,z+(ost?v:0),ost?L:.169,.23,ost?.169:L,steel,6)
   F(x+(ost?0:i*.87),10.012,z+(ost?i*.87:0),ost?L:.074,ost?.281:L,ost?0x3d4240:paper,ost?4:0)
  }
  for(let i=-2;i<=2;i++){
   const X=x+(ost?i*6.56:0),Z=z+(ost?0:i*7.62)
   B(X,14.528,Z,ost?.497:d,.262,ost?d:.497,0x3c5254,6)
   B(X,14.353,Z,ost?.35:3.85,.108,ost?2.53:.35,ost?0xf9eaca:0xd3faff,12)
   F(X,10.015,Z,5.77,4.75,ost?0xf4e0be:0xb6e2e7,13)
  }
 }
 F(-287,10.012,-131.21,2.26,18.24,0x706f61,5)
 for(const j of [-1,1])F(-287+1.11*j,10.014,-131.21,.067,18.24,paper)
 // Segmentpaare bilden eine Kurve mit zwei getrennten Reifenspuren.
 const kurve=[[-286.46,-144.83],[-281.3,-144.83],[-277.91,-144.13],[-273.48,-142.04],[-270.14,-140.72],[-267.8,-140.24],[-263.13,-140]]
 for(let i=1;i<kurve.length;i++){
  const [x,z]=kurve[i-1],[u,v]=kurve[i],a=Math.atan2(z-v,u-x)
  for(const j of [-1,1])F((x+u)/2+j*.87*Math.sin(a),10.015,(z+v)/2+j*.87*Math.cos(a),
   Math.hypot(x-u,z-v)+.05,.281,0x3d4240,4,a)
 }
 // Arbeitstresen mit herausgezogenem Fach, Schraubstock und Schlüsselbrett.
 const X=tresen.x,Z=tresen.z
 k.shade(X,10,Z,3.8,1.5)
 B(X,10.49,Z,3.12,.98,.84,gruen,6)
 B(X,10.97,Z,3.2,.1,.9,holz,19)
 B(X-1.01,10.71,Z-.69,.81,.21,.48,steel,6)
 B(X-1.01,10.82,Z-.69,.72,.015,.41,charcoal)
 for(const u of [-.18,0,.18])B(X-1.01+u,10.837,Z-.69,.043,.031,.33,chrom)
 B(X+1.06,11.11,Z-.22,.36,.18,.38,ox,6)
 for(const dx of [-.129,.129])B(X+1.06+dx,11.237,Z-.22,.089,.143,.38,steel,6)
 C(X+1.06,11.116,Z-.22,.079,.63,.079,steel,6,0,0,R)
 W(X+1.359,10.99,Z-.22,X+1.359,11.27,Z-.22,.031,chrom)
 B(X-.28,11.61,Z+.36,1.98,1.21,.095,0x354443,6)
 for(let i=0;i<6;i++){
  const u=X-1.03+i*.29
  B(u,11.816,Z+.238,.068,.071,.16,light)
  if(i===2)continue
  k.halo(u,11.751,Z+.17,.127,.127,.063,gelb,6)
  B(u,11.574,Z+.17,.038,.24,.027,chrom)
  B(u+.04,11.49,Z+.17,.081,.055,.026,chrom)
 }
 tafel(k,'SCHLÜSSEL  /  01 – 06',X-.28,12.031,Z+.3,1.84,.236,Math.PI)
 for(let i=0;i<4;i++)k.halo(-300.78+i*.051,11.35,-70.27,1.03,1.18,.42,0xc76235,0,0,R)
 W(-300.62,11.51,-69.83,-300.62,10.39,-69.45,.043,0xc76235)
 B(-300.62,10.37,-69.45,.081,.16,.082,chrom)
 // Vom Fussweg aus vor der Abzweigung lesbar, das Auftragsbrett
 // hängt an der Rückwand über der niedrigen Werkbank.
 for(const x of [-290.23,-283.77])W(x,12.978,-70.96,x,15,-70.96,.069,steel)
 B(-287,12.98,-70.96,7.23,.79,.141,gruen,6)
 tafel(k,'←   MATERIAL     /     ANNAHME   →',-287,12.98,-71.042,7.02,.69,Math.PI)
 B(-287,13.431,-70.96,7.35,.115,.33,0xe7ffff,12)
 B(X,12.689,Z,.3,.19,1.83,white,12)
 W(X,12.782,Z,X,15,Z,.054,steel)
 F(X,10.016,Z,5.82,4.33,0xdfefdb,13)
 for(const j of [-1,1])F(X+2.09*j,10.015,Z,.099,3.42,gelb)
 B(-289.2,11.773,-56.124,8.48,2.33,.09,0x355655,6)
 for(let i=0;i<13;i++){
  const x=-292.92+i*.625
  const farbe=i%3?chrom:gelb,h=11.119+(i%4)*.088
  k.halo(x,12.303,-56.224,.245,.245,.23,farbe,6)
  W(x,12.216,-56.224,x,h,-56.224,.079,farbe)
  B(x,h,-56.224,.17,.329,.125,i%2?red:slate,6)
 }
 B(-289.2,13.03,-56.167,8.71,.152,.233,chrom,6)
 B(-289.2,12.941,-56.285,7.99,.08,.207,white,12)
}

function pruefstand(k){
 const {box:B,cyl:C,wire:W}=k,{x,z}=buehne
 k.shade(x,10,z,6.39,4.87)
 personenkraftwagen({...k,shade:()=>{}},x,13,z,R,3)
 // Aufnahmen, Felgen und Unterboden von der Laufspur aus sichtbar.
 for(const j of [-1,1]){
  for(const i of [-1,1]){
   const X=x+2.13*i,Z=z+j*1.62
   B(X,10.79,Z,.39,1.58,.4,gruen,6)
   C(X,12.17,Z,.236,1.22,.236,chrom,6)
   B(X,10.148,Z,.41,.296,.42,gelb,11)
  }
  B(x,12.87,z+j*1.19,5.68,.19,.07,gelb,11)
  C(x+1.39*j,13.268,z,.21,1.81,.21,black,6,R)
  B(x,12.782,z+j*.81,3.65,.064,.081,0xffebc3,12)
  k.flat(x,10.017,z+2.33*j,7.42,.112,gelb)
 }
 C(x,13.247,z-.31,.096,4.47,.096,steel,6,0,0,R)
 C(x-1.07,13.203,z-.31,.24,1.24,.24,slate,6,0,0,R)
 B(x+.92,13.186,z+.27,.97,.179,.72,0x463b37,6)
 B(-217.6,10.145,-137.44,.54,.112,.58,gelb,6)
 for(const i of [-1,1])for(const j of [-1,1])C(-217.6+.19*i,10.071,-137.44+j*.18,.14,.061,.14,black,0,0,0,R)
 W(-217.6,10.18,-137.44,-217.6,11.06,-137.44,.057,steel)
 B(-217.6,11.098,-137.44,.511,.311,.176,gelb,6,.68,-.74)
 B(-217.498,11.183,-137.55,.468,.243,.051,0xfff4c7,12,.68,-.74)
 k.flat(x,10.02,z,5.27,2.06,0xfde9c1,13)
}

function fruehstueck(k){
 const {box:B,cyl:C,ell:E,wire:W,flat:F}=k,{x,z}=ausgabe
 k.shade(x,10,z,2.16,8.55)
 for(const j of [-1,1]){
  B(x+j*.835,12.533,z,.075,.256,7.87,gruen,6)
  B(x+j*.528,12.328,z,.193,.061,7.41,0xffedbe,12)
  B(x+j*.556,10.184,z,.045,.237,7.67,slate)
 }
 tafel(k,'FRÜHSTÜCK    •    06.00 – 09.30',x-.881,12.545,z,6.89,.37,-R)
 F(x,10.021,z,4.63,10.51,0xffca73,13)
 for(let i=-2;i<=2;i++){
  const v=z+i*1.31
  B(x+.09,11.156,v,.72,.056,.97,steel,6)
  B(x+.09,11.192,v,.61,.032,.86,black)
  for(let j=-1;j<=1;j++)E(x+.08,11.243,v+.25*j,.45,.117,.222,i%2?0xc28443:0xd4aa60)
 }
 // Die Geschirrschleuse steht getrennt an der Tür zur Spülküche.
 for(const [u,n] of [[-136.7,8],[-136,5],[-134.24,3],[-132.67,9]]){
  for(let i=0;i<n;i++)B(u,11.171+i*.044,-110.1,.56,.043,.415,i%2?0x3e7371:0x629488,6)
  C(u,11.17+n*.044,-110.08,.305,.036,.305,paper)
 }
 B(-134.4,12.66,-110.1,5.33,.55,.139,gruen,6)
 for(const u of [-136.6,-132.2])W(u,12.88,-110.1,u,14.18,-110.1,.044,steel)
 tafel(k,'RÜCKGABE   /   SPÜLE  →',-134.4,12.66,-110.18,5.19,.46,Math.PI)
 for(const [x,z,w,art] of tische){
  const klein=art==='stuehle',lang=klein?1.82:w
  k.shade(x,10,z,w+.56,art==='leer'?1.29:2.66)
  B(x,10.771,z,lang,.097,.89,holz,19)
  for(const i of [-1,1]){
   const u=x+i*(lang/2-.3)
   B(u,10.391,z,.127,.742,.77,gruen,6)
   if(!art){
    B(u,10.273,z,.099,.126,1.83,gruen,6)
    for(const j of [-1,1])B(u,10.25,z+j*.816,.135,.46,.113,gruen,6)
    B(x,10.453,z+i*.816,w-.11,.091,.358,holz,19)
   }
  }
  if(klein)for(const [dx,dz,a] of [[-.61,-.75,.21],[.66,-.75,-.11],[.39,.76,2.8]]){
   B(x+dx,10.445,z+dz,.49,.076,.46,gruen,6,0,a)
   B(x+dx-.202*Math.sin(a),10.697,z+dz-.202*Math.cos(a),.49,.44,.066,holz,19,0,a)
   for(const u of [-.188,.188])B(x+dx+u*Math.cos(a),10.211,z+dz-u*Math.sin(a),.046,.42,.4,steel,6,0,a)
  }
 }
 // Die Innenseite der Tasse liegt tiefer als ihr Rand. An diesem Platz
 // sind Kaffee, Brot, Besteck und Tablett auf derselben Tischplatte.
 const X=-155.64,Z=-120.29
 B(X,10.838,Z,.762,.036,.58,0x416063)
 C(X+.115,10.881,Z,.365,.047,.365,paper)
 E(X+.091,10.933,Z,.214,.091,.142,0xa75e2f)
 E(X+.142,10.972,Z+.052,.229,.049,.126,0xdfba7b)
 C(X-.172,10.93,Z+.051,.178,.149,.178,paper)
 C(X-.172,11.009,Z+.051,.149,.009,.149,0x4b2e1f)
 k.halo(X-.27,10.933,Z+.051,.094,.113,.158,paper)
 B(X+.099,10.87,Z+.222,.304,.022,.032,chrom)
 // Rücklauf und Frischwäsche liegen an verschiedenen Seiten der Küche.
 for(const [x,z,a,text] of [[-181,-109.22,Math.PI,'FRÜHDIENST   /   05.45 – 11.00'],[-78.18,-64,-R,'WÄSCHE  /  STUBEN  →'],[-123,-81.16,Math.PI,'SPÜLE  /  RÜCKLAUF']]){
  B(x,12.745,z,4.25,.516,.14,gruen,6,0,a)
  tafel(k,text,x+.082*Math.sin(a),12.745,z+.082*Math.cos(a),4.1,.446,a)
 }
 // Gleitschwelle und Wandtaschen liegen ausserhalb der freien Toröffnung.
 const zarge=-131.11
 F(zarge,10.022,-64,.37,3.59,chrom,6)
 for(const j of [-1,1]){
  B(zarge,11.43,-64+2.17*j,.122,2.86,.656,slate,6)
  B(zarge-.066,11.43,-64+1.937*j,.056,2.86,.156,gelb,11)
 }
 B(zarge,12.87,-64,.14,.167,4.9,slate,6)
 F(-81.08,10.016,-60.67,1.24,6.14,0x748e80)
 F(-83.48,10.016,-60.15,6.11,1.27,0x748e80)
}

function unterkunft(k,m){
 const {box:B,ell:E,cyl:C,flat:F,wire:W}=k
 // Die Spindwand hat zwei offene Enden. Streifen zeigen zuerst den
 // freien nördlichen Umlauf und münden hinter der Wand in die Tür.
 for(const [x,z,w,d] of [[-32.51,-64,6.7,1.36],[-29.86,-66.16,1.405,5.64],[-25.48,-67.97,9.96,1.38],[-21.13,-65.95,1.39,5.37],[-12.71,-64,18.16,1.38]])
  F(x,10.017,z,w,d,0x303e41,14)
 for(const [i,p] of m.props.filter(p=>p.room==='Schlaftrakt'&&p.type==='spind').entries()){
  const a=p.angle
  tafel(k,'STUBE   '+(i+4),p.x+.27*Math.sin(a),11.59,p.z+.27*Math.cos(a),.89,.208,a,0x395454)
 }
 const bett=m.props.find(p=>p.room==='Schlaftrakt'&&p.type==='stockbett'&&!p.angle&&p.z>-72)
 if(bett){
  for(const [j,h] of [.117,.163,.092,.136,.071].entries())
   E(bett.x+(j-2)*.179,10.624,bett.z+.38+.09*Math.sin(j*3.2),.344,h,.77-j*.064,j%2?0x687863:0x5e705f,14,.03,j*.154)
  B(bett.x+.319,10.717,bett.z+.773,.35,.04,.241,paper,14,0,.189)
 }
 // Die Laufschiene hängt an der Decke. Der Vorhang liegt zusammengerafft
 // am Kopfende, der Mittelgang zur Treppe bleibt sichtbar.
 const liege=m.props.find(p=>p.room==='Sanität'&&p.type==='liege'&&p.x>7&&p.z>-68)
 if(liege){
  const {x,z}=liege
  for(const j of [-1,1]){
   W(x+.68,14.2,z+j*1.014,x+.68,12.47,z+j*1.014,.047,steel)
   for(const i of [-1,1])C(x+i*.352,10.086,z+j*.866,.163,.086,.163,black,0,0,0,R)
  }
  B(x+.68,12.47,z,.062,.06,2.48,chrom)
  for(let i=0;i<6;i++)B(x+.67+.048*(i%2),11.55,z-.92+i*.094,.046,1.77,.111,i%2?0x93c8c1:0x70aba7,14)
 }
 B(6,12.967,-57.15,4.52,.6,.134,gruen)
 tafel(k,'↓   TREPPE  /  MASCHINEN',6,12.967,-57.229,4.42,.517,Math.PI)
 F(6,10.018,-62.72,8.46,9.38,0xd9fffb,13)
 B(6,13.721,-62.72,4.9,.134,.517,white,12)
}

function luft(k,bewegt){
 const {box:B,cyl:C,wire:W}=k
 for(let i=0;i<5;i++){
  const x=-195.33+i*.998
  B(x,11.074,-16.088,.889,1.706,.067,0xbaaa87,14)
  for(let j=0;j<6;j++)B(x-.329+j*.131,11.074,-16.14,.054,1.67,.074,0xddd0a5)
  for(const j of [-1,1])B(x,11.074+j*.804,-16.18,.894,.073,.054,steel)
 }
 tafel(k,'FRISCHLUFT   /   F 3',-193.34,12.049,-16.106,3.17,.232,Math.PI)
 const x=-167.7,z=-16.915
 C(x,11.366,z,2.414,.215,2.414,black,6,R)
 const rotor=k.begin(x,11.366,z)
 for(let j=0;j<5;j++){
  const a=j*Math.PI*2/5
  B(x+.581*Math.cos(a),11.366+.581*Math.sin(a),z-.126,.961,.266,.089,steel,6,0,0,a)
 }
 k.end()
 bewegt.push(s=>{
  if(Math.abs(s.p.x-x)<24&&Math.abs(s.p.z-z)<24)rotor.rotation.z=s.t*1.88
 })
 for(const j of [-1,1]){
  C(x+1.72*j,11.461,z,.21,2.27,.21,chrom)
  for(let i=0;i<3;i++){
   B(x+1.72*j,10.53+i*.862,z,.319,.081,.291,slate,6)
   k.ell(x+1.72*j+.043,10.415+i*.862,z-.101,.039,.11,.052,0x83b5bf,8)
  }
 }
 for(let j=-5;j<=5;j++){
  const h=Math.sqrt(1.24**2-(j*.21)**2)
  W(x+j*.21,11.366-h,z-.222,x+j*.21,11.366+h,z-.222,.05,charcoal)
 }
 C(x,11.366,z-.219,.399,.118,.399,gelb,6,R)
 k.flat(x,10.013,z-.768,5.64,1.57,0x3b5658,4)
}
export function hallenBild(k,m,bewegt){
 annahme(k)
 pruefstand(k)
 fruehstueck(k)
 unterkunft(k,m)
 luft(k,bewegt)
}
