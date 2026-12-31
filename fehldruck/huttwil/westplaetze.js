// Westliche Höfe und Randlagen. AV-Kanten, SWISSIMAGE 2024 ©swisstopo.
// Street View Mai/Juni 2023 für Farben, Rampen und Platzränder.
// Ausstattung, Belegung und nicht einsehbare Rückseiten angenähert.
import {axis,faded} from './plaetze.js'
import {site} from './platzmodell.js'
import {lamp,parkingSign,vehicle,barrier} from './platzleben.js'
import {surface} from './werkhallen.js'

const pi=Math.PI,metal=0x979e9f,dark=0x364048,cream=0xeee8d6,blue=0x29508b,
 yellow=0xefba37,red=0xbc4235,leaf=0x60783e
const rect=(xy,l,t,r,b)=>[...xy(l,t),...xy(r,t),...xy(r,b),...xy(l,b)]
// Breite und Achsen der bepflanzten Streifen. Unterschiedliche Längen
// lassen die äusseren Fahrgassen des dreieckigen Platzes durchgehend frei.
const islands=[
 [-1407,621,-1402,642,1.62],[-1398,594,-1386,640,1.72],
 [-1385,573,-1369.4,635.3,1.64],[-1369.4,562,-1352.1,630.5,1.68],
 [-1352.2,562,-1336.1,626.5,1.88],[-1329.5,580,-1319.1,621.8,1.7],
 [-1309.5,592,-1302.1,618.1,1.7],[-1201,253.6,-1183.7,282.7,2.26],
 [-2153.59,-2133.74,-2111.98,-2165.56,.93],[-2111.6,-2184.4,-2095.1,-2159.4,1.47],
 [-2081.1,-2171.5,-2047,-2197.1,2.86]
].map(([x,z,u,v,w])=>{
 const a=-Math.atan2(v-z,u-x)
 return {xy:axis(x,z,a),a,l:Math.hypot(v-z,u-x),w}
})
// Kleiner Friedhof am Kartenrand. Zwischen den Grabfeldern bleiben
// die seitlichen Verbindungen zum Vorplatz der Kapelle frei.
const resting=[
 [-2537.3,-2382.4,6,7,1.403,2.05],[-2532.1,-2364.32,4,8,1.35,2.10],
 [-2505.3,-2359.6,5,6,1.63,2.09],[-2492.1,-2359.4,8,6,1.52,2.09]
]
const northPitch=axis(-1342.1,690.75,.245),stadium=axis(-1374.8,866.95,.36)
// Eine gemeinsame Flucht für Oberfläche, Farbe und Autos. Für Kies- und
// Verkaufsflächen bleiben die Stellplätze vollständig unmarkiert.
const rows=[
 // LANDI, die letzten drei Felder sind vom Eingang getrennt.
 [-1237.56,329.48,-1197.66,302.88,17,4.82,'teeth',[0,3,6,9,16]],
 [-1180.1,291.24,-1173.4,286.84,3,4.72,'teeth',[1]],
 [-1179.9,257.4,-1167.1,277.5,9,4.9,'teeth',[0,3,5,6,8]],
 [-1202.4,255.9,-1186.1,282.2,12,4.9,'teeth',[0,1,4,9,11]],
 [-1192.7,260.2,-1181.1,278.8,8,-4.9,'teeth',[1,3,6]],
 // Spitalstrasse. Zwei Einfahrten am schrägen Strassenrand.
 [-620.2,-521.2,-625.2,-501.5,8,5,'teeth',[0,4,6]],
 [-614.2,-520.2,-619.2,-500.5,8,-5,'teeth',[2,5]],
 [-703.2,-458.2,-701.6,-433.3,10,4.67,'teeth',[0,3,8]],
 [-534.8,-455.2,-522.5,-452,5,-4.9,'teeth',[0,3]],
 // Betriebshöfe bei der Bahn und am nördlichen Ortseingang.
 [-1226.1,36.8,-1212.7,60.4,11,4.94,'yellow',[3,6,7]],
 [-1219.6,29.3,-1209.6,46.9,8,-4.95,'yellow',[0,5]],
 [-1011.19,-81.48,-997.89,-88.28,6,-4.78,'teeth',[2,5]],
 [-880.97,-99.35,-874.17,-85.95,6,-4.68,'teeth',[4]],
 [-1626.7,-1820.3,-1641.5,-1816.2,6,-4.8,'yellow',[0,2]],
 [-1626.8,-1810.6,-1612.4,-1779,13,-4.84,'yellow',[0,3,6,11]],
 [-1596.4,-1745,-1596.1,-1727.5,7,-4.85,'yellow',[0,5]],
 [-1612,-1725,-1581.2,-1726,12,4.98,'teeth',[1,2,5,9]],
 // Lager am südlichen Gemeindeausgang.
 [-1508.6,2739,-1486.9,2746.8,9,-5,'yellow',[0,2,3,5]],
 [-1501.8,2757,-1488,2762,6,-5,'yellow',[4]],
 [-1507,2771.4,-1493.5,2776.4,6,-5,'yellow',[0]],
 [-2808.8,-2394.28,-2808.9,-2388.9,2,-4.63,null,[0]],
 [-2687.1,1978.2,-2662.7,1968.9,10,4.72,null,[0,5]],
 [-1520.7,-1189,-1519.5,-1181.7,3,4.8,null,[0,1]],
 [-864.3,-354,-853.45,-348.48,4,4.88,null,[1]],
 [-2092.79,-2358.79,-2081.99,-2347.19,6,-4.76,'yellow',[0,3]],
 // Hauptstrasse 35, nördlicher Kartenrand. Doppelreihe mit
 // bepflanzter Trennung und freier Durchfahrt beim Fussgängerstreifen.
 [-2161.3,-2143.16,-2112.2,-2179.8,24,-4.98,'teeth',[1,6,8,12,13,21]],
 [-2157.83,-2137.82,-2115.10,-2170.32,21,4.66,'teeth',[0,2,6,8,11,14,19]],
 [-2150.8,-2128.37,-2107.99,-2160.87,21,-4.72,'teeth',[1,4,8,13,14,20]],
 [-2156.62,-2115.44,-2117.92,-2145.56,19,4.68,'teeth',[1,2,6,11,17]],
 [-2095.17,-2195.83,-2073.16,-2212.83,11,5.11,'teeth',[1,2,5,8]],
 [-2083.23,-2179.17,-2050.68,-2204.14,16,4.85,'teeth',[3,6,9,14]],
 [-2192.9,-2186,-2177.7,-2166,10,-4.92,'teeth',[1,5]],
 [-2008.6,-2215.2,-2021.5,-2204,7,-4.91,'teeth',[1,3,4]],
 [-2076.3,-2167.3,-2068.3,-2156.9,5,-4.82,null,[0,2]],
 [-2203,-2159.8,-2185,-2172.1,8,4.81,null,[1,2,5]],
 // Bestehende Markierungen aus roadpaint und outskirtpaint.
 [-692.4,-242.38,-683.32,-240.4,4,4.78,null,[1,3]],
 [-659.68,-209.29,-664.27,-189.8,8,-4.98,null,[0,3,5]],
 [-651.78,-204.73,-651.74,-189.64,6,-5,null,[4]],
 [-649.38,-233.69,-649.84,-211.49,9,-5.27,null,[1,3,7,8]],
 [-591.24,-250.41,-598.14,-210.98,16,4.46,null,[2,9,14]],
 [-584.24,-249.16,-591.11,-209.86,16,-4.71,null,[6,12,15]],
 [-863.36,-427.24,-860.57,-401.16,10,4.5,null,[1,4,6]],
 // Occasionsplatz und Werkstatt. Keine gemalten Boxen auf Kies.
 [-880.9,70.9,-856.5,45.1,14,4.95,null,[0,1,3,6,8,9,12]],
 [-886.2,62.1,-894.6,54,4,4.85,null,[0,1,3]],
 [-872,46.9,-866.6,41.2,3,4.85,null,[0,2]],
 [-1191.2,-710.7,-1184.2,-699.2,5,4.93,null,[1,3,4]],
 [-1179.3,-692.9,-1164.7,-700.2,6,4.87,null,[1,3,5]],
 [-1174.3,-715,-1170.5,-705.4,4,-4.87,null,[0,2]],
 [-1356.8,9.1,-1333.7,-1.9,10,4.87,null,[0,2,4,7,9]],
 [-1401,627,-1397.3,641.2,6,-4.97,null,[0,2,3,5]],
 [-1398.6,611.2,-1391.5,639.1,11,-4.95,null,[1,2,7,10]],
 [-1373.6,563.9,-1370.2,577.6,5,4.9,null,[0,2,3]],
 [-1294.4,600.9,-1290.4,616,6,4.95,null,[1,4,5]],
 [-1403,656.3,-1398,675.5,8,4.96,null,[0,1,6]]
].map(([x,z,u,v,n,d,style,cars])=>{
 const a=-Math.atan2(v-z,u-x)
 return {xy:axis(x,z,a),a,l:Math.hypot(v-z,u-x),n,d,style,cars}
})

