// Ausgewertete Abschnitte 43–58, SWISSIMAGE 2024 (10 cm, © swisstopo).
// Koordinaten in Metern ab E 2631000 / N 1218000, z nach Süden.
// Keine automatische Mittellinie auf schmalen Zufahrten und Feldwegen.
// Fahrtrichtung aus den gemessenen Positionen von Wort und Ziffer.
// Schildstandorte am rechten Rand des blauen Balkens und Abmessungen
// sind für den Rundgang angenähert, die Tafel ist beidseitig bedruckt.
const zones=[
 {word:[803.26,262.97],number:[801.27,262.09],band:[[794.71,259.18],[796.22,255.93]],post:[794.08,260.67]},
 {word:[1029.36,67.97],number:[1030.76,66.31],band:[[1035.24,60.26],[1036.92,61.55]],post:[1033.43,59.37]},
 {word:[1046.98,166.37],number:[1048.74,167.61],band:[[1051.19,173.42],[1054.06,169.66]],post:[1054.68,168.73]}
]

export function zoneSigns({kit:k,height,ground,ways},additional=[]){
 if(!k?.stamp)return
 function face(end){
   return k.stamp(end?'Ende Tempo-30-Zone':'Tempo-30-Zone',.69,(g,w,h)=>{
     g.fillStyle='#f9f6e4'
     g.fillRect(0,0,w,h)
     g.fillStyle='#1f2224'
     g.font='bold '+h*.158+'px Arial, sans-serif'
     g.textAlign='center'
     g.textBaseline='middle'
     g.fillText('ZONE',w*.5,h*.174,w*.84)
     g.strokeStyle=end?'#565854':'#c3322c'
     g.lineWidth=w*.077
     g.beginPath()
     g.arc(w*.5,h*.60,w*.387,0,Math.PI*2)
     g.stroke()
     g.font='bold '+h*.315+'px Arial, sans-serif'
     g.fillText('30',w*.5,h*.613,w*.56)
     if(end){
       g.strokeStyle='#232525'
       g.lineWidth=w*.024
       for(let i=-2;i<=2;i++){
         g.beginPath()
         g.moveTo(w*.05,h*(.905+i*.048))
         g.lineTo(w*.95,h*(.295+i*.048))
         g.stroke()
       }
     }
   },164)
 }
 const entry=face(false),exit=face(true)
 for(const {word,towards=word,number,post:[x,z]} of [...zones,...additional]){
   if(ways?.cover(x,z)==='road'||ground?.occupied(x,z,.19))continue
   const y=height(x,z),a=Math.atan2(number[0]-towards[0],number[1]-towards[1])
   k.cyl(x,y+.068,z,.226,.224,.226,0x86837b)
   k.cyl(x,y+1.035,z,.079,2.056,.079,0x777d7a)
   k.cyl(x,y+1.96,z,.117,.105,.117,0x494f52)
   k.box(x,y+2.488,z,.717,1.02,.073,0x43494b,0,0,a)
   for(const side of [-1,1]){
     const d=side*.041
     k.poster(side===1?entry:exit,x+d*Math.sin(a),y+2.488,z+d*Math.cos(a),.679,.982,a+(side===1?0:Math.PI))
   }
   ground?.post(x,z,.116)
 }
}

