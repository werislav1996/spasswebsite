import {nachtpost,banktrakt} from './sonderbau.js'
// Laufwege der beiden Folgen. Schweizweit einheitliche Kennung R 17 an
// den Stationen beider Karten. Die Galerie führt über die Rohrpressen.
const P=Math.PI,R=P/2
export function tunnel(plan){
 const m=plan({
  name:'Posttunnel',title:'Unter der Sihl',zone:'Sihlpost · Nachtverlad',width:112,depth:92,
  lead:'Hol den Laufzettel und stelle die Postbahn auf R 17. Fang die Kapsel ab und starte den Verdichter auf der Galerie. Erst bei sechs Bar kannst du sie zur Bank schicken.',
  result:'Die Kapsel R 17 ist im Gewölbe angekommen. Dort liegt das zweite Buch.',
  spawn:[23,0,76,0],guns:['pump','carbine'],sections:['Nachtverlad','Postbahn','Druckkammer','Rohrpost R 17'],
  steps:[[['laufzettel']],[['weichenplan']],[['verdichter','carriage']],[['freigabe'],['sendTube']]],
  patrols:[
   [[14,0,66,'guard'],[30,0,63,'guard'],[40,0,70,'radio'],[8,0,51,'melee'],[27,0,47,'shield'],[38,0,50,'guard']],
   [[10,0,32,'guard'],[29,0,35,'radio'],[38,0,27,'shield'],[25,0,17,'guard'],[9,0,12,'melee'],[32,0,5,'sniper']],
   [[57,0,20,'guard'],[67,0,10,'melee'],[77,0,22,'shield'],[98,0,17,'radio'],[69,5,32,'guard'],[93,5,31,'sniper']],
   [[89,0,56,'guard'],[102,0,63,'melee'],[63,0,58,'radio'],[53,0,71,'guard'],[76,0,70,'shield'],[94,0,76,'guard']]
  ]
 })
 const {block,wall,cover,shelf,task,sign,supply,decks,ramps,rails}=m
 m.boundary(0,11)
 block('postzug',-8,0,35.54,12.8,3.02,1.98,'metal',{dynamic:'postzug',sweepX:63})
 // Wartungsbuchten liegen auf der Ankunftsseite der Gleisquerung.
 for(const x of [10,26]){
  for(const j of [-1,1])block('pier',x+1.74*j,0,39.16,.35,3.1,2.25)
  sign('WARTUNG',x,2.82,38.02,3.2,.53,P)
 }
 wall(7,0,42,14,.54,11);wall(34.5,0,42,25,.54,11)
 wall(47,0,8,.59,16,11)
 wall(47,0,42.5,.59,41,11);wall(47,0,72.5,.59,15,11)
 wall(47,2.43,64,.59,2,8.57)
 block('shutter',47,0,64,.59,2.43,2,'metal',{dynamic:'diensttor'})
 for(const a of [-1,1])sign('PUMPEN  /  DIENST',47+a*.32,2.76,64,2,.39,a*R)
 wall(47.6,0,40,1.2,.59,11);wall(50.55,0,40,4.7,.59,4.78);wall(50.55,8,40,4.7,.59,3);wall(74.45,0,40,43.1,.59,11);wall(101.5,0,40,3,.59,11);wall(109.5,0,40,5,.59,11);wall(105,2.65,40,4,.59,8.35)
 wall(98,0,40,4,.6,3.33);wall(98,8,40,4,.6,3)
 wall(18,4.5,42,8,.56,6.5)
 wall(47,4.5,19,.58,6,6.5)
 block('sorter',23,0,72.6,9,2.55,1.1)
 sign('←   R 17     /     POSTBAHN',23,1.74,73.26,5.18,.54,0)
 sign('01   /   SIHLPOST     NACHTVERLAD',23,4.43,79.66,14,1.35,P)
 sign('02   ↑   POSTBAHN',18,5.43,42.32,10,1.28,0)
 sign('03   /   MASCHINENRAUM',46.65,5.4,19,10,1.16,-R)
 sign('04   ↓   ROHRPOST',98,8.72,39.63,7,1.1,P)
 for(const x of [12,34]){
  shelf(x,0,58,1.8,11);shelf(x,0,71,1.8,5)
 }
 block('sortiertisch',23,0,64,6,1.15,2,'wood')
 block('postfachleiste',23,1.15,63.22,5.67,.59,.298,'wood')
 for(const [x,z,w,d] of [[7,66,3,2],[32,52,4,2],[41,60,4,3],[10,46,5,2],[23,53,3.4,3]])cover(x,0,z,w,d)
 for(const [x,z] of [[5,58],[17,62],[26,56],[38,67],[18,26],[38,32],[57,25],[91,9],[59,64],[85,67],[72,48]])block('mailCart',x,0,z,2.2,1.57,3.4)
 supply('ammo1',29,0,69);supply('med1',16,0,50)
 for(const [x,z] of [[14,13],[33,25]])block('mailVan',x,0,z,4.2,3.26,15)
 for(const [x,z,w,d] of [[9,25,5,2],[22,10,3,4],[24,29,3,3],[38,11,4,2],[38,38,7,1]])cover(x,0,z,w,d)
 transport(m,'carriage','Wagen R 17 · Kapsel abfangen','Adressierte Kapsel nehmen','R 17',2.42,[
  [20.5,50],[20.5,15],[37.5,15],[37.5,19],[50,19],[50,5],[94,5],[94,26],[105,26],[105,76],[76.5,76]
 ])
 sign('R 17   /   FAHRSCHACHT',105,3.25,39.65,6,.68,P)
 sign('ENDSTATION',81,2.34,79.67,5.88,.94,P)
 supply('ammo2',27,0,8);supply('med2',42,0,11)
 ramps.push([54,58,10,28,'z',0,5],[96,100,36,53,'z',5,0])
 decks.push([54,100,28,36,5])
 rails.push([54,28,54,36,5],[58,28,100,28,5],[100,28,100,36,5],[54,36,96,36,5])
 for(const x of [63,81,95])for(const z of [28,36])block('pier',x,0,z,.82,4.8,.82)
 for(const [x,z] of [[64,17],[75,9],[87,19],[102,23],[71,31],[85,31]])block('vessel',x,0,z,4.38,z>27?4.7:7.5,4.38)
 cover(74,5,33.5,3,1.6);cover(90,5,30.5,3,1.6)
 sign('↑   GALERIE  /  R 17',56,4.09,9,6,.82,P)
 sign('DRUCKKAMMER   /   6 BAR',77,4.24,27.9,15,1.1,P)
 supply('ammo3',66,5,30);supply('med3',68,5,30)
 for(const [x,z,w,d] of [[66,55,7,2],[75,64,3,3],[57.5,62,4.4,3],[87,48,5,2],[98,66,4,2],[65,73,3,5]])cover(x,0,z,w,d)
 for(const [x,z] of [[58,50],[81,57],[90,71]])block('sorter',x,0,z,3,3.81,8.6)
 nachtpost(m)
 task('laufzettel',27.2,0,64,'Nachtverlad · Laufzettel holen','Auftrag R 17 aus dem Postfach nehmen','R 17')
 task('weichenplan',28,0,22,'Postbahn · R 17 anwählen','Weiche zur Druckkammer stellen','WEICHE')
 task('verdichter',79,5,34.95,'Druckkammer · Auf der Galerie starten','Verdichter auf sechs Bar stellen','6 BAR',P)
 task('freigabe',87,0,60,'Endstation · Sperre lösen','Sicherung der Rohrpost öffnen','FREI')
 task('sendTube',74,0,76,'Endstation · Kapsel zur Bank schicken','Kapsel einlegen und abschicken','SENDEN',P)
 return m
}

