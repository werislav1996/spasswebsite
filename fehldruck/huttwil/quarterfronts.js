import {fluegel,gewand,treppenachse} from './fensterprofil.js'
import {ridgeFronts} from './ridgeFronts.js'
import {ridgeLoggias,ridgeDoors,storageCells,towerWall,depot,garageRow} from './ridgeBuildings.js'
import {valleyFronts} from './valleyFronts.js'
import {valleyLoggias,valleyDoors,glasshouses,greenhouseWall,shedWall} from './valleyBuildings.js'
import {outerFronts} from './outerFronts.js'
import {outerLoggias,barn,steppedHomes,checkFrame} from './outerBuildings.js'
import {oldGym} from './oldGym.js'
// Wandfluchten und Eingänge nach swissBUILDINGS3D 3.0 und dem
// Gebäudeadressverzeichnis ©swisstopo. Die Lage der Vorbauten folgt
// SWISSIMAGE 2024, swissSURFACE3D 2023 und den Einzelobjekten der
// amtlichen Vermessung des Kantons Bern. Material, Ausstattung,
// Geschosszahl und Fensterteilung sind für FEHLDRUCK rekonstruiert.
import {districtFronts} from './districtFronts.js'
import {store,beschlag,kraeuter} from './fensterbeschlag.js'
import {regenrinne} from './spenglerei.js'
import {setNumber} from './numberplates.js'
import {facade} from './homes.js'
import {paneMode,wohnglas} from './windowstyles.js'
import {blooms} from './fronts.js'
import {homepoints} from './homepoints.js'

// EGID: Fensterprofil, Putz, Holz/Metall und Fassaden. Je Fassade
// Wandanfang X/Z, Achsen, Geschosse und ggf. eine besondere Bauform.
// Die Wandlänge und Traufe kommen stets aus dem originalen Gebäudenetz.
const measuredSite=id=>valleyFronts[id]??ridgeFronts[id]
const fittedEntry=id=>valleyDoors[id]??ridgeDoors[id]
const checkRoof=id=>!!(outerFronts[id]||measuredSite(id))
const fittedBalconies=id=>!!(outerLoggias[id]||valleyLoggias[id]||ridgeLoggias[id])
const scheme={
 ...districtFronts,
 // Viehmarktstrasse 6. Zur Strasse verputzte Front, rückseitige Laube.
 1441596:[1,0xe3d4b9,0x435749,[
   [156.55,-103.28,5,2],[143.64,-111.76,3,2],[140.21,-90.85,2,2,'laube'],
   [133.34,-93.45,2,2],[162.45,-93.32,2,1,'atelier'],[158.12,-97.25,2,1,'atelier']]],
 // Stadthausstrasse 1, 2 und 3. Eingang im vorspringenden Mittelteil.
 1441595:[0,0xecdab5,0x3b5055,[
   [138.30,-122.49,8,3,'stein'],[131.18,-112.75,4,3,'stein'],[112.55,-126.36,4,3,'stein'],
   [115.53,-133.24,1,3,'portal'],[119.68,-136.19,1,3],[115.05,-129.8,1,3],
   [120.37,-116.71,2,4,'stein'],[126.36,-116.28,2,3,'stein']]],
 1441534:[3,0xd8d3c3,0x474e50,[[101.89,-150.5,4,2,'atelier']]],
 1441594:[1,0xe2c995,0x78503a,[[104.16,-121.02,3,2],[113.19,-115.48,3,2]]],
 // Oberdorfstrasse vom Städtli zum Hartplatz.
 1441682:[2,0xd9c5a5,0x63413a,[
   [270.63,-103.05,4,2,'stein'],[275.03,-110.41,3,3],[281.47,-96.24,3,2,'laube']]],
 9017460:[1,0xe7d6b8,0x446359,[
   [222.56,-90.4,5,3,'stein'],[235.85,-85.54,5,3,'stein'],[241.19,-100.07,5,3,'stein']]],
 1441555:[0,0xe4cfaf,0x714237,[[212.84,-65.44,6,2],[200.40,-69.32,4,2]]],
 1441741:[2,0xd6be96,0x3b534b,[[230.84,-67.25,4,2]]],
 1441740:[1,0xdcc9ba,0x77493a,[[242.50,-61.12,6,3]]],
 9017463:[0,0xe2bca8,0x5e473c,[
   [280.74,12.78,5,3,'schule'],[305.42,-12.04,5,3,'schule'],[300.41,8.27,3,3,'schule'],
   [288.95,-16.62,3,3,'schule'],[283.32,3.54,3,3,'schule'],[283.11,-3.79,1,3,'portal'],
   [285.79,-7.54,1,3,'schule'],[283.87,-.63,1,3,'schule']]],
 502116719:[3,0xe0bc90,0x765538,[]],
 1441737:[1,0xe1ceaa,0x39534e,[[219.43,-23.59,5,2,'stein']]],
 1441584:[1,0xddcfba,0x73412d,[
   [177.65,2.36,4,2,'laube'],[185.69,16.07,3,2],[187.21,4.62,4,2],[183.50,29.66,4,1,'atelier']]],
 502116716:[2,0xdec297,0x64372d,[[202.97,-18.31,5,2],[199.90,-3.12,4,2]]],
 1441738:[1,0xe5d5be,0x5f7469,[[199.12,23.6,3,2],[208.59,22.38,3,2],[209.96,33.28,3,2]]],
 // Friedhofweg, südliche Gartenfassaden und nördliche Eingänge.
 1441673:[1,0xe1c9a6,0x3b555b,[[272.38,-66.39,2,2,'laube'],[285.27,-78.46,5,3],[272.21,-78.21,3,3]]],
 1441674:[0,0xecd7af,0x684336,[[295.21,-77.59,3,3],[282.55,-60.75,4,2,'laube']]],
 1441679:[3,0xd7d4c9,0x394f59,[[414.84,-29.06,2,2,'laube'],[422.94,-26.39,3,2],[415.12,-18.77,2,2]]],
 // Hofmattstrasse. Alte Häuser, Aula, langer Saal und der flache Anbau
 // haben trotz zusammenhängendem Baukörper unterschiedliche Öffnungen.
 1441586:[0,0xe4d1a8,0x4c4138,[
   [163.36,-15.91,9,2,'schule'],[127.62,-28.69,3,2],
   [172.71,-45.23,3,2,'portal'],[162.74,-46.07,8,1,'band']]],
 502116976:[1,0xe4cd9e,0x594d43,[
   [135.63,-63.12,7,2,'schule'],[111.38,-51.25,6,2,'schule'],[133.93,-52.14,3,2],[112.73,-66.66,3,2]]],
 9017370:[3,0xdadbd0,0x33515c,[
   [111.27,-89.57,4,4,'band'],[123.13,-84.86,5,4,'band'],[130.11,-102.42,4,4,'band'],[118.32,-107.15,5,4,'band']]],
 1441587:[0,0xebd7b2,0x5b4437,[
   [70.29,-50.70,7,3,'schule'],[87.23,-61.49,5,3,'schule'],[100.11,-69.55,3,2,'schule'],
   [97.65,-53.45,5,2,'schule'],[21.98,-29.84,10,1,'halle'],[19.84,-44.44,4,1,'halle'],
   [49.46,-48.78,6,1,'halle'],[55.27,-34.97,4,1,'band'],[71.84,-62.73,3,1,'band']]],
 1441588:[1,0xe4c69d,0x4e685a,[[32.31,-82.22,3,2],[29.96,-72.14,1,2,'laube']]],
 // Luzernstrasse. Die zusammenhängende nördliche Zeile hat gegen
 // den Hang ein zusätzliches Geschoss. Die Rückseiten folgen der Bahn.
 1441720:[2,0xd7be99,0x414d53,[[294.76,-131.69,3,4,'stein']]],
 1441709:[0,0xdbc8a9,0x59423a,[
   [289.99,-113.77,4,3],[287.59,-107.34,2,3,'laube'],[277.98,-118.14,3,3]]],
 1441724:[1,0xe4d1b8,0x425c56,[[303.48,-131.03,3,4,'stein']]],
 1441721:[2,0xd4ccc0,0x65463b,[[310.91,-130.46,3,4,'stein'],[317.68,-139.96,2,5,'laube']]],
 1441722:[1,0xdcc5a1,0x405455,[[318.47,-129.88,3,4,'stein'],[325.43,-140.83,3,5,'laube']]],
 1441723:[3,0xf0dfc8,0x354551,[[330.95,-129.77,4,2,'band'],[340.53,-146.80,4,3,'band']]],
 1441730:[1,0xd6b697,0x74423c,[[357.73,-120.44,3,2]]],
 9017410:[2,0xe7d8ba,0x3e584d,[[347.55,-133.05,9,2,'stein']]],
 1441731:[1,0xe6d6be,0x655046,[[366.02,-122.59,2,2],[364.75,-106.88,2,2]]],
 1441739:[2,0xe1c59c,0x415748,[[370.55,-123.57,2,2],[369.65,-107.08,2,2,'laube']]],
 // Staldenstrasse 4 und 6.
 1441718:[0,0xe6d3b2,0x465747,[
   [298.68,-180.53,5,3],[298.26,-164.91,4,3],[310.24,-176.45,2,2,'laube'],[310.34,-185.56,5,1,'atelier']]],
 1441244:[2,0xd9bf98,0x71553e,[[314.36,-222.35,2,1],[325.02,-219.16,4,1]]]
}