export function paintOutskirts({stroke,path,dashed,arrow,parking,text,weiss,gelb,blau},guides,rhythm){
 // Kleine gelbe Dreiecke am Strassenrand. Das dunkle Zentrum bleibt
 // offen. An den übrigen Einfahrten ist kein solches Zeichen erkennbar.
 for(const [a,b,c] of [
   [[898.25,237.14],[898.93,237.28],[898.39,237.82]], // Eichenweg
   [[929.44,49.07],[930.09,49.1],[929.76,49.62]],   // Lerchenweg
   [[963.18,-199.49],[963.79,-199.61],[963.66,-199.04]], // Weierackerweg
   [[1096.36,-500.62],[1096.91,-500.26],[1096.28,-500.12]] // Hübeliwaldweg
 ])path([a,b,c,a],.15,gelb)

 // 44 Rainweg, gelbe Trennstriche am kurzen Seitenast.
 parking([925.33,-112.81],[937.34,-117.48],[926.86,-108.81],5,gelb,'teeth')

 // 45 Rüttistaldenstrasse. Die drei Zugänge zum Tempo-30-Bereich
 // haben je einen vorgelagerten blauen Balken quer zur Fahrtrichtung.
 for(const {word,number,band:[a,b]} of zones){
   text('ZONE',word,[2*word[0]-number[0],2*word[1]-number[1]],1.2)
   text('30',number,word,1.95)
   stroke(a,b,1.04,blau)
 }

 // 48 Eichenweg, Abzweig nach Norden. Zwei Äste trennen sich
 // erst im Bogen, ohne nochmals über den gemeinsamen Stamm zu malen.
 guides(
  [[892.03,253.08],[896.59,251.42],[901.85,249.02],[907.26,246.23]],
  [[896.42,237.09],[896.79,239.83],[897.37,242.13],[898.28,244.36],[898.30,246.91],[897.61,248.79],[895.59,251.72]],
  [[898.28,244.36],[899.77,246.38],[901.63,247.23],[903.91,247.27],[906.17,246.7]])
 text('30',[887.81,253.04],[885.21,254.03],1.23)
 parking([875.25,82.01],[878.98,92.11],[879.41,80.4],4,weiss,'teeth')
 text('30',[960.45,164.16],[958.11,165.7],1.24)

 // Vom östlichen Bogen bis zum Gewerbegebiet. Die Strichfolge läuft
 // auch über die Vermessungspunkte innerhalb der Kurve weiter.
 rhythm(1,1.04,[[964.11,163.82],[967.07,162.36],[970.81,161.31],[973.58,161.03],
  [976.7,161.04],[992.71,161.91],[997.62,162.08],[1001,161.9]])
 rhythm(1,1.15,[[1002.24,161.72],[1005.14,160.93],[1008.57,159.31],[1011.96,157.11],
  [1015.15,154.08],[1016.99,151.47],[1018.18,149.32],[1019.14,146.53]])
 guides(
  [[1019.14,146.53],[1019.43,144.12],[1019.28,141.56],[1018.79,139.63],[1009.14,110.49],
   [1008.51,107.4],[1008.22,104.76],[1008.59,101.74],[1009.32,98.94],[1010.58,95.78],
   [1012.19,92.55],[1014.9,88.12],[1018.13,83.77],[1021.81,79.03]],
  [[1016.19,152.8],[1017.55,151.83],[1019.49,151.43],[1021.46,151.44],[1023.42,151.94],[1025.91,153.21],[1029.95,156.21]],
  [[1019.43,141.67],[1020.08,144.72],[1021.18,147.88],[1022.81,150.26],[1025.91,153.21]])
 dashed([1054.49,173.37],[1062.92,179.82],1,1)

 // 49 Lerchenweg. Neben den Leitbogen eine feinere, kurze
 // Randmarkierung entlang des westlichen Fussweges.
 guides(
  [[998.94,113.9],[1003.39,112.59],[1005.91,111.24],[1007.35,109.64],[1008.08,107.01]],
  [[1002.76,112.78],[1005.07,112.75],[1007.09,113.36],[1009.14,114.54],[1011.71,118.18]])
 rhythm(.49,.54,[[1005.25,101.15],[1005.96,97.38],[1007.39,94.11],[1008.57,92.32]])
 text('30',[991.75,117.12],[989.66,119.05],1.25)

 // Ausserorts wechseln die Intervalle vor der Kurve. An der
 // Einmündung zweigen die beiden Leitbogen von derselben Linie ab.
 rhythm(3,6,[[1152.94,-112.42],[1157.58,-120.02],[1178.23,-153.04]])
 rhythm(4,2,[[1181.34,-158.03],[1187.31,-167.72],[1193.84,-177.07],[1198.6,-182.6],
  [1203.45,-186.37],[1209.3,-189.6],[1213.8,-191.2],[1218,-191.9],[1223,-192.1],
  [1230.4,-191.8],[1242.2,-190.2],[1272.1,-184.8],[1277.91,-183.8]])
 guides(
  [[1279.51,-183.48],[1287.86,-182.09],[1292.22,-182.03],[1295.11,-182.51],[1297.74,-183.52],
   [1300.46,-185.67],[1302.29,-188.11],[1303.86,-191.23],[1304.94,-194.44],[1305.43,-197.72]],
  [[1288.67,-181.91],[1295.93,-180.81],[1299.42,-179.53],[1301.59,-178.15],[1303.86,-175.97],[1305.55,-172.75]],
  [[1305.28,-201.67],[1305.66,-192.13],[1305.79,-179.28],[1305.42,-162.15]])

 // Schräge gelbe Parkfelder neben der Halle. Die mittlere Trennlinie
 // teilen sich die versetzt ansetzenden Reihen.
 parking([1252.63,-155.13],[1264.47,-174.76],[1254.96,-150.34],8,gelb,'teeth')
 parking([1254.96,-150.34],[1268.31,-172.52],[1257.19,-145.43],9,gelb,'teeth')
 stroke([1252.63,-155.13],[1264.47,-174.76],.12,gelb)
 stroke([1254.96,-150.34],[1268.31,-172.52],.12,gelb)
 stroke([1257.19,-145.43],[1270.54,-167.61],.12,gelb)
 parking([1261.54,-142.82],[1278.06,-170.05],[1266.39,-142.65],11,gelb,'teeth')
 stroke([1261.54,-142.82],[1278.06,-170.05],.12,gelb)
 stroke([1245.1,-148.63],[1251.09,-158.47],.12,gelb)
 stroke([1247.57,-153.65],[1248.02,-153.37],.12,gelb)
 stroke([1249.16,-156.15],[1249.62,-155.87],.12,gelb)

 // 51 Hirschmattstrasse, Kreuze und Randstrich am westlichen Vorplatz.
 for(const [x,z,r] of [[-555.08,-147.85,.245],[-555.07,-146.11,.245],[-556.09,-144.08,.36],[-556.73,-134.26,.26]]){
   stroke([x-r,z-r],[x+r,z+r],.112,gelb)
   stroke([x-r,z+r],[x+r,z-r],.112,gelb)
 }
 for(const [x,z] of [[-556.9,-142.87],[-555.7,-143.08]]){
   stroke([x-.33,z+.04],[x+.33,z-.04],.1,gelb)
   stroke([x-.04,z-.31],[x+.04,z+.31],.1,gelb)
 }
 stroke([-558.81,-139.92],[-556.58,-139.99],.115,gelb)
 dashed([-560.98,-116.25],[-565.85,-115.55])
 parking([-533.38,-220.26],[-533.91,-217.82],[-537.08,-220.85],1,gelb,'teeth')
 stroke([-533.38,-220.26],[-533.91,-217.82],.12,gelb)
 parking([-525.61,-221.15],[-527.94,-209.09],[-521.99,-220.39],5,gelb,'teeth')
 stroke([-525.61,-221.15],[-527.94,-209.09],.12,gelb)

 // 54 Signalstrasse. Der Parkplatz ist nur an der Fahrgasse
 // mit T-Stücken angezeichnet. Pfeile an beiden Zufahrten.
 parking([-591.24,-250.41],[-598.14,-210.98],[-595.62,-251.14],16,weiss,'front')
 parking([-584.24,-249.16],[-591.11,-209.86],[-579.59,-248.38],16,weiss,'front')
 arrow([-590.65,-252.72],[-596.16,-253.75])
 arrow([-577.92,-251.02],[-584.29,-252.14])
 arrow([-604.17,-207.96],[-598.62,-206.99])
 stroke([-584.7,-250.55],[-577.27,-249.26],.12,gelb)

 // 58 Friloweg, Parkreihen im Knick und kurze unterbrochene
 // Leitlinien an der Einmündung oberhalb der Häuser.
 parking([-863.36,-427.24],[-860.57,-401.16],[-867.84,-426.71],10,weiss,'teeth')
 parking([-854.82,-427.53],[-847.36,-428.32],[-855.09,-430.49],3,weiss,'teeth')
 guides(
  [[-723.46,-524.74],[-718.04,-523.27],[-711.45,-521.53],[-706.49,-520.25]],
  [[-719.5,-523.04],[-718.59,-522.28],[-717.57,-520.85],[-717.12,-519.1]])
}
