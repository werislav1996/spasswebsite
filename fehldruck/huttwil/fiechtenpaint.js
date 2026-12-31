// Strassen 59–74. Gemessen auf SWISSIMAGE 2024 © swisstopo, Raster 10 cm.
// Lokal x nach Osten und z nach Süden ab LV95 E 2 631 000 / N 1 218 000.
// Wort und Zahl bestimmen die Fahrtrichtung. Schildstandorte am
// Fahrbahnrand anhand der blauen Balken und Mastschatten angenähert.
const fiechtenZones=[
 {word:[-750.93,-283.43],number:[-748.71,-283.86],post:[-740.75,-287.62]}, // Fiechtenstrasse
 {word:[-940.42,-400.73],number:[-939.96,-402.69],post:[-940.96,-408.63]}, // Hubweg
 {word:[-966,-584.92],number:[-968.04,-585.58],post:[-978.96,-586.6]} // Alte Rohrbachstrasse
]

// Die Aufschriften und blauen Balken an diesen Einfahrten stehen
// bereits in roadpaint.js am Abzweig der Lindenstrasse.
export const lindenZones=[
 {word:[1159.95,-289.86],number:[1161.91,-288.94],post:[1166.43,-291.23]},
 {word:[1204.38,-284.12],number:[1202.53,-284.28],post:[1194.21,-282.84]}
]

// Am Weierhaus ist vor der einzelnen 30 ein Balken, aber kein weiteres
// Wort lesbar. Die Blickrichtung ergibt sich dort aus der Fahrbahnachse.
const weier={number:[1206.24,-578.53],towards:[1205.19,-575.72],post:[1208.9,-594.88]}
export const entranceSigns=[...fiechtenZones,...lindenZones,weier]

// An den Wartelinien zeigt die Vorderseite zum ankommenden
// Verkehr. Standorte und Masse der Tafeln sind rekonstruiert. Die
// abgerundete Metalltafel sitzt vor dem Mast und hat 4 cm Tiefe.
export function prioritySigns({kit:k,height,ground,ways,root,THREE,material},additional=[]){
 if(!k?.stamp)return
 const triangle=new THREE.Shape()
 triangle.moveTo(-.39,.25)
 triangle.lineTo(.39,.25)
 triangle.quadraticCurveTo(.444,.25,.417,.203)
 triangle.lineTo(.027,-.473)
 triangle.quadraticCurveTo(0,-.52,-.027,-.473)
 triangle.lineTo(-.417,.203)
 triangle.quadraticCurveTo(-.444,.25,-.39,.25)
 const plate=new THREE.ExtrudeGeometry(triangle,{depth:1,curveSegments:5,bevelEnabled:false})
 for(const [x,z,dx,dz] of [
   [-703.54,-292.63,-.68,.73],  // Fiechtenstrasse
   [-932.55,-411.83,-.53,.85],  // Hubweg
   [-864.96,-564.77,.24,-.97],   // Alte Rohrbachstrasse
   ...additional
 ]){
   if(ways?.cover(x,z)==='road'||ground?.occupied(x,z,.19))continue
   const y=height(x,z),angle=Math.atan2(dx,dz)
   k.cyl(x,y+.063,z,.21,.203,.21,0x83817b)
   k.cyl(x,y+1.29,z,.076,2.58,.076,0x757b7b)
   for(const h of [2.24,2.55])k.box(x,y+h,z,.14,.065,.116,0x515455,0,0,angle)
   for(const [offset,depth,size,colour] of [[.052,.04,1,0x686a67],[.092,.009,.957,0xbe3830],[.101,.004,.65,0xf6f3df]]){
     const mesh=new THREE.Mesh(plate,material(colour,0))
     mesh.name='Kein Vortritt'
     mesh.position.set(x+offset*Math.sin(angle),y+2.46,z+offset*Math.cos(angle))
     mesh.rotation.y=angle
     mesh.scale.set(size,size,depth)
     root.add(mesh)
   }
   ground?.post(x,z,.113)
 }
}