export function vault(plan){
 const m=plan({
  name:'Banktresor',title:'Das zweite Buch',zone:'Rentenbank · Hauptsitz',width:117,depth:95,
  lead:'Lies R 17 aus und finde die Kontonummer im Archiv. Sichere den Beleg im Tresor und das Doppelbuch vom Wagen. Zeige beides der Bank und flieh durch den Personalausgang.',
  result:'Die Kunden sehen die fehlenden 3 000 Franken auf der Tafel. Sie können ihre Renten zurückfordern.',
  spawn:[23,0,82,0],guns:['rifle','revolver'],sections:['Kapselstelle','Kontenarchiv','Banktresor','Kundensaal'],
  steps:[[['eingang']],[['konto']],[['schliessfach','duplicate']],[['publish'],['ausgang']]],
  patrols:[
   [[12,0,74,'guard'],[33,0,75,'guard'],[43,0,71,'radio'],[7,0,64,'melee'],[24,0,66,'shield']],
   [[17,0,51,'guard'],[34,0,54,'radio'],[9,0,39,'melee'],[26,0,36,'shield'],[43,0,31,'sniper'],[37,0,41,'guard']],
   [[16,0,17,'guard'],[31,0,12,'shield'],[47,0,19,'melee'],[60,0,8,'guard'],[79,0,17,'radio'],[93,0,12,'sniper']],
   [[73,0,33,'shield'],[95,0,36,'guard'],[64,0,48,'melee'],[82,0,56,'guard'],[60,0,69,'radio'],[97,0,66,'guard'],[77,0,77,'sniper']]
  ]
 })
 const {block,task,wall,desk,cover,supply,sign}=m
 m.boundary(0,12)
 wall(51,0,39,.65,30,12);wall(51,0,73,.65,26,12);wall(51,4.4,57,.65,6,7.6)
 block('panzer',51,0,57,.49,4.4,5.97,'metal',{dynamic:'banktor',index:0})
 block('panzer',80,0,24,6.96,6.7,.5,'metal',{dynamic:'banktor',index:1})
 sign('KUNDENSAAL  →',50.64,4.98,57,6,.77,-R)
 for(const [z,x1,x2] of [[60,0,21],[60,29,51],[24,0,20],[24,28,76],[24,84,104]])wall((x1+x2)/2,0,z,x2-x1,.62,12)
 for(const [x,z,text] of [[25,60,'02   /   KONTENARCHIV'],[24,24,'03   /   TRESOR'],[80,24,'04   /   KUNDENSAAL']]){
  for(const side of [-1,1])block('pier',x+side*3.71,0,z,.44,6.7,.79)
  wall(x,6.7,z,8,.79,5.3)
  for(const i of [-1,1])sign(text,x,8.55,z+i*.44,12,1.26,i===1?0:P)
 }
 for(const [x,z] of [[15,67],[33,67],[15,79],[33,79],[8,16],[38,7],[56,16],[74,8],[93,18],[62,36],[92,36],[62,59],[92,59],[62,76],[92,76]])block('column',x,0,z,1.95,12,1.95)
 block('deposit',23,0,78.8,9.6,2.85,1)
 sign('←   EINGANG R 17    /    LOGE   →',23,1.87,79.43,4.96,.54,0)
 desk(23,0,72,9,2,'kasse');desk(40,0,79,6,1.8,'personal')
 block('personal',21.13,.91,71.27,4.55,.96,.124)
 block('deposit',7,0,70,2.1,3.36,8)
 sign('KAPSELSTELLE   /   R 17',24,5.23,85.62,12,1.4,P)
 supply('ammo1',38,0,66);supply('med1',12,0,66)
 for(const x of [13,30,40])for(const z of [34,48])block('deposit',x,0,z,2.92,3.4,9.6)
 for(const [x,z] of [[21,46],[21,31],[6,47],[46,38]])desk(x,0,z,5,1.8,'kontobuch')
 transport(m,'duplicate','Doppelbuch abfangen','Doppelbuch an dich nehmen','BUCH 17',1.49,[
  [25.5,51],[25.5,20.8],[80,20.8],[80,32],[77,32],[77,57],[65,57],[65,64],[77,64],[77,66.58]
 ])
 // Sobald der Saal erreicht ist, beschleunigt der Transport. Hinter dem
 // Nordtor bleibt die Übergabe auf den letzten sechs Metern im Schritttempo.
 const tor=m.delivery.route.find(r=>r.X===80&&r.Z===32)
 m.uebergabe={von:(tor.start+tor.distance-6)/m.delivery.speed,bis:(tor.start+tor.distance)/m.delivery.speed}
 sign('BUCH 17   /   ÜBERGABE',80,3.42,24.54,6,.59,0)
 sign('←   TRESOR     /     SAAL   →',34,3.15,59.62,9,.76,P)
 supply('ammo2',7,0,55);supply('med2',34,0,29)
 for(const x of [13,42,64,88])block('deposit',x,0,12,3.5,4.3,11.6)
 for(const [x,z] of [[25,9],[51,15],[68,6],[79,11],[97,19]])block('strongbox',x,0,z,4.1,1.18,2.6)
 supply('ammo3',54,0,7);supply('med3',57,0,7)
 for(const z of [43,53,66])for(const x of [66,88])block('banquette',x,0,z,9,1.28,1.68,'wood')
 // Der Sichtschutz der ersten Sitzgruppe unterbricht das Kreuzfeuer
 // zwischen Seitengang und Nordtor. Die Transportspur bleibt frei.
 block('diskret',66,1.28,43,6.81,.86,.128,'wood')
 for(const x of [72,82])block('teller',x,0,72,8,1.58,3,'wood')
 for(const [x,z] of [[95,48],[59,56]]){
  desk(x,0,z,7,1.8,'beratung')
  block('diskret',x,.91,z-.73,6.81,1.13,.128,'wood')
 }
 banktrakt(m)
 task('eingang',28.75,0,72,'Kapselstelle · R 17 auslesen','Sicherheitscode aus R 17 lesen','R 17')
 task('konto',17.6,0,31,'Kontenarchiv · Fachnummer suchen','Eintrag im Kontobuch prüfen','KONTO')
 task('schliessfach',54,0,15,'Tresor · Schliessfach 17 öffnen','Originalbeleg einstecken','FACH 17')
 task('ausgang',94.45,0,84.8,'Kundensaal · Zum Personalausgang','Über den Personalgang fliehen','AUS',P)
 task('publish',77,0,69,'Kundensaal · Dokumentenkamera','Doppelbuch unter die Kamera legen','KAMERA',P)
 return m
}

// Ein einziger Wagen je Karte. Die Strecke liegt auch als Markierung auf dem Boden.
function transport(m,key,title,label,tag,speed,points){
 const [x,z]=points[0]
 let length=0
 const route=[]
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[X,Z]=points[i],distance=Math.hypot(X-x,Z-z)
  route.push({x,z,X,Z,start:length,distance});length+=distance
 }
 m.delivery={key,speed,route,duration:length/speed}
 m.spots[key]=[x,1.29,z];m.tasks[key]={title,label,tag}
 m.block('courier',x,0,z,1.28,1.09,1.28,'metal',{key,dynamic:'courier',sweepX:86,sweepZ:48})
}
export function deliveryPose(m,s){
 const {route,speed,duration}=m.delivery
 const t=Math.min(duration,s.lineTime??0),d=t*speed
 const {x,z,X,Z,start,distance}=route.find(l=>l.start+l.distance>d)||route.at(-1)
 const f=Math.min(1,(d-start)/distance)
 return {x:x+f*(X-x),z:z+f*(Z-z),stopped:t>=duration}
}