export function westGround(){
 const out=[]
 const add=(surface,flat)=>out.push({type:surface==='garden'?'garden':'yard',surface,rings:[flat]})
 // Hinter dem Übergang Hirschmattstrasse. Die offene Seite des
 // Einzelplatzes bis zur AV-Trottoirkante an den Hof anschliessen.
 // Die Einfahrt liegt vollständig südlich des Schotterbetts.
 add('drive',[-538.93,-220.75,-537.27,-221.26,-533.09,-220.56,-533.62,-217.42,
   -535.63,-217.69,-537.18,-216.36,-539.38,-215.95])
 // Signalstrasse. Die Fahrgasse zwischen den beiden Reihen läuft am
 // Gleis um die westliche Reihe. Den Grünstreifen zur Bahn aussparen.
 add('drive',[-591.24,-250.41,-584.24,-249.16,-591.11,-209.86,-592.23,-203.47,
   -606.48,-205.94,-605.51,-210.55,-602.51,-211.69,-598.14,-210.98])
 // Bei der Ausfahrt liegt eine kleine bepflanzte Insel zwischen Pfeil
 // und Langenthalstrasse. Abgerundete Ecke am Lampenfuss freihalten.
 add('drive',[-598.76,-255.39,-593.55,-254.97,-588.65,-254.31,-585.41,-254.03,
   -577.44,-252.71,-577.97,-249.38,-584.24,-249.16,-591.24,-250.41,
   -595.1,-251.25,-596.38,-252.68,-597.23,-253.27,-598.92,-253.5])
 add('gravel',[-1416,648,-1409,632,-1403,596,-1398,584,-1373,555,-1365,551,-1358,552,-1286,604,-1282,619,-1395,647,-1411,651])
 add('drive',[-1418,655,-1409,648,-1393,643,-1383.5,678.7,-1434,691])
 add('slabs',[-1439,704.9,-1386.4,691.5,-1388,685.8,-1434,697.4])
 add('splitt',[-1395,647,-1391.7,646.3,-1363.8,758.8,-1367.4,759.6])
 add('turf',rect(northPitch,-35.4,-54,35.4,54))
 add('trackred',[-1442,816,-1430,812,-1424,801,-1413,792,-1401,786,-1386,784.8,-1370,789,-1357,798,-1354,797,-1308,920,-1319,925,-1327,936,-1338,945,-1353,951,-1368,951,-1386,944,-1392,947])
 add('turf',rect(stadium,-35.4,-53.9,35.4,53.9))
 add('slabs',rect(axis(-1280.1,628.95,.244),-11.6,-4.61,11.6,4.61))
 add('drive',[-1206,303,-1191,293,-1169,279,-1165,288,-1213,321,-1227,321,-1210,309])
 add('slabs',[-1213,299,-1229.5,273.8,-1224.6,270.8,-1206.9,297.4])
 add('slabs',[-1243,317,-1269,334.6,-1266,339.1,-1240,321.9])
 add('garden',[-1196,300,-1192.9,300.5,-1191.6,303.8,-1194.3,305.3])
 add('garden',[-1182,296,-1181.8,293.4,-1179.6,293,-1178.7,295.4,-1180.6,296.9])
 // In der AV noch Garten. SWISSIMAGE zeigt auf der Nordseite zwei
 // gegenüberliegende Reihen sowie westlich die Buchten am Gartenweg.
 add('splitt',[-625.5,-523.7,-608.3,-519.9,-614.1,-497.7,-631.3,-501.3])
 add('splitt',[-708.53,-459.23,-700.91,-459.34,-697.61,-431.92,-706.52,-431.42])
 add('drive',[-620.4,-521.4,-613,-519.5,-619.9,-492.4,-627.3,-495.1])
 add('slabs',[-614,-477.1,-590.3,-477.6,-584.3,-475.1,-594.3,-474,-594,-470.5,-614,-471])
 add('garden',[-576.9,-471.7,-575.6,-468.1,-547,-465.3,-554.1,-467.8])
 add('garden',[-659,-496.2,-648,-492.4,-652.4,-489.9,-661.6,-491.8])
 add('splitt',[-698,-291,-675,-282,-677,-275,-694,-277])
 add('drive',[-696.2,-288,-692,-287,-700,-197,-706,-195])
 add('slabs',[-692,-243.4,-681,-240.7,-680.4,-243.2,-692,-245.8])
 add('gravel',[-1199,-708.6,-1171,-716.4,-1161,-698,-1180.8,-685.7])
 add('slabs',[-1160.9,-687.3,-1153.4,-692.7,-1132.8,-668,-1140,-662.3])
 add('splitt',[-903,50,-872.9,24.5,-847.5,48.4,-877.6,81.2])
 add('slabs',rect(axis(-883.32,56.81,.82),-.1,0,6.45,2.2))
 add('drive',[-1224.2,28,-1213.8,22,-1195,53,-1206,59.3])
 add('slabs',[-1036,-76,-1000,-95,-998,-91,-1034,-72])
 add('splitt',[-1002,-76.1,-1028.5,-62.7,-1024.5,-55.4,-997.5,-68.5])
 add('drive',[-887,-101,-880,-102,-871,-83,-904,-65,-908,-74,-891,-80])
 add('drive',[-1625,-1803,-1620,-1806,-1602,-1768,-1608.3,-1765])
 add('splitt',[-1647,-1725.4,-1614,-1725.5,-1613,-1714,-1647,-1713.5])
 add('gravel',[-1485,2644,-1504,2672,-1553,2789,-1535,2793,-1499,2701,-1484,2671,-1460,2669])
 add('drive',[-1541,2791,-1495,2670,-1487,2674,-1531,2793])
 add('drive',[-2115.5,-2189.3,-2093.3,-2158.4,-2107,-2148.8,-2110,-2153,-2103.7,-2158.3,-2119.8,-2186.4])
 add('splitt',[-2157.5,-2143.4,-2110.7,-2178.5,-2107.7,-2174.2,-2154.5,-2138.9])
 add('slabs',[-2153.1,-2158.9,-2116.5,-2186.1,-2113.1,-2182.4,-2150.9,-2154.5])
 add('gravel',[-2081.5,-2167.9,-2013,-2217.2,-1997,-2196.3,-2056,-2151.1,-2064.1,-2145.3])
 add('drive',[-2105,-2202,-2074,-2225,-2066,-2215,-2098,-2192])
 add('slabs',[-1510,-1176,-1481,-1182,-1479,-1173,-1509,-1168])
 // Hofvorplätze am Oberbühl und die Lagergasse parallel zur Bahn.
 add('gravel',[-643,2539,-635,2534,-629,2559,-641,2566,-651,2556])
 add('drive',[-659,2572,-655,2564,-641,2570,-627,2563,-627,2574,-643,2576])
 add('slabs',[-656,2431,-629,2429,-630,2434,-641,2442,-649,2437])
 add('drive',[-858,-364,-854,-361,-859,-352,-845,-344,-847,-337,-864,-347])
 add('splitt',[-879,-349,-873,-360,-863,-354,-868,-344])
 add('splitt',[-2111,-2388,-2107,-2391,-2061,-2346,-2072,-2336,-2110,-2377])
 // Anlieferung zwischen den beiden länglichen Stallgebäuden.
 add('drive',[-2811.2,-2397.1,-2796.6,-2397.8,-2808.3,-2377.9,-2822,-2378.6,-2821.9,-2385,-2811.6,-2385])
 add('slabs',[-2822.5,-2377.8,-2818.5,-2377.7,-2818.8,-2360.3,-2822.5,-2360.3])
 add('gravel',[-2854,-2355,-2852,-2383,-2850,-2383,-2850.9,-2357.1,-2822,-2356.6,-2822,-2354.3])
 // Schweinbrunnen. Die gepflasterte Vorfahrt bleibt frei von Markierungen.
 add('slabs',[-2723.9,1975.9,-2724.4,1971.3,-2692.9,1966.5,-2693.1,1970.6])
 add('drive',[-2693,1966.5,-2670.9,1954.2,-2664.7,1953.6,-2657.5,1967,-2687,1980.6,-2693.1,1977.6])
 add('garden',[-2692.2,1984.4,-2655.5,1970.9,-2655,1974.2,-2687,1987.4])
 add('gravel',[-2523.8,-2399.7,-2515,-2390,-2492.8,-2387.3,-2490,-2393.4,-2498.8,-2399.7])
 add('slabs',[-2516.3,-2384.5,-2511.5,-2385,-2508,-2378,-2502,-2374,-2496,-2373,-2495.7,-2362,-2516,-2359.8])
 add('slabs',rect(axis(-2578.4,-2362.7,.062),0,-.91,63,.91))
 add('gravel',rect(axis(-2560.6,-2381.3,.058),-.86,0,.86,35.6))
 add('slabs',rect(axis(-2514.2,-2379,.05),-.8,0,.8,32.7))
 add('gravel',rect(axis(-2505.7,-2360.8,.026),0,-.87,34,.87))
 for(const [x,z,n,m,d,t] of resting)add('garden',rect(axis(x,z,.045),-.85,-.87,n*d-.63,m*t-.8))
 for(const {xy,l,w} of islands)add('garden',rect(xy,0,-w/2,l,w/2))
 return out
}

