// Zweite Schicht • Die Werkpläne beziehen sich auf denselben Nullpunkt wie
// die bewegten Kulissen. Jede Position ist eine begehbare Weltkoordinate.
const P=Math.PI,R=P/2
export const folge=['bahnhof','hotel','server','zug','sturm','villa']
function ort(plan,id,name,title,zone,width,depth,spawn,guns,sections,lead,result,patrols,jobs){
 const steps=jobs.map(part=>part.map(group=>group.map(([key])=>key)))
 const m=plan({id,chronik:true,name,title,zone,width,depth,spawn,guns,sections,lead,result,patrols,steps})
 for(const segment of jobs)for(const group of segment)for(const [key,x,y,z,tag,title,label,angle=0] of group)
  m.task(key,x,y,z,title,label,tag,angle)
 return m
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
 const m=ort(plan,'bahnhof','Zürich HB','Das zweite Billett','Landesmuseum',54,76,[27,0,72,-.36],['carbine','pump'],
 ['Gepäckhalle','Galerie · Fach 17','Stellwerk','Gleis 2'],
 'Ein Koffer für einen Toten. Am Hauptbahnhof wartet Emils Gepäck mit einem zweiten Billett. Der Zug fährt in wenigen Minuten.',
 'Im Koffer liegt eine Rechnung vom Seehotel. Sie ist auf Dianas Namen ausgestellt.',
 [[[17,0,56,'radio'],[38,0,52,'guard'],[30,0,50,'melee'],[8,0,46,'guard']],
 [[11,5,27,'guard'],[23,5,25,'melee'],[33,5,31,'guard'],[48,5,29,'radio']],
 [[39,0,17,'guard'],[18,0,14,'melee'],[31,0,21,'shield'],[47,0,11,'guard']],
 [[9,0,9,'guard'],[28,0,6,'radio'],[17,0,7,'guard'],[5,0,23,'melee']]],
 [[[['gepaeck',8,0,51,'Koffer','Emils Koffer · Gepäckhalle West','Koffer aufschliessen']]],
 [[['fach',42,5,25,'Fach 17','Galerie · Schliessfach 17','Doppelten Boden lösen']]],
 [[['weiche',44,0,6,'Weiche','Stellwerk · Weiche 2','Weiche umlegen']]],
 [[['billet',8,0,6,'Gleis 2','Gleis 2 · Anhänger vergleichen','Zimmerschlüssel abziehen']]]])
 m.boundary(0,1.22,'rim')
 for(const z of [75.6,46,3])for(const x of [2,52])m.block('pier',x,0,z,.9,12,.9)
 for(const z of [67,58])for(const x of [11,43])m.block('schalter',x,0,z,8,2.72,2.8,'wood')
 m.wall(27,0,65,11,.52,3)
 for(const x of [16,34]){
  m.ramps.push([x,x+4,33,47,'z',5,0],[x,x+4,11,23,'z',0,5])
  for(const u of [x,x+4]){m.wall(u,0,40,.25,14,1);m.wall(u,0,17,.25,12,1)}
 }
 m.decks.push([4,50,23,33,5])
 for(const z of [23,33])for(const [a,b] of [[4,16],[20,34],[38,50]])m.rails.push([a,z,b,z,5])
 for(const x of [4,50])m.rails.push([x,23,x,33,5])
 for(const x of [8,16,26,36,46])m.block('pier',x,0,27,1.2,4.8,1.2)
 m.block('faecher',34,5,26,10,2.65,1.5)
 m.block('faecher',13,5,30,9,2.65,1.5)
 wand(m,60,0,0,21,16,5,'emilWeg');m.wall(21,0,55,.46,10)
 m.cover(26,0,13,6,2);m.cover(42,0,14,4,2);m.cover(13,0,19,5,2)
 m.sign('DIENSTWEG',16,3.87,60.21,4.2,.58);m.sign('GEPÄCK  ←',26.8,2.43,65.31,5.5,.75);m.sign('17  |  HOTEL',42,7.65,24.95,4,.61)
 return werk(m,[[23,65.38,0,0,'HALLE'],[20.6,54,-R,1,'GEPÄCK']],[30,1.19,65.4,0],[37,58,-3,0],
 [[26,0,60],[12,0,54],[20,5,28],[42,5,27],[39,0,11],[9,0,11]],[[8,0,44],[47,0,58],[26,0,28]],
 [[5,0,53],[26,5,31],[46,0,5]],[19,0,69])
}
function hotel(plan){
 const m=ort(plan,'hotel','Seehotel','Kein Gast in 107','Utoquai',48,54,[24,0,50,-.54],['mp','revolver'],
 ['Réception','Etage 1 · 107','Seebalkon','Dachgarten'],
 'Im Gästebuch steht eine Unterschrift, die Diana nie geleistet hat. Folge dem Kabel der versteckten Kamera.',
 'Die Buchungen kommen aus einem Rechenzentrum unter dem See. Ein Bild reicht für eine perfekte Unterschrift.',
 [[[11,0,32,'guard'],[38,0,30,'guard'],[28,0,25,'radio'],[18,0,13,'melee']],
 [[18,5,10,'melee'],[33,5,13,'guard'],[8,5,19,'guard'],[10,5,34,'radio']],
 [[21,5,37,'guard'],[34,5,45,'guard'],[43,5,33,'shield'],[42,5,17,'melee']],
 [[33,10,7,'guard'],[17,10,15,'melee'],[13,10,5,'guard'],[5,10,18,'radio']]],
 [[[['buch',9,0,35,'Gästebuch','Réception · Gästebuch suchen','Eintrag Keller abpausen']],[['hotelLift',24,0,1.2,'Lift','Glaslift · Etage 1','Zur Etage 1 fahren']]],
 [[['suite',6,5,26,'Zimmer 107','Zimmer 107 · Spiegel abnehmen','Spiegel aushebeln']]],
 [[['linse',40,5,49,'Balkon','Seebalkon · Film sichern','Film aus der Kamera nehmen']]],
 [[['antenne',6,10,6,'Dach','Dachgarten · Antenne anzapfen','Empfänger zurückverfolgen']]]])
 m.boundary(0,5);m.boundary(5,1.18,'rim');m.boundary(10,1.14,'rim')
 m.decks.push([0,21,0,5,5],[27,48,0,5,5],[0,48,5,54,5],[21,27,0,5,5])
 m.decks.push([0,48,0,11,10],[0,39,11,23,10],[44,48,11,23,10])
 m.ramps.push([39,44,11,25,'z',10,5])
 m.block('roof',19.5,9.7,31.5,39,.3,17)
 m.block('roof',43.5,9.7,33.5,9,.3,13)
 for(const x of [21,27])m.block('glass',x,0,2.5,.24,9.7,5,'glass')
 m.wall(24,0,43,10,.66,3.5)
 for(const x of [7,40])for(const z of [15,24,40])m.block('planter',x,0,z,5,1.2,1.7)
 for(const x of [15,34]){m.wall(x,0,18,.43,16);m.block('pier',x,0,34,1.41,5,1.41)}
 m.wall(10,0,33,12,.4,2.7)
 for(const x of [15,34])for(const z of [14,28])m.wall(x,5,z,.45,10)
 for(const [a,b,x] of [[0,15,6],[15,34,25],[34,48,41.5]])wand(m,22,5,a,b,x,6)
 wand(m,40,5,0,16,10,4,'laraWeg');wand(m,40,5,16,48,37,6)
 for(const [x,z] of [[9,13],[9,31],[24,29],[28,16]])m.block('lit',x,5,z,5,1.13,3.4,'wood')
 for(const x of [9,23,36])m.block('planter',x,10,11,6,1.14,1.6)
 m.rails.push([0,23,39,23,10],[39,11,39,23,10],[44,11,44,23,10],[44,23,48,23,10])
 m.sign('BALKON  WEST',10,8.89,39.68,4,.62,P);m.sign('HÔTEL  •  DU  LAC',24,2.42,43.39,7,.95);m.sign('107',6,7.89,22.34,2,.67,P)
 return werk(m,[[20,43.51,0,0,'BAR'],[15.42,15,R,1,'FOYER']],[34.42,1.19,16,R],[22,26,4,0],
 [[23,0,38],[26,0,9],[18,5,16],[11,5,35],[37,5,45],[17,10,8]],[[5,0,18],[29,0,27],[24,5,36]],
 [[10,0,8],[4,5,28],[30,10,8]],[38,0,47])
}
function server(plan){
 const m=ort(plan,'server','Rechenzentrum','Die kalte Kopie','Seewasserwerk',64,63,[8,0,59,.49],['rifle','mp'],
 ['Netzersatz','Kühlringe A + B','Bandarchiv','Laderampe'],
 'Im alten Seewasserwerk läuft die Nachtschicht weiter, auch wenn niemand einstempelt. Trenne die Kopierer vom Netz und rette das rote Magnetband.',
 'Von jedem Namen gibt es jetzt zwei Fassungen. Auf dem Weg zur Verladung musst du bestimmen, wer die echten Namen erfährt.',
 [[[18,0,45,'guard'],[10,0,36,'guard'],[9,0,28,'radio'],[19,0,17,'melee']],
 [[25,0,15,'shield'],[30,0,27,'guard'],[34,0,39,'melee'],[32,0,57,'radio']],
 [[42,0,49,'guard'],[53,0,41,'guard'],[62,0,22,'melee'],[48,0,15,'radio']],
 [[55,5,7,'guard'],[35,5,7,'shield'],[18,5,8,'guard'],[13,5,16,'melee']]],
 [[[['strom',8,0,13,'Netz','Netzersatz im Westflügel starten','Netztrennung bestätigen']]],
 [[['kaltA',31,0,10,'Kreis A','Nördlichen Kühlkreis öffnen','Ventil A aufdrehen'],['kaltB',31,0,58,'Kreis B','Südlichen Kühlkreis öffnen','Ventil B aufdrehen']]],
 [[['bankrot',56,0,42,'Band 04','Rotes Band · Laufwerk 04','Band auswerfen']]],
 [[['fracht',8,5,8,'Rampe','Über den Wartungssteg · Verlad','Frachtaufkleber lesen']]]])
 m.boundary(0,11.4);m.wall(8,0,53,9,.5)
 m.wall(22,0,39,.52,48);m.wall(22,0,4,.52,8)
 m.wall(41,0,26,.52,52);m.wall(41,0,61,.52,4)
 m.block('gate',22,0,11.5,.41,3.6,7,'metal',{gate:'strom'})
 m.block('gate',41,0,55.5,.41,3.6,7,'metal',{gate:'kaltB'})
 for(const [x,z] of [[6,38],[15,27],[6,23],[34,19],[28,32],[34,45],[47,39],[55,33],[49,22],[47,10]])
  m.block('rack',x,0,z,3.75,3.43,7.5)
 for(const x of [26,37])for(const z of [10,55])m.block('tank',x,0,z,3.4,4.5,3.4)
 m.ramps.push([55,60,11,26,'z',5,0])
 m.decks.push([4,61,3,11,5],[4,18,11,20,5])
 m.rails.push([4,3,61,3,5],[4,3,4,20,5],[4,20,18,20,5],[18,20,18,11,5],[18,11,55,11,5],[61,3,61,11,5])
 for(const x of [20,37,52])m.cover(x,5,x===37?9:5,4,2)
 m.sign('04   |   NOTSTROM',8,2.91,53.3,7,.83);m.sign('KÜHLRING   B',31,3.41,62.71,5,.81,P)
 return werk(m,[[9,53.4,0,0,'NETZ'],[22.45,25,R,1,'RING']],[40.55,1.19,44,-R],[10,46,3,0],
 [[11,0,41],[31,0,31],[12,0,13],[55,0,47],[51,0,15],[38,5,7]],[[17,0,32],[31,0,42],[50,0,55]],
 [[15,0,8],[24,0,59],[42,5,8]],[6,0,41])
}
function zug(plan){
 const m=ort(plan,'zug','Güterzug 40','Fahrt ohne Halt','Zimmerbergtunnel',12,90,[6,0,87,-.42],['pump','compact'],
 ['Postwagen','Dachluke','Druckluft','Zugleitung'],
 'Die Hälfte des Vertrags liegt auf einem fahrenden Güterzug. Arbeite dich von der Bahnpost bis in die Zugleitung vor.',
 'Der Frachtbrief nennt ein Schiff ohne Heimathafen. Die Möwe soll die Verträge ausser Landes bringen.',
 [[[3,0,77,'melee'],[9,0,72,'guard'],[5,0,66,'guard'],[3,0,58,'radio']],
 [[9,0,54,'guard'],[10,5,36,'melee'],[4,5,32,'guard'],[8,5,28,'guard']],
 [[4,0,19,'guard'],[7,0,12,'melee'],[2,0,15,'shield'],[10,0,13,'guard']],
 [[10,0,5,'radio'],[2,0,6,'melee'],[5,0,5,'guard'],[8,0,7,'guard']]],
 [[[['post',2,0,64,'Bahnpost','Postwagen · Beutel 40 öffnen','Schieber entriegeln']]],
 [[['luke',9,5,30,'Dachluke','Dach · Wartungsluke entriegeln','Notschlüssel drehen']]],
 [[['bremse',2,0,13,'Bremse','Druckluft · Leitung kuppeln','Schlauch anschliessen']]],
 [[['brief',6,0,2,'Kabine','Zugleitung · Frachtbrief lesen','Schiffsname durchgeben']]]])
 m.boundary(0,1.26,'rim')
 for(const x of [0,12])for(const z of [14,74])m.block('glass',x,1.26,z,.19,3.5,28,'glass')
 m.wall(6,0,82,5,.4,3.2)
 wand(m,61,0,0,12,6,4,'post');wand(m,9.8,0,0,12,7,4,'bremse')
 m.ramps.push([4,8,41,55,'z',5,0],[4,8,12,26,'z',0,5])
 m.decks.push([0,12,26,41,5])
 m.rails.push([0,26,0,41,5],[12,26,12,41,5])
 for(const z of [26,41])for(const [a,b] of [[0,4],[8,12]])m.rails.push([a,z,b,z,5])
 m.block('gate',6,5,26,4,3.6,.36,'metal',{gate:'luke'})
 m.block('container',6,0,33.5,11.98,4.72,14.9)
 for(const [x,z] of [[2,73],[10,68],[2,48],[10,43],[10,23]])m.shelf(x,0,z,2.4,4.1)
 m.cover(3,5,37,4,1.3);m.cover(9,5,33,3,1.4);m.cover(10,0,7,2.8,1.7)
 m.sign('ZÜRICH  •  40',6,2.41,82.27,4,.62)
 return werk(m,[[5,82.37,0,0,'POST'],[2,61.4,0,1,'TOR']],[9.91,1.19,10.2,0],[4,70,3.1,0],
 [[6,0,77],[6,0,63],[6,0,56],[6,5,35],[3,0,17],[6,0,6]],[[3,0,79],[9,0,50],[2,0,24]],
 [[8,0,64],[1.5,5,29],[8,0,14]],[9,0,78])
}
function sturm(plan){
 const m=ort(plan,'sturm','Industriehafen','Die letzte Fähre','Tiefenbrunnen',69,72,[8,0,68,.44],['lmg','rifle'],
 ['Kai West','Drehkran','MS Möwe','Steuerhaus'],
 'Ein Gewitter schneidet den Hafen vom Netz ab. Löse die Ketten am Kran, um auf die Möwe zu gelangen.',
 'Ein goldener Prägestempel und das Original der Unterschrift führen direkt zum Verleger am Zürichberg.',
 [[[16,0,54,'guard'],[10,0,44,'guard'],[23,0,31,'melee'],[7,0,24,'radio']],
 [[29,0,49,'guard'],[25,0,28,'shield'],[15,0,9,'radio'],[35,0,12,'guard']],
 [[45,5,14,'guard'],[61,5,19,'guard'],[52,5,33,'radio'],[63,5,37,'melee']],
 [[53,5,47,'shield'],[62,5,54,'guard'],[58,5,61,'guard'],[48,5,57,'melee']]],
 [[[['stromkai',7,0,32,'Strom','Westkai · Scheinwerfer zuschalten','Sicherung einsetzen']]],
 [[['ketteA',31,0,55,'Südkette','Südliche Sicherung lösen','Kette ausklinken'],['ketteB',25,0,7,'Nordkette','Nördliche Sicherung lösen','Kette ausklinken']]],
 [[['praege',61,5,35,'Siegel','Oberdeck · Siegel bergen','Stempel einstecken']]],
 [[['seefunk',54,5,66,'Funk','Steuerhaus · Diana rufen','Seefunk einschalten',P]]]])
 m.boundary(0,1.22,'rim')
 m.wall(8,0,62,10,.58,3)
 for(const [x,z,w,d] of [[6,51,7,10],[20,58,5,11],[20,38,8,11],[8,16,7,7],[33,42,5,9],[17,17,6,12]])m.block('container',x,0,z,w,3.51,d)
 m.block('water',55,0,36,28,1.15,72)
 m.ramps.push([28,33,14,30,'z',5,0]);m.decks.push([28,42,10,14,5],[42,67,6,68,5])
 m.rails.push([28,10,42,10,5],[33,14,42,14,5],[28,10,28,14,5],[42,6,42,10,5],[42,14,42,68,5],[42,68,67,68,5],[67,68,67,6,5],[67,6,42,6,5])
 m.block('gate',39,5,12,.46,3.6,4,'metal',{gate:'ketteB'})
 for(const [x,z] of [[49,20],[60,28],[48,36],[60,46]])m.block('container',x,5,z,7,3.34,9)
 wand(m,51,5,46,65,56,5)
 for(const x of [46,65])m.wall(x,5,59,.4,16,4.17)
 m.wall(55,5,67,18,.4,4.17)
 m.sign('KAI  3   •   FÄHREN',8,2.31,62.35,8,.75);m.sign('M S   M Ö W E',55,8.72,50.73,7,.87,P)
 return werk(m,[[6,62.45,0,0,'WEST'],[13,61.53,P,1,'KRAN']],[12,1.19,62.45,0],[24,46,3,0],
 [[13,0,49],[17,0,27],[31,0,9],[55,5,13],[57,5,38],[55,5,59]],[[16,0,52],[12,0,22],[54,5,31]],
 [[6,0,35],[25,0,14],[61,5,40]],[15,0,65])
}
function villa(plan){
 const m=ort(plan,'villa','Villa am Zürichberg','In eigener Sache','Zürichberg',64,64,[32,0,60,-.71],['lever','mp'],
 ['Gartenloge','Musikzimmer','Geheimgang','Privatdruckerei'],
 'Jemand hat versucht, Diana aus ihrer eigenen Geschichte zu streichen. Dringe über die Gartenloge in die Villa ein und setze die Gegendarstellung.',
 'Unter der Gegendarstellung steht zum ersten Mal Dianas eigener Name.',
 [[[13,0,46,'guard'],[46,0,42,'guard'],[24,0,39,'radio'],[56,0,54,'melee']],
 [[11,0,30,'guard'],[22,0,24,'melee'],[14,0,10,'guard'],[24,0,10,'radio']],
 [[35,0,14,'guard'],[44,0,8,'melee'],[56,0,12,'shield'],[48,0,21,'guard']],
 [[46,0,30,'radio'],[53,0,42,'guard'],[38,0,39,'guard'],[40,0,26,'melee']]],
 [[[['loge',11,0,43,'Loge','Gartenloge · Haustelefon prüfen','Hausdienst rufen']]],
 [[['fluegel',9,0,12,'Flügel','Musikzimmer · unter den Deckel sehen','Walze einsetzen']],[['buchwand',25,0,13,'Bibliothek','Bibliothek · Partitur einordnen','Bücherwand verschieben']]],
 [[['tresor',56,0,9,'Tresor','Geheimgang · Original sichern','Tresor öffnen']]],
 [[['satz',53,0,32,'Druckplatte','Privatdruckerei · Text setzen','Gegendarstellung setzen']],[['ausgabe',36,0,40,'Auflage','Druck freigeben','Dianas Unterschrift drucken']]]])
 m.boundary(0,4.9)
 m.wall(32,0,55,20,.51,2.9)
 wand(m,35,0,0,30,16,5,'loge')
 m.wall(30,0,25,.52,22,6.3);m.wall(30,0,5,.52,10,6.3)
 m.block('gate',30,0,12,.44,3.83,4,'wood',{gate:'buchwand'})
 m.wall(30,0,42,.52,12);m.wall(47,0,48,34,.52)
 wand(m,24,0,30,64,51,4,'tresor')
 m.wall(46,0,7,.54,6);m.wall(46,0,16,.54,6);m.wall(39,0,19,14,.52)
 m.wall(38,0,7,.44,6);m.wall(38,0,16,.44,6);m.wall(19,0,12,.46,17)
 m.block('piano',9,0,9,6,1.61,4.62,'wood')
 for(const [x,z] of [[24,6],[23,20],[6,28],[36,16],[55,20],[42,44]])m.shelf(x,0,z,7.3,1.4)
 m.block('gate',38,0,11.5,.44,3.29,3,'wood',{gate:'presseWeg'})
 for(const [x,z] of [[17,53],[44,56],[53,50],[24,46]])m.block('planter',x,0,z,7,1.26,2.5)
 for(const [x,z] of [[39,32],[51,39],[57,29]])m.block('presse',x,0,z,5,2.78,3.74)
 m.sign('ARCHIV',37.71,3.55,11.5,3,.56,-R);m.sign('VILLA   •   MORGENROT',32,2.19,55.35,8,.78)
 return werk(m,[[28,55.42,0,0,'GARTEN'],[18.6,8,-R,1,'FLÜGEL']],[29.56,1.19,23,-R],[16,23,-3,0],
 [[21,0,49],[11,0,13],[23,0,17],[50,0,9],[48,0,30],[37,0,39]],[[8,0,19],[33,0,13],[56,0,42]],
 [[20,0,42],[23,0,15],[40,0,7]],[48,0,54])
}
export function zweiteOrte(plan){
 return Object.fromEntries([bahnhof,hotel,server,zug,sturm,villa].map(fn=>{const m=fn(plan);return [m.id,m]}))
}