export const quarterType=id=>scheme[id]?.[0]
export const quarterPaint=id=>scheme[id]?.[1]
const entries={
 // Rainweg 1 und Friloweg 33 am Übergang zum tieferen Anbau.
 1441975:[880.64,-98.83],1441044:[-727.34,-341.0],
 // Adressen in Innenhöfen und an steilen Zufahrten der äusseren Quartiere.
 1440971:[964.79,-378.45],1441013:[-141.30,-512.89],1441070:[-529.08,-544.10],
 1441080:[-613.78,-670.25],1441081:[-589.72,-675.42],1441082:[-574.3,-662.05],
 1441115:[-231.25,-478.24],1441125:[-549.79,-635.76],1441340:[-827.48,-347.04],
 1441485:[-747.81,-70.33],1441970:[776.79,-113.78],3071759:[827.73,-103.27],
 101517155:[126.83,-482.18],190048481:[109.31,-491.77],190197585:[77.21,-508.98],
 190673128:[851.63,-254.71],190914069:[-52.20,-450.35],191760782:[-20.63,-565.58],
 // Einzelne amtliche Punkte liegen im Innern des Hauses, in einer
 // Mauerecke oder noch auf der Zufahrt. Auf die nächste zugängliche
 // Wand projiziert. Die Nummer bleibt an die amtliche Lage gebunden.
 1441169:[623.77,-214.02],1441172:[597.33,-254.40],1441181:[485.58,-273.43],
 1441190:[355.08,-322.09],1441192:[325.77,-320.79],1441193:[321.72,-321.89],
 1441194:[318.16,-322.84],1441197:[285.02,-353.14],1441681:[347.70,13.68],
 1441712:[410.42,-96.11],3071728:[139.13,-380.17],9010569:[141.76,-409.36],
 191739193:[-36.84,-235.84],
 1441595:[115.22,-131.93],9017460:[238.45,-94.65],9017463:[283.16,-2.30],
 502116719:[251.37,30.08],1441737:[209.93,-24.98],502116716:[200.94,-4.75],
 1441738:[200.50,28.95],502116976:[124.14,-64.66],1441587:[79.52,-61.95]
}

// Lage in Wandkoordinaten. Bei zurückgesetzten Häusern die Terrassen
// über dem vermessenen Anbau statt über dem Terrain anbringen. Höhen
// in lokalen Metern. Markante Kanten des Oberflächenrasters bestimmen
// die Ausladung. Die Geschosse unter der obersten Platte sind geschätzt.
const galleries={
 // Oberdorf 14, Laube nach Westen. Hofmatt 9, Südanbau mit kurzer Brüstung.
 1441584:[177.65,.08,11.1,1.16,[17.74],'holz'],
 1441588:[29.96,.16,3.68,.87,[12.64],'eisen'],
 // Gedeckte Laube am Viehmarkt. Grundriss des Vorbaus nach MOPUBE.
 1441596:[140.21,.03,4.60,1.63,[12.71],'holz'],
 // Südostseite am Eingang ins Städtli.
 1441682:[281.47,.28,8.59,1.80,[13.55],'eisen'],
 // Südseite Friedhofweg 8, Vorbau Friedhofweg 24 an der Strasse.
 1441673:[272.38,.05,4.18,1.67,[17.83],'holz'],
 1441679:[414.84,.02,4.62,1.47,[18.82],'glas'],
 // Luzernstrasse 5/7, rückwärtige Loggien zur Bahn.
 1441721:[317.68,.12,4.01,1.92,[9.90,13.08,16.26],'eisen'],
 1441722:[325.43,.12,7.62,2.14,[9.90,13.08,16.26],'glas'],
 // Terrasse auf dem tieferen rückseitigen Baukörper.
 1441739:[369.65,.02,5.84,3.06,[9.73],'terrasse'],
 // Stalden 4. Die Terrasse sitzt auf dem flachen Nordostanbau.
 1441718:[310.24,.12,5.28,5.85,[6.44],'dach']
}

