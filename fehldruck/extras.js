import {einsatzOrte} from './einsatzorte.js'
import {verlag,montage} from './sonderbau.js'
import {fracht} from './kran.js'
import {hafenbau} from './kai.js'
import {postBahnX,bankTor} from './einsatz-ereignis.js'
import {tunnel,vault,deliveryPose} from './world-maps.js'
import {zweiteOrte,gepaeckZ,schichtPose} from './schicht-orte.js'
import {outfit,cartAt} from './revier.js'
// Sondereinsätze. Alle Masse in Metern. Positionen sind auch für Gegner,
// Geschosse, Zielmarken und die tatsächlich gezeichneten Körper verbindlich.
function plan(info){
 const solids=[],decks=[],ramps=[],rails=[],spots={},tasks={},signs=[]
 function block(kind,x,y,z,w,h,d,mat='metal',extra={}){
  solids.push({kind,x,y:y+h/2,z,w,h,d,mat,...extra})
 }
 const wall=(x,y,z,w,d,h=4.8)=>block('wall',x,y,z,w,h,d,'tile')
 const cover=(x,y,z,w,d,h=1.15)=>block('crate',x,y,z,w,h,d,'wood')
 const desk=(x,y,z,w,d,platz)=>{
  const geschlossen=!platz||['empfang','theke','rueckgabe','regie','technik','loge','stellpult','kasse'].includes(platz)
  block('desk',x,y,z,w,.91,d,'wood',{platz,geschlossen})
 }
 const shelf=(x,y,z,w,d)=>block('shelf',x,y,z,w,2.57,d,'wood')
 function boundary(y,h,kind='wall'){
  const {width:w,depth:d}=info
  for(const x of [0,w])block(kind,x,y,d/2,.32,h,d,kind==='glass'?'glass':'metal')
  for(const z of [0,d])block(kind,w/2,y,z,w,h,.32,kind==='glass'?'glass':'metal')
 }
 // Ein Arbeitsschritt kann mehrere Ziele enthalten. Ihre Reihenfolge ist frei.
 function task(key,x,y,z,title,label,tag,angle=0){
  spots[key]=[x,y+1.24,z]
  tasks[key]={title,label,tag,angle}
  block('console',x,y,z,1.16,1.15,.89,'metal',{key})
 }
 function supply(key,x,y,z){
  spots[key]=[x,y+.86,z]
  block('supply',x,y,z,1.28,.7,.82,'wood',{key})
 }
 function sign(...args){signs.push(args)}
 return {...info,solids,decks,ramps,rails,spots,tasks,signs,block,wall,cover,desk,shelf,boundary,task,supply,sign}
}
const P=Math.PI,R=P/2
function tower(){
 const m=plan({
  name:'Hochhaus',title:'Über den Dächern',zone:'Verlagsturm',width:58,depth:59,
  lead:'Hol den Ausweis in der Westloge und such das Original im Archiv. Gib die Reserveleitung in der Direktion frei und schalte am Mast um.',
  result:'Ganz Zürich hört das ungeschnittene Interview.',
  spawn:[29,0,45,0],guns:['mp','pump'],sections:['18 · Sky-Lobby','19 · Archiv','20 · Direktion','21 · Sendemast'],
  steps:[[['ausweis']],[['negativ'],['lift']],[['regie']],[['air']]],
  patrols:[
   [[23,0,31,'guard'],[38,0,29,'guard'],[12,0,17,'radio'],[8,0,30,'melee'],[47,0,13,'guard'],[32,0,9,'guard']],
   [[9,5,10,'guard'],[14,5,27,'radio'],[33,5,36,'guard'],[44,5,38,'melee'],[51,5,12,'guard'],[29,5,11,'shield']],
   [[29,10,14,'shield'],[23,10,11,'guard'],[36,10,12,'guard'],[8,10,25,'melee'],[15,10,42,'radio'],[47,10,20,'guard'],[46,10,38,'guard']],
   [[7,15,40,'guard'],[49,15,41,'melee'],[28,15,32,'shield'],[15,15,17,'guard'],[41,15,15,'radio'],[32,15,6,'sniper']]
  ]
 })
 const {block,wall,desk,cover,shelf,sign,task,supply,ramps,rails,decks}=m
 facade(m);m.boundary(15,1.48,'rim')
 // Das Galerieviereck lässt den Blick bis zum Empfang frei.
 for(const x of [2,52]){
  ramps.push([x,x+4,7,19,'z',5,0],[x,x+4,27,39,'z',10,15])
  // Die Innenwand schliesst bündig mit der Laufkante ab. Ragt sie
  // unter dem Holm vor, gerät beim Abstieg der Fuss in die Wand.
  const a=x===2?6.07:51.93
  wall(a,0,13,.14,12)
  wall(a,10,33,.14,12)
  wall(x+2,0,7,4,.26)
  wall(x+2,10,39,4,.26)
  sign('19 ↑ ARCHIV',x+2,4.35,7.17,3.77,.72,0)
  sign(x===2?'LIFT  →':'←  LIFT',x+2,7.14,.22,3.77,.68,0)
  sign('DACH ↑ 21',x+2,14.3,38.83,3.75,.76,P)
  for(const b of [x,x+4])rails.push([b,7,b,19,5],[b,27,b,39,15])
  rails.push([x,19,x+4,19,5],[x,27,x+4,27,15])
  // Gesperrter Zwischenlauf auf 19 mit abgerissenen Stufen und Absperrgitter.
  block('wreck',x+2,5,23,4,3.3,3.5)
  sign('20  ×  TREPPE DEFEKT',x+2,7.46,21.2,3.88,.54,P)
  sign('20  ×  NUR MIT LIFT',x+2,7.46,24.8,3.88,.54,0)
 }
 decks.push([0,58,0,7,5],[0,2,7,19,5],[56,58,7,19,5],[6,52,7,15,5],
  [6,19,15,19,5],[39,52,15,19,5],[0,19,19,33,5],[39,58,19,33,5],[0,58,33,48,5])
 rails.push([19,15,39,15,5],[19,33,39,33,5],[19,15,19,33,5],[39,15,39,33,5])
 // Die Kabine fährt genau ein Stockwerk. Vor der oberen Schachttür ist kein Zwischenboden.
 decks.push([0,26,0,5,10],[32,58,0,5,10],[0,58,5,48,10],
  [0,58,0,27,15],[0,2,27,39,15],[6,52,27,39,15],[56,58,27,39,15],[0,58,39,48,15])
 for(const x of [26,32])wall(x,5,2.5,.34,5,9.8)
 for(const [x,w] of [[26.65,1.3],[31.35,1.3]])wall(x,5,5,w,.35,9.8)
 for(const y of [5,10])wall(29,y+3,5,3.4,.35,1.8)
 block('cabin',29,4.8,2.5,6,.2,5,'metal',{dynamic:'cabin',floor:true})
 block('shutter',29,10,5,3.4,3,.28,'metal',{dynamic:'upperShutter'})
 block('shutter',29,5,5,3.4,3,.28,'metal',{dynamic:'lowerShutter'})
 m.spots.lift=[29,6.23,.62]
 m.tasks.lift={title:'Glaslift im Norden · 20',label:'20 drücken · Direktion',tag:'20 ↑'}
 sign('20  ↑  DIREKTION',29,8.54,5.21,5.8,.8,0)
 sign('19  /  ARCHIV',29,7.44,15.12,6.5,1,0)
 // Empfang, zwei Seitentrakte und Türen zum Umlaufen der Pförtner.
 desk(29,0,26,11,2,'empfang');desk(24.35,0,23.6,1.7,3,'theke');desk(33.65,0,23.6,1.7,3,'theke')
 // Die Sicht zur Mitte bleibt frei. Die Aufsätze stehen links und rechts an den Arbeitsplätzen.
 for(const [x,y,z,anzeige,seite] of [[26.2,0,25.8,'daten',-1],[7.14,0,24,'kamera',1],
  [48.9,0,23.88,'daten',1],[13.3,10,39.94,'daten',-1],[48.1,10,39.86,'sendung',-1],
  [49.05,10,39.86,'kamera',-1],[47.04,10,16.81,'daten',-1]])block('schirm',x,y+1.13,z,.89,.47,.124,'metal',{anzeige,seite})
 block('emblem',29,0,17,11,4.8,1.4)
 sign('MORGENROT',29,3.04,17.73,10,1.15,0)
 sign('18   /   SKY-LOBBY',29,1.88,17.74,6,.55,0)
 for(const x of [14,44]){
  for(const z of [12,36])block('pier',x,0,z,1.4,10,1.4)
  wall(x,0,22,.38,14);wall(x,0,42,.38,7)
  desk(x===14?8:50,0,24,6,1.45,x===14?'loge':'technik')
  cover(x===14?9:49,0,35,3,3)
 }
 // Hohe Postfächer auf der Rückseite der Loge lassen den vorderen Tresen offen.
 block('postfach',5.86,.91,23.62,1.68,1.57,.49,'metal')
 // Die Verzeichnistafel deckt auch im Stehen. Über die Lehne rechts reicht der Blick zur Theke.
 block('verzeichnis',25.6,0,40,4.9,1.95,1.5)
 block('wartebank',32.4,0,40,4.9,1.27,1.5,'wood')
 for(const x of [20,38]){
  block('planter',x,0,38,6,1.45,2)
  block('pier',x,0,12,1.15,10,1.15)
 }
 sign('← LOGE',14.24,2.4,22,4,.79,R)
 sign('TECHNIK →',43.76,2.4,22,5,.79,-R)
 supply('med1',30,0,20);supply('ammo1',18,0,7)
 // Die Loge hat eine tiefe Rückwand. Unter den Sichtfenstern lässt sich
 // geduckt zur Treppe vorrücken, stehend bleibt die Galerie ein Risiko.
 for(const z of [24,30.92,37.84])block('screen',3.6,0,z,.37,1.49,6.88)
 shelf(6.64,5,9.02,.9,9.2)
 shelf(14.88,5,4.27,17.36,.98)
 shelf(21.7,5,7.94,.94,5.9)
 block('screen',5.86,10,24.25,.27,3.71,5.56)
 for(const z of [12,18.92])block('screen',3.1,10,z,.37,1.59,6.89)
 // Archiv, Magazin und Lesesaal. Mehrere Querverbindungen zwischen den Regalen.
 for(const x of [8,11,14,17]){
  shelf(x,5,18+(x%2)*3,1.04,9);shelf(x,5,31+(x%2)*3,1.04,7)
 }
 for(const z of [14,18,22,30,34])shelf(45+(z===22?2:0),5,z,9,1.1)
 for(const b of m.solids)if(b.kind==='shelf'&&b.x===11&&b.z===21)b.fach=true
 desk(20,5,40,5,1.6,'rueckgabe');desk(29,5,40,5,1.6,'negative');desk(38,5,40,5,1.6,'galerie')
 wall(29,5,44,20,.35)
 sign('NEGATIVE  /  09',29,7.8,43.79,7,.88,P)
 sign('×  TREPPE GESPERRT    •    LIFT ↑',29,8.68,15.12,10,.76,0)
 block('screen',27.9,5,8.75,5.53,1.45,.73)
 supply('med2',24,5,8);supply('ammo2',34,5,8)
 // Ein Schild rückt aus der Mitte vor. Zwei Kopierer schützen die Flanken der Kabine.
 for(const x of [25.8,32.2])block('copier',x,10,7.4,2.3,1.74,2,'metal')
 for(const x of [12,46])sign('DACH ↑ 21',x,13.2,8.76,5.9,.8,P)
 sign('← DACH    /    DACH →',29,12,20.78,8,.52,P)
 // Sichtschutz schliesst die diagonale Schusslinie durch beide Bürotüren.
 for(const x of [14,44])shelf(x,10,20,4,.72)
 shelf(42.54,10,16,2.74,.76)
 wall(29,10,21,12,.38)
 sign('DIREKTION   /   20',29,12.91,20.78,10,.92,P)
 for(const x of [18,40]){
  for(const z of [8,23,39])glazing(m,'buero-'+x+'-'+z,false,x,z-5,z+5,10,4.8,4)
  const cx=x===18?10:48
  desk(cx,10,17,8,2,x===18?'sitzung':'sekretariat');wall(cx,10,9,9,.38)
  shelf(cx,10,30,1.4,10)
  desk(cx+1,10,40,6,1.5,x===18?'galerie':'regie')
 }
 for(const z of [26,30,34,38])for(const x of [24,34])desk(x,10,z,6,1.65,(x===24)===(z===26||z===34)?'seminar':'galerie')
 supply('med3',29,10,24);supply('ammo3',13,10,22)
 // Die Scheibe endet auf Bodenniveau, die Stahlpfosten bleiben unpassierbar.
 for(const v of [4.11,7.72])block('mullion',23.6,10,v,.16,4.8,.14)
 block('pane',23.6,10,5.915,.057,3.25,3.47,'glass',{damageId:'sprung-20',dive:true})
 block('transom',23.6,13.25,5.915,.14,1.55,3.47,'glass')
 block('kipptisch',21.8,10,7.75,3.4,.91,1.3,'wood',{fall:1,damageId:'tisch-20'})
 // Die tragenden Pfosten des Westbüros bleiben auch im Durchgang stehen.
 for(const b of m.solids.filter(b=>b.x===18&&b.z===8&&b.w<.19&&['guardBar','sill'].includes(b.kind))){
  b.d=5;b.z=10.5
 }
 for(const b of m.solids.filter(b=>b.damageId?.startsWith('buero-18-8-')&&b.z<8)){
  if(b.z>5.5){b.h=1.13;b.y=13.155} // Oberlicht über dem Durchgang zum Nebenraum
  else{b.h=3.72;b.y=11.86;b.dive=true}
 }
 block('kippakte',37,10,24,1.49,2.21,.68,'metal',{fall:1,damageId:'akten-20'})
 block('loescher',35.31,10.15,20.9,.37,1.13,.4,'metal',{damageId:'pulver-20'})
 block('brause',29,13.62,30,.4,.43,.4,'metal',{damageId:'brause-20'})
 block('fuellung',39.7,5,32,1.94,2.55,.14,'wood',{fall:-1,damageId:'tuer-archiv'})
 for(const x of [38.67,40.73])block('mullion',x,5,32,.12,2.71,.27)
 block('mullion',39.7,7.55,32,2.18,.16,.27)
 sign('LESESAAL   /   19',39.7,7.92,31.88,3.1,.42,P)
 for(const [x,z,w,d] of [[15,34,7,4],[43,34,7,4],[29,24,12,6],[10,14,5,5],[48,14,5,5]])block('fan',x,15,z,w,2.6,d)
 for(const x of [20,38])cover(x,15,12,3,3)
 // Lüftungskanal am Rand der Westtreppe. Der niedrige Rücklauf
 // schirmt den schmalen Wartungsweg neben dem Dachrand ab.
 block('duct',6.28,15,35.4,.45,2.38,12.8)
 block('duct',3.5,15,41.51,5.8,1.84,.71)
 block('duct',3.34,15,18.8,1.24,1.75,23.8)
 block('duct',14.46,15,4.12,20,1.62,1.23)
 block('duct',25.48,15,7.66,.89,1.61,5.38)
 block('mast',29,15,7,3,13,3)
 verlag(m)
 task('ausweis',2.44,0,31,'Westloge · Dienstausweis holen','Ausweis der Direktion nehmen','LOGE',-R)
 task('negativ',22.84,5,2.77,'Archiv · Originalband sichern','Interview aus Fach 09 nehmen','BAND')
 task('regie',2.41,10,6.14,'Direktion · Westregie','Interview auf Reserve legen','REGIE',-R)
 task('air',29,15,9.18,'Mast · Auf Reserve umschalten','Reserveleitung auf Sendung','RESERVE')
 sign('91,7 MHz   /   RESERVE',29,18.2,8.6,4.8,.61,0)
 return m
}