export function paintFiechten({stroke,path,dashed,yieldLine,parking,text,gelb,blau},guides,rhythm){
 for(const {word,number} of fiechtenZones){
   text('ZONE',word,[2*word[0]-number[0],2*word[1]-number[1]],1.2)
   text('30',number,word,1.95)
 }

 // 59 Weierhausstrasse. Am südlichen Abzweig liegt die vierte
 // Aufschrift auf dem bergwärts führenden Ast des Rechtsvortritts.
 text('30',[1101.93,-347.43],[1103.54,-349.92],1.23)
 text('30',weier.number,weier.towards,1.26)
 stroke([1210.86,-592.5],[1213.36,-591.62],.98,blau)
 stroke([1210.43,-592.29],[1211,-594.36])
 stroke([1211.28,-595.27],[1211.53,-596.06])

 // 60 Fiechtenstrasse. Dritter Balken vor der Zone, die beiden
 // anderen und der Übergang an der Langenthalstrasse bestehen schon.
 stroke([-745.11,-285.6],[-744.37,-281.04],.87,blau)
 guides(
  [[-1131,-179.71],[-1127.43,-178],[-1123.86,-176.21],[-1120.86,-175.71],[-1119.5,-175.36]],
  [[-1134.64,-172.57],[-1130.93,-173.64],[-1125.36,-174.64],[-1121.14,-175.21],[-1114.93,-176.07]],
  [[-1069.43,-184.21],[-1061.71,-186.93],[-1054.21,-189.36],[-1043.86,-193.79]],
  [[-1061.86,-199.93],[-1058.36,-192.64],[-1058.43,-191],[-1058.86,-189],[-1060.43,-187.5]],
  [[-1058.36,-192.64],[-1056.93,-191.5],[-1055.21,-190.86],[-1052.07,-190.57],[-1050.21,-190.86]])
 text('30',[-1111.57,-175.14],[-1108.6,-175.54],1.24)
 text('30',[-1062.07,-203.29],[-1063.4,-205.98],1.24)
 text('30',[-1040.64,-193.29],[-1037.93,-194.58],1.24)

 // Die gelben Zickzacklinien liegen auf entgegengesetzten Seiten der
 // Ringstrasse. Der Übergang im Gebäudeschatten ist in zebraAxes erfasst.
 path([[-1031.29,-203.07],[-1030.21,-201.21],[-1029.21,-204.21],[-1026.07,-203.71],
       [-1025,-206.86],[-1022.07,-206.5],[-1022.71,-207.64]],.138,gelb)
 path([[-988.18,-225.59],[-988.65,-226.47],[-985.29,-225.94],[-984.47,-228.94],
       [-981,-228.53],[-980.06,-231.59]],.138,gelb)
 guides(
  [[-1005.79,-216.14],[-1003.14,-217.79],[-1001.86,-218.93],[-1001.07,-220.36],
   [-1000.57,-222.29],[-1000.79,-224.57],[-1003,-229.07]],
  [[-1000.79,-224.57],[-999.14,-223.5],[-997.57,-223.14],[-995.79,-223.21],[-993.5,-224.07],[-988.36,-227.21]],
  [[-995.79,-223.21],[-996.57,-221.29],[-996.79,-218.86],[-995.71,-216.21],[-994.21,-213]],
  [[-1002.21,-218.21],[-1000.07,-218.07],[-998.5,-217.07],[-996.43,-215.21]])
 text('30',[-1004.07,-233.93],[-1005.38,-236.63],1.25)
 text('30',[-993.29,-206.79],[-991.98,-204.09],1.25)
 text('30',[-989,-225],[-986.44,-226.56],1.24)
 text('30',[-1009.21,-215.57],[-1011.77,-214.01],1.24)

 // 73 Kornstrasse, 70 Hubweg und 63 Feldstrasse. Die Bogen führen
 // nur durch die einzelnen Einmündungen. Dazwischen bleibt die Mitte frei.
 guides(
  [[-971.93,-237.36],[-961.5,-242.57],[-950.79,-246.86]],
  [[-966,-254],[-962.36,-247.07],[-961.29,-246],[-959.93,-245.07],[-958.21,-244.57],[-955.86,-244.79]],
  [[-962.36,-247.07],[-962.36,-244.5],[-963,-242.79],[-964.71,-241.07]],
  [[-932.86,-252],[-925.14,-253.71],[-915.29,-255.36],[-901.86,-257.43]],
  [[-922.79,-270.36],[-920.86,-260.29],[-920.93,-258.5],[-921.64,-256.14],[-922.57,-255.07],[-924.86,-253.86]],
  [[-920.86,-260.29],[-919.43,-258.5],[-917.64,-257],[-915.93,-256.21],[-913.93,-255.64]],
  [[-869.57,-261.79],[-848.21,-265.14]],
  [[-867.36,-262],[-865.5,-261.36],[-863.43,-260.43],[-862.07,-257.93],[-860.79,-255.43],[-857,-248]],
  [[-861.14,-255.71],[-860.21,-258.07],[-859.29,-260.36],[-858,-261.93],[-856.86,-262.93],[-854.21,-264.07]])
 text('30',[-972.14,-238.57],[-974.82,-237.23],1.24)
 text('30',[-964,-255.79],[-965.2,-258.54],1.25)
 text('30',[-948.64,-246],[-945.84,-247.08],1.24)
 text('30',[-934.64,-253.21],[-937.54,-252.45],1.23)
 text('30',[-875.14,-262.5],[-878.11,-262.06],1.25)
 text('30',[-846.07,-264],[-843.1,-264.44],1.25)
 text('30',[-857,-245.5],[-855.7,-242.8],1.24)

 // 61 Industriestrasse. Die Leitlinie aus dem nördlichen Abzweig
 // läuft hinter der Baumkrone aus. Vor dem Hallentor liegt die
 // weisse Trennlinie nur am Ende der Einfahrt.
 guides([[1305.41,-161.72],[1305.01,-154.43],[1304.31,-148.54],[1303.48,-141.45],[1302.32,-131.65]])
 stroke([1303.78,-119.08],[1303.05,-114.26])
 // Am Tor kurze weisse Stellplatzteiler und drei gelbe Sperrkreuze.
 stroke([1314.82,-104.59],[1313.94,-102.59])
 stroke([1317.21,-103.38],[1316.31,-101.51])
 stroke([1319.59,-102.12],[1318.64,-100.1])
 for(const [x,z] of [[1315.12,-113.06],[1319.53,-110.65],[1323.41,-108.53]]){
   stroke([x-.53,z+.2],[x+.53,z-.2],.11,gelb)
   stroke([x-.2,z-.53],[x+.2,z+.53],.11,gelb)
 }
 // Einzelner, über sechzehn Meter langer Lastwagenplatz im Hof.
 parking([1175.44,67.61],[1184.11,54],[1177.67,69.06],1,gelb)
 text('LKW',[1185.04,55.06],[1186.67,52.54],.56,gelb,1.04)
 // In der südlichen Kurve geht die Mittellinie der
 // Rüttistaldenstrasse in kurze Striche über. Aussen folgt eine
 // feinere unterbrochene Linie der Zufahrt zu den Hallen.
 guides([[1063.64,180.44],[1074.23,189.23],[1078.4,192.49],[1081,194.04],[1084.23,195.53],
         [1087.54,196.28],[1091.54,196.46],[1095.54,195.54],[1099.23,194.08],[1102,191.69],
         [1105.62,187.92],[1108.85,182.69]])
 rhythm(.49,.5,[[1071.23,190.46],[1077.38,195.77],[1081.12,197.9],[1084.54,199.23],
                [1089.62,199.92],[1094.08,199.85],[1098.08,198.54],[1101.85,196.69],[1105.31,193.54]])
 rhythm(.49,.5,[[1102.64,195.07],[1097,202.79],[1094.71,206.57],[1093.64,209.93]])

 // 64 Brückenstrasse, kurze T-Stücke an den fünf Stellplätzen.
 parking([1326.11,-533.21],[1321.46,-521.38],[1321.92,-534.86],5,gelb,'corners')

 // 65 Alte Rohrbachstrasse. Fünf Querbalken am Siedlungsrand und
 // Haifischzähne nur auf der einmündenden Fahrbahnhälfte.
 for(let i=0;i<5;i++){
   const x=-977.77+1.93*i,z=-590.54+.56*i
   stroke([x,z],[x-.94,z+3.28],1,blau)
 }
 text('30',[-903.71,-568.5],[-900.81,-567.72],1.24)
 text('30',[-820.36,-531.86],[-817.66,-530.55],1.25)
 yieldLine([-860.93,-558.21],[-866.57,-560.57],7)
 stroke([-860.93,-558.21],[-860.5,-560.2])
 dashed([-860.26,-561.23],[-860.02,-562.32],1,1)
 dashed([-860.93,-558.21],[-856.82,-556.52])

 // 71 Roggenweg. Zwei Reihen am Gleis und bei der Halle, gelbes
 // Sperrkreuz vor der schmalen Zufahrt sowie die Abzweigung im Westen.
 guides(
  [[-1069.86,-22.29],[-1068.64,-20.43],[-1066.86,-18.79],[-1064.79,-16.86],[-1063,-16.21],
   [-1061,-15.93],[-1058.5,-16.07],[-1055,-17.21],[-1051.14,-18]],
  [[-1075.79,-12.86],[-1071.79,-13.07],[-1067.14,-12.57],[-1064.21,-11.71],
   [-1061.86,-9.71],[-1058.93,-7.29],[-1055.93,-4.5]],
  [[-1069.36,-8.93],[-1066.93,-9.64],[-1063.57,-9.71],[-1062.14,-9.36]],
  [[-1057.64,-16.07],[-1058.36,-13.64],[-1057.43,-10.71],[-1055.36,-7.29],[-1053.36,-4.5]])
 text('30',[-1051.5,-16.5],[-1048.53,-16.91],1.24)
 text('30',[-958.86,-43.93],[-956.15,-45.22],1.24)
 parking([-1026.24,-37.06],[-1017.24,-41.59],[-1023.96,-32.57],4,gelb,'teeth')
 parking([-1027.53,-17.69],[-1017.65,-18.81],[-1025.64,-12.94],4,gelb,'teeth')
 stroke([-1030.41,-16],[-1031.59,-11.53],.12,gelb)
 stroke([-1033.18,-14.82],[-1029.35,-12.76],.12,gelb)
 parking([-972.29,-42.29],[-966.07,-45.29],[-974.1,-46.04],3,gelb,'corners')

 // 74 Ringstrasse. Zwei Reihen zwischen Garten- und Fiechtenstrasse.
 // Auf der Nordseite des schmalen Durchgangs ist die Linie durchgezogen.
 parking([-993.92,-201.67],[-990.88,-195.36],[-997.29,-200.12],2,gelb,'teeth')
 stroke([-993.92,-201.67],[-990.88,-195.36],.11,gelb)
 parking([-989.75,-193.21],[-987.62,-189.08],[-993.19,-191.61],2,gelb,'corners')
 // Rechtsvortritt am nördlichen Ende.
 parking([-1060.68,-454.68],[-1051.11,-451.29],[-1061.43,-452.39],2,gelb,'corners')
 guides(
  [[-1043.29,-480.21],[-1037.43,-475.71],[-1032.1,-472.5],[-1026.86,-469.57]],
  [[-1040.79,-468.5],[-1039.36,-471.5],[-1039,-473.5],[-1038.93,-474.64],[-1039.57,-476.79]],
  [[-1039.71,-470.21],[-1038.21,-471.29],[-1036.64,-471.57],[-1034.5,-471.36]])
 text('30',[-1043.86,-464.43],[-1044.97,-461.64],1.24)
 text('30',[-1025.07,-467.21],[-1022.38,-465.87],1.24)

 // Kleine gelbe Randdreiecke, einzeln aus dem Orthofoto übertragen.
 for(const [a,b,c] of [
   [[1190.69,-359.48],[1191.15,-360.1],[1191.39,-359.33]], // Ibachstrasse
   [[-1063.79,-192.43],[-1063.07,-192.5],[-1063.29,-191.86]],
   [[-863.21,-562.21],[-862.5,-562.43],[-862.64,-561.64]],
   [[-944.14,-360.36],[-943.57,-360.79],[-943.36,-360.07]],
   [[-947.64,-53.64],[-946.93,-53.5],[-947.29,-52.86]],
   [[-1004.36,-367.79],[-1003.71,-368.21],[-1003.64,-367.57]],
   [[-1053,-444.14],[-1052.36,-444.36],[-1052.5,-443.57]]
 ])path([a,b,c,a],.15,gelb)
}
