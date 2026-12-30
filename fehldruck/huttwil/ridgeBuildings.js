import {paneMode} from './windowstyles.js'
// Einzelobjekte der amtlichen Vermessung © Kanton Bern und SWISSIMAGE
// 2024, swissSURFACE3D 2023 ©swisstopo. Wandanfang, seitliche Grenzen,
// Tiefe, Geschosshöhen und Geländer. Ausführung und Höhen angenähert.
export const ridgeLoggias={
 // Lochmühleweg. Der schmale Balkon an der Gegenseite von Nr. 16
 // hätte unter der tiefen Traufe keinen ausreichenden Türsturz.
 1441364:[[-1088.40,4.46,7.11,1.23,[-19.36],'holz']],
 1441290:[[-1207.91,.10,2.72,2.99,[-20.36],'eisen']],
 // Wiesenstrasse 8. Die Platte über dem Anbau ist bereits im Dachnetz.
 1441308:[[-1085.78,4.54,8.89,1.75,[-11.11],'dach']],
 // Bei 14 und 18 ist die Südseite nach dem benachbarten Wohnblock
 // und den hellen Vorbauten im Luftbild frei ergänzt.
 1441315:[[-1121.05,.19,4.21,1.29,[-13.57,-10.94],'eisen'],
          [-1121.05,15.27,19.26,1.29,[-13.57,-10.94],'eisen']],
 1441374:[[-1113.09,.26,4.42,1.35,[-17.79,-14.96,-12.07],'eisen'],
          [-1113.09,8.16,12.22,1.35,[-17.79,-14.96,-12.07],'eisen']],
 // Häbernbadstrasse und Rotbachweg
 1441262:[[-1484.37,.14,12.22,6.05,[-28.37],'dach']],
 3071732:[[-1215.28,.10,5.14,2.72,[-20.85],'dach']],
 3071734:[[-1247.72,1.26,5.41,1.18,[-21.04],'eisen']],
 1441287:[[-1233.02,.10,3.06,1.06,[-23.08],'holz']]
}

// Korrigierte Zugänge bei verwinkelten Fassaden und gemeinsamen
// Trennwänden. Eine grössere Distanz gilt nur am jeweiligen Türpunkt.
export const ridgeDoors={
 1441275:[-1167.95,-521.98,4.5],191678350:[-1344.88,-728.51],
 190048438:[-1002.75,41.47],1441308:[-1093.04,-297.82],
 1441311:[-1135.51,-345.07,5.95],190706069:[-1199.01,-77.85,3],
 1441762:[-1367.74,-75.71],190630388:[1599.77,-317.37],
 502116928:[-1370.93,-833,6.1],1441284:[-1244.47,-560.35,4.8],
 1441831:[-1687.9,-92.71,6.6],3071689:[-1965.79,61.95],
 502116235:[-1434.95,33.27],502116448:[-1442.66,217.21,6.2],
 502116327:[-1849.33,-766.74,3.5]
}

const concrete=0xbab6a7, tin=0x7d8581, iron=0x46515a
// Silostrasse 8. An der Nordseite zeichnen sich die runden Silozellen
// vor der vereinfachten Wand ab. Sie stehen auf einem Sockel, mit
// Stahlbändern und einem gemeinsamen Abschluss unter der Dachkante.
export function storageCells(s,cols){
 const {model,f,k,p,box,at}=s
 const pitch=f.len/cols,r=pitch*.496
 const top=Math.min(s.eave(.15),s.eave(f.len-.15))-.29
 for(let i=0;i<cols;i++){
   const u=(i+.5)*pitch,low=at(u,r)-.57
   const drum=(y,radius,h,tone)=>k.cyl(...p(u,y,-.19),radius*2,h,radius*2,tone)
   drum((top+low)/2,r,top-low,i%3===0?0xbab5a3:0xc7c0ac)
   drum(low+.88,r+.08,1.76,0x969388)
   for(const dy of [.17,4.1,10.4,16.7,23.0,29.3]){
     if(top-dy>low+1.76)drum(top-dy,r+.036,dy<1?.31:.092,tin)
   }
   const arc=[]
   for(let j=0;j<=10;j++){
     const t=j*Math.PI/10
     const [x,,z]=p(u+Math.cos(t)*r,0,Math.sin(t)*r-.19)
     arc.push(x,z)
   }
   model.ground.block(arc)
 }
 box(f.len/2,top-.31,.56,f.len,.559,1.43,concrete)
 box(f.len/2,top-.55,.58,f.len+.018,.107,1.5,tin)
}

