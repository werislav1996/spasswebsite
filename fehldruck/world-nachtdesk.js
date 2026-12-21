import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {anschrift,beleg,tischlicht,ordner} from './world-arbeitsplatz.js'
const P=Math.PI,R=P/2,gold=0xedb84e,see=0x174a52

export function nachtdesk(k,moving){
 const {stamp,box,halo,cyl,poster,wire,flat,shade,begin,end}=k
 const lieferschein=beleg(k,'TOUR 17',['04.47   LOGE','04.55   RAMPE 02','05.00   KIOSK','FAHRERIN    DIANA'],'2. Bogen!')
 const korrektur=beleg(k,'NACHTDESK',['Seite 1   /   04.47','Martin stirbt um fünf','Zeile 3 streichen','Rückruf bei Lara'],'lebt noch!')
 // Das Nummernschild an der Wand verweist auf den roten Durchschlag am Tisch.
 const fahrer=stamp('Fahrerliste',1.29,(c,w,h,css)=>{
  c.fillStyle=css(paper);c.fillRect(0,0,w,h)
  c.fillStyle=css(ox);c.fillRect(0,0,w,29);c.fillStyle=css(white)
  c.font='900 22px Block, Arial';c.fillText('FAHRERLISTE',9,23,w-18)
  c.fillStyle=css(black);c.font='bold 13px Arial'
  for(const [i,text] of ['08     ALTSTETTEN   04.25','12     OERLIKON       04.40','17     DIANA             04.55','24     WIEDIKON       05.10'].entries()){
   c.fillText(text,9,48+i*20,w-15);c.fillRect(7,53+i*20,w-14,1)
  }
  c.strokeStyle=css(red);c.lineWidth=3;c.beginPath();c.ellipse(.49*w,84,w*.454,12,-.025,0,P*2);c.stroke()
  c.font='italic bold 15px Georgia';c.fillStyle=css(red);c.fillText('Zur Luke 02!',11,134,w-22)
 },141)
 poster(fahrer,5.226,1.94,55.14,2.36,1.83,R,-.013)
 for(const s of [-1,1])box(5.251,2.785,55.14+s*1.09,.039,.101,.083,black)
 // Auf dem Schlüsselbrett neben der Loge fehlt der Schlüssel für Dianas Tour.
 for(const i of [0,1,3,4]){
  const z=49.61+i*.193
  halo(6.085,1.449,z,.101,.123,.091,gold,0,0,R)
  wire(6.085,1.406,z,6.085,1.231,z,.026,gold)
  box(6.085,1.251,z+.02,.027,.039,.079,gold)
 }
 box(6.029,1.346,49.996,.022,.15,.123,red)
 anschrift(k,'17',6.045,1.347,49.996,.109,.102,R)
 poster(lieferschein,6.773,.955,55.22,.605,.768,1.35,0,-R)
 tischlicht(k,6.2,.94,56.31,see)
 // Der Reifenabdruck folgt der Zufahrt zur Rampe. Unterbrechungen an den Fugen lassen
 // die Fahrspur aus beiden Richtungen lesbar, ohne einen zweiten Wegweiser zu setzen.
 for(const s of [-1,1]){
  for(let i=0;i<27;i++){
   const z=65.2-i*1.12,weg=Math.min(1,i/12),x=22.9+s*.991+2.1*weg*weg*(3-2*weg)
   flat(x,.025,z,.235,.95,i%9===0?slate:charcoal,17,-.151*(1-weg))
   for(let j=0;j<3;j++)flat(x+s*.098,.027,z+j*.211-.217,.144,.033,black,0,.37*s)
  }
  for(const x of [20.1,26.9])for(let j=0;j<7;j++)flat(x+s*.17,.017,32.6+j*.44,.291,.162,j===2?slate:gold,11)
 }
 // In der Rotation stehen die Einstellschlüssel beim Rollenwagen, abseits der Kranachse.
 box(15.47,1.97,31.722,4.13,1.56,.066,see,7)
 anschrift(k,'WARTUNG   /   ROLLE 01',15.47,2.527,31.671,3.91,.326,P,black,gold)
 for(let i=0;i<7;i++){
  const x=14.01+i*.467
  halo(x,2.08,31.652,.156+i*.013,.18+i*.014,.18,steel)
  box(x,1.747,31.65,.069,.531,.051,i===4?red:light)
  box(x,1.473,31.641,.184,.096,.068,charcoal)
 }
 for(const [x,z] of [[7,26],[42,8],[54,11]]){
  const a=x===7?.71:.0
  flat(x, .024,z+1.5,2.91,.151,gold,11,a)
 }
 for(const [x,z,span] of [[26,13.1,21],[47.2,24.5,25.3]]){
  const X=x-span*.5+.52
  for(const i of [-1,1])box(x,7.758,z+i*.713,span+.9,.17,.152,charcoal)
  box(X,7.491,z,.411,.23,1.772,gold,11)
  wire(X,7.44,z,X,5.269,z,.041,black)
  halo(X,5.042,z,.413,.429,.427,gold)
 }
 // Drei verschiedene Tätigkeiten sind vom Steg her zu lesen.
 for(const [x,z,text,c] of [[75.9,20.86,'NACHTDESK',red],[70,24.6,'BILD',see],[76,27,'KORREKTORAT',ox]]){
  const a=x===70?-R:P
  box(x,7.588,z, x===70?.1:2.9,.47,x===70?2.24:.1,c)
  for(const j of [-1,1])wire(x+(x===70?0:j*1.181),7.77,z+(x===70?j*.895:0),x+(x===70?0:j*1.181),9.85,z+(x===70?j*.895:0),.023,black)
  for(const j of [-1,1])anschrift(k,text,x+(x===70?j*.056:0),7.593,z+(x===70?0:j*.056),x===70?2.19:2.83,.446,x===70?j*R:j<0?a:0,white,c)
 }
 const farben=[red,gold,see,black]
 for(let i=0;i<4;i++){
  box(73.491,5.542+i*.112,15.801,.289,.072,.053,farben[i])
  flat(84.29+i*.118,5.942,26.46,.098,.109,farben[i])
 }
 for(const [x,y,z,a] of [[72.961,6.135,15.423,.28],[76.89,5.91,26.98,-.077],[85.831,5.939,26.23,.051]]){
  poster(korrektur,x,y,z,.451,.602,a,0,-R)
 }
 const negativ=stamp('Bildstreifen',.44,(c,w,h,f)=>{
  c.fillStyle=f(black);c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
   const v=7+i*36
   c.fillStyle=f(i===1?ox:steel);c.fillRect(8,v,w-16,31)
   c.fillStyle=f(light);c.beginPath();c.arc(w*.47,v+11,7,0,7);c.fill()
   c.fillStyle=f(charcoal);c.fillRect(w*.36,v+17,w*.21,14)
   for(let j=0;j<4;j++)for(const x of [3,w-6])c.fillRect(x,v+8*j,3,4)
  }
 },154)
 for(const [x,z] of [[70.44,23.7],[84.19,25.92]]){
  poster(negativ,x,5.945,z,.321,.728,.074,0,-R)
  halo(x,6.003,z-.094,.312,.312,.358,black,0,R)
  wire(x+.12,6.012,z-.096,x+.354,6.009,z-.17,.052,slate)
 }
 tischlicht(k,77.04,5.89,21.23)
 ordner(k,74.41,5.89,27,5)
 // Hinter der Teeküche läuft die Rückfrage der Spätschicht zusammen.
 box(75.02,6.97,4.249,3.15,1.44,.063,see)
 anschrift(k,'RÜCKRUF   /   LARA',75.02,7.382,4.287,2.99,.319,0,white,see)
 poster(korrektur,74.2,6.756,4.29,.531,.675,0,-.085)
 poster(lieferschein,75.061,6.742,4.29,.54,.688,0,.075)
 for(let i=0;i<3;i++)box(75.98,6.906-i*.144,4.291,.78,.045,.013,white)
 // Der leere Platz 09 im Archiv und die Mappe auf dem Tisch gehören zusammen.
 for(const [x,text] of [[86,'06 – 08'],[93,'09 – 12'],[97.4,'13 – 16']]){
  anschrift(k,text,x,6.65,x===86?9.704:9.815,.885,.256,0,white,ox)
 }
 box(92.495,6.395,7.87,.053,.343,.711,black)
 anschrift(k,'09  →  LABOR',92.465,6.405,7.87,.682,.16,-R,white,ox)
 box(92.16,5.919,28.33,.68,.057,.79,ox)
 anschrift(k,'09',92.16,5.951,28.33,.39,.26,0,white,ox,-R)
 // Der Versand führt die Nummer vom Durchschlag bis zur letzten Übergabe.
 for(const [x,z,w] of [[69,60,3.7],[76,57,4],[86,62,5]]){
  for(const i of [-1,1])flat(x+w*.54*i,.025,z,.106,3.61,gold,11)
  flat(x,.025,z-1.78,w+.15,.1,gold)
  shade(x,0,z,w+.43,3.28)
 }
 poster(lieferschein,84.21,.945,57,.614,.781,-.1,0,-R)
 anschrift(k,'TOUR 17   /   LUKE 02',82.4,4.9,65.757,5.26,.476,P,white,ox)
 const spur=begin()
 for(let i=0;i<6;i++){
  const x=81.82-i*2
  flat(x,.037,52.37,.41,.096,petrol,12,.63)
  flat(x,.037,52.61,.41,.096,petrol,12,-.63)
 }
 end()
 moving.push(s=>spur.visible=!!s.flags.started)
 // Spindtür und Stempelkarte am Nebenausgang. Das Sichtfenster der Kamera bleibt frei.
 for(const [z,text] of [[49,'DRUCKWERK 02'],[57.61,'AB 05.00'],[62.64,'LOHN  /  17']]){
  anschrift(k,text,104.134,2.76,z,1.95,.27,R,paper,see)
 }
 for(const [x,y,z] of [[108.4,.94,47.01],[110,.82,58.12],[110.41,.92,64.36]]){
  poster(lieferschein,x,y+.013,z,.459,.586,.17,0,-R)
 }
}
