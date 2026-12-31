// Ostseite Huttwil. Achsen und Belagswechsel nach AV und SWISSIMAGE 2024.
// Strassenansichten 2022/23 für Tore, Sockel, Stützen, Beläge und Einfassungen.
// Parkierte Fahrzeuge und bewegliches Material sind eine Momentaufnahme.
import {axis} from './plaetze.js'
import {site} from './platzmodell.js'
import {vehicle,lamp,parkingSign,barrier} from './platzleben.js'
import {surface} from './werkhallen.js'

const grey=0x9b9e96,steel=0x656d6d,ink=0x363b41,green=0x486437,cream=0xe4dfcd
// Von Mitte der ersten Schmalseite bis Mitte der letzten. Die Wagen
// benutzen dieselbe Achse wie der Belag. Punkt = freier Platz.
// Nur deutliche Linien als echte Parkfelder, Schotter bleibt unbemalt.
const rows=[
 // Gränicher. Kies an der Industriestrasse und die lange innere Reihe.
 [1031.3,141.1,1049.1,154.2,'21.230.','gravel'],
 [1056.6,123.3,1075.2,97.7,'31..0..3...1','gravel'],
 // Woodwork. Rasengitter hinter dem langen gelben Lastwagenfeld.
 [1181.3,68.6,1207.6,28.3,'0..1....3....2..0.','splitt'],
 // Stallungen, Rüttistalden und die Südseite der Bahn.
 [1185.9,-207.2,1189.5,-197.5,'0.3.','gravel'],
 [1210,-235.4,1230,-241.6,'1.0...2.','drive'],
 [1219.3,-226.3,1227.8,-201.6,'2....3...0','splitt'],
 [1287,-226.4,1291.4,-205.2,'2......3','drive'],
 // Luzernstrasse 76. Die äusseren Stellplätze laufen um die Kurve,
 // die beiden innenliegenden Reihen folgen der schrägen Ausstellungswand.
 [1312.7,-216.5,1312.1,-240.4,'3.10.0.31','drive'],
 [1319.8,-247.4,1339.6,-257.9,'10.31.00','drive'],
 [1320.5,-236.6,1341,-246.5,'010.30.1','splitt'],
 [1321.5,-227.6,1343,-237.3,'30.1..01','drive'],
 [1452,-218.3,1467.8,-247.7,'...0.3....02.','drive'],
 // Garage und Büro bei der Schwendezufahrt
 [1419.7,-300.6,1431.6,-324.8,'..13....0.','teeth'],
 [1429.8,-291.4,1439.7,-286.4,'.0..','closed'],
 [1471.4,-275.8,1476,-284.6,'0..1','drive'],
 [1472.26,-375.18,1467.98,-367.28,'103','drive'],
 // Bei FLYER sind Kundenplätze und Ladestationen bereits in silopaint.
 // Mitarbeitende und Auslieferung am östlichen Feldrand.
 [1658.4,-430.1,1696.1,-415.8,'2..0....1....3.','splitt'],
 [1696.3,-411.7,1649.2,-324.1,'1.3.........0......3.......0.......0..','drive'],
 // Brückenstrasse. Rangierzone zwischen den Hallen frei lassen.
 [1334.3,-433.6,1363.8,-419,'2...1......0.','drive'],
 [1388.2,-493,1393.5,-490.7,'2.','drive'],
 // Industrie 1c und 3a, Halle 5 und die südlichen Anlieferungen
 [1370.8,-99.9,1399.4,-84.8,'0..2....1...','drive'],
 [1326.7,-107.5,1349.4,-95.3,'1...0.1.3','drive'],
 [1328.9,-94.8,1350.1,-83.5,'...3.01..','drive'],
 [1269.4,-19.3,1261.3,-6.2,'13..0.','slabs'],
 [1154.4,199.7,1163,205.8,'.2..','gravel'],
 // Zwei getrennte Zufahrten im Nordosten, dazu der seitliche Aussenplatz.
 [2648.5,-1952.3,2655.9,-1946.1,'02.','slabs'],
 [2730.1,-1870.9,2742.5,-1861.9,'1..03.','gravel'],
 // Nördlicher Werkhof. Zwischen den zwei kurzen Fahrzeuggruppen
 // ist im Luftbild eine durchgehende Gasse ohne Trennlinien sichtbar.
 [1480.89,-370.72,1476.68,-362.47,'0.1','drive']
].map(([x,z,u,v,cars,finish])=>{
 const n=cars.length,a=-Math.atan2(v-z,u-x),at=axis(x,z,a),len=Math.hypot(u-x,v-z)
 return {cars,n,a,at,len,finish}
})
const quad=(at,x,z,u,v)=>[...at(x,z),...at(u,z),...at(u,v),...at(x,v)]
const rides=[
 [1054.7,-186.3,59.4,24.6,.356],
 [1063.5,-157.4,49.3,29.5,.345]
]
// Die Tscharandistrasse schneidet die Spitze der Weide ab. Den Bogen
// der Einmündung und die lange Strassenkante mit ca. 75 cm Wiesenbord
// freihalten. Zaun und kurz gehaltenes Gras folgen derselben Kontur.
const weide=[
 [1128.75,-94.12],[1130.81,-94.27],[1134.05,-95.00],[1136.11,-95.79],
 [1137.93,-96.71],[1177.53,-159.99],[1139.30,-149.30]
]
export function ostGround(){
 const areas=[]
 function patch(surface,ring){
   areas.push({type:surface==='garden'?'garden':'yard',surface,rings:[ring]})
 }
 // Gränicher. Getrennte Torausfahrt, Montageplatz und Materiallager.
 patch('drive',[1013,100,1019,92,1056,120,1050,128,1030,114])
 patch('slabs',[1025.8,83.2,1054,106.9,1048.7,113,1020.7,89.6])
 patch('gravel',[1077,94,1084,87,1096,91,1085,108,1065,134,1058,128])
 // Zwei offene Höfe an der Rückseite der grossen Hallen.
 patch('gravel',[1132,-38,1147,-49,1228,1,1221,12,1188,-3,1169,-7])
 patch('drive',[1127,-33,1133,-39,1175,-14,1222,12,1217,22,1155,-8])
 patch('slabs',[1117,25,1139,-3,1146,1,1127,32])
 patch('slabs',[1177.6,51,1197.9,19.2,1201.3,21.5,1180.9,53.2])
 patch('drive',[1203.3,22.7,1213.8,29.1,1163.1,106.9,1159.9,105.5,1177.9,77.6,1171,73.4])
 patch('garden',[1209,28,1214,30,1187,72,1185.6,70.9])
 patch('splitt',[1224,36.4,1270.1,65.3,1264,75,1218,45.8])
 patch('gravel',[1219,45.4,1265,73.5,1264,84.5,1213,53.5])
 patch('slabs',[1214.8,50.4,1223.1,55.8,1187,108.9,1179,103.9])
 patch('drive',[1110.8,197.3,1143,220,1153,207.1,1159,211.7,1145,231.2,1104.7,203.6])
 patch('slabs',[1111.7,197,1120.7,186.3,1145.5,204.7,1137.3,215.4])
 // Dressurviereck und Springplatz. Der schmale Weg zwischen beiden
 // Sandflächen bindet westlich der Ställe an. Keine Autoparkmarkierung.
 for(const [x,z,w,d,a] of rides)patch('gravel',quad(axis(x,z,a),0,0,w,d))
 patch('garden',weide.flat())
 patch('slabs',[1110.5,-175.1,1132.7,-188.9,1134.3,-186.1,1111.9,-172.8])
 patch('gravel',[1134.8,-171.3,1180.4,-187.5,1185.4,-177.7,1141.1,-161.1])
 patch('splitt',[1214,-161,1230,-184,1283,-175,1260.3,-134.7])
 patch('garden',[1153.9,-105.7,1162,-120.1,1166,-117.5,1157.7,-102.9])
 patch('drive',[1151,-94.1,1159.1,-91.7,1180.4,-125.8,1172.2,-130.5])
 patch('slabs',[1101,-263,1123,-271.2,1129,-255.8,1106,-247.5])
 patch('drive',[1074.2,-287,1087,-291,1095,-269,1082.6,-264])
 // Werkstattgasse. Die zwei Torspuren bleiben zwischen den Parkreihen offen.
 patch('slabs',[1306.4,-119,1311,-120.4,1399,-73.1,1395.4,-65.8,1368,-71.1,1304,-106.6])
 patch('drive',[1304.6,-113.8,1395,-65.9,1391,-59,1303.5,-106.2])
 patch('gravel',[1393,-138,1409,-162.3,1438,-147,1414,-107,1405,-112])
 patch('garden',[1303,-123.7,1310.9,-121.2,1315.5,-128,1305,-133.3])
 patch('slabs',[1240,23,1268,-22,1276,-22,1242.9,29.9])
 patch('gravel',[1278,-7,1292,-32,1334,-8,1325,9.3,1295,-9.3])
 patch('slabs',[1271,-48,1281,-59,1312,-42,1302,-30])
 patch('drive',[1304,184,1336,131,1341,135,1309,187])
 // Kurve Luzernstrasse und Vorplatz bei Mathys.
 patch('slabs',[1310.4,-214.7,1309,-237.3,1314,-247.8,1356,-269,1362,-257,1348,-245,1335.4,-206.4,1326,-211])
 patch('garden',[1410.9,-297.3,1424.7,-324.3,1420,-303.1,1416,-297.6])
 patch('slabs',[1422,-301.4,1433.8,-325,1473,-304.6,1481,-274,1455,-285])
 patch('gravel',[1438,-292.6,1441,-297.7,1462,-287,1457.4,-282.3])
 patch('splitt',[1306,-455.5,1313.3,-461.5,1415,-411,1410,-401])
 patch('slabs',[1384,-489,1388,-497,1428.6,-478.5,1426.1,-471.6])
 patch('drive',[1490,-416,1514,-404,1510,-397,1486,-409])
 patch('slabs',[1497.8,-427.2,1510.7,-444,1553,-427,1547,-411.7,1514,-418.9])
 patch('garden',[1501,-434.1,1506,-446.1,1513.8,-445,1509.3,-432.2])
 patch('garden',[1544,-399,1584.1,-378.6,1582.2,-375.1,1542.1,-395.6])
 patch('slabs',[1617,-370.3,1637.9,-398,1668,-383,1643,-334.3,1605,-354.2])
 patch('drive',[1577.5,-310.1,1589.8,-332,1598.4,-328.4,1586.2,-306])
 // Beginn des Waldwegs. Der zweite Holzplatz liegt bereits im Wald.
 // Am äussersten Kartenrand die Abstellflächen und Zufahrten trennen.
 patch('gravel',[1661,130,1698,140.2,1664,153.2])
 patch('gravel',[1520,-2157,1529,-2156,1546,-2160,1552,-2155,1543,-2145,1530,-2143])
 patch('gravel',[2758,-1775.9,2780,-1788,2781,-1798,2799,-1782,2763,-1766])
 patch('drive',[2627,-1977,2637,-1984,2643,-1973,2635.2,-1968.6,2647,-1952,2659,-1942,2648,-1930])
 patch('slabs',[2639.9,-1964,2666.8,-1940,2657.6,-1929.6,2641,-1950])
 patch('garden',[2631.5,-1966,2640,-1951.3,2642,-1940.2,2633,-1957.6])
 patch('splitt',[2642,-1964,2663,-1988,2656,-1994,2638,-1974])
 patch('drive',[2681,-1885,2688,-1889,2721,-1928,2728,-1922,2697,-1881,2690,-1885,2685,-1881])
 patch('gravel',[2679,-1886,2685,-1891,2693,-1898,2702,-1892,2697,-1886,2684,-1881])
 patch('drive',[2712,-1859,2719,-1857,2761,-1914,2756,-1919])
 patch('slabs',[2708,-1867,2719,-1860,2736,-1882,2728,-1889])
 patch('splitt',[2737,-1882,2728,-1876,2718,-1863,2715,-1857,2743,-1836,2755,-1853,2731,-1871])
 for(const {at,len,finish} of rows){
   if(finish==='closed'||finish==='teeth'){
     patch('drive',quad(at,-.24,-2.66,len+.24,2.66))
     continue
   }
   patch(finish,quad(at,0,-2.55,len,2.55))
 }
 return areas
}
export function ostPaint({stroke,parking,weiss}){
 for(const {at,len,n,finish} of rows)if(finish==='closed'||finish==='teeth'){
   parking(at(0,-2.39),at(len,-2.39),at(0,2.39),n,weiss,finish)
 }
 // Fugen des begrünten Pflasterstreifens an der östlichen Hofseite.
 const {at,len}=rows[2]
 for(let v=-1.99;v<2.1;v+=.995)stroke(at(.08,v),at(len-.08,v),.112,0x6e774f)
 for(let u=.16;u<len;u+=.911)stroke(at(u,-2.36),at(u,2.36),.063,0xa49e8a)
 // Entwässerungsrinnen zwischen Beton und Asphalt.
 for(const [a,b] of [[[1307,-113],[1361,-84.4]],[[1244,21.7],[1263,-8.7]],
   [[1021.3,90.7],[1046,111]],[[1651.7,-384.9],[1631,-345.2]]]){
   stroke(a,b,.18,0x65645e)
 }
}