// Weitere Lauben und Loggien. Die vermessenen Auskragungen sind
// gegen das Oberflächenmodell und die Höhe der Traufe geprüft.
// Eine Hausseite kann mehrere getrennte Achsen tragen.
const loggias={
 ...outerLoggias,
 ...valleyLoggias,
 ...ridgeLoggias,
 // Alpenstrasse 5a und 5b. Talseitig je eine 1,2 m tiefe Laube.
 3071666:[[146.68,.10,7.75,1.20,[22.94],'holz']],
 3071667:[[133.11,.10,7.75,1.20,[22.99],'holz']],
 // Moosstrasse 5. Die zurückgesetzte Abdeckung der Südseite trägt bereits
 // das Dreiecksnetz. An der Ostwand bleibt der Durchgang darunter frei.
 1441511:[[-258.39,2.78,7.83,3.48,[7.98],'glas']],
 // Bergstrasse 8a, b und c. Die sechs schmalen Auskragungen
 // der versetzten Flügel sitzen paarweise auf unterschiedlicher Höhe.
 1441213:[[787.84,.10,5.23,.84,[20.37,23.26],'eisen'],[802.91,.10,5.22,.86,[21.71,24.60],'eisen']],
 1441212:[[819.35,.10,5.23,.85,[22.67,25.61],'eisen'],[834.35,.10,5.19,.84,[24.01,26.95],'eisen']],
 1441211:[[851.59,.10,5.17,.86,[24.90,27.84],'eisen'],[866.55,.10,5.21,.86,[26.26,29.20],'eisen']],
 1441111:[[-253.76,.10,4.97,2.57,[-4.98],'holz']], // Hohlenstrasse 5
 1441112:[[-264.51,.10,4.53,1.80,[-2.86,-.08],'glas']], // Nr. 7
 1441109:[[-366.49,.10,4.14,4.38,[25.38],'holz']], // Nr. 21
 1441073:[[-412.81,.10,4.08,1.60,[-6.74,-4.08],'holz']], // Haldenstrasse 13
 1441070:[[-525.07,7.40,10.71,1.02,[-1.84],'eisen']], // Nr. 26
 1441092:[[-753.63,.14,7.32,1.82,[-4.47],'holz']], // Nr. 44
 1441469:[[-507.17,4.58,9.40,2.21,[1.32,4.22],'holz']], // Bernstrasse 11
 1441472:[[-606.93,.25,5.66,2.41,[4.49],'glas']], // Nr. 19
 1441480:[[-850.61,.11,3.40,3.43,[3.76],'eisen']], // Nr. 36
 1441490:[[-463.15,.10,2.30,2.36,[.48],'holz']], // Langenthalstrasse 5
 1441341:[[-850.47,.11,3.14,3.46,[-10.67],'eisen']], // Nr. 29
 // Spitalstrasse 51 und 53. Drei Laubenreihen zum Garten und ein
 // zurückgesetzter Teil am östlichen Giebel des zweiten Hauses.
 1441054:[[-653.35,.17,27.30,2.51,[-12.33,-8.94,-5.55],'glas']],
 1441055:[[-672.18,.09,7.87,2.62,[-11.06,-8.16],'eisen']],
 // Mühleweg 15. Breite Auskragung über der besonnten Südseite.
 1441148:[[87.93,.23,8.77,1.84,[-1.38,1.75],'holz']],
 // Eriswilstrasse 39 und 41. Der Boden am östlichen Ende liegt
 // jeweils ein Geschoss tiefer. Die Attika bleibt ausgespart.
 190620629:[[717.07,.16,8.08,2.29,[20.10],'glas'],[729.09,.12,4.02,2.27,[16.95,20.10],'glas']],
 190620631:[[730.55,.16,8.03,2.29,[17.16],'glas'],[742.35,.09,3.36,2.33,[14.06,17.16],'glas']],
 1441683:[[732.08,.16,9.93,2.87,[21.92],'holz']],
 // Vier getrennt vermessene U-förmige Vorbauten am Pappelweg 16.
 3071728:[[113.24,1.96,4.77,2.50,[7.56],'eisen'],[113.24,8.46,11.27,2.50,[7.56],'eisen'],
          [125.68,1.77,4.57,1.81,[7.56],'eisen'],[125.68,8.27,11.08,1.81,[7.56],'eisen']],
 // Schultheissenstrasse 2, westlicher Vorbau. Sonneggstrasse 13,
 // höher liegender Sitzplatz vor dem Hauptbau.
 1441563:[[-25.36,.14,6.40,2.24,[4.47],'holz']],
 1441020:[[-94.13,.13,9.36,3.11,[.78],'eisen']]
}
const edge=0x394143,steel=0x858580,timber=0x714e37,stone=0xb5a78d,cream=0xe4d8bc
function plants(s,u,y,v,w,n){
 s.box(u,y+.085,v,w,.19,.23,n%2?0x9d5133:0x5c4a37,19)
 s.poster(blooms(s.k,n%3===0),u,y+.257,v+.129,w*1.13,.46)
}
function parasol(s,u,y,v,tint){
 const {k,p,box}=s
 box(u,y+.05,v,.46,.109,.46,0x77766f)
 box(u,y+1.16,v,.047,2.27,.047,steel)
 k.shaft(...p(u,y+2.16,v),1.86,.39,1.86,tint)
 k.cyl(...p(u,y+1.962,v),1.86,.072,1.86,tint)
 k.ell(...p(u,y+2.37,v),.115,.111,.115,timber)
}
function furniture(s,u,y,v){
 const {box,k,p}=s
 k.cyl(...p(u,y+.76,v),.86,.074,.86,0xf0ebcb)
 k.cyl(...p(u,y+.38,v),.09,.75,.09,edge)
 box(u,y+.04,v,.48,.07,.48,steel)
 for(const sign of [-1,1]){
   box(u+.706*sign,y+.46,v,.45,.065,.47,timber,19)
   box(u+.902*sign,y+.71,v,.054,.28,.47,timber,19)
   for(const z of [-.19,.19]){
     box(u+.903*sign,y+.39,v+z,.04,.801,.04,edge)
     box(u+.525*sign,y+.224,v+z,.04,.47,.04,edge)
   }
 }
}