function depot(){
 const m=plan({
  name:'Tramdepot',title:'Die letzte Neun',zone:'Depot West',width:112,depth:88,
  lead:'Linie 9 rollt mit den falschen Zeitungen los. Hol den Dienstplan, schalte den Strom am Gleisfeld ein und sperre die Ausfahrt. Bremse im Führerstand.',
  result:'Linie 9 bleibt im Depot. Keine einzige Zeitung erreicht den Kiosk.',
  spawn:[7,0,84,0],guns:['carbine','revolver'],sections:['Wagenhalle','Gleisfeld','Stellwerk','Abstellgleis'],
  steps:[[['dienstplan']],[['speisung']],[['signal']],[['tram']]],
  patrols:[
   [[39,0,66,'guard'],[58,0,65,'guard'],[11,0,67,'radio'],[19,0,77,'melee'],[79,0,65,'guard'],[86,0,74,'radio'],[46,0,49,'sniper']],
   [[14,0,42,'guard'],[7,0,24,'shield'],[27,0,13,'guard'],[43,0,26,'radio'],[67,0,11,'melee'],[80,0,38,'guard'],[88,0,20,'guard']],
   [[27,5,40,'guard'],[69,5,40,'guard'],[48,5,35,'shield'],[53,5,43,'radio'],[34,0,40,'guard']],
   [[23,0,58,'melee'],[36,0,60,'guard'],[62,0,56,'shield'],[70,0,63,'guard'],[48,0,75,'guard'],[28,0,81,'radio'],[24,5,40,'guard','signal'],[70,5,40,'melee','signal']]
  ]
 })
 const {block,cover,desk,wall,task,sign,supply,ramps,decks,rails}=m
 m.boundary(0,11)
 for(const x of [16,34,60,78])for(const z of [11,33,55,77])block('pier',x,0,z,1.1,11,1.1)
 for(const x of [10,25,40,54,69,84]){
  const z=x===40?52:x===54?64:x===25?72:x===69?55:39
  const car={track:x,centre:z,dynamic:'tram',sweepZ:x===54?46:0}
  // Zweiflüglige Aussenschiebetüren und ein durchgehender Mittelgang.
  for(const i of [-1,1]){
   if(x!==54||i<0)block('cab',x,0,z+i*11,3.5,3.65,2,'metal',{...car,side:i})
   if(x===54){
    block('balg',x+i*1.26,0,z+11,.87,3.5,2,'metal',car)
    for(const [offset,d] of [[13.7,3.4],[19.85,3.9]])block('car',x+i*1.66,0,z+offset,.23,3.5,d,'metal',car)
   }
   for(const [offset,d] of [[-8,4],[0,7],[8,4]])block('car',x+i*1.66,0,z+offset,.23,3.5,d,'metal',car)
   if([10,54,84].includes(x))for(const t of [-1,1])for(const slide of [-1,1]){
    block('tramDoor',x+i*1.836,0,z+t*4.75+slide*.625,.105,3.48,1.25,'metal',{...car,dynamic:'tramDoor',slide,side:i})
   }
  }
  block('roof',x,3.5,z,3.6,.21,23.9,'metal',car)
  if(x===54){
   block('roof',x,3.5,z+17.33,3.6,.21,10.76,'metal',car)
   block('cab',x,0,z+22.26,3.5,3.65,1.25,'metal',{...car,side:1})
  }
 }
 for(const [x,z,w,d] of [[8,63,16,.4],[16,70,.4,8],[86,60,16,.4],[78,69,.4,10],[35,21,19,.4],[66,25,15,.4],[47,76,7,1]])wall(x,0,z,w,d,4.4)
 wall(6,0,81.86,7.7,.48,3.7)
 wall(12,0,83.6,.38,8.8,3.7)
 sign('LINIE   9     /     DEPOT WEST',7,2.21,82.174,3.28,.37,0)
 sign('←  STEG       GRUBE  →',7,1.42,82.174,3.28,.36,0)
 sign('DEPOT WEST',47,3.14,76.54,6.7,.94,0)
 sign('←   STEG     /     GRUBE   →',47,2,76.54,6.6,.55,0)
 desk(8,0,72,7,1.6,'werkbank');desk(87,0,72,6,2,'ausgabe')
 block('werkzeug',8,.91,71.42,5.6,1.28,.134)
 block('werkzeug',87,.91,71.22,3.96,.91,.134)
 for(const [x,z,w,d,h] of [[32,69,3.4,2.5,2],[73,70,2.6,3.4,1.15],[47,59,3,3,1.15]])block('teilewagen',x,0,z,w,h,d)
 for(const [x,z,w,d,h] of [[32,81,5,3,2.05],[62,80,5,3],[20,39,4,8],[32,31,6,4],[59.6,20,6,2,2],[67,32,4,4],[64,15,4,3],[23,23,4,3]])cover(x,0,z,w,d,h)
 for(const x of [20,74]){
  ramps.push([x-2,x+2,15,37,'z',0,5],[x-2,x+2,43,63,'z',5,0])
  decks.push([x-2,x+2,37,43,5])
  const a=x===20?18:76
  rails.push([a,37,a,43,5])
 }
 decks.push([22,38,38,42,5],[38,56,32,47,5],[56,72,38,42,5])
 // Der kurze Wartungssteg führt vom Stellwerk zum vorderen Einstieg.
 ramps.push([56.6,59.05,42,61,'z',5,0])
 rails.push([22,38,38,38,5],[22,42,38,42,5],[56,38,72,38,5],[59.05,42,72,42,5])
 sign('↑   STEG   /   09',57.84,4.18,46,3.91,.62,0)
 sign('↑   STELLWERK   /   HALT',57.84,3.45,46,3.91,.51,0)
 sign('HARDTURM   /   09',54,4.12,5.93,6.8,.88,0)
 for(const z of [32,47])glazing(m,'depot-z'+z,true,z,38,56,5,4.6,5)
 for(const x of [38,56]){wall(x,5,35,.3,6);wall(x,5,44.5,.3,5)}
 for(const x of [42,52]){
  desk(x,5,39,3,2,'stellpult')
  block('stelltafel',x,5.91,38.35,2.93,1.21,.127)
 }
 sign('STELLWERK  09',47,8.5,47.21,12,1.38,0)
 montage(m)
 task('dienstplan',12.58,0,72,'Wagenhalle · Dienstplan holen','Schaltplan der Linie 9 nehmen','PLAN')
 task('speisung',31,0,46,'Gleisfeld · Strom einschalten','Stellwerk mit Strom versorgen','STROM')
 task('signal',44,5,34,'Stellwerk · Sperrsignal','Ausfahrt sperren','HALT')
 m.spots.tram=[54,1.33,55.1];m.tasks.tram={title:'Linie 9 · Im Führerstand bremsen',label:'Fahrhebel auf Notbremse',tag:'09'}
 sign('LINIE 9  /  ÜBER DIE GRUBE  →',47,3.86,76.54,6.85,.49,0)
 sign('↑   STELLWERK   /   AUSFAHRT',60,3.77,77.62,7.1,.68,0)
 for(const [n,x,z] of [[1,19,69],[2,59,9],[3,46,44]]){
  supply('med'+n,x,n===3?5:0,z);supply('ammo'+n,x+2,n===3?5:0,z)
 }
 return m
}