// Kurze, höhengeführte Elemente. Bei der grossen Neigung östlich
// der Bahn kann eine durchgehende waagrechte Kante in der Luft enden.
function edge(model,x,z,u,v,kind='kerb',sharedEnd=false){
 const {height,ground,kit:k}=model
 const len=Math.hypot(u-x,v-z),a=-Math.atan2(v-z,u-x)
 const n=Math.ceil(len/(kind==='rail'?3.45:3.1)),at=axis(x,z,a),step=len/n
 const point=(s,h)=>{const [X,Z]=at(s,0);return [X,height(X,Z)+h,Z]}
 for(let j=0;j<=n;j++){
   const d=j*step
   if(kind==='rail'&&(j<n||!sharedEnd)){
     k.box(...point(d,.58),.109,1.326,.116,0x856348,19,0,a)
     if(j<n)for(const h of [.54,1.052])
       k.wire(...point(d,h),...point(d+step,h),.079,0xb9a681,'box')
   }
   if(j===n)break
   if(kind!=='rail')k.wire(...point(d,.019),...point(d+step,.019),.143,0xbcb6a7,'box')
   if(kind==='hedge'){
     const h=.83+(j%3)*.097
     k.box(...point(d+step/2,h/2-.02),step+.086,h,.95,j%2?0x536c38:green,0,0,a)
     k.ell(...point(d+step/2,h-.074),step+.254,.469,1.171,j%3?0x617940:green)
   }
   if(kind!=='kerb')ground.block(quad(at,d,kind==='rail'?-.072:-.44,d+step,kind==='rail'?.072:.44))
 }
}
function paddocks(model){
 for(const [i,[x,z,w,d,a]] of rides.entries()){
   const at=axis(x,z,a)
   for(const [s,t,l,r] of [[0,0,w,0],[0,d,w,d],[0,0,0,d],[w,i?4:0,w,i?d:d-4]]){
     edge(model,...at(s,t),...at(l,r),'rail')
   }
 }
 // Hindernisse auf dem südlichen Sandplatz, je ein Paar farbige Stangen
 // mit zwei freistehenden Flügeln und querliegenden Standfüssen.
 for(const [j,[x,z,a]] of [[1080,-153,.36],[1098,-153,.31],[1100,-165,1.96],[1083,-143,1.89],[1108,-158,.19]].entries()){
   const {box,rise,block}=site(model,x,z,a)
   const colour=[0xb64f3c,0x43648e,0xe8b746][j%3]
   for(const u of [-1.78,1.78]){
     const y=rise(u,0)
     box(u,y+.638,0,.114,1.398,.114,cream)
     box(u,y+.077,0,.18,.154,1.024,grey)
     box(u,y+1.331,0,.146,.13,.146,colour)
   }
   const h=.65+.06*j
   for(let i=-3;i<=3;i++)for(const y of [h,h-.39])box(i*.504,y,0,.509,.082,.082,i%2?cream:colour)
   block(0,0,3.69,.246)
 }
 // Der erste Pfosten der nächsten Seite schliesst die vorherige ab.
 for(let i=0;i<weide.length;i++)
   edge(model,...weide[i],...weide[(i+1)%weide.length],'rail',true)
}
// Gebinde, Wechselmulden und Paletten neben den Hallentoren.
function store(model,x,z,a,type){
 const {ground}=model
 const {box,xy,block,rise}=site(model,x,z,a)
 const w=type===0?5.83:type===1?3.55:2.02,d=type===0?2.36:type===1?1.77:1.46
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[i*w/2,j*d/2])
 if(corners.some(p=>ground.occupied(...xy(...p),.086)))return
 const low=Math.min(...corners.map(p=>rise(...p)))-.125
 if(type<2){
   const h=type?1.11:2.52,c=type?0x58736d:0xa1553b
   box(0,(.18+low)/2,0,w-.18,.18-low,d-.17,steel)
   box(0,h/2+.08,0,w,h-.16,d,c,6)
   for(const v of [-d/2,d/2]){
     box(0,h,v,w+.14,.087,.106,grey)
     for(let j=-2;j<=2;j++)box(j*w*.226,h*.54,v,.084,h-.11,.11,c)
   }
   if(type)box(0,h-.01,0,w-.23,.051,d-.205,ink)
   else for(const i of [-1,1]){
     box(w/2,1.287,i*.553,.11,2.38,1.04,0x844635)
     box(w/2+.08,1.266,i*.241,.051,2.31,.045,grey)
   }
 }else{
   const count=type===3?2:1
   for(let i=0;i<count;i++){
     const h=i*1.15
     box(0,h+.088,0,w,.177,d,0x967557,19)
     box(0,h+.651,0,w-.03,.99,d-.046,type===3?0xc6c5bd:0xad9580)
     for(const u of [-.635,.635])box(u,h+.66,0,.062,1.011,d+.011,steel)
   }
 }
 block(0,0,w,d)
}
function board(model,x,z,a,label,col,fg=cream){
 const {box,pt,rise,k,xy}=site(model,x,z,a)
 for(const u of [-1.25,1.25]){
   const low=rise(u,0)-.16
   box(u,(2.928+low)/2,0,.137,2.928-low,.126,steel)
   model.ground.post(...xy(u,0),.087)
 }
 box(0,2.49,0,3.433,1.14,.154,grey,6)
 k.sign(label,...pt(0,2.49,.138),3.354,1.059,a,fg,col)
}

