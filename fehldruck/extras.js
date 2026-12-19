import {tunnel,vault} from './world-maps.js'
import {zweiteOrte} from './schicht-orte.js'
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
 const desk=(x,y,z,w,d)=>block('desk',x,y,z,w,.91,d,'wood')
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
  name:'Hochhaus',title:'Über den Dächern',zone:'Verlagsturm',width:58,depth:48,
  lead:'Im Verlagsturm soll der falsche Nachruf auf Sendung gehen. Hol das Original und übernimm die Dachantenne.',
  result:'Ganz Zürich hört das ungeschnittene Interview.',
  spawn:[29,0,45,0],guns:['mp','pump'],sections:['18 · Sky-Lobby','19 · Archiv','20 · Direktion','21 · Sendemast'],
  steps:[[['pass','current']],[['index','reel'],['lift']],[['original','studio']],[['west','east'],['air']]],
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
  const a=x===2?6:52
  wall(a,0,13,.28,12)
  wall(a,10,33,.28,12)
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
 m.tasks.lift={title:'Glaslift im Norden · 20',label:'Lift zur Direktion starten',tag:'20 ↑'}
 sign('20  ↑  DIREKTION',29,8.54,5.21,5.8,.8,0)
 sign('19  /  ARCHIV',29,7.44,15.12,6.5,1,0)
 // Empfang, zwei Seitentrakte und Türen zum Umlaufen der Pförtner.
 desk(29,0,26,11,2);desk(24.35,0,23.6,1.7,3);desk(33.65,0,23.6,1.7,3)
 block('emblem',29,0,17,11,4.8,1.4)
 sign('MORGENROT',29,3.04,17.73,10,1.15,0)
 sign('18   /   SKY-LOBBY',29,1.88,17.74,6,.55,0)
 for(const x of [14,44]){
  for(const z of [12,36])block('pier',x,0,z,1.4,10,1.4)
  wall(x,0,22,.38,14);wall(x,0,42,.38,7)
  desk(x===14?8:50,0,24,6,1.45)
  cover(x===14?9:49,0,35,3,3)
 }
 // Der Teppich bleibt offen, die bepflanzten Sichtblenden fangen das erste Kreuzfeuer ab.
 for(const x of [25.6,32.4])block('planter',x,0,40,4.9,1.95,1.5)
 for(const x of [20,38]){
  block('planter',x,0,38,6,1.45,2)
  block('pier',x,0,12,1.15,10,1.15)
 }
 sign('← LOGE',14.24,2.4,22,4,.79,R)
 sign('TECHNIK →',43.76,2.4,22,5,.79,-R)
 task('pass',6,0,28,'Loge · Dienstausweis','Dienstausweis nehmen','LOGE')
 task('current',51,0,7,'Technik · Notstrom','Notstrom einschalten','NOTSTROM')
 supply('med1',30,0,20);supply('ammo1',18,0,7)
 // Archiv, Magazin und Lesesaal. Mehrere Querverbindungen zwischen den Regalen.
 for(const x of [8,11,14,17]){
  shelf(x,5,18+(x%2)*3,1.04,9);shelf(x,5,31+(x%2)*3,1.04,7)
 }
 for(const z of [14,18,22,30,34])shelf(45+(z===22?2:0),5,z,9,1.1)
 for(const x of [20,29,38])desk(x,5,40,5,1.6)
 wall(29,5,44,20,.35)
 sign('NEGATIVE  /  09',29,7.8,43.79,7,.88,P)
 sign('×  TREPPE GESPERRT    •    LIFT ↑',29,8.68,15.12,10,.76,0)
 task('index',5,5,41,'Kartei · Fachnummer','Fachnummer ablesen','KARTEI',P)
 task('reel',52,5,26,'Bandarchiv · Tonspur','Tonband sicherstellen','TONBAND',-R)
 supply('med2',24,5,8);supply('ammo2',34,5,8)
 // Ein Schild rückt aus der Mitte vor. Zwei Kopierer schützen die Flanken der Kabine.
 for(const x of [25.8,32.2])cover(x,10,7.4,2.3,2,1.52)
 wall(29,10,21,12,.38)
 sign('DIREKTION   /   20',29,12.91,20.78,10,.92,P)
 for(const x of [18,40]){
  for(const z of [8,23,39])wall(x,10,z,.41,10)
  const cx=x===18?10:48
  desk(cx,10,17,8,2);wall(cx,10,9,9,.38)
  shelf(cx,10,30,1.4,10)
  desk(cx+1,10,40,6,1.5)
 }
 for(const z of [26,30,34,38])for(const x of [24,34])desk(x,10,z,6,1.65)
 task('original',6,10,4,'Tresor · Original','Originalband nehmen','ORIGINAL',P)
 task('studio',53,10,44,'Studio · Freigabe','Mikrofon freischalten','STUDIO',P)
 supply('med3',29,10,24);supply('ammo3',13,10,22)
 for(const [x,z,w,d] of [[15,34,7,4],[43,34,7,4],[29,24,12,6],[10,14,5,5],[48,14,5,5]])block('fan',x,15,z,w,2.6,d)
 for(const x of [20,38])cover(x,15,12,3,3)
 block('mast',29,15,7,3,13,3)
 task('west',6,15,7,'Westantenne','Westantenne ausrichten','WEST')
 task('east',52,15,7,'Ostantenne','Ostantenne ausrichten','OST')
 task('air',29,15,42,'Dach · Auf Sendung','Original ausstrahlen','ON AIR',P)
 return m
}