function port(){
 const m=plan({
  name:'Güterhafen',title:'Schwarze Fracht',zone:'Werdhölzli',width:96,depth:99,
  lead:'Hol den Frachtbrief beim Zoll und prüfe die Plombe im Containerhof. Schalte den Kran frei, klinke die Druckplatten aus und erreiche Dianas Beiboot.',
  result:'Die Druckplatten bleiben am Kai. Die MS Morgenrot legt ohne die Fracht ab.',
  spawn:[10,0,85,0],guns:['rifle','mp'],sections:['Zollhof','Verlad','Portalkran','Südsteg'],
  steps:[[['zollschein']],[['plombenNr']],[['kranCode'],['crane']],[['boat']]],
  patrols:[
   [[9,0,67,'guard'],[25,0,64,'radio'],[52,0,72.1,'guard'],[44,0,57,'melee'],[11,0,39,'guard'],[37,0,32,'guard'],[19,0,18,'sniper']],
   [[57,0,20,'guard'],[84,0,13,'radio'],[90,0,29,'guard'],[76,0,52,'shield'],[69,0,67,'melee'],[88,0,75,'guard']],
   [[50,0,18,'guard'],[47,5,28,'shield'],[56,5,44,'guard'],[55,5,55,'radio'],[51,0,50,'melee'],[74,0,40,'sniper']],
   [[32,0,42,'shield'],[17,0,48,'guard'],[33,0,67,'melee'],[56,0,73,'radio'],[52,0,75.3,'guard'],[77,0,78,'guard']]
  ]
 })
 const {block,cover,desk,wall,task,sign,supply,ramps,decks,rails}=m
 wall(0,0,49.5,.46,99,9)
 // Zollschuppen mit drei Ausgängen. Container bilden versetzte Sichtachsen.
 wall(7.6,0,56,15.2,.4,7);wall(23.9,0,56,10.2,.4,7);wall(29,0,62,.4,12,7);wall(29,0,83,.4,14,7)
 wall(14,0,67,.38,13);desk(6,0,62,6,2,'fracht');desk(22,0,72,7,2,'zoll')
 block('frachtbrief',22,.91,71.31,2.74,1.16,.102,'wood')
 m.shelf(11,0,80,9,1.24)
 sign('KAI   04   /   KRAN  →',11,1.78,80.68,6.5,.76,0)
 block('roof',14,7,73,30,.33,34)
 sign('ZOLL  /  04',29.25,5,62,7,1.2,R)
 for(const [x,z,w,d,h] of [[8,23,4,18,6],[17,38,4,15],[22,12,17,4],[31,27,14,4,6],[32,46,18,4],[42,36,4,12],[40,12,4,14],[37,66,4,15,6],[39,82,14,4],[69,15,4,16],[78,25,4,14],[90,20,4,17],[81,43,15,4],[69,53,4,16],[88,57,4,19,6],[79,68,4,13],[74,86.6,10,3.4]])block('container',x,0,z,w,h||3.1,d)
 // Zwei Meter bis zum Geländer für den Fussweg zur Zollbrücke.
 for(const [x,z,w,d] of [[20,82,4,3],[22,50,4,3],[9,45,5,3],[47,62.12,5,3],[26,35,3,3],[55.5,10,3,4],[72,29,3,3],[79,56,4,3],[86,81,3,3]])cover(x,0,z,w,d)
 // Gestapelte Fracht deckt den Anmarsch zur Nordrampe vor dem
 // Brückenposten. Der Durchgang an der Kaikante bleibt frei.
 cover(56.4,0,30,2.4,7,2.25)
 // Die Wasserfläche hält nur Körper zurück. Für Schüsse und Sicht zählen
 // die gleichen Pfosten und Holme, die stairwork an Kai und Stegen zeichnet.
 for(const [a,b] of [[0,14],[20,38],[44,69],[75,90]]){
  block('water',62,0,(a+b)/2,6,1.6,b-a,'metal',{nurKoerper:true})
  for(const x of [59,65])rails.push([x,a,x,b,0])
  for(const z of [a,b])if(z>0&&z<90)rails.push([59,z,65,z,0])
 }
 ramps.push([46,50,8,25,'z',0,5],[53,57,56,73,'z',5,0])
 decks.push([46,50,25,36,5],[46,76,36,46,5],[53,57,46,56,5])
 rails.push([46,25,46,46,5],[50,25,50,36,5],[50,36,76,36,5],[76,36,76,46,5],
  [73,46,57,46,5],[57,46,57,56,5])
 for(const x of [51,72])for(const z of [36,46])block('pier',x,0,z,1.3,14,1.3)
 for(const x of [54,64])cover(x,5,41,2,3,1.28)
 hafenbau(m)
 // Die zwei Buchten teilen sich ein Joch. Nur die Fallhöhe ändert sich.
 for(const [n,serial] of ['17','42'].entries()){
  const {x,z,w,h,d}=fracht({},n)
  block('freight',x,0,z,w,h,d,'wood',{dynamic:'freight',sweepX:6,serial})
 }
 for(const x of [39.6,59])for(const z of [69,79])block('gantry',x,0,z,.78,14,.77)
 task('zollschein',17.55,0,72,'Zollhof · Frachtbrief sichern','Frachtbrief der Morgenrot nehmen','ZOLL')
 task('plombenNr',34.25,0,65,'Verlad · Container 17 prüfen','Plombennummer abgleichen','NR 17',-R)
 task('kranCode',51.6,5,37.8,'Kranbrücke · Last freigeben','Nummer 17 ins Lastregister eintragen','K 04')
 task('crane',48,5,56.15,'Glasausleger · Last ausklinken','Last ausklinken','K 04',P)
 m.spots.crane[1]=6.5 // Kontrolllampe über dem Taster, im Blick zur Ladung
 m.tasks.crane.boden=5
 Object.assign(m.solids.at(-1),{y:5.42,h:.84,d:.78})
 for(const b of m.solids)if(b.x>65&&b.y<4&&['container','crate'].includes(b.kind)){
  b.dynamic='frachter';b.sweepZ=2.2
 }
 task('boat',92,0,86,'Zum Beiboot','Mit Diana ablegen','PIER',P)
 for(const [n,x,z] of [[1,16,23],[2,84,36],[3,50,52]]){
  supply('med'+n,x,0,z);supply('ammo'+n,x+2,0,z)
 }
 return m
}
// Dieselbe Zeitfunktion liefert die Posen für Physik, Ton, Aufnahme und Kino.
const cut=t=>Math.min(1,Math.max(0,t))
function smooth(t){const v=cut(t);return v*v*(3-2*v)}
export function tramPose(s,x,u=0){
 if(x===69&&s.command?.kind==='depot')return {x,z:55-s.command.shift,yaw:0,door:1,spark:0}
 const t=s.shuntTime??s.t??0
 if(x===54){
  const age=s.lineTime??0,remaining=46-.78*age
  const brake=s.flags?.weiterfahrt?remaining*smooth(u/.82):.64*smooth(u/.27)
  const z=Math.max(18,64-.78*age-brake)
  return {x,z,yaw:0,door:1,spark:z>18&&age>0&&u===0?Math.pow(Math.max(0,Math.sin(age*7)),27):0}
 }
 const travel=x===10||x===84
 const phase=(t+(x===10?0:8))%16,dir=x===10?1:-1
 const ds=smooth((phase-2.2)/3)-smooth((phase-10.2)/3)
 const door=1-smooth((phase-1.2)/.87)+smooth((phase-5.24)/.88)-smooth((phase-9.2)/.87)+smooth((phase-13.24)/.88)
 const spark=travel&&ds>.025&&ds<.975?Math.pow(Math.max(0,Math.cos(t*14.1+x)),19):0
 return {x,z:travel?39+dir*(ds-.5)*4.6:x===40?52:x===25?72:55,yaw:0,door:travel?door:1,spark}
}
export function boatPose(s,u=0){
 const t=s.t||0,f=smooth((u-.22)/.83)
 const age=s.kranZeit!=null?s.kranZeit-.22:s.flags?.radio?t-(s.actionAt?.radio??-8):0
 const approach=1-smooth(age/2)
 const inbound=u>0?0:approach
 return {x:100+5*f+3*inbound,y:-.12+Math.sin(t*1.75)*.092,z:86-32*f-18*inbound,yaw:-.13*Math.sin(f*P)+.12*inbound,roll:.025*Math.sin(t*1.3)}
}
// Die Rohrweichen liegen an den Gelenken der druckfesten Glasleitung.
export const tubePath=[[74,1.42,76],[74,6.75,76],[74,6.75,65],[62,6.75,65],[62,6.75,50],[62,8.55,50],[47,8.55,50]]
export function tubePose(u){
 const f=smooth((u-.035)/.954),dist=[0,5.33,16.33,28.33,43.33,45.13,60.13]
 const d=f*dist.at(-1),i=Math.max(1,dist.findIndex(a=>a>=d)),a=tubePath[i-1],b=tubePath[i]
 const q=(d-dist[i-1])/(dist[i]-dist[i-1])
 const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*q)
 return {x,y,z,index:i,dx:b[0]-a[0],dy:b[1]-a[1],dz:b[2]-a[2]}
}
export function extraPose(s,b,u=0){
 if(b.dynamic==='schicht'||b.pendel||b.nachlauf||b.planke)return schichtPose(s,b)
 if(b.dynamic==='gepaeck')return {dz:gepaeckZ(s)-b.z}
 if(!b.dynamic)return null
 let dx=0,dy=0,dz=0,gone=false
 switch(b.dynamic){
 case 'postzug':return {dx:postBahnX(s)-b.x}
 case 'banktor':return {dy:b.h*(1-bankTor(s,b.index))}
 case 'diensttor':return {gone:!!s.flags.funkGetrennt,dy:0}
 case 'frachter':return {dz:-(s.frachter??0)}
 case 'courier':{
  const pose=deliveryPose(editions[s.op],s)
  dx=pose.x-b.x;dz=pose.z-b.z;break
 }
 case 'cart':return cartAt(s,b)
 case 'tram':case 'tramDoor':{
  const v=tramPose(s,b.track,u)
  dx=v.x-b.track;dz=v.z-b.centre
  if(b.dynamic==='tramDoor'){dz+=b.slide*v.door*1.237;gone=v.door>.994}
  break
 }
 case 'freight':{
  const q=fracht(s,b.serial==='17'?0:1)
  dx=q.x-b.x;dz=q.z-b.z;dy=q.y
  break
 }
 case 'sperrBucht':gone=!s.rules?.includes('friedlich');break
 case 'cabin':dy=s.flags.lift?5:s.transit?.kind==='lift'?s.p.y-5:0;break
 case 'lowerShutter':case 'upperShutter':{
  const up=b.dynamic==='upperShutter'?(s.flags.lift?smooth((s.t-(s.openAt??-3))/.94):0):
   s.flags.riding||s.flags.lift?1-smooth((s.t-(s.transit?.start??-4))/.36):1
  dy=b.h*up;gone=up>.994;break
 }
 default:return null
 }
 return {dx,dy,dz,gone}
}