// Die Eckpfosten werden von Rücklauf und Front gemeinsam benutzt.
function rails(s,L,R,y,d,type,frontOnly=false){
 const {box}=s
 const wood=type==='holz',glass=type==='glas',frame=wood?timber:edge
 const w=R-L,u=(R+L)*.5
 const n=Math.ceil(w/1.24)
 box(u,y+1.027,d,w+.086,.079,.091,frame)
 box(u,y+.106,d,w,.07,.07,frame)
 for(let i=0;i<=n;i++)box(L+w*i/n,y+.519,d,.071,1.039,.07,frame)
 if(wood){
   box(u,y+.51,d,w-.034,.698,.049,0x856147,19)
   box(u,y+.88,d,w,.061,.097,timber)
 }else if(glass){
   for(let i=0;i<n;i++)box(L+w*(i+.5)/n,y+.536,d,w/n-.074,.806,.022,0x779691,8)
 }else{
   const count=Math.round(w/.149)
   for(let i=1;i<count;i++)box(L+w*i/count,y+.54,d,.034,.833,.034,frame)
 }
 if(frontOnly)return
 for(const x of [L,R]){
   box(x,y+1.027,d/2,.093,.079,d,frame)
   box(x,y+.118,d/2,.062,.046,d,frame)
   box(x,y+.535,d/2,.04,.748,d,wood?0x82604a:0x799193,wood?19:8)
   const n=Math.ceil(d/1.28)
   for(let j=0;j<n;j++)box(x,y+.511,(j+.04)*d/n,.06,1.025,.06,frame)
 }
}
function gallery(s,info,id){
 const {box,at}=s
 const [,l,r,d,levels,type]=info,w=r-l,u=(r+l)/2
 for(const [j,y] of levels.entries()){
   // Der tiefe Anbau an der Staldenstrasse ist im Originalnetz enthalten.
   if(type!=='dach'){
     box(u,y-.109,d/2,w+.09,.216,d+.046,0xbfb3a1)
     box(u,y-.118,d+.024,w+.135,.176,.06,type==='holz'?timber:steel)
     for(const x of [l+.14,r-.14]){
       const reach=Math.min(1.07,d-.06)
       box(x,y-.312,reach*.5-.025,.134,.205,reach,edge)
     }
   }
   if(fittedBalconies(id)&&d>2&&type!=='dach'){
     // Die tiefen Vorbauten stehen auf Pfosten. Auf den oberen
     // Geschossen schliesst der Anschluss an die vorige Platte an.
     for(const x of [l+.14,r-.14]){
       const base=j?levels[j-1]:at(x,d-.17)-.16
       if(base<y-.2)box(x,(base+y-.2)/2,d-.17,.135,y-base-.2,.137,type==='holz'?timber:steel)
     }
   }
   if(type==='terrasse'){
     // Sockel der gut drei Meter auskragenden Fläche bis zum Hang.
     const n=Math.ceil(w/.50)
     for(let i=0;i<n;i++){
       const x=l+w*(i+.5)/n,bottom=at(x,d-.08)-.22
       if(bottom<y-.10)box(x,(bottom+y-.17)/2,d/2,w/n+.008,y-.17-bottom,d-.05,0x948674,37)
     }
   }
   rails(s,l+.052,r-.052,y,d-.051,type)
   if(type==='dach'||type==='terrasse'){
     furniture(s,u,y,d*.49)
     if(type==='dach')parasol(s,l+1.14,y,d*.71,0xe8ddbe)
     for(const x of [l+.49,r-.49]){
       box(x,y+.216,d-.528,.46,.44,.46,0x8f6146)
       s.k.ell(...s.p(x,y+.637,d-.528),.63,.78,.63,0x60723f)
     }
   }else if(id%3!==0||j===0){
     plants(s,l+.96,y+.78,d+.059,1.24,id+j)
     if(w>5)plants(s,r-.96,y+.78,d+.059,1.24,id+j+1)
   }
 }
 if(id===1441722){
   const y=18.51
   box(u,y,d/2,w+.07,.154,d+.16,steel,6)
   for(const x of [l+.071,u,r-.071]){
     const base=levels[0]
     box(x,(base+y)/2,d-.088,.086,y-base,.087,edge)
   }
 }
 if(id===1441596){
   for(const x of [l+.082,r-.082])box(x,14.18,d-.14,.158,2.81,.143,timber,19)
 }
}

// Stahl- und Glasvordächer. Massive Rückwände einer Loggia und
// transparente Seiten der Vordächer haben bewusst andere Materialien.
function shelter(s,l,r,d,y){
 const w=r-l,u=(r+l)/2
 s.box(u,y-.027,d/2,w,.064,d,0x759198,8)
 s.box(u,y,d,w+.06,.156,.092,steel)
 const n=Math.ceil(w/1.15)
 for(let i=0;i<=n;i++)s.box(l+i*w/n,y-.046,d/2,.07,.092,d,edge)
}