function depot(){
 const m=plan({
  name:'Tramdepot',title:'Die letzte Neun',zone:'Depot West',width:94,depth:88,
  lead:'Die Fälschungen fahren als Sonderkurs 9 aus dem Depot. Stell beide Weichen um und bring den Wagen aufs Abstellgleis.',
  result:'Linie 9 bleibt im Depot. Keine einzige Zeitung erreicht den Kiosk.',
  spawn:[47,0,84,0],guns:['carbine','revolver'],sections:['Wagenhalle','Gleisfeld','Stellwerk','Abstellgleis'],
  steps:[[['orders','keyring']],[['a','b']],[['signal'],['print']],[['brake','couple'],['tram']]],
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
  const car={track:x,centre:z,dynamic:'tram'}
  // Zweiflüglige Aussenschiebetüren und ein durchgehender Mittelgang.
  for(const i of [-1,1]){
   block('cab',x,0,z+i*11,3.5,3.65,2,'metal',{...car,side:i})
   for(const [offset,d] of [[-8,4],[0,7],[8,4]])block('car',x+i*1.66,0,z+offset,.23,3.5,d,'metal',car)
   if([10,54,84].includes(x))for(const t of [-1,1])for(const slide of [-1,1]){
    block('tramDoor',x+i*1.836,0,z+t*4.75+slide*.625,.105,3.48,1.25,'metal',{...car,dynamic:'tramDoor',slide,side:i})
   }
  }
  block('roof',x,3.5,z,3.6,.21,23.9,'metal',car)
 }
 for(const [x,z,w,d] of [[8,63,16,.4],[16,70,.4,8],[86,60,16,.4],[78,69,.4,10],[35,21,19,.4],[66,25,15,.4],[47,76,7,1]])wall(x,0,z,w,d,4.4)
 sign('DEPOT WEST',47,3.14,76.54,6.7,.94,0)
 sign('←  DIENST     /     WERKSTATT  →',47,2,76.54,6.6,.55,0)
 desk(8,0,72,7,1.6);desk(87,0,72,6,2)
 for(const [x,z,w,d,h] of [[32,81,5,3],[62,80,5,3],[32,69,4,3,2],[20,39,4,8],[32,31,6,4],[56,20,7,2,2],[67,32,4,4],[73,70,3,4],[64,15,4,3],[23,23,4,3],[47,59,3,3]])cover(x,0,z,w,d,h)
 for(const x of [20,74]){
  ramps.push([x-2,x+2,15,37,'z',0,5],[x-2,x+2,43,63,'z',5,0])
  decks.push([x-2,x+2,37,43,5])
  const a=x===20?18:76
  rails.push([a,37,a,43,5])
 }
 decks.push([22,38,38,42,5],[38,56,32,47,5],[56,72,38,42,5])
 for(const z of [38,42])for(const x of [22,56])rails.push([x,z,x+16,z,5])
 for(const z of [32,47])glazing(m,'depot-z'+z,true,z,38,56,5,4.6,5)
 for(const x of [38,56]){wall(x,5,35,.3,6);wall(x,5,44.5,.3,5)}
 for(const x of [42,52])desk(x,5,39,3,2)
 sign('STELLWERK  09',47,8.5,47.21,12,1.38,0)
 task('orders',5,0,80,'Dienstzimmer · Kursblatt','Kursblatt mitnehmen','KURS 09',R)
 task('keyring',89,0,65,'Werkstatt · Schlüssel','Vierkant nehmen','VIERKANT',P)
 task('a',6,0,8,'Weiche A · West','Weiche A umlegen','A')
 task('b',88,0,11,'Weiche B · Ost','Weiche B umlegen','B')
 task('signal',44,5,34,'Stellwerk · Sperrsignal','Ausfahrt sperren','HALT')
 task('print',50,5,45,'Stellwerk · Fahrbefehl','Fahrbefehl abholen','AUFTRAG',P)
 task('brake',29,0,51,'Wagen 2 · Handbremse','Handbremse lösen','BREMSE')
 task('couple',74,0,77,'Wagen 5 · Kupplung','Kupplung trennen','KUPPLUNG',P)
 task('tram',54,0,72,'Linie 9 · Führerstand','Wagen abstellen','09',P)
 for(const [n,x,z] of [[1,19,69],[2,59,9],[3,46,44]]){
  supply('med'+n,x,n===3?5:0,z);supply('ammo'+n,x+2,n===3?5:0,z)
 }
 return m
}

function port(){
 const m=plan({
  name:'Güterhafen',title:'Schwarze Fracht',zone:'Werdhölzli',width:96,depth:90,
  lead:'Zwei Kisten mit illegalen Druckplatten liegen an Bord. Prüfe die Frachtpapiere, markiere die Kisten und hol sie mit dem Kran vom Schiff.',
  result:'Die Platten hängen am Kran. Der Frachter legt mit leeren Laderäumen ab.',
  spawn:[10,0,85,0],guns:['rifle','mp'],sections:['Zollhof','Frachter','Portalkran','Extraktion'],
  steps:[[['bill','seal'],['manifest']],[['bow','stern']],[['winch'],['crane']],[['radio','proofBox'],['boat']]],
  patrols:[
   [[9,0,67,'guard'],[25,0,64,'radio'],[35,0,79,'guard'],[44,0,57,'melee'],[11,0,39,'guard'],[37,0,32,'guard'],[19,0,18,'sniper']],
   [[57,0,20,'guard'],[84,0,13,'radio'],[90,0,29,'guard'],[76,0,52,'shield'],[69,0,67,'melee'],[88,0,75,'guard']],
   [[50,0,18,'guard'],[47,5,28,'shield'],[56,5,44,'guard'],[55,5,55,'radio'],[51,0,50,'melee'],[74,0,40,'sniper']],
   [[32,0,42,'shield'],[17,0,48,'guard'],[33,0,67,'melee'],[56,0,73,'radio'],[57,0,81,'guard'],[77,0,78,'guard']]
  ]
 })
 const {block,cover,desk,wall,task,sign,supply,ramps,decks,rails}=m
 m.boundary(0,1.49,'rim');wall(0,0,45,.46,90,9)
 // Zollschuppen mit drei Ausgängen. Container bilden versetzte Sichtachsen.
 wall(14,0,56,28,.4,7);wall(29,0,62,.4,12,7);wall(29,0,83,.4,14,7)
 wall(14,0,67,.38,13);desk(6,0,62,6,2);desk(22,0,72,7,2)
 m.shelf(11,0,80,9,1.24)
 sign('ZOLL   /   FRACHTBRIEFE   →',11,1.78,80.68,6.5,.76,0)
 block('roof',14,7,73,30,.33,34)
 sign('ZOLL  /  04',29.25,5,62,7,1.2,R)
 for(const [x,z,w,d,h] of [[8,23,4,18,6],[17,38,4,15],[22,12,17,4],[31,27,14,4,6],[32,46,18,4],[42,36,4,12],[40,12,4,14],[37,66,4,15,6],[48,79,14,4],[69,15,4,16],[78,25,4,14],[90,20,4,17],[81,43,15,4],[69,53,4,16],[88,57,4,19,6],[79,70,4,13]])block('container',x,0,z,w,h||3.1,d)
 for(const [x,z,w,d] of [[20,82,4,3],[22,50,4,3],[9,45,5,3],[47,61,5,3],[26,35,3,3],[56,10,4,4],[72,29,3,3],[77,56,4,3],[86,81,3,3]])cover(x,0,z,w,d)
 // Drei Gangways verbinden Kai und Schiff. Kaimauern verhindern Sprünge ins Wasser.
 for(const [a,b] of [[0,14],[20,38],[44,69],[75,90]]){
  block('water',62,0,(a+b)/2,6,1.6,b-a)
 }
 ramps.push([46,50,8,25,'z',0,5],[53,57,56,73,'z',5,0])
 decks.push([46,50,25,36,5],[46,76,36,46,5],[53,57,46,56,5])
 rails.push([46,25,46,46,5],[50,25,50,36,5],[50,36,76,36,5],[76,36,76,46,5],
  [76,46,57,46,5],[57,46,57,56,5],[53,56,53,46,5],[53,46,46,46,5])
 for(const x of [51,72])for(const z of [36,46])block('pier',x,0,z,1.3,14,1.3)
 for(const x of [54,64])cover(x,5,41,2,3,1.28)
 sign('K  04',73,8,46.72,4,1.52,0)
 task('bill',23,0,60,'Zollbüro · Frachtbrief','Frachtbrief prüfen','ZOLL')
 task('seal',6,0,8,'Nordkai · Siegel','Siegelnummer kopieren','SIEGEL')
 task('manifest',35,0,38,'Umschlag · Ladungsplan','Zielkisten orten','PLAN')
 block('freight',85,0,3.7,3.5,2.4,3,'wood',{dynamic:'freight',travel:9,serial:'17'})
 block('freight',72,0,85.3,3.5,2.4,3,'wood',{dynamic:'freight',travel:9,serial:'42'})
 for(const [x,z] of [[85,3.7],[72,85.3]])for(const a of [-1,1])block('gantry',x+a*3.92,0,z,.78,14,.77)
 task('bow',85,0,6,'Bug · Kiste 17','Peilsender anbringen','17')
 task('stern',72,0,83,'Heck · Kiste 42','Peilsender anbringen','42',P)
 task('winch',53,0,6,'Nordkai · Seilwinde','Winde einkuppeln','WINDE')
 task('crane',73,5,41,'Kranbrücke · Heben','Kisten ausheben','HUB',-R)
 task('radio',5,0,49,'Funkhaus · Übergabe','Diana zum Pier rufen','FUNK',R)
 task('proofBox',45,0,86,'Südkai · Beweis','Druckprobe einpacken','PROBE',P)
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
  const f=smooth((u-.083)/.854),z=64-46*f,b=cut((43-z)/21)
  return {x:54-7*smooth(b),z,yaw:Math.atan(2*b*(1-b)),door:1-smooth(u/.095),spark:u>.12&&u<.88?Math.pow(Math.max(0,Math.sin(u*96)),13):0}
 }
 const travel=x===10||x===84
 const phase=(t+(x===10?0:8))%16,dir=x===10?1:-1
 const ds=smooth((phase-2.2)/3)-smooth((phase-10.2)/3)
 const door=1-smooth((phase-1.2)/.87)+smooth((phase-5.24)/.88)-smooth((phase-9.2)/.87)+smooth((phase-13.24)/.88)
 const spark=travel&&ds>.025&&ds<.975?Math.pow(Math.max(0,Math.cos(t*14.1+x)),19):0
 return {x,z:travel?39+dir*(ds-.5)*4.6:x===40?52:x===25?72:55,yaw:0,door:travel?door:1,spark}
}
export function boatPose(s,u=0){
 const t=s.t||0,f=smooth((u-.22)/.83),approach=s.flags?.radio?1-smooth(((s.t||0)-(s.actionAt?.radio??-8))/5):1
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
 if(!b.dynamic)return null
 let dx=0,dy=0,dz=0,gone=false
 switch(b.dynamic){
 case 'cart':return cartAt(s,b)
 case 'tram':case 'tramDoor':{
  const v=tramPose(s,b.track,u)
  dx=v.x-b.track;dz=v.z-b.centre
  if(b.dynamic==='tramDoor'){dz+=b.slide*v.door*1.237;gone=v.door>.994}
  break
 }
 case 'freight':{
  const q=cut(s.hoist??(s.flags.crane?smooth((s.t-(s.hoistAt??-7))/5):0))
  const phase=(s.t||0)*1.94+q*7+(b.serial==='42'?2.9:0)
  const amp=Math.sin(q*P)*.4+q*.163
  dx=Math.sin(phase)*amp;dz=Math.cos(phase*.81)*amp*.58;dy=9*q
  break
 }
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
  for(const x of [0,58])glazing(m,'tower-x'+x+'f'+y,false,x,0,48,y,5,6)
  glazing(m,'tower-s'+y,true,48,0,58,y,5,8)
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
  port:[[33,0,58],[47,0,53],[87,0,40],[81,0,79]],
  tunnel:[[11,0,65],[29,0,57],[40,0,16],[72,0,59]],
  vault:[[36,0,69],[36,0,46],[18,0,37],[60,0,16]]
 }[id]
 for(const [i,[x,y,z]] of lights.entries())m.block('lamp',x,y+4.13,z,3.29,.22,.48,'glass',{damageId:id+'-lamp'+i,radius:6.23,base:y})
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
for(const [id,m] of Object.entries(editions)){fittings(id,m);outfit(id,m)}
const schicht=zweiteOrte(plan)
for(const [id,m] of Object.entries(schicht)){
 outfit(id,m)
 // Die Einzeleinsatz-Auswahl durchläuft weiterhin nur ihre fünf Schauplätze.
 Object.defineProperty(editions,id,{value:m})
}
export const allEditions={...editions,...schicht}