export function westPaint({stroke,path,parking,zebra,gelb,weiss}){
 zebra([-2110.99,-2193.23],[-2106.65,-2196.12],6,3.01)
 for(const {xy,l,n,d,style} of rows)if(style)
   parking(xy(0,0),xy(l,0),xy(0,d),n,style==='yellow'?gelb:weiss,'teeth')
 // Die kurzen Kurven der Laufbahn schliessen ausserhalb des Rasens an.
 for(const at of [northPitch,stadium]){
   const outline=(u,v,r,s)=>path([at(u,v),at(r,v),at(r,s),at(u,s),at(u,v)],.119,weiss)
   outline(-32,-50,32,50)
   stroke(at(-32,0),at(32,0))
   for(const j of [-1,1]){
     outline(-20.16,50*j,20.16,33.5*j)
     outline(-9.16,50*j,9.16,44.5*j)
     stroke(at(-.124,39*j),at(.124,39*j),.24)
   }
   path(Array.from({length:33},(_,i)=>at(9.15*Math.cos(i*pi/16),9.15*Math.sin(i*pi/16))),.117)
 }
 for(let i=0;i<=6;i++){
   const r=35.6+1.18*i
   for(const side of [-1,1]){
     stroke(stadium(r*side,-53.15),stadium(r*side,53.15),.071,faded)
     path(Array.from({length:25},(_,j)=>stadium(r*Math.cos(j*pi/24),side*(53.15+(26.77+i*1.18)*Math.sin(j*pi/24)))),.074,faded)
   }
 }
}