function glazing(m,prefix,wide,at,a,b,y,h,n,frost=false){
 const step=(b-a)/n
 function part(kind,u,base,len,height,thickness,more={}){
  m.block(kind,wide?u:at,base,wide?at:u,wide?len:thickness,height,wide?thickness:len,
   ['pane','transom'].includes(kind)?'glass':'metal',{frost,...more})
 }
 const c=(a+b)*.5
 part('sill',c,y,b-a,1.08,.16)
 part('guardBar',c,y+1.26,b-a,.085,.17)
 part('transom',c,y+3.72,b-a,h-3.72,.14)
 for(let i=0;i<=n;i++){
  const u=a+i*step
  part('mullion',u,y,.14,h,.21)
  if(i<n)part('pane',u+step*.5,y+1.08,step-.14,2.64,.055,{damageId:prefix+'-'+i})
 }
}
function facade(m){
 for(const y of [0,5,10]){
  for(const x of [0,58]){
   glazing(m,'tower-x'+x+'f'+y,false,x,0,48,y,5,6)
   glazing(m,'sued-x'+x+'f'+y,false,x,48,59,y,5,2)
  }
  glazing(m,'tower-s'+y,true,59,0,58,y,5,8)
  for(const x of [0,32])glazing(m,'tower-n'+x+'f'+y,true,0,x,x+26,y,5,4)
 }
 m.block('glass',29,0,0,6,15,.25,'glass')
}
function fittings(id,m){
 const lights={
  tower:[[29,0,34],[8,0,28],[50,0,10],[29,5,39],[12,10,12],[48,10,42]],
  depot:[[7,0,78],[87,0,69],[25,0,19],[66,0,16],[47,5,37],[47,0,70]],
  port:[[20,0,61],[5,0,47],[53,0,13],[69,5,41],[81,0,32],[85,0,86]],
  tunnel:[[19,0,70],[32,0,45],[20,0,19],[65,0,8],[80,5,32],[73,0,70]],
  vault:[[23,0,76],[24,0,35],[34,0,15],[73,0,14],[76,0,46],[77,0,67]]
 }[id]
 const paper={
  tower:[[19,0,23],[40,0,28],[28,5,36],[42,10,35]],
  depot:[[35,0,74],[60,0,73],[31,0,25],[75,0,18]],
  port:[[27,0,59],[47,0,53],[87,0,40],[81,0,79]],
  tunnel:[[11,0,65],[29,0,57],[40,0,16],[72,0,59]],
  vault:[[36,0,69],[36,0,46],[18,0,37],[60,0,16]]
 }[id]
 for(const [i,[x,y,z]] of lights.entries())m.block('lamp',x,y+4.13,z,3.29,.22,.48,'glass',{damageId:id+'-lamp'+i,radius:id==='tower'&&i===4?12:6.23,base:y})
 for(const [i,[x,y,z]] of paper.entries())m.block('roll',x,y,z,1.81,1.92,1.81,'paper',{damageId:id+'-paper'+i})
 // Verdeckte Nischen an der Aussenwand, seitlicher Zutritt hinter Regalen.
 const [x,z,sx,sz]={
  tower:[58,48,-1,-1],depot:[0,0,1,1],port:[0,56,1,-1],
  tunnel:[47,80,-1,-1],vault:[51,86,-1,-1]
 }[id]
 m.secret=[x+sx*2.12,1.01,z+sz*2.02]
 m.block('hideWall',x+sx*3.6,0,z+sz*5.31,7.2,4.62,.36,'metal')
 m.block('hideWall',x+sx*7.18,0,z+sz*1.49,.38,4.62,3.02,'metal')
 m.block('roof',x+sx*3.56,4.6,z+sz*2.65,7.28,.17,5.3)
 if(id==='port')glazing(m,'port-zoll',true,73,1,11,0,4.5,3)
 if(id==='tunnel')glazing(m,'tunnel-post',true,49,23,33,0,4.5,3)
 if(id==='vault')glazing(m,'vault-kasse',true,62,67,87,0,4.8,5)
 m.breakables=m.solids.filter(b=>b.damageId)
 m.lamps=m.breakables.filter(b=>b.kind==='lamp')
 return m
}
export const editions={tower:tower(),depot:depot(),port:port(),tunnel:tunnel(plan),vault:vault(plan)}
for(const [id,m] of Object.entries(editions)){fittings(id,m);outfit(id,m);einsatzOrte(id,m)}
const schicht=zweiteOrte(plan)
for(const [id,m] of Object.entries(schicht)){
 if(id==='hotel'||id==='server'){
  for(const b of m.solids.filter(b=>b.kind==='desk')){
   b.platz='monitor'
   m.block('schirm',b.x+b.w*.265,b.y+b.h/2+.22,b.z-.16,.89,.47,.124,'metal',{anzeige:'daten',seite:1})
  }
 }
 outfit(id,m)
 // Die Einzeleinsatz-Auswahl durchläuft weiterhin nur ihre fünf Schauplätze.
 Object.defineProperty(editions,id,{value:m})
}
export const allEditions={...editions,...schicht}
import {raumInventar} from './einrichtung.js'
for(const [id,m] of Object.entries(allEditions)){
 raumInventar(id,m.solids)
 m.breakables=m.solids.filter(b=>b.damageId)
}
import {karte} from './swiss-karte.js'
// Die alten Menüs, Quoten und Speicherprüfungen enumerieren nur ihre eigenen IDs.
export const spielorte=Object.create(allEditions)
import {folge,kennung} from './swiss-reihenfolge.js'
for(const n of folge){
 const id=kennung(n)
 Object.defineProperty(spielorte,id,{get:()=>karte(id)})
}