export function ostLife(model){
 paddocks(model)
 // Einfassungen um die Baumreihe vor Woodwork und an der Schwende.
 for(const line of [
   [1028.8,142.5,1048,156.9],[1183.8,69.7,1209.3,30.7],[1213,31.7,1186.8,72],
   [1209.3,30.7,1213,31.7],[1155.3,-104.6,1163.7,-118.2,'hedge'],
   [1307,-123.3,1314.9,-128.2,'rail'],[1305.9,-132,1314.9,-128.2,'hedge'],
   [1411.9,-297,1423.5,-320.6],[1440.3,-295.4,1455.7,-287.3],
   [1503,-434,1507,-444.9,'hedge'],[1503.1,-433.8,1517.3,-426.8,'hedge'],
   [1544.5,-397.4,1581,-378.3,'hedge'],[1599.6,-374.9,1596,-365.7],
   [1588.3,-356.4,1573.6,-326.8],
   [1337.2,-442.4,1364.6,-428.7],[1117.6,183.6,1146.1,204.8],
   [1129,-29.4,1148.5,-16.4],[1123,-41.3,1127,-46.3,'hedge'],
   [2632,-1965.8,2641,-1945.2],[2646,-1931.3,2662.4,-1917.5],
   [2696.6,-1906.7,2706.1,-1918.6],[2746.4,-1839.4,2750.9,-1854.4,'rail']
 ])edge(model,...line)
 board(model,1043.3,142.6,-.609,'GRÄNICHER',cream,0x324351)
 board(model,1503.9,-444.6,-1.109,'OCCASIONEN',ink)
 // Gewerbehof mit schmalem Werkstattzugang. Alle Fahrzeuge innerhalb
 // der vermessenen Belagsflächen, Tor- und Hauszugänge freihalten.
 for(const p of [
   [1051,136,-.658,0],[1058,131,-.713,1],[1061,127,-.68,3],[1064,124,-.68,2],
   [1094,91,-.69,2],[1097,87,-.69,1],[1141,-41,.92,1],[1149,-37,.96,0],
   [1168,-24,-.58,2],[1182,-15,-.58,3],[1208,3,-.56,1],[1213,5,-.56,2],
   [1123.6,24,-.588,3],[1216,51,-.56,1],[1265,71,-.56,2],[1153,228,-.631,2],
   [1250,-220,.16,0],[1270,-236,-.13,3],[1418,-142,1.09,0],[1420,-130,1.07,1],
   [1415,-117,1.1,3],[1285,-20,-.55,3],[1290,-18,-.55,2],[1294,-16,-.55,2],
   [1311,-28,-.55,1],[1388,-412,-.51,3],[1392,-410,-.51,2],[1458,-277,-.46,3],
   [1610,-344,1.11,2],[1661,-388,1.13,3],[1658,-382,1.11,2],
   [2664,-2000,.77,1],[2667,-1997,.78,3],[2683,-1885,.91,1],[2694,-1907,.94,2],
   [2697,-1909,.93,2],[2717,-1941,-.65,1],[2724,-1942,-.65,3],
   [2742,-1842,-.54,1],[2737,-1845,-.54,3],[2733,-1848,-.54,2]
 ])store(model,...p)
 for(const [x,z,a,i] of [[1082,108,.94,0],[1080.4,110.2,.94,3],[1410,-109,1.034,2],[1411.4,-111.3,1.034,1]]){
   barrier(model,x,z,a,i)
 }
 for(const p of [[1312,-227,0],[1335,-208,.48],[1186,64,2.5],[1202,39,2.52],[1237,-176,0],
   [1278,-174,2.5],[1421,-313,-.45],[1500.4,-432,-.47],[1598,-382,-.46,true],
   [1652,-355,2.54,true],[1165,207,1.03]])lamp(model,...p)
 for(const p of [[1049.1,150.4,-.69],[1190.6,64.9,-2.14],[1247.4,-147.2,1.02],
   [1439.3,-284.2,-.44],[1584,-361,-.46]])parkingSign(model,...p)
 const parked=[]
 for(const [i,{at,n,len,a,cars}] of rows.entries()){
   for(let j=0;j<n;j++)if(cars[j]!=='.'){
     const pos=at((j+.5)*len/n,(j%3-1)*.075)
     const yaw=a+(i%2&&j%3===1?1:-1)*Math.PI/2,kind=+cars[j]
     if(vehicle(model,...pos,yaw,i*17+j*23+7,kind))parked.push([...pos,yaw,kind])
   }
 }
 return parked
}

