// Wandfluchten und Eingänge nach swissBUILDINGS3D 3.0 und dem
// Gebäudeadressverzeichnis ©swisstopo. Die Lage der Vorbauten folgt
// SWISSIMAGE 2024, swissSURFACE3D 2023 und den Einzelobjekten der
// amtlichen Vermessung des Kantons Bern. Material, Ausstattung,
// Geschosszahl und Fensterteilung sind für FEHLDRUCK rekonstruiert.
import {facade} from './homes.js'
import {paneMode} from './windowstyles.js'
import {blooms} from './fronts.js'
import {homepoints} from './homepoints.js'

// EGID: Fensterprofil, Putz, Holz/Metall und Fassaden. Je Fassade
// Wandanfang X/Z, Achsen, Geschosse und ggf. eine besondere Bauform.
// Die Wandlänge und Traufe kommen stets aus dem originalen Gebäudenetz.
const scheme={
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
 9017463:[0,0xe5d9c5,0x5e473c,[
   [280.74,12.78,5,3,'schule'],[305.42,-12.04,5,3,'schule'],[300.41,8.27,3,3,'schule'],
   [288.95,-16.62,3,3,'schule'],[283.32,3.54,3,3,'schule'],[283.11,-3.79,1,3,'portal'],
   [285.79,-7.54,1,3,'schule'],[283.87,-.63,1,3,'schule']]],
 502116719:[3,0xd5c7af,0x43535b,[
   [250.34,24.99,3,1,'atelier'],[267.86,21.03,2,1,'halle'],[274.71,23.27,2,1,'halle'],
   [261.68,24.09,2,1,'halle'],[275.35,33.83,3,1,'halle']]],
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
       box(x,y-.312,.51,.134,.205,1.07,edge)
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
 const h=Math.min(s.eave(u,w/2+.13)-y-(publicDoor?.38:.14),publicDoor?2.61:2.30)
 if(h<1.99)return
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
 const strip=kind==='band'||kind==='halle'
 const deep=kind==='schule'||kind==='stein'||kind==='portal'
 const surround=strip?trim:deep?0xbdae91:0xe6d9bb
 box(u,y,.042,w+.226,h+.238,.158,surround)
 box(u,y,.118,w+.069,h+.082,.048,edge)
 box(u,y,.149,w,h,.039,key%9===0?0x63574b:0x385668,paneMode(key,strip?3:profile))
 box(u,y-h/2-.108,.14,w+.293,.098,.325,strip?steel:stone)
 if(strip){
   box(u,y+h*.172,.186,w,.053,.061,trim)
   if(h>3)box(u,y-.16*h,.186,w,.075,.06,trim)
 }else if(deep){
   box(u,y+h/2+.10,.132,w+.34,.109,.292,0xe0cfb2)
   if(kind==='schule')box(u,y+h*.224,.178,w,.063,.056,0xe9e0c8)
 }else if(kind!=='laube'&&!bay){
   const sw=Math.min(.55,(pitch-w-.35)*.46)
   if(sw>.23)for(const side of [-1,1]){
     const shut=key%19===1&&side<0
     const width=shut?w*.5:sw
     const centre=u+side*(shut?w*.25:(w+sw)/2+.123)
     box(centre,y,shut?.219:.067,width,h+.04,.079,trim,35)
   }
   if(key%11===1)plants(s,u,y-h/2-.114,.334,w*.83,key)
 }
 if(bay)box(u,y-.344*h,.18,w,.074,.051,trim)
}