function planting(model,{xy,l,w,a},index){
 const {height,kit:k}=model
 // Absätze folgen dem Gefälle. Auf beiden Seiten bleibt die Kante bündig.
 const parts=Math.ceil(l/4),step=l/parts
 for(const side of [-1,1])for(let i=0;i<parts;i++){
   const v=side*(w/2-.051),u=i*step
   const h=height(...xy(u,v)),t=height(...xy(u+step,v))
   const at=site(model,...xy(u+step/2,v),a)
   at.box(0,(h+t)/2-height(...at.xy(0,0))-.049,0,Math.hypot(step,t-h)+.013,.235,.115,0xb3b0a0,37,0,Math.atan2(t-h,step))
 }
 for(const u of [.055,l-.055])site(model,...xy(u,0),a).box(0,-.01,0,.11,.18,w,cream,37)
 for(let u=1.3,i=index;u<l-.55;u+=3.51+.32*Math.sin(i++)){
   const [x,z]=xy(u,.16*Math.sin(i*17))
   const h=height(x,z)
   if(i%4===1&&!model.ground.occupied(x,z,.47)){
     const crown=2.36+.48*Math.cos(i),r=1.57+.23*Math.sin(u)
     k.cyl(x,h+crown/2,z,.145,crown+.1,.138,0x776449)
     k.ell(x,h+crown,z,r*1.46,r*1.33,r*1.44,leaf,32)
     k.ell(x+.31,h+crown+.45,z-.33,r,r*1.08,r*1.05,0x77934c,32)
     model.ground.post(x,z,.108)
   }else{
     k.ell(x,h+.195,z,1.16,.58+.19*Math.sin(i),1.23,[leaf,0x778049,0x627036][i%3],32)
   }
 }
 for(let u=l-4;u>0;u-=31)lamp(model,...xy(u,0),a+pi/2,true)
}
function pole(model,x,z,yaw,arm){
 const {k,pt,box}=site(model,x,z,yaw)
 k.cyl(...pt(0,3.58,0),.09,7.43,.09,metal)
 if(arm)box(-.539,7.201,0,1.28,.069,.069,cream)
 box(0,.139,0,.259,.364,.259,dark)
 model.ground.post(x,z,.115)
}
function panel(model,x,z,yaw,text,w,h,fg,bg){
 const {box,k,pt,block}=site(model,x,z,yaw)
 box(0,h/2-.05,0,w,h+.13,.26,bg)
 box(0,.114,0,w+.11,.27,.43,dark)
 for(const q of [-1,1])k.sign(text,...pt(0,h*.823,.193*q),w*.959,w*.234,yaw+(q<0?pi:0),fg,bg)
 block(0,0,w,.29)
}
function campus(model){
 const poles=axis(-1424.08,635.4,-1.387)
 for(const u of [-9.7,-7.6,1,3.6])pole(model,...poles(u,0),-1.38,false)
 panel(model,-1426,634.6,-1.43,'CAMPUS',1.67,4.65,blue,cream)
 parkingSign(model,-1405.4,644.8,-1.83)
 // Pfosten, Querbalken und seitliche Abstützungen der frei stehenden Tore.
 for(const at of [northPitch,stadium])for(const side of [-1,1]){
   const {rod,rise,xy}=site(model,...at(0,50*side),at===northPitch?.245:.36)
   const top=2.442
   rod([-3.66,top,0],[3.66,top,0],.113,cream)
   for(const u of [-3.66,3.66]){
     const b=rise(u,0)-.035,d=side*1.69
     rod([u,b,0],[u,top,0],.113,cream)
     rod([u,top,0],[u,top,d*.55],.07,metal)
     rod([u,top,d*.55],[u,rise(u,d),d],.07,metal)
     model.ground.post(...xy(u,0),.075)
   }
 }
 for(const [x,z] of [[-1390,649.7],[-1363,752],[-1322,632.4],[-1296.7,730.5]]){
   const {box,k,pt}=site(model,x,z,.25)
   k.cyl(...pt(0,7.92,0),.26,16.12,.26,metal)
   for(let i=-1;i<=1;i++){
     box(i*.79,16,0,.78,.62,.27,dark)
     box(i*.79,16,.15,.69,.54,.044,cream)
   }
   model.ground.post(x,z,.17)
 }
}
function stock(model,x,z,a,n){
 const {box,block,rise}=site(model,x,z,a)
 for(let i=0;i<n;i++){
   const u=i*2.46,h=rise(u,0),b=.72+.28*(i%3)
   box(u,h+.021,0,2.29,.27,1.32,0x88643c)
   box(u,h+.137+b*.5,0,2.28,b,1.27,[0xb49b71,metal,0x766d5b,0xa99e88][i%4])
   for(const d of [-.71,.71])box(u+d,h+.14+b*.5,0,.054,b+.027,1.31,dark)
   block(u,0,2.29,1.31)
 }
}
function edgeYards(model){
 const {kit:k,height,ground}=model
 stock(model,-2850.93,-2394.78,-1.46,3)
 stock(model,-2847.39,-2381.84,-.023,3)
 const barn=site(model,-2820.91,-2367.58,-1.57)
 for(const u of [-6.85,0,6.85]){
   const h=barn.rise(u,0)
   barn.box(u,h+.368,0,.255,.925,.246,0xb1ada0,37)
   barn.box(u,h+.729,0,.258,.085,.249,red)
   ground.post(...barn.xy(u,0),.152)
 }
 // Die geschlossene Reihe auf der Böschung umfasst unterschiedlich
 // hohe Nadelbäume. Die Baumkronen werden nach oben hin schmaler.
 const bank=axis(-2690.45,1985.33,.356)
 for(let i=0;i<9;i++){
   const [x,z]=bank(i*4.19,.21*Math.sin(i*1.87))
   const h=height(x,z),length=6.72+1.33*Math.cos(i*3.92)
   const tone=[0x345042,0x395538,0x385341][i%3]
   k.cyl(x,h+length*.305,z,.293,length*.643,.257,0x6a5947)
   for(let j=0;j<4;j++){
     const width=length*(.493-.108*j)
     k.ell(x,h+length*(.329+.176*j),z,width,length*(.42-.022*j),width*.911,tone,32)
   }
   ground.post(x,z,.185)
 }
 for(const [x,z,n,m,d,t] of resting){
   const at=axis(x,z,.045)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const q=(i*11+j*7+n)%17
     if(!q)continue
     const [u,v]=at(i*d,j*t)
     if(['road','walk'].includes(model.ways.cover(...at(i*d,j*t-.665))))continue
     const {box,pt}=site(model,u,v,.045)
     const h=.428+.037*(q%7)
     box(0,.022,0,.847,.174,1.55,q%3?0x756558:0x626649,37)
     box(0,h/2,-.665,.534+.036*(q%4),h,.153,[metal,0x686b68,0xb4b1a5,0x5a5a51][q%4],37)
     if(q%3)k.ell(...pt(.078,.126,-.147),.529,.297,.456,q%2?0x52643d:0x768349,32)
     ground.post(...at(i*d,j*t-.665),.289)
   }
 }
 for(let i=0;i<4;i++){
   const [x,z]=[-2555.15+i*.19,-2360.44+i*3.78]
   if(['road','walk'].includes(model.ways.cover(x,z)))continue
   k.cyl(x,height(x,z)+.943,z,.19,2.13,.19,0x6c5843)
   k.ell(x,height(x,z)+2.117,z,2.48,2.66,2.37,0x5a7337,32)
   ground.post(x,z,.13)
 }
}
export function westLife(model){
 edgeYards(model)
 islands.forEach((q,i)=>planting(model,q,i))
 campus(model)
 panel(model,-1194.9,303.1,.593,'LANDI',1.61,5.24,cream,0x267648)
 parkingSign(model,-1180.99,294.35,.59)
 // Leere Ausleger vor den Occasionswagen. An der Kiesgrenze der Garage
 // stehen die roten Leitpfosten auf schwarzen tragbaren Sockeln.
 const frontage=axis(-881.17,75.84,.819)
 for(let i=0;i<5;i++)pole(model,...frontage(i*4.03,0),.819,true)
 for(const [x,z] of [[-1161,-698],[-1164,-703.13],[-1167,-708.15]]){
   const {k,pt}=site(model,x,z,0)
   for(const [y,w,h,col] of [[.057,.52,.16,dark],[.579,.078,1.06,cream],[.41,.089,.2,red],[.988,.089,.201,red]])
     k.cyl(...pt(0,y,0),w,h,w,col)
   model.ground.post(x,z,.141)
 }
 parkingSign(model,-2096.2,-2161.5,.64)
 parkingSign(model,-2081.14,-2176.52,-2.35)
 for(let i=0;i<4;i++){
   const {box,block}=site(model,-2078.9+i*2.11,-2168.72+i*3.06,-.955)
   box(0,.28,0,.95,.72,.95,0x77776c,37)
   box(0,.641,0,1.02,.11,1.02,metal)
   block(0,0,.98,.98)
 }
 stock(model,-2074,-2219,.632,3)
 parkingSign(model,-625.7,-496.3,.34)
 lamp(model,-616.7,-525,.24,false)
 lamp(model,-597.3,-252.6,-.19,false)
 lamp(model,-1389,673.6,.246,true)
 lamp(model,-874,74,.8,false)
 for(const [x,z,a,n] of [[-709,-280,-.15,4],[-705,-167,.34,4],[-1212,72,1.06,3],
    [-1507,2696,1.19,6],[-1539,2769,1.21,7],[-1494,2735,-.31,5],[-640,2555,1.16,4],[-2066,-2364,.78,4]])stock(model,x,z,a,n)
 for(let i=0;i<4;i++)barrier(model,-1483.84+i*2.11,2646.73+i*1.87,-.725,i)
 const placed=[]
 let seed=13
 for(const {xy,a,l,n,d,cars} of rows)for(const j of cars){
   seed+=7
   const [x,z]=xy((j+.5)*l/n,d*.5),yaw=a+(seed%4?1:-1)*pi/2
   const kind=seed%11===0&&Math.abs(d)>4.92?2:[0,1,3,0,1][seed%5]
   if(vehicle(model,x,z,yaw,seed,kind))placed.push([x,z,yaw,kind])
 }
 return placed
}