function door(s,u,y,w,trim,kind,key){
 const {box}=s
 const publicDoor=kind==='portal'||kind==='schule'||kind==='halle'
 const lintel=checkRoof(key)?s.clear(u,w/2+(publicDoor?.30:.14)):s.eave(u,w/2+.13)
 const h=Math.min(lintel-y-(publicDoor?.38:.14),publicDoor?2.61:2.30)
 if(h<1.99)return
 setNumber(s,key,u,y,w)
 box(u,y+h/2,.042,w+.27,h+.19,.17,stone)
 box(u,y+h/2,.127,w+.12,h+.07,.07,edge)
 box(u,y+h/2,.185,w,h,.085,trim,19)
 box(u,y+h*.63,.237,w-.17,h*.603,.042,0x364d59,paneMode(key,publicDoor?0:2))
 box(u,y+.031,.168,w+.242,.108,.39,steel)
 box(u,y+h*.74,.263,w-.08,.074,.04,trim)
 box(u,y+h*.594,.267,.078,h*.796,.052,trim)
 if(publicDoor){
   for(const sign of [-1,1])box(u+.087*sign,y+1.15,.314,.039,.535,.093,0xd5af74)
   box(u,y+h+.202,.139,w+.52,.17,.38,0xb6a788)
   box(u,y+h+.31,.187,w+.584,.063,.46,0xe3d4b4)
 }else{
   box(u+w*.383,y+1.096,.314,.22,.043,.071,0xd4a461)
   box(u+w*.387,y+1.035,.273,.065,.188,.061,0xb79461)
 }
}
function opening(s,u,y,w,h,trim,profile,kind,pitch,key,bay){
 const {box}=s
 const stiege=kind==='stiege'
 const strip=kind==='band'||kind==='halle'
 const deep=kind==='schule'||kind==='stein'||kind==='portal'
 const surround=strip?trim:deep?0xbdae91:0xe6d9bb
 const sw=Math.min(.55,(pitch-w-.35)*.46)
 const wohnen=!stiege&&!strip&&!deep&&kind!=='laube'&&kind!=='atelier'&&!bay&&h>=1.03&&w>=.785
 // Lamellen statt Läden an modernen Wohnzeilen. Die Farbe ist
 // fassadenweise gleich, jede Wohnung regelt die Höhe separat.
 const raffstore=profile===3&&(wohnen||kind==='stein'&&!bay&&h>1.12&&w>.81&&
   Math.abs(Math.round(s.f.x*33+s.f.z*67))%3===0)
 const laden=!stiege&&!strip&&!deep&&kind!=='laube'&&!bay&&!raffstore&&sw>.23
 ;(s.fenster??=[]).push([u,w/2+(laden?.123+sw:.176)])
 box(u,y,.042,w+.226,h+.238,.158,surround)
 box(u,y,.118,w+.069,h+.082,.048,edge)
 const haus=Math.abs(Math.round(s.f.x*139+s.f.z*307))
 const pfosten=wohnen&&!raffstore&&(haus%3!==0||key%4===0)||kind==='stein'&&!bay&&!raffstore&&w>.82&&h>1.15
 const glas=stiege||strip||kind==='schule'||kind==='portal'||kind==='atelier'||h<1.03||w<.685?paneMode:wohnglas
 box(u,y,.149,w,h,.039,key%9===0?0x63574b:0x385668,glas(key,stiege?2:strip?3:profile,raffstore||pfosten))
 box(u,y-h/2-.108,.14,w+.293,.098,.325,strip?steel:stone)
 if(pfosten)fluegel(box,u,y,w,h,profile,trim)
 if(stiege||pfosten&&!deep)gewand(s,u,y,w,h,trim,profile,stiege,haus)
 if(stiege)return
 if(strip){
   box(u,y+h*.172,.186,w,.053,.061,trim)
   if(h>3)box(u,y-.16*h,.186,w,.075,.06,trim)
 }else if(deep){
   box(u,y+h/2+.10,.132,w+.34,.109,.292,0xe0cfb2)
   if(kind==='schule')box(u,y+h*.224,.178,w,.063,.056,0xe9e0c8)
   if(raffstore)store(s,u,y,w,h,trim,key,true)
 }else if(kind!=='laube'&&!bay){
   if(raffstore)store(s,u,y,w,h,trim,key)
   if(laden)for(const side of [-1,1]){
     const shut=key%19===1&&side<0
     const width=shut?w*.5:sw
     const centre=u+side*(shut?w*.25:(w+sw)/2+.123)
     if(s.clear(centre,width/2+.01)<y+h*.5+.03)continue
     box(centre,y,shut?.219:.067,width,h+.04,.079,trim,35)
     if(wohnen&&(shut||key%4===0))beschlag(s,centre,y,width,h,side,shut)
   }
   if(key%11===1)plants(s,u,y-h/2-.114,.334,w*.83,key)
   else if(wohnen&&!raffstore&&key%19!==1&&key%7===3)kraeuter(s,u,y-h/2-.061,w,key)
 }
 if(bay)box(u,y-.344*h,.18,w,.074,.051,trim)
}

// Echte Giebelschnitte begrenzen die kleinen Fenster über dem
// obersten Vollgeschoss. Unter einem Walmdach bleibt die Wand frei.
function attic(s,id,ceiling,footing,trim,kind){
 const {f,eave,box}=s
 if(f.len<4.24||f.len>20||kind==='halle'||kind==='band')return
 const mid=f.len/2,top=eave(mid),rise=top-ceiling
 if(rise<2.12||ceiling-footing<2.86||Math.abs(eave(.26)-eave(f.len-.26))>1.45)return
 const n=rise>3.61&&f.len>9?2:1
 for(let j=0;j<n;j++){
   const u=mid+(j-(n-1)*.5)*1.83,y=ceiling+1.06
   if(s.clear(u,.64)<y+.715||!s.free(u,.29,.12))continue
   const w=n===2?.77:.933
   box(u,y,.048,w+.244,1.364,.121,trim)
   box(u,y,.126,w,1.17,.061,0x405261,(kind==='schule'||kind==='portal'?paneMode:wohnglas)(id+j*27+Math.round(f.x*7),2))
   box(u,y-.636,.141,w+.298,.082,.311,stone)
   box(u,y+.058,.171,w,.041,.036,trim)
 }
}