const colours=new Map([
 [190200846,0x424853],[9017481,0xe2dccc],[9010562,0xd6d2c3],[9010563,0x848b82],
 [9010557,0xebe6d7],[502116817,0xb5b4ac],[101039486,0x989c9c],
 [9081551,0x99ae71],[191113670,0xede6d7],[1441990,0xc5c7be],[502116903,0xc0c3c4],
 [160015103,0xb99572],[9013342,0xb0b4b6],[101007101,0xcecbc1]
])
export function ostHue(id){return colours.get(id)}

// An der Schwende trägt ein heller V-Verband die dunkle, überkragende
// Hülle. Das amtliche Wandnetz bleibt dahinter als Schatten der Halle.
// Der Haupteingang sitzt zwischen zwei Stützenpaaren.
function flyer(walls){
 const panel=0x363c47
 for(const [j,w] of walls.entries()){
   const {len,box,base,panes,gate}=w
   if(len<4)continue
   if(j===0||j===24||j===23){
     const y=29.33,n=j===23?12:6,b=len/n
     // Blechhaut und Attikabänder um beide westlichen Ecken führen.
     const left=j===23?0:1.043,right=j===0?0:1.043
     const span=len+left+right,mid=(len+right-left)/2
     box(mid,y+.117,.463,span+.09,.276,1.154,ink)
     box(mid,32.608,.941,span+.033,6.144,.272,panel,6)
     box(mid,35.694,.977,span+.116,.156,.389,steel)
     for(let i=0;i<n;i++){
       const u=(i+.5)*b
       const low=Math.min(base(u),base(i*b),base((i+1)*b))-.28
       box(u,(y+low)/2,.026,b+.022,y-low,.094,0x242a31)
       if(j===0&&(i===2||i===3)){
         if(i===2){
           w.door(20.57,2.21,steel)
           w.canopy(20.57,28.19,6.23,2.238)
         }
       }else{
         panes(u,b-.52,base(u)+.472,Math.max(.46,y-base(u)-.82),3,0x31414a,.113)
       }
       const foot=base(u,.81)-.175
       if(y>foot+.46){
         for(const s of [-1,1])w.k.wire(...w.p(u+s*.23,foot,.826),...w.p(u+s*1.57,y,.826),.299,0xc2c7c3,'box')
         w.ground.post(...w.at(u,.826),.43)
       }
     }
     const logo=j===0?5.06:j===24?len-5.1:0
     if(logo){
       const yaw=-Math.atan2(w.f.dz,w.f.dx)
       box(logo,32.91,1.132,6.486,1.233,.137,panel)
       w.k.sign('FLYER',...w.p(logo,32.91,1.218),6.37,1.16,yaw,cream,panel)
     }
     for(let i=0;i<n;i++){
       const u=(i+.5)*b
       if(!logo||Math.abs(logo-u)>b*.77)panes(u,b-.15,31.33,2.057,3,0x445263,1.115)
       box(u-b/2+.079,32.568,1.097,.061,6.079,.076,ink)
     }
   }else if(j===5){
     for(const u of [4.25,10.58,16.95])gate(u,4.81,0,steel)
   }else if(j===9||j===11){
     panes(len*.5,len-1.1,30.11,3.081,Math.ceil(len/1.82),0x435565)
     w.canopy(len/2,33.77,len,2.26)
     if(j===9)w.sign('FLYER',13.1,34.74,5.39,1.113,panel)
   }else if(len>10){
     if(j===12||j===15||j===20){
       for(let u=4.4;u<len-2.51;u+=7.9)gate(u,4.39,j===12?.62:0,grey)
     }else{
       panes(len/2,len-1.38,base(len/2)+1.35,1.93,Math.ceil(len/1.98))
     }
     if(j>=13&&j<=16)for(const y of [37,40.35])
       panes(len/2,len-1.55,y,1.979,Math.ceil(len/2.1),0x475c68)
   }
 }
}
// Südlich der Bahn. Das ockerfarbene Büro und die helle Shedhalle
// teilen sich den Grundriss. Die Lamellen sitzen vor einzelnen Feldern.
function ruetti(walls){
 const brown=0x6a443a
 for(const [j,w] of walls.entries()){
   const {len,base,box,panes,gate}=w
   if(len<7)continue
   if(j===11||j===10||j===17){
     const n=j===11?11:4,b=len/n
     const low=Math.min(base(0),base(len),base(len/2))-.37
     box(len/2,(35.62+low)/2,.031,len,35.62-low,.093,0xc19d57)
     for(let i=0;i<n;i++){
       const u=(i+.5)*b
       for(const y of [30.46,33.372]){
         if(j===11&&i===5&&y<32)continue
         const blind=(i+j+Math.round(y))%4!==0
         panes(u,b-.135,y,1.507,blind?1:2,blind?0x9a9d9d:0x40545c,.108,()=>blind?6:3)
         if(blind)for(let t=1;t<6;t++)box(u,y+.248*t,.196,b-.218,.026,.021,0x737879)
       }
       box(i*b+.041,(35.67+low)/2,.174,.122,35.67-low,.11,brown)
     }
     if(j===11){w.door(16.34,1.91,brown);w.canopy(16.34,32.682,3.06,1.77)}
   }else if(j===1){
     for(let i=0;i<10;i++){
       const u=(i+.5)*len/10
       box(u,33.055,.038,3.56,5.122,.104,0xb68974)
       if(i===0||i===5||i===9)gate(u,3.42,0,0x999886)
       else panes(u,3.52,30.56,2.523,2,0x729099,.131)
     }
   }else{
     const pitch=len/Math.ceil(len/10.13)
     for(let u=pitch/2;u<len;u+=pitch){
       if((j===0||j===6||j===7)&&Math.floor(u/pitch)%3===1)gate(u,Math.min(4.64,pitch-.87))
       else panes(u,pitch-1.173,33.09,1.765,Math.ceil(pitch/2.253))
     }
   }
 }
}
function industry(walls,greenHall){
 const accent=greenHall?0x47554c:0x355385
 for(const [j,w] of walls.entries()){
   const {len,base,box,panes,gate}=w,mid=len/2
   if(len<4)continue
   const low=Math.min(base(.1),base(len-.1),base(mid))-.35
   box(mid,low+.602,.023,len,1.204,.106,grey,37)
   if(greenHall&&j===3){
     w.door(30.39,1.839,accent)
     w.canopy(30.39,34.5,3.98,1.704)
     for(const y of [32.15,35.25,38.46]){
       box(15.135,y+.991,.041,30.11,2.865,.108,accent,6)
       for(const u of [4.7,14.2,23.7])panes(u,8.414,y,2.029,4,0x475861,.139)
     }
     gate(37.44,6.838);gate(46.02,6.858,0,steel)
     panes(55.28,8.76,32.5,1.935,5)
     w.canopy(41.75,35.79,16.93,1.19)
   }else if(greenHall&&j===2){
     for(const y of [32.36,35.35,38.47])panes(len-8.84,16.51,y,1.968,8)
     for(const u of [9,22.39,34.77])gate(u,5.05,.91)
   }else if(!greenHall&&j===0){
     gate(8.17,7.956)
     gate(42.05,6.421,0,steel)
     for(const u of [3,13.57,20.93,28.13,35.48,46.62])box(u,32.917,.069,.118,6.546,.144,grey)
     panes(24.65,19.606,33.721,1.485,8,0x74858a)
   }else if(!greenHall&&(j===3||j===5||j===7)){
     for(const y of [30.36,33.382]){
       box(mid,y+.831,.074,len,1.794,.109,accent)
       if(j!==5||y>32)panes(mid,len-1.077,y,1.642,Math.ceil(len/1.889),0x344b62,.152)
     }
     if(j===5)w.door(2.58,1.578,accent)
   }else{
     const n=Math.ceil(len/10.61),step=len/n
     for(let i=0;i<n;i++){
       const u=(i+.5)*step
       if(j===1&&i%3===1)gate(u,Math.min(5.12,step-.99))
       else panes(u,step-.956,base(u)+2.021,1.812,Math.ceil(step/2.109))
       box(u-step/2+.098,low+3.165,.04,.16,6.25,.112,steel)
     }
   }
 }
}
// Garagen an der Luzernstrasse. Rote Rauten im Giebel der westlichen
// Halle. Daneben helle Sektionaltore mit ockerfarbenen Zwischenpfosten.
function garage(id,walls){
 const red=0x923f41,yellow=0xb78435
 const w=walls[3]
 if(id===9010557){
   const g=walls[1],a=-Math.atan2(g.f.dz,g.f.dx)
   for(const u of [4.56,8.23,11.9,15.57,19.24]){
     g.k.box(...g.p(u,32.129,.129),.949,.949,.152,red,0,0,a,Math.PI/4)
     g.k.box(...g.p(u,32.129,.211),.704,.704,.054,ink,3,0,a,Math.PI/4)
   }
   g.box(12.23,29.854,.066,22.17,1.956,.127,red)
   g.panes(12.23,21.679,29.129,1.461,11,0x415460,.139)
   g.gate(30.34,5.829,0,red)
   w.door(18.99,1.695,red)
   w.panes(8.363,14.061,28.926,2.293,6)
   w.panes(29.376,13.936,28.926,2.293,6)
   walls[0].panes(12.42,21.579,29.17,2.481,7)
   walls[2].gate(9.89,5.174)
 }else if(id===502116817){
   for(const u of [2.964,8.032,13.647,18.709]){
     w.gate(u,4.523,0,0xc1c0b5)
     for(const y of [29.6,30.161,31.261])for(const i of [-1,0,1])
       w.box(u+i*1.346,y,.252,1.128,.335,.046,0x37434b,3)
   }
   for(const u of [.263,5.487,16.18,21.23])w.box(u,30.732,.24,.317,4.283,.283,yellow)
   w.door(10.80,.933,yellow)
   w.canopy(10.789,32.913,21.865,1.206)
   w.box(10.805,33.212,1.217,3.976,.613,.137,steel)
   w.k.sign('MATHYS',...w.p(10.805,33.212,1.302),3.844,.577,-Math.atan2(w.f.dz,w.f.dx),0xf0b535,steel)
   walls[2].gate(5.677,5.28)
   walls[2].panes(14.47,8.147,30.394,1.508,4)
 }else{
   w.door(30.64,1.873,yellow)
   w.canopy(30.64,31.764,4.72,1.554)
   for(const u of [6.52,14.65])w.gate(u,5.945)
   for(const [face,start,n] of [[w,18,4],[walls[0],0,4],[walls[1],0,7]]){
     const step=(face.len-start)/n
     for(let i=0;i<n;i++){
       const u=start+(i+.5)*step
       const h=face.f.clear(u,step/2-.12)-.137,low=face.base(u)-.22
       if(h>low)face.box(u-step/2+.08,(h+low)/2,.087,.314,h-low,.186,yellow)
       for(const y of [29.614,32.473,35.172]){
         if(face===w&&i===2&&y<31)continue
         face.panes(u,step-1.004,y,1.643,3,0x415562)
       }
     }
   }
 }
}

