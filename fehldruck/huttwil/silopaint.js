// Strassen 75–90, SWISSIMAGE 2024 © swisstopo, Raster 10 cm.
// x nach Osten, z nach Süden ab LV95 E 2 631 000 / N 1 218 000.
// Maststandorte am Rand der sichtbaren Balken und Wartelinien angenähert.
export const siloZones=[
 {word:[-999.29,-460.57],number:[-997.29,-460.04],post:[-988.45,-460.17]}, // Lochmühleweg
 {word:[-1017.83,79.04],number:[-1017.54,81.11],post:[-1014.29,88.58]}, // Silostrasse
 {word:[-1301.47,-332.79],number:[-1303.47,-333.22],post:[-1307.52,-332.54]} // Häbernbadstrasse
]
export const siloPriority=[
 [-960.12,-446.62,-.99,-.15], // Lochmühleweg
 [-1004.29,178.14,-.46,-.9], // Silostrasse
 [-1270.57,362.18,-.44,-.91], // Neuhausstrasse
 [1498,-443.5,.9,.45], // Schwende
 [-1330.79,-1179.1,-.94,.35] // Häbernbadstrasse
]
export const mint=0x75b39b

// Dieselben Kanten bestimmen die Achsen der abgestellten Autos. Die
// Zufahrtsseite liegt ausserhalb des Fahrbahnpolygons der Vermessung.
// Jeweils Anfang, Ende, gegenüberliegende Ecke am Anfang und Anzahl.
export const schwendeRows=[
 [[1527.63,-413.25],[1520.92,-400.08],[1532.30,-410.92],6],
 [[1537.31,-408.20],[1530.67,-394.92],[1542.01,-405.86],6],
 [[1545.52,-404.01],[1585.88,-382.91],[1543.14,-399.45],18],
 [[1551.33,-408.42],[1555.83,-406.17],[1553.67,-413.08],2],
 [[1555.83,-406.17],[1591.75,-388.33],[1558.17,-410.83],16],
 [[1593.91,-353.38],[1578.83,-323.54],[1588.83,-356],13],
 [[1505.83,-433.5],[1523.67,-424.83],[1508.17,-438.5],8],
 [[1537.66,-396.6],[1579.14,-373.34],[1535.27,-392.24],19]
]