// Abgestufte Dachflächen, deren Platte bereits im Gebäudenetz liegt.
// Die Begrenzung folgt den Kanten der Attikageschosse. Höhen in LN02
// relativ zu 640 m. Die Möblierung ist eine freie Ergänzung.
function terraces(s,id,x){
 const {f,box}=s
 const side=(u,y,d)=>{
   box(u,y+1.026,-d/2,.071,.079,d,edge)
   box(u,y+.518,-d/2,.048,.871,d,0x768f97,8)
   for(let t=0;t<d;t+=1.12)box(u,y+.52,-t,.068,1.04,.068,edge)
 }
 const door=(u,y,d,w,h)=>{
   box(u,y+h/2,-d,w+.145,h+.081,.177,edge)
   box(u,y+h/2,-d+.116,w,h,.068,0x486374,wohnglas(id+621+Math.round(221*u),3))
   box(u,y+h/2,-d+.174,.063,h,.058,cream)
   box(u,y+.036,-d+.182,w+.162,.075,.347,stone)
 }
 if(id===191124814&&x===-106.84){
   // Weidweg 4. Auf dem 25 m breiten südlichen Streifen steht die
   // Attika hinter der Hauptfassade zurück. Der Dachstreifen ist im Netz.
   const y=18.241
   rails(s,1.43,26.83,y,3.108,'glas',true)
   for(const u of [1.48,26.78]){
     box(u,y+.543,1.57,.05,.98,3.06,0x768f97,8)
     box(u,y+1.026,1.57,.084,.091,3.12,edge)
   }
   for(const u of [7.46,14.23,20.64]){
     box(u,y+.932,1.384,.117,1.874,3.36,cream)
     box(u,y+1.88,1.384,.143,.066,3.38,steel)
   }
   for(const [j,u] of [4.45,10.93,17.31,23.84].entries()){
     door(u,y+.169,.845,3.41,2.349)
     furniture(s,u+.59,y,1.35)
     plants(s,u-1.23,y+.712,3.08,1.47,id+j)
     if(j===2)parasol(s,u-1.524,y,1.619,0xd8b679)
   }
 }
 if(id===191147610&&x===-127.06){
   // Weidweg 6. L-förmiger Vorbau mit tieferem westlichem Feld.
   const y=15.429
   rails(s,.066,6.43,y,3.94,'glas',true)
   rails(s,6.45,12.30,y,1.748,'glas',true)
   for(const [u,from,to] of [[.081,0,3.94],[6.44,1.75,3.94],[12.29,0,1.75]]){
     box(u,y+.545,(from+to)/2,.058,.93,to-from,0x768f97,8)
     box(u,y+1.03,(from+to)/2,.077,.076,to-from,edge)
   }
   furniture(s,3.66,y,1.971)
   parasol(s,1.74,y,2.416,0xece0be)
   plants(s,9.78,y+.77,1.808,1.435,id)
 }
 if([191133351,191133352,191133353].includes(id)&&[79.30,74.20,68.96].includes(x)){
   // Mühleweg 13a–c. Der niedrige Flachdachstreifen ist rund 2,7 m tief.
   const y=1.212
   rails(s,.11,f.len-.10,y,-.043,'glas',true)
   side(.124,y,2.61)
   if(id===191133351)side(f.len-.104,y,2.64)
   box(f.len/2,y-.02,-1.331,f.len-.16,.061,2.604,0xbeb59d,5)
   door(3.71,y,2.642,2.20,1.996)
   furniture(s,1.69,y,-1.41)
   if(id===191133352){
     for(let k=0;k<9;k++)box(.21+k*.642,y+2.13,-1.46,.074,.112,2.51,steel)
     for(const u of [.245,f.len-.25])box(u,y+1.05,-.273,.084,2.1,.084,edge)
     box(f.len/2,y+2.035,-.273,f.len-.24,.122,.109,edge)
   }
   plants(s,id===191133351?4.08:2.18,y,-.341,1.453,id)
 }
 if((id===3071708&&x===296.3)||(id===3071707&&x===288.16)){
   // Die beiden tiefen Terrassen der versetzten Häuser am Höhenweg.
   const y=15.334
   box(f.len/2,y-.023,-2.579,f.len-.26,.073,5.078,0xac9b89,5)
   rails(s,.077,f.len-.118,y,-.088,'glas',true)
   side(.077,y,5.26);side(f.len-.118,y,5.27)
   door(f.len*.5,y,5.35,2.532,2.27)
   furniture(s,f.len*.579,y,-3.18)
   plants(s,.956,y,-.388,1.298,id)
   if(id===3071708)parasol(s,1.28,y,-1.425,0xcda955)
   else{
     box(1.88,y+.176,-.917,2.34,.348,.61,timber,19)
     box(1.88,y+.42,-.917,2.205,.132,.59,cream)
   }
 }
 if((id===191271150&&x===337.54)||(id===191271151&&x===361.57)){
   // Dornackerweg 9 und 11. Die östlichen Anbauten sind höher,
   // der Sitzplatz liegt auf der niedrigsten Stufe im Südwesten.
   const y=id===191271150?29.066:29.694
   rails(s,.137,f.len-.119,y,-.088,'glas',true)
   side(.137,y,3.95)
   door(4.14,y,3.942,2.38,2.23)
   furniture(s,2.09,y,-1.913)
   if(id===191271151)parasol(s,6.438,y,-2.788,0xeae0ce)
   plants(s,1.716,y,-.39,1.816,id)
   plants(s,6.356,y,-.39,1.053,id+1)
 }
 if(id===1441150&&x===103.84){
   // Der herausragende Flügel am Mühleweg 16 hat drei offene Seiten.
   const y=6.267
   rails(s,-.038,f.len+.038,y,.065,'eisen',true)
   side(.084,y,4.82);side(f.len-.082,y,4.97)
   plants(s,1.37,y,-.26,1.24,id)
   plants(s,6.31,y,-.26,1.24,id+1)
   furniture(s,2.33,y,-2.171)
   box(5.75,y+.067,-2.70,2.37,.113,1.53,0x51656a)
   box(5.75,y+.172,-2.70,2.144,.123,1.30,0x7994a1)
 }
 if(id===1441021&&x===-115.71){
   const y=.734
   rails(s,.07,f.len-.07,y,-.036,'eisen',true)
   plants(s,5.08,y,-.293,1.59,id)
   furniture(s,2.72,y,-1.27)
 }
}

// Grössere Werkstätten, Remisen und Hallen. Ein Sektionaltor setzt
// eine ausreichend breite, befestigte und freie Zufahrt voraus.
// Im übrigen Teil hochliegende Lichtbänder statt Wohnungsfenstern.
function workshop(s,id,cols,entry,ceiling,trim){
 const {f,at,free,box,model}=s
 const pitch=f.len/cols
 const paved=new Set(['paved','parking','yard','road'])
 let gate=false
 for(let i=0;i<cols;i++){
   const u=pitch*(i+.5)
   if(!free(u,.32,.15)||entry!==undefined&&Math.abs(entry-u)<pitch*.5+1.08)continue
   const w=Math.min(4.72,pitch-.47)
   const y=at(u,.24),limit=Math.min(ceiling,s.clear(u,w/2+.145)),high=limit-y
   if(high<1.49)continue
   const yard=a=>{
     const [x,,z]=s.p(u+a,0,2.07)
     return paved.has(model.ways.cover(x,z))&&free(u+a,1.57,.72)&&Math.abs(y-at(u+a,.3))<.23
   }
   if(!gate&&high>3.11&&w>3.1&&[-w*.38,0,w*.38].every(yard)){
     const h=Math.min(4.49,high-.38)
     box(u,y+h/2,.091,w+.202,h+.19,.228,edge)
     box(u,y+h/2,.215,w,h,.062,0xa3a29a,35)
     for(let j=0;j<4;j++)box(u+w*((j+.5)/4-.5),y+1.66,.269,w*.213,.519,.05,0x334a58,6)
     box(u,y+.056,.182,w+.17,.108,.442,steel)
     gate=true
   }else{
     const h=Math.min(1.747,high*.329)
     opening(s,u,limit-.586-h/2,w-.308,h,trim,3,'halle',pitch,id+i*17,false)
     if(high>4.7)box(u-pitch*.45,y+(high-.22)*.5,.07,.117,high-.22,.19,steel)
   }
 }
}