const tones=new Map([[9052092,0xd6d2be],[9052093,0xac786d],[502126476,0xaf796f],[9052595,0xd1cfc3],[190619397,0xd9d8c7],[9017401,0xe6d59d],
 [190649648,0xbbb9aa],[1441266,0xe2e0d2],[191918154,0xbab9b4],[191947468,0xc1bfb9]])
export function westHue(id){return tones.get(id)}

function nameboard(w,text,u,y,width,h,fg,bg,depth=.18){
 const yaw=-Math.atan2(w.f.dz,w.f.dx)
 w.box(u,y,depth,width+.066,h+.076,.14,bg)
 w.k.sign(text,...w.p(u,y,depth+.118),width,h,yaw,fg,bg)
}
function campusHall(walls){
 const front=walls[9],y=front.base(27)
 for(const [i,l,h] of [[9,3.74,11.86],[0,4.3,10.88],[6,4.42,10.88]]){
   const {len,box,f}=walls[i]
   const high=Math.min(f.clear(len/2,len/2-.14)-.12,y+h)
   if(high<=y+l)continue
   box(len/2,(high+y+l)/2,.067,len,high-y-l,.179,0x66594a)
   const n=Math.round(len/2.7)
   for(let j=1;j<n;j++)box(len*j/n,(high+y+l)/2,.16,.077,high-y-l,.104,dark)
   for(let b=y+l+.24;b<high;b+=.391)box(len/2,b,.162,len,.071,.083,0x514738)
   box(len/2,high,.11,len,.188,.24,metal)
 }
 nameboard(front,'CAMPUS',22.2,y+2.21,7.83,1.06,0x315573,cream)
 nameboard(front,'PERSPEKTIVEN',22.2,y+1.4,7.61,.478,0x46604e,cream)
 front.box(17.29,y+1.96,.176,1.68,1.71,.159,0x9bb647)
 front.door(33.41,2.79,0x573d31)
 for(const i of [0,6]){
   const w=walls[i]
   for(const u of [11.6,27.9,48.2])w.panes(u,8.31,w.base(u)+2.11,1.24,5)
   w.gate(57.8,3.76)
 }
}
function market(walls){
 const main=walls[1],glass=walls[5],shop=walls[6]
 main.gate(4.1,4.58)
 main.gate(10.13,4.57)
 main.panes(21.6,12.1,main.base(21)+1.22,2.17,6)
 nameboard(main,'LANDI',21.45,main.base(21)+4.42,7.04,1.21,cream,0x277343)
 // Vier transparente Gartencenterfelder mit gewölbten Stirnseiten,
 // jeweils unter der niedrigsten Kante des aufgenommenen Dachs.
 for(let i=0;i<4;i++){
   const u=4.68+i*9.19,y=glass.base(u)
   glass.panes(u,8.84,y+.674,2.55,6,0x649098)
   const roof=Math.min(y+4.08,glass.f.clear(u,4.43)-.11)
   for(let j=0;j<8;j++){
     const arch=t=>[u+(t-4)*1.105,roof-.73*Math.pow((t-4)/4,2),.247]
     glass.k.wire(...glass.p(...arch(j)),...glass.p(...arch(j+1)),.119,dark)
   }
   glass.box(u,y+.47,.116,8.9,.377,.181,metal)
 }
 shop.panes(3.01,5.44,shop.base(3)+.33,2.46,4)
 shop.door(7.43,2.78)
 shop.panes(14,9.22,shop.base(14)+.4,2.47,6)
 nameboard(shop,'LANDI',7.43,shop.base(7.43)+3.21,4.8,.66,cream,0x256932)
 const loading=walls[0]
 loading.gate(6.4,4.36)
 loading.door(10.3)
 loading.panes(19.7,11.59,loading.base(20)+2.3,1.38,7)
 for(const u of [15,41,59])walls[10].panes(u,12.3,walls[10].base(u)+2.27,1.23,7)
}
function workshop(walls){
 // Gelbe Falttore und lichtdurchlässige Stirnwand an der Kieskante.
 const face=walls[6],end=walls[7]
 for(const [w,l,r] of [[face,15.5,32.82],[end,0,9.99],[walls[0],0,16.79]]){
   const u=(l+r)*.5,t=w.f.clear(u,(r-l)*.5-.049)-.258
   if(Number.isFinite(t))w.box(u,t,.123,r-l,.326,.285,blue)
 }
 end.panes(5.01,9.49,end.base(5)+.429,2.7,13,0x4d6a65)
 end.box(5,end.base(5)+1.75,.198,.116,2.62,.124,yellow)
 face.gate(18.61,4.55,0,yellow)
 face.door(23.17,1.46,yellow)
 const base=face.base(29.4)
 for(let j=0;j<5;j++){
   const u=26.8+1.27*j
   face.box(u,base+1.534,.119,1.23,3.18,.176,yellow)
   face.panes(u,1.124,base+.944,2.01,1,0x3a5454,.226)
 }
 face.panes(6.1,8.83,face.base(6)+.64,1.91,5)
 face.panes(6,7.91,face.base(6)+3.44,1.13,4)
 walls[0].panes(9,8.32,walls[0].base(9)+1.62,1.32,6)
 walls[4].panes(5.2,7.84,walls[4].base(5.2)+1.2,1.32,4)
}
function loadingBay(walls){
 const w=walls[30],y=w.base(7),top=y+.876
 // Die runde Treppenfront steckt bereits im Gebäudering.
 for(let i=17;i<30;i++){
   const v=walls[i],u=v.len/2,h=v.f.clear(u,v.len*.414)
   if(Number.isFinite(h))v.box(u,h-.1,.036,v.len+.012,.112,.122,metal)
 }
 const slit=walls[25]
 slit.box(.45,y+2.817,.084,.891,5.68,.116,yellow)
 for(let j=0;j<7;j++)slit.box(.45,y+1.684+j*.591,.156,.733,.498,.042,0x496261,3)
 w.door(1,1.29,yellow)
 w.door(4.54,2.18,metal,.895)
 w.canopy(9.88,y+3.84,15.27,4.05,[3.18,7.86,12.54,17])
 for(const u of [7.25,10.24,13.23,16.22]){
   w.panes(u,1.076,top+.418,1.94,2)
   w.box(u,top+2.411,.124,1.168,.117,.281,cream)
 }
 w.box(10.43,top-.556,1.738,14.14,1.067,3.52,0xaca696,37)
 w.box(10.43,top-.065,1.753,14.24,.13,3.67,cream,37)
 w.ground.block([...w.at(3.36,0),...w.at(17.5,0),...w.at(17.5,3.57),...w.at(3.36,3.57)])
 for(let i=0;i<5;i++)w.box(2.5,y+.061+i*.168,1.85-i*.29,1.72,.217,1.91,0xaba99d,37)
 for(const u of [8.5,11.9,15.2]){
   w.box(u,top+.616,2.38,2.04,1.237,.668,dark)
   for(let j=0;j<3;j++)w.box(u,top+.256+j*.362,2.77,1.87,.32,.181,[0x8b674d,0x907951,0x5b7756][j])
 }
 const left=walls[16]
 for(let i=0;i<3;i++)for(const h of [.85,4.31,7.52]){
   const u=1.22+2.91*i,b=left.base(u)+h
   left.panes(u,1.1,b,1.81,2)
 }
 for(const i of [7,9]){
   const v=walls[i]
   for(let u=4;u<v.len-2.8;u+=8.8)v.panes(u,5.3,v.base(u)+2.4,1.43,4)
 }
 walls[4].gate(6,4.23)
}
export function westHouse(model,id,faces){
 if(!tones.has(id)||!faces.length)return false
 const walls=faces.map(f=>surface(model,id,f))
 // Hauptstrasse. Grün verkleidete Giebel, Fenstergruppen und gegenüber
 // ein langes rötliches Hallenband mit hellen Betonpfeilern.
 if(id===9052092){
   for(const i of [1,2,3,4]){
     const w=walls[i],n=Math.ceil(w.len/1.2),d=w.len/n,y=w.base(w.len/2)+3.18
     for(let j=0;j<n;j++){
       const u=(j+.5)*d,top=w.f.clear(u,d*.477)-.14
       if(top<=y||!Number.isFinite(top))continue
       w.box(u,(top+y)/2,.067,d-.013,top-y,.169,0x669643)
       w.box(u,top,.117,d,.115,.247,0x914033)
     }
   }
   for(const u of [4.2,11.4,18.6,25.8])walls[1].panes(u,5.79,walls[1].base(u)+.37,2.63,4)
   walls[2].door(6.6,2.31)
   walls[2].panes(12.8,6.65,walls[2].base(12)+.37,2.6,5)
   walls[3].gate(10.8,4.53)
   walls[3].panes(4,5.04,walls[3].base(4)+.33,2.51,4)
   walls[4].gate(7.5,4.6)
   walls[4].panes(20.9,12.44,walls[4].base(21)+1.88,.87,7)
   walls[0].gate(18,4.46)
 }
 if(id===9052093||id===502126476){
   const w=walls[3]
   for(let j=0;j<7;j++){
     const u=(j+.5)*w.len/7
     w.box(u,w.base(u)+2.18,.122,.493,4.63,.367,0xcecdc3)
   }
   w.gate(w.len*3/7,4.57,0,0x91584e)
   walls[1].gate(8.31,4.93)
   walls[1].door(14.2)
   const side=walls[id===9052093?2:0]
   side.panes(16,20.66,side.base(16)+3.19,.853,11)
 }
 if(id===9052595)campusHall(walls)
 if(id===190619397)market(walls)
 if(id===1441266)workshop(walls)
 if(id===9017401)loadingBay(walls)
 if(id===190649648){
   const w=walls[2]
   w.door(29.25)
   for(const u of [6,14,22])w.gate(u,4.41)
   w.canopy(14,w.base(14)+4.36,23.32,1.33)
   walls[1].gate(11.26,4.13)
   for(const i of [0,3])for(let u=6;u<walls[i].len-4;u+=10)
     walls[i].panes(u,6.31,walls[i].base(u)+3.31,1.17,5)
 }
 if(id===191947468){
   const w=walls[1],b=w.base(3)
   w.panes(1.49,2.57,b+.164,1.93,2)
   w.door(3.63,1.26)
   w.panes(5.12,1.31,b+.164,1.93,1)
   w.canopy(3,b+2.449,6.48,2.22,[.12,5.86])
   nameboard(w,'OCCASIONS - PARK',1.96,b+2.71,4.11,.379,dark,cream,2.365)
   nameboard(w,'Grädel & Cie',1.96,b+2.344,4.11,.266,dark,cream,2.365)
   nameboard(w,'AUTO',5.128,b+2.529,2.087,.741,0xa43630,cream,2.365)
   // Eine schmale Solarreihe links neben dem Büro steht auf Pfosten.
   for(const u of [-3.91,-.524]){
     const y=w.base(u,1.07)
     w.box(u,(y+b+2.16)/2,1.07,.102,b+2.39-y,.102,metal)
     model.ground.post(...w.at(u,1.07),.083)
   }
   for(let i=0;i<4;i++){
     const u=-3.891+i*1.116
     w.box(u,b+2.223,1.09,1.117,.103,1.857,metal)
     w.box(u,b+2.285,1.09,1.052,.062,1.793,0x32435a)
   }
 }
 if(id===191918154){
   const w=walls[1]
   w.panes(4.49,1.13,w.base(4.49)+1.102,.967,1)
   walls[5].panes(2.54,2.11,walls[5].base(2.54)+.79,1.14,2)
 }
 for(const f of faces){f.pitch=0;f.floor=0}
 return true
}
