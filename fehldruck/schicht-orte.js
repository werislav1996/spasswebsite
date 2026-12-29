import {bestuecken} from './schicht-umwege.js'
import {gueterzug} from './gueterzug.js'
import {seitenbau} from './schicht-anbauten.js'
import {seefluegel} from './seefluegel.js'
// Zweite Schicht • Die Werkpläne beziehen sich auf denselben Nullpunkt wie
// die bewegten Kulissen. Jede Position ist eine begehbare Weltkoordinate.
import {ausbau} from './schicht-ausbau.js'
const P=Math.PI,R=P/2
// Der einfahrende Pendelzug endet vor dem Kopfbahnsteig. Die Lichtschranke
// kann die Fahrzeit anhalten. Sicht, Kollisionsprüfung und Darstellung teilen sie.
export function pendelZ(t){
 const phase=t%32,u=phase<10?phase/10:phase<19?1:Math.max(0,1-(phase-19)/11)
 return -17+71*u*u*(3-2*u)
}
export function schichtPose(s,b){
 if(b.trennGitter)return {gone:!s.flags.wagenAb}
 if(b.schott)return {dy:-3.7*(s.klappe??0)}
 if(b.pendel)return {dz:pendelZ(s.gleisZeit??0)}
 if(b.nachlauf)return {dz:s.wagenWeg??0}
 if(b.planke)return {dz:b.planke*(s.stegVersatz??0)}
}

