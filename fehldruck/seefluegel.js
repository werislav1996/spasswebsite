// Nordwestliche Ecke des Zimmerplans. Die südliche Balkonkante liegt
// genau zwanzig Meter weiter am See. Ost und West sind durchgehend offen.
const P=Math.PI,R=P/2,X=8,Z=23
export const see={lift:[24,5,25.6],west:6,ost:39,balkon:Z+16.7,gang:Z+7.5,
  tuer:10,glas:20,zimmer:107}
export const zimmer=[
 // Zimmer, linke/rechte Wand, Tür, Bad links, Bettmitte
 [106,4,9,5,false,7.71],[107,9,14,13,true,10.29],
 [108,14,21,15,false,19.71],[109,21,27,26,true,22.29]
].map(([nr,l,r,t,links,b])=>({nr,l:X+l,r:X+r,t:X+t,links,b:X+b}))
export function seefluegel(plan,ort,werk){
 const m=ort(plan,'hotel','Seehotel','Kein Gast in 107','Utoquai',59,64,[24,0,2.7,P],['mp','revolver'],
 ['Réception','Etage 1 · 107','Seebalkon','Dachgarten'],
 'Prüfe Dianas Eintrag an der Réception. Fahr mit dem Glaslift zu Zimmer 107, sichere die Aufnahme und folge der roten Leitung zum Empfänger im Dachgarten.',
 'Die Buchungen kommen aus einem Rechenzentrum unter dem See. Ein Bild reicht für eine perfekte Unterschrift.',
 [[[13,0,19,'guard'],[37,0,23,'guard'],[29,0,31,'radio'],[8,0,11,'melee']],
 [[17,5,26,'melee'],[33,5,27,'guard'],[11,5,30,'guard'],[11,5,37,'radio']],
 [[25,5,36,'guard'],[25,5,41,'guard'],[42,5,34,'shield'],[33,5,36,'melee']],
 [[33,10,7,'guard'],[17,10,15,'melee'],[13,10,5,'guard'],[5,10,18,'radio']]],
 [[[['buch',16,1.27,15.52,'Gästebuch','Réception · Eintrag prüfen','Dianas Zimmernummer nachschlagen']],
   [['hotelLift',24,0,24.2,'Lift','Kameraleitung · Glaslift','Zur Etage 1 fahren',0]]],
  [[['linse',18.1,6.03,38.14,'107','Zimmer 107 · Kamera am Schreibtisch','Aufnahme sichern']]],
  [],[[['antenne',6,10,6,'Dach','Rotes Kamerakabel · Dachgarten','Empfänger zurückverfolgen',0]]]])
 const {block,wall,sign,decks,ramps}=m
 function quer(y,z,a,b,tor,w=1.24,key){
  if(tor===undefined){wall((a+b)/2,y,z,b-a,.22);return}
  const l=tor-w/2,r=tor+w/2
  if(l>a)wall((a+l)/2,y,z,l-a,.22)
  if(r<b)wall((r+b)/2,y,z,b-r,.22)
  wall(tor,y+2.36,z,w,.22,2.44)
  if(key)block('gate',tor,y,z,w,2.35,.104,'metal',{gate:key})
 }
 const lang=(y,x,a,b)=>wall(x,y,(a+b)/2,.22,b-a)
 const fenster=(x,y,z,w,d)=>block('seefenster',x,y,z,w,4.76,d,'glass')
 const haus=(name,x,y,z,w,h,d,mat='wood')=>block('seehaus',x,y,z,w,h,d,mat,{haus:name,mobiliar:true})
 const neu=(ausbau,x,y,z,w,h,d)=>block('ausbau',x,y,z,w,h,d,'wood',{ausbau,mobiliar:true})
 // Nordportal mit Windfang. Das Gepäck verlässt den Empfang auf der
 // Westseite. Auf der anderen Seite geht es durch die Küche zur Anlieferung.
 m.boundary(0,1.16,'rim')
 for(const x of [4,55])lang(0,x,6,40)
 quer(0,6,4,32,24,3.5);quer(0,6,32,55,50,3.36)
 for(const x of [20,28])fenster(x,0,8,.11,4)
 for(const x of [21.35,26.65])fenster(x,0,10,2.7,.11)
 sign('HÔTEL    DU    LAC',24,3.28,5.764,7.1,.91,P)
 sign('PERSONAL  /  LIEFERUNG',50,3.24,5.764,6.17,.68,P)
 quer(0,13,4,12,10,1.5);quer(0,13,12,20,18)
 lang(0,12,6,11);lang(0,20,6,13)
 neu('reception',15.85,0,15.3,7.5,1.12,1.2)
 neu('koffernische',6,0,7,2,1.54,1.08)
 haus('pult',14.5,0,7,2,.78,.84)
 haus('koffer',6,0,11,2.2,1.35,.91)
 // Rückweg durch die Gästetreppe. Die Freigabe am Fuss der Treppe
 // kommt mit der ersten Liftfahrt. Ein Rückweg setzt die Etage nicht zurück.
 ramps.push([8,11,17,27,'z',0,5])
 for(const x of [8,11])lang(0,x,17,27)
 quer(0,17,8,11,9.5,2.72,'hotelLift')
 quer(0,27,8,11)
 sign('FOYER   ↓',9.5,7.83,23.13,2.54,.41)
 sign('RÜCKWEG   /   ETAGE 1',9.5,2.92,16.86,2.83,.393,P)
 for(const x of [21,27])block('glass',x,0,25.5,.14,9.7,5,'glass')
 block('glass',24,0,23,6,.12+9.57,.12,'glass')
 // Personalgang vom Lieferhof bis zur zweiten Seite des Lifts.
 for(const [a,b] of [[6,16],[18,23],[25,28],[31,40]])lang(0,40,a,b)
 quer(0,20,40,48,44,1.55);quer(0,20,48,55,50,2)
 for(const [a,b] of [[6,11],[13,20]])lang(0,48,a,b)
 quer(0,27,40,55,44,2)
 for(const [x,z,n,w,d] of [[42,9,'herd',2.54,1.03],[45.8,14,'herd',2.88,1.07],[42,22,'spuele',2.63,.92],[51,23,'spuele',3,.94],[53.7,14,'koffer',1.98,1.16],[53.7,17,'koffer',1.98,1.16]])haus(n,x,0,z,w,1,d,'metal')
 sign('KÜCHE',44,3,20.14,3,.62);sign('SPÜLKÜCHE',50,3,20.14,3.56,.58)
 sign('←   GLASLIFT',44,3,27.14,4.6,.59)
 sign('FRÜHSTÜCK   /   TERRASSE   →',36,3.2,26.86,6,.62,P)
 for(const x of [16,32])for(const z of [21,34])block('pier',x,0,z,.53,4.78,.53)
 for(const [x,z] of [[13,34],[17,38],[24,35],[28,38]])haus('sofa',x,0,z,2.41,.92,.84)
 for(const x of [15,26])haus('tisch',x,0,36.47,1.19,.47,.62)
 for(const x of [34.5,46,52])for(const z of [33,38,46])haus('gedeck',x,0,z,1.54,.79,.86)
 for(const [l,r] of [[4,19],[21,40],[43,55]])fenster((l+r)/2,0,40,r-l,.13)
 sign('SEETERRASSE',41.5,3.3,39.89,3.39,.48,P)
 for(const x of [5,11,26,54])block('planter',x,0,51,5.46,1.03,1.09)
 // Uferpromenade. Der gedeckte Weg führt an der Seehalle vorbei
 // zum Ausgang der Frühstücksterrasse und um den Gastgarten herum.
 for(const x of [7,19,42,52]){
  haus('bank',x,0,58,2.64,.83,.58)
  block('planter',x,0,56.82,3.21,.79,.89)
 }
 for(const x of [9,31,48])block('pier',x,0,61,.16,2.97,.16)
 // Die Zwischendecke spart Kabine und Treppenlauf aus. Das Kajütendach
 // fährt mit, der obere Boden ist allein die Decke der restlichen Räume.
 decks.push([4,55,6,17,5],[4,8,17,27,5],[11,55,17,23,5],[11,21,23,27,5],
  [21,27,23,28,5],[27,55,23,28,5],[4,21,27,28,5],[4,55,28,40,5],[5,44,40,43,5])
 // Landseitiger Konferenztrakt über dem Foyer. Das Etagenbüro,
 // die Teeküche und die Ostgalerie erschliessen ihn unabhängig.
 fenster(29.5,5,6,51,.13)
 fenster(4,5,11.5,.13,11);lang(5,4,17,28);quer(5,28,4,5)
 fenster(55,5,23,.13,34);fenster(49.5,5,40,11,.13)
 for(const [a,b] of [[6,11],[13,17],[19,23]])lang(5,36,a,b)
 for(const [a,b,t] of [[4,17,14],[17,36,23],[36,55,42]])quer(5,17,a,b,t,2.21)
 for(const [a,b] of [[6,10],[12,17]])lang(5,17,a,b)
 for(const [x,z] of [[8,10],[12,13],[29,19],[13,20],[52,14],[46,20],[52,28],[49,36]])haus('sofa',x,5,z,2.42,.89,.84)
 for(const x of [20,24,28,32,40,44,48])for(const z of [9,13])haus('konferenz',x,5,z,2.37,.77,.78)
 for(const x of [47,52])for(const z of [24,31])haus('gedeck',x,5,z,1.54,.79,.86)
 for(const x of [9,32,49])block('planter',x,5,7.13,3,.82,.83)
 for(const [x,n] of [[14,'LESESALON'],[23,'SAAL   LINTH'],[42,'SEMINAR  II']])sign(n,x,7.78,17.21,2.72,.391)
 sign('KONFERENZ   ↑',42,7.81,23.21,3.02,.429)
 sign('SEESALON',44.21,7.84,30.5,2.91,.442,R)
 // Landseite mit Wäsche, Büro, Lift, Technik und Office. Zwischen
 // Treppe und Wäsche bleibt eine Verbindung zur westlichen Diensttür.
 quer(5,23,11,21,17);quer(5,23,27,36,33);quer(5,23,36,44,42,1.81);quer(5,17,8,11)
 for(const x of [12,16,32,36,40])lang(5,x,23,29)
 for(const [a,b,t] of [[12,16,14],[16,21,19],[27,32,29],[32,36,34],[36,40,38]])quer(5,29,a,b,t)
 for(const [n,x] of [['LINGE',14],['ETAGE',19],['TECHNIK',29],['OFFICE',34],['DIENST',38]])sign(n,x,7.69,29.13,1.93,.36)
 neu('schrank',14,5,23.61,3.1,2.46,.68)
 haus('pult',19,5,23.74,2,.78,.78)
 haus('pult',34.71,5,23.74,2,.78,.78)
 neu('garderobe',29.5,5,23.83,2.34,2.46,1.17)
 // Der schmale Wäschewagen steht längs an der Zimmerwand. Der Läufer
 // auf Z 30,5 bleibt auch auf dem Weg zur Personaltür frei.
 neu('service',15.54,5,31.42,1.62,1.24,.74)
 // Durchsichtiger Ostgang mit einem parallelen offenen Weg. Beide
 // münden auf demselben grossen, ebenen Vorplatz der Dachtreppe.
 for(const [a,b] of [[5,8],[37.5,40]]){
  const start=a===5?28:31.5
  ramps.push([a,b,start,a===5?40:40.5,'z',10,5])
  for(const x of [a,b])lang(5,x,start,40)
  wall((a+b)/2,5,start,b-a,.18,4.3)
  sign('↑   DACH',(a+b)/2,7.64,40.13,b-a-.21,.441)
 }
 lang(5,8,17,28);lang(5,11,17,27)
 for(const [a,b] of [[23,26],[28,34],[36,40]])lang(5,44,a,b)
 for(const x of [5,44])block('rim',x,5,41.5,.21,1.17,3)
 block('rim',24.5,5,43,39,.98,.18)
 quer(5,32,8,12,10,1.38,'laraWeg')
 sign('WEST   /   PERSONAL',10,7.86,31.84,3.42,.46,P)
 lang(5,12,32,39.7)
 // Neben dem Glasdurchbruch liegt eine überdachte, offene Galerie.
 for(const [i,z] of [[1,32],[2,35.7]])block('pane',36.25,5,z,2.33,4.64,.077,'glass',{damageId:'ostglas'+i,dive:true})
 for(const x of [35.06,37.43])block('mullion',x,5,32,.11,4.68,.13)
 for(const q of zimmer){
  const {l,r,b,t,links,nr}=q,j=links?1:-1,wand=links?l:r
  quer(5,Z+9,l,r,t);lang(5,r,32,39.7)
  sign(String(nr),t,7.65,31.761,.932,.408,P)
  // Die Bäder teilen paarweise einen Schacht und haben eine 1,18 m
  // breite Öffnung auf der Zimmerseite des Vorraums.
  const fliese=(x,z,w,d)=>block('wandfliesen',x,5,z,w,3.09,d,'tile')
  fliese(wand+j*1.23,34.63,2.46,.129);fliese(wand+j*2.39,32.77,.129,1.45)
  haus('bad',wand+j*.68,5,32.65,.92,.89,.69,'tile')
  haus('schrank',links?r-.43:l+.43,5,33.78,.422,2.22,1.4)
  block('lit',b,5,36.31,1.8,.63,2.1,'wood',{nr})
  block('kopfteil',b,5,35.22,1.87,1.23,.124,'wood')
  if(nr===106){
   // Der offene Flügel sitzt über einer festen, brüstungshohen Laibung.
   // Durch den Spalt kann man auf den See sehen und feuern.
   wall(14.5,5,39.7,5,.18,1.13)
   block('seefenster',15.92,6.13,39.7,2.16,3.64,.094,'glass')
   block('seefenster',12.39,6.13,39.7,.78,3.64,.094,'glass')
   block('seefenster',13.81,8.34,39.7,2.06,1.43,.094,'glass')
   block('seefenster',12.837,6.13,38.677,.089,2.21,2.044,'glass')
  }else if(nr!==107)fenster((l+r)/2,5,39.7,r-l,.094)
 }
 haus('pult',18.06,5,38.13,1.49,.76,.59)
 haus('sofa',24.29,5,37.24,2.17,.88,.81)
 haus('tisch',24.47,5,38.42,1.04,.428,.53)
 haus('koffer',33.19,5,38.7,1.33,.49,.82)
 for(const x of [17.06,19,20.53])block('mullion',x,5,39.7,.125,4.77,.13)
 for(const [i,x] of [[1,18],[2,19.78]])block('pane',x,5,39.7,i===1?1.81:1.37,4.64,.065,'glass',{damageId:'balkon'+i,dive:true})
 sign('107    /    SEE',21.39,7.62,39.57,1.18,.246,P)
 // Begehbarer Dachgarten. Die Brüstung folgt auch den seitlich
 // ausgesparten Treppenmündungen. Auf beiden Seiten ist Platz zum Wenden.
 decks.push([4,55,4,28,10],[37.5,40,28,31.5,10],[4,5,28,40,10],[8,37.5,28,39.7,10],[40,55,28,40,10])
 for(const x of [4,55])block('rim',x,10,22,.18,1.1,36)
 for(const [x,z,w] of [[29.5,4,51],[4.5,40,1],[22.75,39.7,29.5],[47.5,40,15]])block('rim',x,10,z,w,1.09,.16)
 for(const x of [5,8,37.5,40])block('rim',x,10,x<10?34:35.75,.18,1.1,x<10?12:8.5)
 for(const x of [9,23,36])block('planter',x,10,11,6,1.14,1.6)
 for(const x of [16,29,43])block('planter',x,10,24,5,1.14,1.6)
 return werk(m,[[19.94,13.16,0,0,'BÜRO'],[40.14,13,R,1,'KÜCHE']],[40.36,1.19,19,R],[34,18,4,0],
 [[23,0,15],[26,0,31],[18,5,30.5],[11,5,36],[34,5,41],[17,10,8]],[[5.7,0,18],[29,0,27],[31,5,25]],
 [[6,0,23],[13,5,26],[30,10,8]],[38,0,47])
}