// Die Silowände erhalten Stege und Lüftungsgitter, Fenster an den
// Bedienebenen und eine Steigleitung. Die Zellenschächte bleiben blind.
export function towerWall(s,id,cols,opening){
 const {f,box,at,free}=s
 const width=f.len,step=width/cols
 for(let i=0;i<cols;i++){
   const u=step*(i+.5),ground=at(u,.3),high=s.eave(u,step*.44)-.39
   if(!Number.isFinite(high)||high<ground+3.1||!free(u,.29))continue
   box(u,(ground+high)/2,.032,step-.062,high-ground,.106,i%3===2?0xbfb8a6:0xc6c0b1)
   box(u-step*.47,(ground+high)/2,.071,.21,high-ground,.169,concrete)
   for(const y of [ground+2.42,high-4.59,high-.37]){
     box(u,y,.126,step+.03,.183,.255,tin)
   }
   const limit=s.clear(u,1.13)
   if(high-.9<limit&&step>2.8){
     if((i+cols)%3!==0){
       opening(s,u,high-2.32,1.58,1.49,iron,3,'halle',step,id+i,false)
     }else{
       box(u,high-2.32,.133,1.4,1.84,.145,iron)
       for(let j=0;j<9;j++)box(u,high-3.04+.18*j,.234,1.32,.08,.096,tin)
     }
   }
   if(i===cols-1&&step>3){
     box(u+step*.378,(ground+high)/2,.224,.167,high-ground,.166,tin)
     for(let y=ground+1;y<high;y+=4.2)box(u+step*.378,y,.193,.232,.077,.315,iron)
   }
 }
}

// Lange Lagerhallen. Gliederung im Stützenraster mit abgesetzter
// Sockelzone, Abläufen und Oberlichtern. Tore nur vor einer freien
// befestigten Fläche, damit die Zufahrt nicht in einer Böschung endet.
export function depot(s,id,cols,trim,opening){
 const {f,box,at,free,model,p}=s
 const step=f.len/cols,shade=id===9017489?0xc6bba3:0xc2c4bf
 let gates=0
 for(let i=0;i<cols;i++){
   const u=step*(i+.5),base=at(u,.21)
   const high=s.clear(u,step*.487)-.09
   if(high-base<1.34||!Number.isFinite(high)||!free(u,.29))continue
   const span=high-base
   box(u,(high+base)/2,.044,step-.058,span,.112,i%4===3?0xb4b5ae:shade)
   box(u,(high+base)/2,.101,step-.226,.123,.092,tin)
   box(u-step/2+.088,(high+base)/2,.08,.157,span,.215,trim)
   box(u,base+.417,.084,step-.111,.921,.17,concrete)
   box(u,high-.21,.117,step,.325,.221,trim)
   if(i%4===0)box(u+step/2-.166,(high+base)/2,.202,.142,span,.162,tin)
   const w=Math.min(step-.82,4.48)
   const drive=du=>{
     const [x,,z]=p(u+du,0,3.2)
     return free(u+du,2.24,1.12)&&Math.abs(at(u+du,.36)-base)<.25&&
       ['road','paved','parking','yard'].includes(model.ways.cover(x,z))
   }
   if(gates<2&&i%3===1&&span>4.14&&[-.47*w,0,.47*w].every(drive)){
     const h=Math.min(4.56,span-.61)
     box(u,base+h/2,.139,w+.37,h+.204,.241,iron)
     box(u,base+h/2,.283,w,h,.108,0xa8b2b1,35)
     for(let j=-1;j<=1;j++)box(u+w*.292*j,base+h*.67,.357,w*.258,.664,.06,0x476674,34)
     box(u,base+.027,.232,w+.46,.14,.59,tin)
     box(u,base+h+.181,.411,w+.59,.156,.88,trim)
     gates++
   }else if(i%3!==1&&span>3.12){
     const win=Math.min(1.81,span*.214)
     opening(s,u,high-.75-win/2,Math.min(step-.99,4.88),win,trim,3,'halle',step,id+i*307,false)
   }
 }
}

// Wiesenstrasse 18a. Der schmale, im Luftbild erkennbare Garagenriegel
// öffnet sich zum asphaltierten Hof des Wohnhauses. Die fünf Schwingtore
// bleiben unter dem nur gut zwei Meter hohen Flachdach.
export function garageRow(s,cols){
 const {box,f,at}=s
 const pitch=f.len/cols
 let door
 for(let i=0;i<cols;i++){
   const u=(i+.5)*pitch,base=at(u,.24),w=pitch-.403
   const h=Math.min(2.14,s.clear(u,pitch*.496)-base-.081)
   if(h<1.77)continue
   box(u,base+h/2,.047,w+.16,h+.116,.125,iron)
   box(u,base+h/2,.131,w,h,.068,i===3?0x889490:0xa4aea7,35)
   if(i!==0&&i!==3)for(const offset of [-.55,0,.55]){
     box(u+offset,base+h-.407,.181,.497,.245,.074,iron)
     box(u+offset,base+h-.407,.217,.417,.18,.033,0x44606a,paneMode(71*i+offset*20,3))
   }
   box(u,base+.956,.188,.204,.045,.076,iron)
   box(u,base+.901,.162,.082,.084,.057,tin)
   box(u,base+.015,.084,w+.14,.114,.328,tin)
   // Schild 18a mittig auf dem Pfeiler. setNumber ergänzt auf
   // beiden Seiten 17,1 cm Abstand und eine halbe Tafelbreite.
   if(i===Math.floor(cols/2))door=[u,base,pitch-2*.171-.34]
 }
 return door
}