// Abstand zum Prellbock. Die Lichtschranke hält die Räder vor Personen an.
export const gepaeckZ=s=>Math.max(6,51-Math.max(0,(s.gepaeckZeit??s.t)-8)*1.38)
// Reisende finden vor und hinter den Trennwänden Deckung. Der Blick und
// die ausgestreckte Hand weisen zu Gleis 2, bevor die Schüsse fallen.
export const fluchtwegeHB=[
 [31,69,29.22,66.16],[35,64,31.67,64.22],[40,63,44,59.91],
 [15.34,15.28,13.5,17.64],[14.67,70.27,11.9,69.04]
]
export const folge=['bahnhof','hotel','server','zug','sturm','villa']
export const archivRollen={tore:[34,51],z:22.7}
// Die Druckfreigabe hält den Alarmzustand fest. Ein späterer Schuss
// zieht einen bereits ausgeworfenen Bogen nicht wieder in die Maschine.
export function druckVerzug(s){
 return !s.flags.druckAlarm||s.flags.korrektur?0:s.difficulty==='easy'?1.5:s.difficulty==='hard'?4.5:3
}
// Auf dem Kai spannt sich die Plane 1,2 s vor dem ersten Schub. Erst
// stoss bewegt den Spieler. Dieses Zeitfenster gilt auch auf dem Steg.
export function kaiWind(t){
 const phase=(t+2)%8.6
 const stoss=phase>=1.7&&phase<3.96?Math.sin(Math.PI*(phase-1.7)/2.26)**2:0
 const warnung=phase>.5&&phase<1.7
 const spannung=warnung?(phase-.5)/1.2:phase>=1.7&&phase<2.83?1:stoss
 return {stoss,warnung,spannung}
}
function ort(plan,id,name,title,zone,width,depth,spawn,guns,sections,lead,result,patrols,jobs){
 const steps=jobs.map(part=>part.map(group=>group.map(([key])=>key)))
 const m=plan({id,chronik:true,name,title,zone,width,depth,spawn,guns,sections,lead,result,patrols,steps})
 // Handgriffe an bestückten Möbeln brauchen keinen zweiten Kollisionskörper.
 // Bei einem Pult gibt y das Bodenniveau an, sonst den Punkt am Objekt.
 for(const segment of jobs)for(const group of segment)for(const [key,x,y,z,tag,title,label,angle] of group)
  if(angle===undefined){m.spots[key]=[x,y,z];m.tasks[key]={tag,title,label,angle:0}}
  else m.task(key,x,y,z,title,label,tag,angle)
 return m
}
// Beide Stoffbahnen werden auf der Stange nach aussen geschoben.
// Die Öffnung hängt allein vom Abstand zum Durchgang ab. Beim Laden
// und bei einer Richtungsänderung bleibt die Sichtprobe deckungsgleich.
export function vorhangBreite(s){
 const p=s.p
 if(p.y<9.5)return 1
 const k=Math.min(1,Math.max(0,(2.8-Math.hypot(p.x-43.5,p.z-13))/1.55))
 return 1-.34*k*k*(3-2*k)
}
function werk(m,wiring,valve,cart,lights,paper,resources,display){
 m.wiring=wiring;m.valve=valve;m.cartStart=cart
 m.cover(cart[0],0,cart[1],2.9,1.57)
 for(const [i,[x,y,z]] of lights.entries())m.block('lamp',x,y+4.13,z,3.29,.22,.48,'glass',{damageId:m.id+'-lamp'+i,radius:6.23,base:y})
 for(const [i,[x,y,z]] of paper.entries())m.block('roll',x,y,z,1.81,1.92,1.81,'paper',{damageId:m.id+'-paper'+i})
 for(const [i,[x,y,z]] of resources.entries()){
  m.supply('ammo'+(i+1),x,y,z);m.supply('med'+(i+1),x+1.78,y,z)
 }
 m.desk(display[0],display[1],display[2],3.8,1.62)
 ausbau(m)
 seitenbau(m)
 bestuecken(m)
 // Bewegte Kleinteile stehen auf diesen festen Möbeln. Die Markierung
 // erlaubt ein einmaliges Ausweichen beim Laden eines alten Spielstands.
 const neu=(detail,x,y,z,w,h,d,mat='metal')=>m.block('detail',x,y,z,w,h,d,mat,{detail,mobiliar:true})
 if(m.id==='bahnhof'){
  neu('etiketten',49.5,0,39.6,4.3,1.06,1.54)
  neu('zeitungsstand',57.6,5,30.8,3.84,1.22,1.26,'wood')
 }
 if(m.id==='hotel'){
  neu('fruehstueck',48,10,13,2.46,.81,1.31,'wood')
  for(const z of [8.5,18.1])neu('dachbeet',54.36,10,z,.78,.88,3.24,'wood')
  for(const z of [9.5,16.5])neu('mast',43.5,10,z,.13,2.76,.13)
  // Die gefalteten Bahnen teilen sich die obere Kante. An beiden
  // Enden ist der Saum hochgerafft. Nur der Stoff nimmt die Sicht.
  m.sichtstoff=Array.from({length:12},(_,i)=>{
   const h=2.04-[.92,.53,.22,.06,0,0,0,0,.08,.16,.42,.74][i]
   return {x:43.5,y:12.54-h/2,z:13+(i-5.5)*7/12,w:.05,h,d:7/12}
  })
  m.sichtstoffBei=s=>{
   const breite=vorhangBreite(s)
   if(breite===1)return m.sichtstoff
   return m.sichtstoff.map(b=>{
    const rand=b.z<13?9.5:16.5
    return {...b,z:rand+(b.z-rand)*breite,d:b.d*breite}
   })
  }
 }
 if(m.id==='server')neu('druckstand',52.8,0,11.6,2.46,2.36,.62)
 if(m.id==='sturm'){
  neu('decklast',34.6,0,51.7,4.2,1.47,3.16,'wood')
  neu('poller',40.15,0,52.4,.84,1.03,.84)
 }
 m.breakables=m.solids.filter(b=>b.damageId)
 m.lamps=m.breakables.filter(b=>b.kind==='lamp')
 return m
}
// Eine ausgesparte Pforte schliesst nur den Durchgang und keinen ganzen Raum.
function wand(m,z,y,from,to,gap,w,key){
 if(gap-w/2>from)m.wall((from+gap-w/2)/2,y,z,gap-w/2-from,.46)
 if(gap+w/2<to)m.wall((to+gap+w/2)/2,y,z,to-gap-w/2,.46)
 if(key)m.block('gate',gap,y,z,w,3.65,.36,'metal',{gate:key})
}
function bahnhof(plan){
 const m=ort(plan,'bahnhof','Zürich HB','Das zweite Billett','Landesmuseum',69,76,[27,0,72,-.36],['carbine','pump'],
 ['Billettschalter','Gepäckhalle','Perron','Gleis 2'],
 'Hol den Gepäckschein am Schalter. Fang Emils Wagen in der Westhalle ab oder warte an Gleis 2. Lass dort den Koffer öffnen und entkomm über den Perron.',
 'Im Koffer liegt eine Rechnung vom Seehotel. Sie ist auf Dianas Namen ausgestellt.',
 [[[17,0,56,'radio'],[38,0,52,'guard'],[30,0,50,'melee'],[8,0,46,'guard']],
 [[11,5,27,'guard'],[23,5,25,'melee'],[33,5,31,'guard'],[48,5,29,'radio']],
 [[39,0,17,'guard'],[18,0,14,'melee'],[31,0,21,'shield'],[47,0,11,'guard']],
 [[9,0,9,'guard'],[28,0,6,'radio'],[17,0,7,'guard'],[5,0,23,'melee']]],
 [[[['billet',27,1.35,65.35,'Beleg','Billettschalter · Gepäckschein holen','Emils Gepäckschein nehmen']]],
  [[['gepaeck',9.65,1.04,6,'E. Keller','Gleis 2 · Gepäckwagen abfangen','Emils Koffer vom Wagen nehmen']]],
  [[['fach',14.6,1.57,7.8,'Ausgabe','Gleis 2 · Koffer an der Ausgabe öffnen','Schloss mit dem Beleg entsperren']]],
  [[['perron',26.9,6.24,25.1,'Perron','Perron · Beleg abgeben und einsteigen','Beleg einwerfen und einsteigen']]]])
 m.boundary(0,1.22,'rim')
 // Gleis 1 schneidet die Halle unter dem Fussgängersteg. Hinter dem
 // Prellbock bleibt immer ein vier Meter breiter Durchgang zum Dienstweg.
 m.block('pendel',23.4,0,-19.5,3.12,3.73,39,'metal',{dynamic:'schicht',pendel:true,sweepZ:72})
 m.block('koffer',9.65,0,51,1.06,.94,1.46,'metal',{dynamic:'gepaeck',sweepZ:45})
 for(const z of [75.6,46,3])for(const x of [2,52])m.block('pier',x,0,z,.9,12,.9)
 for(const z of [67,58])for(const x of [11,43])m.block('schalter',x,0,z,8,2.72,2.8,'wood')
 m.wall(27,0,65,11,.52,3)
 for(const x of [16,34]){
  m.ramps.push([x,x+4,33,47,'z',5,0],[x,x+4,11,23,'z',0,5])
  for(const u of [x,x+4]){m.wall(u,0,40,.25,14,1);m.wall(u,0,17,.25,12,1)}
 }
 m.decks.push([4,6.5,23,33,5],[6.5,10.4,23,24,5],[6.5,10.4,32,33,5],[10.4,50,23,33,5])
 for(const z of [23,33])for(const [a,b] of [[4,16],[20,34],[38,50]])m.rails.push([a,z,b,z,5])
 m.rails.push([4,23,4,33,5])
 for(const x of [8,16,26,36,46])m.block('pier',x,0,27,1.2,4.8,1.2)
 m.block('faecher',34,5,26,10,2.65,1.5)
 m.block('faecher',14.62,5,30,6.53,2.65,1.5)
 wand(m,60,0,0,21,16,5,'emilWeg');m.wall(21,0,55,.46,10)
 m.cover(28.5,0,13,5.6,2);m.cover(42,0,14,4,2);m.cover(13,0,19,5,2)
 m.sign('DIENSTWEG',16,3.87,60.21,4.2,.58);m.sign('GEPÄCK  ←',27.21,2.53,65.31,4.66,.58);m.sign('↓  GLEIS  2',42,7.65,24.95,4,.61)
 return werk(m,[[23,65.38,0,0,'HALLE'],[20.6,54,-R,1,'GEPÄCK']],[30,1.19,65.4,0],[37,58,-3,0],
 [[26,0,60],[12,0,54],[20,5,28],[42,5,27],[39,0,11],[9,0,11]],[[8,0,44],[47,0,58],[26,0,28]],
 [[5,0,53],[26,5,31],[46,0,5]],[19,0,69])
}
function hotel(plan){return seefluegel(plan,ort,werk)}
function server(plan){
 const m=ort(plan,'server','Rechenzentrum','Die kalte Kopie','Seewasserwerk',81,63,[8,0,59,.49],['rifle','mp'],
 ['Netzersatz','Kühlringe','Wasserkammer','Bandarchiv'],
 'Starte den Netzersatz und schalte einen Kühlring zu. Im Norden bieten die Tanks Deckung, im Süden zischt Kühlmittel. Hol das rote Band aus Laufwerk 04 und entkomm über die Laderampe.',
 'Von jedem Namen gibt es jetzt zwei Fassungen. Du bestimmst, wer die echten Namen erfährt.',
 [[[18,0,45,'guard'],[10,0,36,'guard'],[9,0,28,'radio'],[19,0,17,'melee']],
 [[25,0,15,'shield'],[30,0,27,'guard'],[34,0,39,'melee'],[32,0,57,'radio']],
 [[42,0,49,'guard'],[53,0,41,'guard'],[62,0,22,'melee'],[48,0,15,'radio']],
 [[55,5,7,'guard'],[35,5,7,'shield'],[18,5,8,'guard'],[13,5,16,'melee']]],
 [[[['strom',16.18,1.47,49.24,'Netz','Netzersatz · Generator starten','Notstrom einschalten']]],
  [[['kaltA',31,0,8.6,'A','Nordtanks · Kühlring A einschalten','Kühlring A zuschalten',0],
    ['kaltB',31,0,61.5,'B','Südleitung · Kühlring B einschalten','Kühlring B zuschalten',P]]],
  [],[[['bankrot',56,0,42,'Band 04','Laufwerk 04 · Rotes Band','Band auswerfen',0]]]])
 m.boundary(0,11.4);m.wall(8,0,53,9,.5)
 for(const x of [22,41]){m.wall(x,0,4,.52,8);m.wall(x,0,33.5,.52,37);m.wall(x,0,61,.52,4)}
 for(const [x,z] of [[6,38],[15,27],[6,23],[34,19],[28,32],[34,45],[47,39],[55,33],[49,22],[47,10]])
  m.block('rack',x,0,z,3.75,3.43,7.5)
 for(const x of [26,37])for(const z of [10,55])m.block('tank',x,0,z,3.4,4.5,3.4)
 // Das ehemalige Wartungsdeck ist der Fluchtweg. Die breite Verladung
 // hat ein sichtbares Tor und eine unversperrte Zufahrt auf der Rampe.
 m.ramps.push([55,60,11,26,'z',5,0])
 m.sign('↑   VERLAD   /   LIFT  2',57.5,8.54,5.04,4.24,.39)
 m.sign('RAMPE   ↑',57.5,3.86,25.77,4.28,.61)
 m.block('notschott',57.5,3.7,31,5.7,3.45,.25,'metal',{dynamic:'schicht',schott:true})
 for(const x of [54.49,60.51])m.block('pier',x,0,31,.26,7.21,.38)
 m.sign('←   SEITENGÄNGE   →',57.5,4.28,31.36,5.98,.5)
 m.sign('SERVICEBRÜCKE    +5 m  →',63.77,3.22,32,5.64,.56,-R)
 m.decks.push([4,61,3,11,5],[4,18,11,20,5])
 m.rails.push([4,3,61,3,5],[4,3,4,20,5],[4,20,18,20,5],[18,20,18,11,5],[18,11,55,11,5],[61,3,61,5,5],[61,10,61,11,5])
 for(const x of [20,37,52])m.cover(x,5,x===37?9:5,4,2)
 m.sign('A  ↑  RING  B  →',8,2.91,53.3,7,.83);m.sign('KÜHLRING   A',31,3.41,7.91,5,.81);m.sign('KÜHLRING   B',31,3.41,62.71,5,.81,P)
 return werk(m,[[9,53.4,0,0,'NETZ'],[22.45,25,R,1,'RING']],[40.55,1.19,44,-R],[10,46,3,0],
 [[11,0,41],[31,0,31],[12,0,13],[55,0,47],[51,0,15],[38,5,7]],[[17,0,32],[31,0,42],[50,0,55]],
 [[15,0,8],[24,0,59],[42,5,8]],[6,0,41])
}
function zug(plan){return gueterzug(plan,ort)}
function sturm(plan){
 const m=ort(plan,'sturm','Industriehafen','Die letzte Fähre','Tiefenbrunnen',69,72,[8,0,68,.44],['lmg','rifle'],
 ['Kai West','Drehkran','MS Möwe','Aktenvernichter'],
 'Schalte am Kai den Kran frei und schwenke ihn über die Möwe. Stoppe den Vernichter am Notgriff oder per Rücklauf im Steuerhaus. Hol das Original aus dem Einzug.',
 'Die Unterschrift auf dem geretteten Blatt führt direkt zum Verleger am Zürichberg.',
 [[[16,0,54,'guard'],[10,0,44,'guard'],[23,0,31,'melee'],[7,0,24,'radio']],
 [[29,0,49,'guard'],[25,0,28,'shield'],[15,0,9,'radio'],[35,0,12,'guard']],
 [[45,5,14,'guard'],[61,5,19,'guard'],[52,5,33,'radio'],[63,5,37,'melee']],
 [[53,5,47,'shield'],[62,5,54,'guard'],[58,5,61,'guard'],[48,5,57,'melee']]],
 [[[['stromkai',14.3,0,48.5,'KAI 3','Kai West · Kran mit Strom versorgen','Hauptschalter umlegen',0]]],
  [[['ketteA',27,0,33,'KRAN','Drehkran · Last zur Möwe schwenken','Last schwenken und Deckwache ablenken',0]]],
  [[['praege',61,5,35,'NOT-AUS','Möwe · Vernichter stoppen','Roten Notgriff ziehen',0],
    ['seefunk',54,10,66,'RÜCKLAUF','Steuerhaus · Einzug umkehren','Einzug rückwärts laufen lassen',P]]],
  [[['original',61,6.45,35.3,'Vertrag','Möwe · Vertrag aus dem Einzug retten','Geprägtes Original herausziehen']]]])
 m.boundary(0,1.22,'rim')
 m.wall(8,0,62,10,.58,3)
 for(const [x,z,w,d] of [[6,51,7,10],[20,58,5,11],[20,38,8,11],[8,16,7,7],[33,42,5,9],[17,17,6,12]])m.block('container',x,0,z,w,3.51,d)
 // Die frühere Besatzung wird bei der Wiederaufnahme unverändert aufgebaut.
 m.altePosten=m.patrols
 m.patrols=m.patrols.map(gruppe=>gruppe.slice())
 m.patrols[2][3]=[50,10,58,'melee']
 m.patrols[3][3]=[56,10,62,'guard']
 m.block('water',55,0,36,28,1.15,72)
 m.ramps.push([28,33,14,30,'z',5,0]);m.decks.push([28,33,10,14,5],[42,67,6,68,5])
 m.block('laufsteg',37.5,4.76,12,9,.24,4,'metal',{dynamic:'schicht',planke:1,floor:true})
 for(const z of [10,14])m.block('reling',37.5,5,z,9,1.07,.126,'metal',{dynamic:'schicht',planke:1})
 m.rails.push([28,10,33,10,5],[28,10,28,14,5],[42,6,42,10,5],[42,14,42,68,5],[42,68,67,68,5],[67,68,67,6,5],[67,6,42,6,5])
 m.sign('NOT-AUS  →',60,7.39,23.43,3.69,.54,P);m.sign('KARTENRAUM',56,8.14,50.7,4,.62,P)
 for(const [x,z] of [[49,20],[60,28],[60,46]])m.block('container',x,5,z,7,3.34,9)
 wand(m,51,5,46,64.24,56,5);m.wall(64.62,5,51,.76,.46,4.29)
 for(const x of [46,65])m.wall(x,5,59,.4,16,4.17)
 m.wall(55,5,67,18,.4,1.38)
 m.wall(55,8.24,67,18,.4,.93)
 for(const [x,w] of [[46.35,.7],[51.5,.4],[56.5,.4],[62.65,2.7]])m.wall(x,6.38,67,w,.4,1.86)
 m.sign('KAI  3   •   FÄHREN',8,2.41,62.35,6.95,.6);m.sign('M S   M Ö W E',55,8.72,50.73,7,.87,P)
 return werk(m,[[6,62.45,0,0,'WEST'],[13,61.53,P,1,'KRAN']],[12,1.19,62.45,0],[24,46,3,0],
 [[13,0,49],[17,0,27],[31,0,9],[55,5,13],[57,5,38],[55,5,59]],[[16,0,52],[12,0,22],[54,5,31]],
 [[6,0,35],[25,0,14],[61,5,40]],[15,0,65])
}
function villa(plan){
 const m=ort(plan,'villa','Villa am Zürichberg','In eigener Sache','Zürichberg',64,79,[32,0,60,-.71],['lever','mp'],
 ['Gartenloge','Musikzimmer','Geheimgang','Privatdruckerei'],
 'Lies das Lieferbuch an der Gartenloge. Geh über die Bücherwand oder den Zugang des Setzers zum Satzkasten. Sichere die Druckerei und drucke Dianas Gegendarstellung.',
 'Unter der Gegendarstellung steht zum ersten Mal Dianas eigener Name.',
 [[[13,0,46,'guard'],[46,0,42,'guard'],[24,0,39,'radio'],[56,0,54,'melee']],
 [[11,0,30,'guard'],[22,0,24,'melee'],[14,0,10,'guard'],[24,0,10,'radio']],
 [[35,0,14,'guard'],[44,0,8,'melee'],[56,0,12,'shield'],[48,0,21,'guard']],
 [[46,0,30,'radio'],[53,0,42,'guard'],[38,0,39,'guard'],[40,0,26,'melee']]],
 [[[['loge',25.05,1.27,53.23,'Lieferbuch','Gartenloge · Lieferbuch prüfen','Eintrag des Setzers lesen']]],
  [[['buchwand',28,0,12,'Bibliothek','Bibliothek · Zum Privatsaal','Bücherwand verschieben',0]]],
  [[['satzkasten',59.01,1.33,15.51,'Satz','Privatarchiv · Drucksatz abholen','Dianas Drucksatz nehmen']]],
  [[['ausgabe',39,0,35.5,'AUFLAGE','Privatdruckerei · Dianas Gegendarstellung','Gegendarstellung drucken',0]]]])
 // Das erste Exemplar rutscht auf das Auslagebrett rechts der Walzen.
 m.spots.probe=[42.62,1.23,36.15]
 m.tasks.probe={tag:'Abzug',title:'Am Auswurf · Erste Zeitung greifen',label:'Ersten Abzug nehmen',angle:0}
 m.block('ablage',42.62,0,36.15,2.27,1.06,1.39,'wood')
 m.wall(32,0,0,64,.32,4.9);m.wall(32,0,79,64,.32,4.9)
 m.wall(64,0,39.5,.32,79,4.9)
 for(const [a,b] of [[0,4],[16,79]])m.wall(0,0,(a+b)/2,.32,b-a,4.9)
 m.wall(0,0,10,.32,12,.77);m.wall(0,4.18,10,.32,12,.72)
 m.block('seefenster',0,.77,10,.18,3.41,12,'glass')
 m.wall(32,0,55,20,.51,2.9)
 wand(m,35,0,0,30,16,5)
 m.wall(30,0,25,.52,22,6.3);m.wall(30,0,5,.52,10,6.3)
 m.block('gate',30,0,12,.44,3.83,4,'wood',{gate:'buchwand'})
 m.wall(30,0,42,.52,12);wand(m,48,0,30,64,47,4,'presseWeg')
 // Eingänge beidseits der Walze. Der Archivposten nutzt den Ostflügel,
 // sein Kollege kann durch den Westdurchgang hinter die Pressen kommen.
 wand(m,24,0,30,41,34,4);wand(m,24,0,41,64,51,4)
 m.wall(46,0,7,.54,6);m.wall(46,0,16,.54,6);m.wall(39,0,19,14,.52)
 m.wall(38,0,7,.44,6);m.wall(38,0,16,.44,6);m.wall(19,0,12,.46,17)
 m.block('piano',9,.69,9,1.5,.36,2.3,'wood')
 for(const j of [-1,1])for(const q of [-1,1])m.block('klavierbein',9+j*.56,0,9+q*.85,.084,.69,.084,'wood')
 for(const [x,z] of [[24,6],[23,20],[6,28],[36,16],[55,20],[42,44]])m.shelf(x,0,z,7.3,1.4)
 m.sign('ARCHIV  •  SATZ',47,3.92,48.32,5,.61)
 for(const [x,z] of [[17,53],[44,56],[53,50],[24,46]])m.block('planter',x,0,z,7,1.26,2.5)
 for(const [x,z] of [[39,32],[51,39],[57,29]])m.block('presse',x,0,z,5,2.78,3.74)
 m.sign('ARCHIV',37.71,3.55,11.5,3,.56,-R);m.sign('VILLA   •   MORGENROT',34,2.19,55.42,6.73,.65)
 return werk(m,[[28,55.42,0,0,'GARTEN'],[18.6,8,-R,1,'FLÜGEL']],[29.56,1.19,23,-R],[16,23,-3,0],
 [[21,0,49],[11,0,13],[23,0,17],[50,0,9],[48,0,30],[37,0,39]],[[8,0,19],[31.34,0,14.9],[56,0,42]],
 [[20,0,42],[20.05,0,15],[40,0,7]],[48,0,54])
}
export function zweiteOrte(plan){
 return Object.fromEntries([bahnhof,hotel,server,zug,sturm,villa].map(fn=>{const m=fn(plan);return [m.id,m]}))
}