function front(s,id,info,profile,trim,decks){
 const balcony=decks[0]
 const {box,f,eave,at,free}=s,{len}=f
 const [x,z,cols,rows,kind]=info
 const pitch=len/cols,mid=len/2
 if(kind==='garagen'){
   const door=garageRow(s,cols)
   if(door)setNumber(s,id,...door,false,.151)
   return true
 }
 if(kind==='zellen'){
   storageCells(s,cols)
   return true
 }
 if(kind==='silo'){
   towerWall(s,id,cols,opening)
   return true
 }
 if(kind==='lager'){
   depot(s,id,cols,trim,opening)
   return true
 }
 if(kind==='schopf'){
   const door=shedWall(s)
   if(door)setNumber(s,id,...door,false,.218)
   return true
 }
 const portal=kind==='portal',strip=kind==='band'||kind==='halle',school=kind==='schule'
 const footing=id===1441718&&balcony?6.42:at(mid,.265)
 const ceiling=Math.min(eave(mid),eave(.18),eave(len-.18))
 // Weierhaus 38a hat ein hohes Giebeltor zwischen sehr tiefen Traufen.
 if(!Number.isFinite(ceiling)||ceiling-footing<(id===502116521?1.82:2.14))return false
 const h=Math.min((ceiling-footing)/rows,kind==='halle'?8:school||portal?4.54:3.79)
 // Auch für Werkstätten ohne Wohnung den amtlichen Zugang verwenden.
 const site=measuredSite(id)&&s.model.ways?.land?.addresses?.get(id)?.[0]
 const address=entries[id]??fittedEntry(id)??homepoints[id]??(site&&[site.x,site.z])
 let entry
 if(address){
   const dx=address[0]-x,dz=address[1]-z
   const u=dx*f.dx+dz*f.dz
   const tolerance=fittedEntry(id) ? .04 : 1.22
   if(Math.abs(dx*f.dz-dz*f.dx)<tolerance&&u>.52&&u<len-.52)entry=Math.max(.96,Math.min(len-.96,u))
 }
 const foot=u=>at(u,.231)
 // Der Sockel folgt in kurzen Segmenten den geneigten Trottoirs.
 for(let i=0;i<Math.ceil(len);i++){
   const w=len/Math.ceil(len),u=(i+.5)*w,y=foot(u)
   if(y<footing+.81&&footing-y<2.20)box(u,y+.148,.037,w+.013,.598,.101,0xa29480,37)
 }
 if(ceiling-footing>2.78){
   const band=Math.min(ceiling-.2,s.clear(mid,mid-.025)-.11)
   if(band>ceiling-.75)box(mid,band,.059,len,.186,.182,strip?steel:stone)
   if(school||portal||kind==='stein'){
     if(footing+h+.29<band){
       box(mid,footing+h+.016,.068,len,.153,.225,0xae9a7e)
       box(mid,footing+h+.132,.09,len,.083,.257,0xebdcbc)
     }
     for(const side of [-1,1]){
       const u=mid+side*(mid-.155)
       if(free(u,.27))box(u,(footing+ceiling)/2,.053,.316,ceiling-footing,.139,0xc7b697)
     }
   }
 }
 if(entry!==undefined){
   const y=foot(entry)
   if(eave(entry,.80)>y+2.22&&(!measuredSite(id)||free(entry,.39,.183))){
     door(s,entry,y,Math.min(len-1.02,portal||school?1.76:1.24),trim,kind,id)
     if((strip||kind==='atelier')&&s.clear(entry,.97)>y+2.67)shelter(s,entry-.97,entry+.97,.921,y+2.56)
   }
 }
 if(kind==='stall'){
   // Die niedrigen Ökonomiegebäude haben querliegende Stallfenster
   // mit Brüstungen und senkrechten Stäben unter den Traufbrettern.
   for(let i=0;i<cols;i++){
     const u=(i+.5)*pitch,w=Math.min(1.46,pitch-.54),y=foot(u)
     if(!free(u,.35)||entry!==undefined&&Math.abs(entry-u)<w/2+1.04)continue
     const top=Math.min(y+2.04,s.clear(u,w/2+.18)-.25)
     if(top-y<1.25)continue
     opening(s,u,top-.337,w,.674,trim,2,'laube',pitch,id+i,false)
     for(const side of [-1,0,1])box(u+w*side*.274,top-.337,.187,.043,.695,.044,steel)
   }
   return true
 }
 if(kind==='tenn'){
   barn(s,id,cols)
   return true
 }
 if(kind==='werk'){
   // Hinter der Tür an Nr. 9a liegen die einzeln modellierten Buchten.
   if(id===502116897&&entry!==undefined)return true
   workshop(s,id,cols,entry,ceiling,trim)
   return true
 }
 const treppe=treppenachse(kind,entry,pitch,cols,rows)
 const served=fittedBalconies(id)?new Map(decks.map(d=>[d,new Set()])):null
 for(let j=0;j<rows;j++){
   const y0=footing+h*j
   // Die Tür steht auf der passenden Platte, auch bei versetzten
   // Balkonen, Laubengängen und mehreren Zugängen auf derselben Höhe.
   const accesses=new Map()
   for(const deck of decks){
     const [,left,right,,levels]=deck
     const y=levels.find(v=>Math.max(0,Math.min(rows-1,Math.round((v-footing)/h)))===j)
     if(y===undefined)continue
     const first=Math.floor((left+right)/(2*pitch))
     if(right-left>13){
       for(let i=first%2;i<cols;i+=2)accesses.set(i,{y,left,right,deck})
     }else accesses.set(first,{y,left,right,deck})
   }
   for(let i=0;i<cols;i++){
     const access=accesses.get(i)
     const garden=kind==='garten'&&j===0
     const slim=kind==='atelier'&&cols>3&&i===(id%cols)
     const stiege=i===treppe&&j>0&&!access
     const w=stiege?Math.min(.878,pitch*.338):slim?.83:Math.min(pitch*(strip?.826:school?.556:garden?.627:.486),strip?3.08:school||garden?1.82:1.39)
     const centre=(i+.5)*pitch
     const u=access?Math.max(access.left+w/2+.20,Math.min(access.right-w/2-.20,centre)):centre
     if(!free(u,.32,.145)||j===0&&entry!==undefined&&Math.abs(u-entry)<w/2+1.04)continue
     const bay=access!==undefined
     // Die breiteste Sturzplatte reicht bis 17 cm über die Glaskante.
     // Unter schrägen Dachrändern darf nur die ganze Öffnung niedriger werden.
     const half=w/2+.174
     // Bei den Terrassentüren auf einem vermessenen Anbau trifft
     // das Lot zuerst die begehbare Platte. Darüber begrenzt die
     // Giebelkontur die Höhe des Türrahmens.
     const onRoof=bay&&fittedBalconies(id)&&access.deck[5]==='dach'
     let limit=onRoof?eave(u,half)-.25:s.clear(u,half)
     // Die nächste Balkonplatte ist eine zweite Obergrenze. Auch
     // die Stürze der Nachbarfenster bleiben unter der Unterseite.
     if(served)for(const [,l,r,,levels,type] of decks){
       if(type==='dach'||u+half<l||u-half>r)continue
       for(const v of levels)if(v>y0+h*.7)limit=Math.min(limit,v-.26)
     }
     const axis=y0+h*(stiege?.556:kind==='halle'?.572:garden?.464:slim?.59:.537)
     const wh=bay?Math.min(2.15,limit-access.y-.297):Math.min(h*(stiege?.429:school?.591:strip?.634:garden?.66:slim?.419:.525),kind==='halle'?4.35:school?2.37:1.886,2*(limit-axis-.182))
     if(wh<.93||bay&&wh<1.97)continue
     const y=bay?access.y+wh*.5+.105:axis
     if(y-wh*.5<Math.max(foot(u),foot(u-half),foot(u+half))+.164)continue
     if(bay&&served)served.get(access.deck).add(access.y)
     opening(s,u,y,w,wh,trim,profile,stiege?'stiege':kind,pitch,id+Math.round(171*f.x+317*f.z)+i*37+j*59,bay)
   }
 }
 for(const deck of decks){
   if(!served)gallery(s,deck,id)
   else{
     const levels=deck[4].filter(y=>served.get(deck).has(y))
     if(levels.length)gallery(s,[...deck.slice(0,4),levels,deck[5]],id)
   }
 }
 if(kind==='stufen')steppedHomes(s,id,rails,furniture,parasol)
 if(districtFronts[id])attic(s,id,ceiling,footing,trim,kind)
 if(!school&&!portal&&!strip&&kind!=='stufen')regenrinne(s,id,s.dach,entry,decks)
 if(districtFronts[id])terraces(s,id,x)
 if(id===9017370&&x===123.13)shelter(s,9.27,18.74,2.68,14.38)
 if(id===1441595&&x===112.55)shelter(s,1.56,9.26,3.77,9.82)
 if(id===1441674&&x===282.55)shelter(s,.18,3.07,1.27,17.59)
 // Sitzgruppe auf dem flachen Ostflügel des Viehmarkts.
 if(id===1441596&&(x===162.45||x===158.12)){
   rails(s,.045,len-.045,13.67,-.16,'eisen',true)
   if(x===162.45){
     furniture(s,2.55,13.67,-2.10)
     plants(s,4.5,13.67,-.44,1.10,47)
   }
 }
 // Schmale Dachterrasse oberhalb der nördlichen Wohnzeile.
 if(id===1441723&&x===340.53){
   rails(s,.22,len-.20,13.41,.06,'eisen',true)
   plants(s,3.04,13.439,-.48,1.34,41)
 }
 if(id===1441584&&x===183.50){
   // Am Westrand steigt das Dach des Nachbartrakts an.
   const y=18.31
   for(let i=0;i<7;i++)box(9.47,y+2.12,-3.28-i*.53,3.79,.107,.092,cream)
   for(const u of [7.66,11.28]){
     box(u,y+2.011,-4.87,.157,.16,3.43,cream)
     for(const d of [-3.31,-6.43])box(u,y+1.01,d,.141,2.04,.147,cream)
   }
   furniture(s,9.47,y,-4.87)
   for(const u of [4.08,11.94])plants(s,u,y,-.53,1.46,id+Math.round(u))
   rails(s,2.61,13.51,y,-.054,'eisen',true)
 }
 return true
}