// Doppelte Giebelhalle und kleinerer Werkhof am Nordostrand.
// Grundriss, Toreinfahrten, Dachflächen und ihre Ausrichtung kommen
// aus dem Luftbild. Tor- und Fensterhöhen sind geschätzt.
function workshops(id,walls){
 const upper=id===9013342
 for(const [j,w] of walls.entries()){
   const {len,base,box,gate,panes}=w
   if(len<6.1)continue
   const n=Math.ceil(len/(upper?9.747:8.877)),step=len/n
   const loading=upper?(j===0||j===1||j===11):(j===5||j===7)
   for(let i=0;i<n;i++){
     const u=(i+.5)*step,y=base(u),width=step-.92
     if(loading&&(i%2===0||j===7||j===1))gate(u,Math.min(4.808,width),0,j%2?0x6a7378:0xbbc0c0)
     else if(j===0&&i===n-1){
       w.door(u,1.588)
       w.canopy(u,y+2.787,3.459,1.39)
     }else panes(u,width,y+1.382,1.599,Math.ceil(width/1.85))
     if(upper)panes(u,width,y+4.74,1.323,Math.ceil(width/2.257),0x536873)
     const x=u-step/2+.096,top=w.f.clear(x,.078)-.18,low=base(x)-.181
     if(top>low)box(x,(top+low)/2,.066,.145,top-low,.172,steel)
   }
 }
}

export function ostHouse(model,id,faces){
 if(![190200846,9017481,9010562,9010563,9010557,502116817,101039486,9013342,101007101].includes(id))return false
 for(const f of faces){f.pitch=0;f.floor=0}
 const walls=faces.map(f=>surface(model,id,f))
 if(id===190200846)flyer(walls)
 else if(id===9017481)ruetti(walls)
 else if(id===9010562||id===9010563)industry(walls,id===9010563)
 else if(id===9013342||id===101007101)workshops(id,walls)
 else garage(id,walls)
 return true
}