function front(s,id,info,profile,trim,balcony){
 const {box,f,eave,at,free}=s,{len}=f
 const [x,z,cols,rows,kind]=info
 const pitch=len/cols,mid=len/2
 const portal=kind==='portal',strip=kind==='band'||kind==='halle',school=kind==='schule'
 const footing=id===1441718&&balcony?6.42:at(mid,.265)
 const ceiling=Math.min(eave(mid),eave(.18),eave(len-.18))
 if(!Number.isFinite(ceiling)||ceiling-footing<2.14)return false
 const h=Math.min((ceiling-footing)/rows,kind==='halle'?8:school||portal?4.54:3.79)
 const address=entries[id]??homepoints[id]
 let entry
 if(address){
   const dx=address[0]-x,dz=address[1]-z
   const u=dx*f.dx+dz*f.dz
   if(Math.abs(dx*f.dz-dz*f.dx)<1.22&&u>.52&&u<len-.52)entry=Math.max(.96,Math.min(len-.96,u))
 }
 const foot=u=>at(u,.231)
 // Der Sockel folgt in kurzen Segmenten den geneigten Trottoirs.
 for(let i=0;i<Math.ceil(len);i++){
   const w=len/Math.ceil(len),u=(i+.5)*w,y=foot(u)
   if(y<footing+.81&&footing-y<2.20)box(u,y+.148,.037,w+.013,.598,.101,0xa29480,37)
 }
 if(ceiling-footing>2.78){
   box(mid,ceiling-.20,.059,len,.186,.182,strip?steel:stone)
   if(school||portal||kind==='stein'){
     box(mid,footing+h+.016,.068,len,.153,.225,0xae9a7e)
     box(mid,footing+h+.132,.09,len,.083,.257,0xebdcbc)
     for(const side of [-1,1]){
       const u=mid+side*(mid-.155)
       if(free(u,.27))box(u,(footing+ceiling)/2,.053,.316,ceiling-footing,.139,0xc7b697)
     }
   }
 }
 if(entry!==undefined){
   const y=foot(entry)
   if(eave(entry,.80)>y+2.22){
     door(s,entry,y,Math.min(len-1.02,portal||school?1.76:1.24),trim,kind,id)
     if((strip||kind==='atelier')&&ceiling-y>2.70)shelter(s,entry-.97,entry+.97,.921,y+2.56)
   }
 }
 for(let j=0;j<rows;j++){
   const y0=footing+h*j
   const supported=balcony?.[4].find(y=>Math.abs(y-y0)<1.54)
   const owner=balcony?Math.floor((balcony[1]+balcony[2])/(2*pitch)):-1
   for(let i=0;i<cols;i++){
     const u=(i+.5)*pitch
     const w=Math.min(pitch*(strip?.826:school?.556:.486),strip?3.08:school?1.82:1.39)
     if(!free(u,.32,.145)||j===0&&entry!==undefined&&Math.abs(u-entry)<w/2+1.04)continue
     const bay=supported!==undefined&&i===owner
     const wh=bay?2.15:Math.min(h*(school?.591:strip?.634:.525),kind==='halle'?4.35:school?2.37:1.886)
     const y=bay?supported+wh*.5+.105:y0+h*(kind==='halle'?.572:.537)
     if(y-wh*.5<foot(u)+.124||y+wh*.5+.21>eave(u,w/2+.123))continue
     opening(s,u,y,w,wh,trim,profile,kind,pitch,id+Math.round(171*f.x+317*f.z)+i*37+j*59,bay)
   }
 }
 if(balcony)gallery(s,balcony,id)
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
 const choice=scheme[id]
 if(!choice)return false
 const [profile,,trim,items]=choice
 for(const item of items){
   const f=faces.find(v=>Math.hypot(v.x-item[0],v.z-item[1])<.035)
   if(!f)continue
   const deck=galleries[id]
   const body=facade(model,f,mesh)
   const balcony=deck?.[0]===item[0]?deck:null
   if(!front(body,id,item,profile,trim,balcony))continue
   f.pitch=0
   if(balcony?.[5]==='terrasse'){
     // Der massive Anbau ist auch am Boden ein Hindernis.
     const [,l,r,d]=balcony
     model.ground.block([[l,0],[r,0],[r,d],[l,d]].flatMap(([u,v])=>{
       const [x,,z]=body.p(u,0,v)
       return [x,z]
     }))
   }
 }
 return !!galleries[id]||[1441723,9017370,1441674,1441709,1441731].includes(id)
}