// Alle bearbeiteten Seiten haben eine eigene Fensterteilung. Unter
// den erhabenen Rahmen daher das allgemeine Raster dieser Wand auslassen.
export function dressQuarter(model,id,faces,mesh){
 if(glasshouses.has(id)||id===502116515){
   // Der niedrige Schuppen Weierhaus 43c hat an den Längsseiten
   // nur 1,5 m Traufhöhe. Das Tor passt ausschliesslich zum Giebel.
   const roofs=model.buildings.find(b=>b.id===id).roofs
   for(const f of faces){
     f.pitch=0
     if(f.len<.76)continue
     const body=facade(model,f,mesh)
     checkFrame(body,roofs)
     if(glasshouses.has(id)){
       const door=greenhouseWall(body,id)
       if(door)setNumber(body,id,...door,false,.207)
     }else if(Math.abs(f.x-1033.85)<.035){
       const door=shedWall(body)
       if(door)setNumber(body,id,...door,false,.218)
     }else barn(body,id,f.len>10?3:1)
   }
   return true
 }
 if(id===502116719){oldGym(model,faces,mesh,entries[id]);return true}
 const choice=scheme[id]
 if(!choice)return false
 // Die schmalen Rücksprünge der Silozellen werden nicht befenstert.
 if(id===9017487)for(const f of faces)f.pitch=0
 const [profile,,trim,items]=choice
 const roofs=model.buildings.find(b=>b.id===id)?.roofs
 for(const item of items){
   const f=faces.find(v=>Math.hypot(v.x-item[0],v.z-item[1])<.035)
   if(!f||f.luzern)continue
   const deck=galleries[id]
   const body=facade(model,f,mesh)
   body.dach=roofs
   if(roofs&&checkRoof(id))checkFrame(body,roofs)
   const decks=deck?.[0]===item[0]?[deck]:(loggias[id]??[]).filter(d=>d[0]===item[0])
   if(!front(body,id,item,profile,trim,decks))continue
   f.pitch=0
   if(deck?.[5]==='terrasse'&&decks.length){
     // Der massive Anbau ist auch am Boden ein Hindernis.
     const [,l,r,d]=deck
     model.ground.block([[l,0],[r,0],[r,d],[l,d]].flatMap(([u,v])=>{
       const [x,,z]=body.p(u,0,v)
       return [x,z]
     }))
   }
 }
 return !!loggias[id]||!!galleries[id]||[1441723,9017370,1441674,1441709,1441731].includes(id)
}