export function paintSilo({stroke,path,dashed,yieldLine,parking,text,warning,weiss,gelb,blau},guides,rhythm){
 for(const {word,number} of siloZones){
   text('ZONE',word,[2*word[0]-number[0],2*word[1]-number[1]],1.2)
   text('30',number,word,1.95)
 }

 // 75 Lochmühleweg, westlich der Ringstrasse und im Bogen zur Wiesenstrasse.
 stroke([-993.36,-460.5],[-994.14,-457.86],.94,blau)
 stroke([-991.5,-460.14],[-992.21,-457.36],.94,blau)
 stroke([-989.5,-459.71],[-990.36,-456.79],.94,blau)
 text('30',[-1044.5,-482.5],[-1046.81,-484.4],1.24)
 text('30',[-1104.07,-534.21],[-1106.38,-536.12],1.24)
 text('30',[-1084.8,-515.1],[-1082.53,-513.14],1.24)
 text('30',[-1103.86,-512.29],[-1105.02,-509.52],1.24)
 guides(
  [[-1105.21,-533.57],[-1098.71,-528.57],[-1090.86,-522.07],[-1084.57,-516.07]],
  [[-1103,-510.21],[-1099.57,-518.71],[-1098.21,-522.5],[-1097.71,-525.5],[-1098.07,-527.14],[-1098.93,-528.57]],
  [[-1100,-516.14],[-1097.71,-518.64],[-1094.93,-520.5],[-1093.14,-520.86],[-1091,-520.64],[-1089.64,-521]])

 stroke([-988.9,-458.86],[-976.64,-457.14])

 // 76 Silostrasse. Die Querung beim Gleis ist auch in zebraAxes enthalten.
 stroke([-1020.29,85.07],[-1015.71,84.36],.94,blau)
 stroke([-1019.86,87.07],[-1015.43,86.29],.94,blau)
 stroke([-1019.43,89.07],[-1015.21,88.36],.94,blau)
 parking([-1064.21,.79],[-1059.86,-1.79],[-1061.79,5.07],2,gelb)

 // Striche am Bahnübergang und die gelbe Kante durch die Baustelle.
 stroke([-1053.46,-1.54],[-1052.04,-2.58],.42)
 stroke([-1039.56,14.67],[-1037.33,13.78],.42)
 text('30',[-1055.22,-3.64],[-1053.33,-1.31],1.24)
 text('30',[-1056.30,29.25],[-1059.17,30.11],1.24)
 path([[-1037.33,13.78],[-1034.22,19.17],[-1030.89,26.44]],.14,gelb)
 stroke([-1033.11,21.83],[-1031.83,22.39],.13,gelb)
 stroke([-1032.22,24.17],[-1030.67,24.72],.13,gelb)
 path([[-1045.22,29.33],[-1040.78,28.83],[-1038.17,29.06],[-1036.56,29.72],[-1035.78,30.22]],.13,gelb)
 dashed([-1033.61,25.83],[-1034.39,23.81],1,1)
 rhythm(.5,.5,[[-1067.54,-4.71],[-1065.75,-5],[-1062.25,-4.71],[-1059.25,-4.17],[-1057.17,-3.33]])
 path([[-1075.79,-12.86],[-1079.75,-12.29],[-1084.67,-10.62]],.12)

 // 77 Neuhausstrasse vor dem Schulhaus.
 warning([-1245.85,137.85],[-1247.42,135.85],[-1251.42,139.92],'school')
 text('SCHULE',[-1244.88,135.73],[-1247.41,137.34],1.04,weiss,1.06)

 // 79 Buchenweg. Die Leitlinien enden an den bestehenden Ästen der
 // Fiechtenstrasse. Durch das Quartier gibt es keine fortlaufende Mittellinie.
 text('30',[-1148.14,-133],[-1147.56,-135.94],1.24)
 guides(
  [[-1142.46,-163.21],[-1141.62,-166.29],[-1141.08,-169.08],[-1140.46,-173.21],
   [-1140.08,-175.12],[-1139.92,-180.17],[-1139.88,-186.12],[-1141.75,-192]],
  [[-1142.46,-163.21],[-1140.75,-165.79],[-1138.71,-168.25],[-1136.21,-170.42],[-1134.64,-172.57]],
  [[-1141.62,-191.33],[-1139.04,-188.04],[-1136.33,-183.75],[-1134.04,-181.79],[-1131,-179.71]])

 // 80 Schwende. Abbiegestreifen mit zwei getrennten Leitlinien. Die
 // Endpunkte der durchgehenden Markierungen stehen in roadpaint.js.
 rhythm(1,1,[[1495.88,-465.41],[1494.09,-456.51],[1491.46,-446.52],[1488.62,-437.34],
    [1484.43,-424.84],[1480.44,-413.10],[1476.57,-403.09],[1472.91,-395.34]])
 rhythm(1,1,[[1498.34,-465.15],[1496.70,-456.52],[1494.52,-447.11],[1491.28,-435.87],
    [1487.04,-424.34]])
 rhythm(1,1,[[1484.73,-418.51],[1482.38,-412.89],[1478.13,-402.32],[1473.68,-393.20]])
 rhythm(4,2,[[1462.13,-377.03],[1466.56,-384.86],[1471.32,-393.17],[1472.91,-395.34]])
 rhythm(3,3,[[1474.25,-405.21],[1471.52,-399.61],[1467.80,-391.86],[1464.18,-384.61]],gelb)
 stroke([1497.26,-469.65],[1496.91,-465.52],2.04,gelb)
 yieldLine([1494.67,-433.56],[1496.59,-441.62],12)
 stroke([1494.67,-433.56],[1499.61,-431],.16)
 dashed([1500.56,-430.53],[1507.12,-427.23],1,1)
 guides([[1590.07,-384.57],[1597.07,-380.79],[1599.29,-378.86],[1601.29,-376.21],
   [1602.79,-373],[1603.43,-369.79],[1603.21,-367.21],[1602.57,-364.07],[1601.07,-359.79],[1598.71,-355.07]])

 // Zwei kurze Querreihen, eine Längsreihe am Grünstreifen sowie die
 // Parkfelder am Hallenrand und nach der Kurve.
 parking(...schwendeRows[0],weiss)
 parking(...schwendeRows[1],weiss)
 parking(...schwendeRows[2],weiss,'teeth')
 parking(...schwendeRows[3],mint)
 parking(...schwendeRows[4],gelb,'joined')
 parking(...schwendeRows[5],weiss,'teeth')
 parking(...schwendeRows[6],weiss,'teeth')
 // Die Querreihe bildet zugleich die erste Begrenzung hinter dem Rasen.
 parking(...schwendeRows[7],weiss,'adjacent')
 stroke(schwendeRows[6][0],schwendeRows[6][1])
 // Gelbe Sperrkreuze und die gestrichelte Wendeschlaufe im Betriebshof.
 rhythm(.5,.5,[[1509.08,-415.67],[1506.08,-410.17],[1505.5,-407.83],[1505.67,-404.33],
   [1507.08,-401.42],[1509.5,-399.75],[1512.58,-398.75],[1515.92,-398.92],[1519.33,-400.75],[1521,-403],[1525.83,-414.17]],gelb)
 stroke([1510.25,-417.25],[1511,-416.25],.13,gelb)
 stroke([1510.33,-416.25],[1511.17,-416.92],.13,gelb)
 for(const [x,z] of [[1541.77,-402.54],[1551.87,-411.94]]){
   stroke([x-.56,z+.21],[x+.56,z-.21],.13,gelb)
   stroke([x-.21,z-.56],[x+.21,z+.56],.13,gelb)
   for(const t of [-1,1])stroke([x+.34*t,z-.68*t],[x+1.13*t,z-2.26*t],.13,gelb)
 }

 // Zwei grüne und zehn gelbe Fahrzeugsilhouetten zwischen den Trennlinien.
 // Abstand von der Einfahrt entlang der lokalen Parkfeldachse.
 for(const [row,count,ink] of [[3,2,mint],[4,10,gelb]]){
   const [[x,z],[u,v],[p,q],n]=schwendeRows[row]
   const side=Math.hypot(u-x,v-z),depth=Math.hypot(p-x,q-z)
   for(let i=0;i<count;i++){
     const at=([r,h])=>{
       const t=(i+.5)/n+r/side, f=(.98+h)/depth
       return [x+(u-x)*t+(p-x)*f,z+(v-z)*t+(q-z)*f]
     }
     path([[-.79,-.12],[-.79,.08],[-.60,.12],[-.38,.31],[.22,.31],[.48,.11],[.76,.06],
       [.81,-.13],[.62,-.13],[.56,-.24],[.41,-.24],[.35,-.13],[-.34,-.13],[-.40,-.24],
       [-.55,-.24],[-.61,-.13],[-.79,-.12]].map(at),.092,ink)
   }
 }

 // Rangierlinien vor den Ladetoren, mit zwei eng parallelen Strichen
 // an der westlichen Kante der Rampe.
 for(const [a,b] of [
   [[1610.54,-375],[1617.08,-384.17]],[[1611.21,-374.38],[1618.55,-383.98]],
   [[1613.38,-373.21],[1620.92,-382.95]],[[1614.54,-372.08],[1622.22,-381.77]],
   [[1617,-370.79],[1624.24,-380.41]],[[1576.79,-412.21],[1587.96,-403.42]],
   [[1578.62,-414],[1589.5,-405.46]],[[1576.29,-411.5],[1587.38,-402.75]],
   [[1574.79,-409.64],[1585.75,-400.62]]
 ])stroke(a,b)

 // 81 Häbernbadstrasse, ein einzelner blauer Balken in der schmalen Kurve.
 stroke([-1306.63,-336.07],[-1307.5,-333],.96,blau)

 // 82 Rotbachweg, Parkbuchten vor den Wohnhäusern.
 parking([-1256.83,-499.03],[-1259.38,-490.14],[-1261.57,-500.43],3,weiss,'teeth')
 stroke([-1256.83,-499.03],[-1259.38,-490.14])
 parking([-1242.88,-548.48],[-1244.34,-543.61],[-1246.79,-549.64],2,weiss,'teeth')
 stroke([-1242.88,-548.48],[-1244.34,-543.61])

 // 85 Bäch am Tennisplatz. Sieben abgestellte Wagen, aber keine
 // erkennbaren Trennstriche auf dem durchgehenden Vorplatz.
 parking([-1354.41,9.14],[-1332.95,-.41],[-1352.27,13.77],7,weiss,'unmarked')

 // Gelbe Randdreiecke am Lochmühleweg, an Wiesen- und Häbernbadstrasse
 // sowie am Rotbachweg. Die ländlichen Wege 83–90 haben keine sichtbaren
 // Fahrbahnaufdrucke.
 for(const [a,b,c] of [
   [[-1074.29,-509.27],[-1073.67,-509.50],[-1073.78,-508.87]],
   [[-1101,-275.67],[-1100.58,-276.18],[-1100.27,-275.6]],
   [[-1220.97,-599.89],[-1220.32,-599.49],[-1220.99,-599.20]],
   [[-1209.95,-457.77],[-1209.66,-458.30],[-1209.27,-457.85]],
   [[-1284.99,-328.94],[-1284.38,-328.53],[-1285.05,-328.28]],
   [[-1127.75,-427.74],[-1127.22,-427.33],[-1127.85,-427.06]]
 ])path([a,b,c,a],.15,gelb)
}
