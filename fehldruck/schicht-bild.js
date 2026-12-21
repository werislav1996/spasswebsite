// Lokale Originalgrafiken teilen sich den Satzspiegel der jeweiligen Karte.
// Der Fahrplan zeigt dieselbe Verzweigung wie die begehbare Halle.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gold=0xe9b953,blue=0x164c76,wood=0x7d4530,green=0x1b4b42,cream=0xecd8ac
function motiv(k,name,x,y,z,w,h,a=0,tilt=0){
 const uv=k.stamp('druck/'+name,w/h,(c,W,H,css)=>{
  c.scale(W/360,H/208)
  const rect=(x,y,w,h,f)=>{c.fillStyle=css(f);c.fillRect(x,y,w,h)}
  const linie=(f,d,...punkte)=>{
   c.beginPath()
   for(const [x,y] of punkte)c.lineTo(x,y)
   c.lineWidth=d;c.strokeStyle=css(f);c.stroke()
  }
  const kreis=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,2*P);c.fillStyle=css(f);c.fill()}
  const text=(t,x,y,size,f=black)=>{c.font='bold '+size+'px "Arial Narrow", Arial';c.fillStyle=css(f);c.fillText(t,x,y,342-x)}
  const raster=(x,y,w,h,f)=>{for(let j=0;j<h;j+=6)for(let i=j%12?0:3;i<w;i+=6)kreis(x+i,y+j,1.4,f)}
  rect(0,0,360,208,paper)
  if(name==='HB'){
   rect(0,0,360,48,blue);text('ZÜRICH HB   /   GEPÄCK',17,35,30,white)
   for(const y of [74,89,154,169])rect(34,y,292,3,steel)
   rect(164,62,27,124,blue)
   linie(red,9,[31,181],[70,181],[70,123],[284,123],[284,82],[328,82])
   for(const [X,Y] of [[70,181],[176,123],[284,82]]){kreis(X,Y,12,black);kreis(X,Y,6,white)}
   text('WEST',13,161,18);text('GALERIE',78,110,18);text('GLEIS 2',207,64,19)
   text('Ausgabe →',225,197,22,blue)
  }else if(name==='see'){
   rect(0,0,360,208,0x296b78);kreis(257,91,62,gold)
   for(const [p,q,col] of [[0,61,green],[128,96,0x133244],[266,104,blue]]){
    c.beginPath();c.moveTo(p-90,160);c.lineTo(p+28,q);c.lineTo(p+150,160);c.fillStyle=css(col);c.fill()
   }
   rect(0,143,360,65,0x90bdbb)
   for(let i=0;i<9;i++)rect(231+(i*11)%26,146+i*7,46-i*4,3,paper)
   rect(75,109,5,64,black);linie(paper,6,[71,116],[40,155],[71,155],[71,122])
   linie(black,9,[32,163],[41,173],[102,173],[117,162])
   text('AU  LAC',13,38,32,paper);text('U T O Q U A I',14,60,15,paper)
  }else if(name==='netz'){
   rect(0,0,360,208,0x16394a);text('SEEWASSERWERK',16,36,29,white)
   rect(14,48,329,2,light)
   for(const [Y,kode,farbe] of [[85,'A',petrol],[152,'B',gold]]){
    text(kode,12,Y+11,24,farbe);linie(farbe,6,[48,Y],[284,Y],[284,117],[328,117])
    for(const X of [92,218]){kreis(X,Y,19,farbe);kreis(X,Y,12,black);rect(X-7,Y-2,14,4,white)}
   }
   text('SEEFASSUNG   /   1937',15,197,17,paper)
   text('04',299,106,27,white);linie(red,5,[157,143],[171,161],[180,139],[192,161])
  }else if(name==='karte'){
   rect(0,0,360,208,cream)
   for(let n=0;n<14;n++)rect(n*27,0,1,208,steel)
   for(let n=0;n<9;n++)rect(0,n*26,360,1,steel)
   linie(blue,54,[10,201],[88,145],[185,126],[259,71],[341,20])
   linie(red,5,[17,182],[82,142],[181,133],[275,56],[315,58])
   for(const [X,Y] of [[82,142],[181,133],[275,56]]){kreis(X,Y,7,paper);kreis(X,Y,4,red)}
   text('KAI  3',10,36,24);text('TIEFENBRUNNEN',163,182,20)
   kreis(50,78,20,black);kreis(50,78,18,cream);linie(black,2,[24,78],[76,78]);linie(red,5,[50,48],[50,106])
  }else if(name==='noten'){
   for(const dx of [0,181]){
    rect(dx+177,0,3,208,slate);text(dx?'II':'Lento',dx+15,29,20)
    for(let s=0;s<3;s++){
     for(let j=0;j<5;j++)rect(dx+11,48+s*54+j*6,155,1.5,black)
     for(let j=0;j<7;j++){
      const X=dx+20+j*22,Y=52+s*54+((j*j+s*7+dx)%9)*3
      kreis(X,Y,4.3,black);rect(X+3,Y-17,1.7,17,black)
     }
    }
   }
   linie(red,4,[247,87],[309,96],[323,84])
  }else if(name==='familie'){
   rect(0,0,360,208,0x975437);kreis(290,62,55,gold);raster(4,6,153,76,cream)
   for(const [X,Y,Haar,Haut,Kleid] of [[71,85,black,cream,green],[248,74,slate,cream,blue],[152,119,wood,paper,ox]]){
    kreis(X,Y+119,83,Kleid);kreis(X,Y-9,45,Haar);kreis(X,Y+4,39,Haut)
    rect(X-24,Y-2,9,4,black);rect(X+14,Y-2,9,4,black)
    linie(black,3,[X-12,Y+18],[X+4,Y+22],[X+17,Y+15])
    linie(white,7,[X-17,Y+46],[X,Y+63],[X+15,Y+46])
   }
   rect(0,177,360,31,black);text('ZÜRICH  •  SOMMER 1968',16,200,21,cream)
  }else{
   text('MORGENROT',12,38,38);rect(12,45,336,4,black)
   text('DER VERLAG BLEIBT IN DER FAMILIE',12,73,19)
   raster(12,84,105,97,slate)
   for(const x of [128,236])for(let i=0;i<11;i++)rect(x,85+i*10,i%4?96:73,4,black)
   linie(red,5,[177,72],[323,56],[341,67],[329,74],[200,71])
   linie(red,4,[281,126],[308,141],[335,105])
  }
 },178)
 k.poster(uv,x,y,z,w,h,a,0,tilt)
}
function tasche(k,x,y,z,c){
 k.box(x,y+.34,z,.83,.66,.43,c,14)
 for(const j of [-1,1])k.box(x+.24*j,y+.34,z,.06,.68,.45,black)
 k.box(x,y+.71,z,.31,.11,.083,black)
 k.box(x+.124,y+.49,z+.223,.16,.14,.016,cream)
}
function fuehrung(k,x,y,z,w,farbe){
 k.box(x,y,z,w,.18,.48,charcoal)
 k.box(x,y-.099,z,w-.15,.032,.37,farbe,12)
}
function messuhr(k,x,y,z,d){
 k.cyl(x,y,z,d,.095,d,black,0,R)
 k.cyl(x,y,z+.056,d*.86,.061,d*.86,cream,12,R)
 for(let i=-3;i<=3;i++){
  const a=i*.59
  k.box(x+d*.33*Math.sin(a),y+d*.33*Math.cos(a),z+.099,d*.044,d*.13,.027,i===3?red:black,0,0,0,-a)
 }
 k.wire(x,y,z+.12,x+d*.21,y+d*.18,z+.12,d*.041,red,'beam')
}
function lamelle(k,x,y,z,n,w,c){
 for(let i=0;i<n;i++)k.box(x,y+i*.103,z,w,.053,.07,c,6)
}
function bord(k,x,y,z,w,h,d,c){
 k.box(x,y+h*.5,z,w,h,d,c,14)
 k.box(x,y+h-.033,z,w+.019,.097,d+.039,black)
 k.box(x,y+.062,z,w+.017,.125,d+.027,charcoal)
}
export function moebel(k,b,moving,m){
 const {x,y,z,w,h,d,kind,ausbau:a}=b,unten=y-h/2,oben=y+h/2
 const {box,sign,cyl,wire,shade,begin,end,ell,halo}=k
 if(kind==='desk'&&m.id==='bahnhof'){
  bord(k,x,unten,z,w,h,d,blue)
  box(x-.69,.98,z,1.96,.14,1.37,steel)
  for(let j=-4;j<=4;j++)cyl(x-.68+.185*j,1.07,z,.142,1.17,.142,slate,6,R)
  tasche(k,x-.61,1.14,z,wood)
  box(x+.81,1.26,z-.48,.14,.81,.13,steel)
  messuhr(k,x+.81,1.74,z-.48,.98)
  box(x+1.42,1.04,z+.12,.56,.26,.56,charcoal)
  for(let j=0;j<5;j++)box(x+1.45,1.18+j*.017,z+.14,.27,.017,.36,paper,0,0,j*.11)
  sign('GEPÄCKWAAGE',x,.59,z+d/2+.013,3.44,.31,0,white,blue)
  sign('17 kg',x+.9,1.11,z+.71,.64,.21,0,paper,black)
  return true
 }
 if(kind==='desk'&&m.id==='zug'){
  bord(k,x,unten,z,w,h,d,green)
  for(let i=-2;i<=2;i++){
   box(x+i*.66,1.07,z,.58,.3,1.14,[cream,wood,blue,cream,light][i+2],14)
   box(x+i*.66,1.08,z,.057,.33,1.16,red)
  }
  sign('ZÜRICH    /    NACHTPOST',x,.57,z+d*.5+.021,3.33,.27,0,black,gold)
  return true
 }
 if(kind==='shelf'&&m.id==='villa'){
  bord(k,x,unten,z,w,h,d,wood)
  for(const j of [-1,1]){
   const Z=z+j*(d/2+.022)
   for(let i=0;i<4;i++){
    const Y=unten+.19+i*.577
    box(x,Y+.26,Z,w-.23,.53,.041,black)
    for(let n=0;n<22;n++){
     const X=x+(n-10.5)*.307,H=.3+(i*7+n*5+x)%6*.036
     if(x===23&&i===2&&n===10)continue
     box(X,Y+H/2,Z+j*.031,.286,H,.088,[green,ox,cream,blue,wood][(n+i+x)%5])
     box(X,Y+H*.77,Z+j*.08,.23,.031,.012,gold)
    }
   }
   sign(x===42?'DRUCKFARBEN':x===36||x===55?'SETZEREI':'ERSTAUSGABEN',x,oben-.12,Z+j*.11,2.16,.21,j>0?0:P,gold,green)
  }
  return true
 }
 if(kind==='shelf'&&m.id==='zug'){
  box(x,y,z,w,h,d,slate,6)
  const j=x<6?1:-1,X=x+j*(w/2+.033)
  for(let n=0;n<4;n++){
   const Z=z+(n-1.5)*.98
   for(let l=0;l<4;l++){
    box(X,.4+.58*l,Z,.073,.54,.91,(n+l)%3?wood:cream,14)
    box(X+j*.047,.43+.58*l,Z,.035,.17,.39,paper)
   }
  }
  for(const off of [-1.34,1.34])box(X+j*.07,y,z+off,.09,h,.12,gold,11)
  return true
 }
 if(kind==='kopfteil'){box(x,y,z,w,h,d,wood,14);return true}
 if(kind==='wandfliesen'||kind==='schiffwand'){
  const nass=kind==='wandfliesen'
  box(x,y,z,w,h,d,nass?0xc3cfbc:cream,nass?3:6)
  if(h>1){
   box(x,unten+.24,z,w+.023,.48,d+.023,nass?petrol:blue)
   box(x,unten+1.37,z,w+.025,.11,d+.025,nass?green:red)
  }
  return true
 }
 if(['seefenster','zugglas','brueckenfenster'].includes(kind)){
  const breit=w>d,L=breit?w:d
  box(x,y,z,w,h,d,0x72989f,8)
  const n=Math.ceil(L/(kind==='brueckenfenster'?2.4:3.5))
  for(let i=0;i<=n;i++){
   const u=(i/n-.5)*L
   box(x+(breit?u:0),y,z+(breit?0:u),.23,h,.23,charcoal)
  }
  for(const H of [unten+.055,oben-.055])box(x,H,z,w+.058,.11,d+.058,kind==='seefenster'?wood:slate)
  return true
 }
 if(!a)return false
 const wagen=b.nachlauf?begin(x,unten,z):null
 shade(x,unten,z,w+.5,d+.58)
 switch(a){
 case 'abholschein':
  bord(k,x,unten,z,w,h,d,blue)
  for(const j of [-1,0,1]){
   box(x+j*.87,oben+.08,z,.66,.16,.53,steel)
   box(x+j*.87,oben+.165,z,.59,.021,.49,paper)
   box(x+j*.87,oben+.18,z-.12,.54,.012,.083,j===0?red:blue)
  }
  sign('ABHOLSCHEINE',x,y,z+d*.5+.013,2.87,.32,0,white,blue)
  break
 case 'abholung':
  bord(k,x,unten,z,w,h,d,blue)
  for(const j of [-1,0,1])tasche(k,x+j*1.1,oben,z,j===0?green:wood)
  sign('AUSGABE   /   2',x,y,z+d*.5+.016,w-.17,.46,0,white,blue)
  break
 case 'prellbock':
  box(x,y,z,w,h,d,charcoal,6)
  box(x,y+.13,z+.28,w,.3,.037,gold,11)
  for(const j of [-1,1])cyl(x+.86*j,y,z-.35,.53,.32,.53,black,0,R)
  break
 case 'reception':
  bord(k,x,unten,z,w,h,d,wood)
  for(let i=-8;i<=8;i++)box(x+i*.419,.56,z+.61,.06,.95,.05,gold)
  sign('R É C E P T I O N',x,.69,z+.65,4.23,.41,0,cream,green)
  for(const j of [-1,1]){
   box(x+j*.49,1.16,z,.92,.055,.65,cream,0,0,j*.084)
   for(let i=0;i<6;i++)box(x+.49*j,1.192,z-.22+i*.073,.69,.009,.019,slate)
  }
  cyl(x-1.88,1.19,z,.39,.105,.39,black);ell(x-1.88,1.27,z,.38,.28,.38,gold);cyl(x-1.88,1.43,z,.079,.11,.079,black)
  box(x+2.36,1.23,z,.75,.22,.43,black);box(x+2.36,1.39,z,.94,.15,.16,green)
  break
 case 'koffernische':
  bord(k,x,unten,z,w,h,d,wood)
  tasche(k,x-.45,oben,z,green);tasche(k,x+.45,oben,z,ox)
  sign('DÉPÔT',x,.94,z+.56,1.5,.31,0,cream,wood)
  break
 case 'schrank':case 'garderobe':{
  bord(k,x,unten,z,w,h,d,wood)
  const j=a==='schrank'?-1:1,Z=z+j*(d/2+.013)
  box(x,y,Z,w-.25,h-.39,.043,charcoal)
  if(j<0){
   for(let n=0;n<4;n++){
    const Y=unten+.23+n*.49
    box(x,Y,Z+j*.028,w-.21,.08,.16,wood)
    for(const u of [-1,0,1])for(let o=0;o<(u===0&&n===2?1:3);o++)
     box(x+.83*u,Y+.10+o*.117,Z+j*.043,.79,.112,.137,o===2&&n===1?light:paper)
   }
   sign('LINGE',x,oben-.15,Z-.064,1.05,.22,P,cream,green)
  }else{
   box(x,oben-.45,Z+.057,w-.34,.051,.051,gold)
   box(x-.44,y-.04,Z+.072,.73,1.35,.061,blue)
   box(x+.42,y,Z+.08,.88,h-.19,.09,wood,14)
  }
  break
 }
 case 'service':
  box(x,y,z,w-.14,h-.25,d-.14,slate)
  for(const u of [-1,1])for(const v of [-1,1])cyl(x+u*.64,unten+.1,z+v*.48,.21,.112,.21,black,0,R)
  for(const H of [unten+.24,oben-.12])box(x,H,z,w,.11,d,steel)
  for(let i=0;i<4;i++)box(x-.32,oben-.021+i*.077,z,.78,.075,.71,white)
  for(const j of [0,1])cyl(x+.26+j*.31,oben+.13,z,.23,.38,.23,j?petrol:gold)
  sign('107',x,y,z-d/2-.02,.8,.37,P,paper,ox)
  break
 case 'lavabo':
  bord(k,x,unten,z,w,h,d,cream)
  ell(x,oben+.07,z,1.16,.21,.64,white)
  box(x,oben+.31,z+.29,.051,.49,.051,steel)
  box(x,oben+.54,z+.15,.051,.054,.32,steel)
  box(x,oben+1.13,z+.49,2.4,1.19,.03,0x749493,9)
  break
 case 'generator':
  box(x,y,z,w,h,d,green,6)
  for(const j of [-1,1]){
   lamelle(k,x-.74,y-.53,z+j*1.21,10,1.74,black)
   sign('NETZ  II',x+.96,y+.35,z+j*1.221,1.19,.33,j>0?0:P,black,gold)
  }
  messuhr(k,x+.94,y-.21,z+1.21,.57)
  for(const j of [-1,1])wire(x+j*.72,oben,z,x+j*.72,10.15,z,.16,slate)
  break
 case 'bandfach':case 'satzkasten':
  bord(k,x,unten,z,w,h,d,a==='bandfach'?blue:wood)
  for(let n=0;n<5;n++)for(let l=0;l<4;l++){
   const X=x+(l-1.5)*w*.235,Y=unten+h*(.15+n*.169),Z=z-d*.5-.012
   box(X,Y,Z,w*.22,h*.157,.08,slate)
   box(X,Y,Z-.05,w*.098,h*.061,.024,paper)
  }
  sign(a==='bandfach'?'BANDARCHIV    01–03':'GARAMOND    12 PT',x,oben-.083,z-d/2-.08,2.56,.143,P,paper,black)
  break
 case 'sortiernetz':case 'postsack':{
  const j=x<6?1:-1,X=x+j*w*.5
  box(x,y,z,w,h,d,wood,14)
  for(let i=0;i<6;i++){
   const Z=z+(i-2.5)*d/6
   box(X,y,Z,.046,h-.22,d/6-.062,i%2?cream:light)
   box(X+j*.039,y+.19,Z,.046,.19,d/8,paper)
  }
  box(X+.076*j,y,z,.058,h,d,black,10)
  for(const q of [-1,1])box(X+j*.09,y,z+q*d*.38,.052,h,.12,red)
  break
 }
 case 'sicherung':
  bord(k,x,unten,z,w,h,d,green)
  for(const j of [-1,0,1])messuhr(k,x+j*.78,y+.26,z+.74,.5)
  break
 case 'bank':case 'sessel':
  box(x,unten+.31,z,w,.62,d,wood,14)
  box(x,unten+.61,z,w,.18,d,green)
  if(a==='bank')box(x-w*.39,y,z,.24,h,d,blue)
  else{
   box(x,y,z-d*.41,w,h,.31,green)
   for(const j of [-1,1])box(x+j*w*.43,unten+.69,z,.2,.44,d,green)
  }
  break
 case 'karte':case 'peilung':case 'kombuese':
  bord(k,x,unten,z,w,h,d,a==='karte'?wood:slate)
  if(a==='karte')motiv(k,'karte',x,oben+.019,z,w-.24,d-.14,0,-R)
  else if(a==='peilung'){
   box(x,oben+.52,z+.49,1.96,1.04,.2,charcoal)
   for(const radius of [.92,.64,.28])halo(x,oben+.51,z+.37,radius,radius,.09,petrol,12,0,P)
   wire(x,oben+.51,z+.35,x-.34,oben+.78,z+.35,.034,gold)
  }else for(const j of [-1,1])cyl(x+j*.81,oben+.16,z,.31,.32,.31,paper)
  break
 case 'loge':case 'herd':case 'kueche':case 'notenbank':
  bord(k,x,unten,z,w,h,d,a==='herd'?steel:wood)
  if(a==='herd')for(const j of [-1,1]){
   cyl(x+.72*j,oben+.06,z,.85,.11,.85,black);cyl(x+.72*j,oben+.33,z,.74,.49,.74,slate)
  }
  if(a==='kueche')for(const j of [-1,0,1]){
   cyl(x+j*1.19,oben+.07,z,.7,.13,.7,cream);ell(x+j*1.19,oben+.22,z,.51,.24,.31,gold)
  }
  if(a==='loge')sign('LIEFERBUCH',x,y,z-d*.5-.02,2.33,.34,P,cream,green)
  break
 case 'bogen':
  box(x,y,z,w,h,d,cream)
  for(let i=0;i<11;i++)box(x,unten+.11+i*.113,z,w+.022,.028,d+.025,slate)
  for(const j of [-1,1])box(x+j*.68,y,z,.15,h+.035,d+.074,green)
  break
 }
 if(wagen){
  end()
  moving.push(s=>wagen.position.z=z+(s.wagenWeg??0))
 }
 return true
}
function bahnhof(k){
 const {box,cyl,sign,wire}=k
 for(const [x,z,Y] of [[11,68.44,1.43],[43,68.44,1.43],[11,59.44,1.47],[43,59.44,1.47]]){
  const fach=z<60
  // Die Freimeldung sitzt am einzelnen Schalter, nicht als weiterer Wegweiser.
  for(const j of [-1,1]){
   box(x+j*1.3,Y,z+.128,1.46,.92,.07,fach?blue:0x405461)
   sign(fach?'FACH  '+(x+j):j<0?'OFFEN':'PAUSE',x+j*1.3,Y+.24,z+.17,1.33,.31,0,fach?white:j<0?petrol:gold,black)
   box(x+j*1.3,.95,z+.17,1.57,.12,.31,steel)
  }
 }
 motiv(k,'HB',25.34,1.37,65.373,2.71,1.54)
 motiv(k,'HB',28.97,6.38,26,1.42,.91,-R)
 sign('ABHOLUNG    ↓',26.9,7.39,24.82,3.72,.44,0,white,blue)
 for(const x of [25.23,28.57])wire(x,7.61,24.81,x,16.92,24.81,.052,black)
 for(const [x,z,c] of [[31.56,69.26,ox],[35.61,64,blue],[14.16,70.52,cream],[15.82,14.7,green]])tasche(k,x,0,z,c)
 // Am Ende des Transportwegs steht der Schirm des Gepäckbüros.
 for(const x of [6,16])cyl(x,2.05,3.2,.19,4.1,.19,blue)
 box(11,4.11,4.6,10.72,.3,4.4,blue)
 fuehrung(k,11,3.83,6.11,7,white)
}
function hotel(k){
 const {box,cyl,sign,ell,wire,flat}=k
 // Die leere Messinghalterung und der Anhänger beim Wagen tragen dieselbe Nummer.
 box(10.3,1.78,33.31,6.51,1.74,.16,wood,14)
 for(let v=0;v<3;v++)for(let j=0;j<8;j++){
  const n=101+v*8+j,X=7.63+j*.765,Y=2.33-v*.526
  box(X,Y,33.43,.61,.42,.13,green)
  sign(String(n),X,Y+.11,33.506,.34,.149,0,cream,green)
  if(n!==107&&n!==115&&n!==118){
   cyl(X,Y,33.58,.065,.17,.065,gold,0,R)
   ell(X,Y-.098,33.64,.113,.17,.069,gold)
  }
 }
 sign('HÔTEL   /   DU LAC',10.29,2.94,33.44,5.12,.41,0,cream,green)
 for(const x of [8.36,12.18]){
  wire(x,4.61,35.84,x,2.7,35.84,.04,wood)
  cyl(x,2.62,35.84,.7,.26,.7,green);cyl(x,2.48,35.84,.64,.05,.64,cream,12)
 }
 motiv(k,'see',15.74,2.22,34,1.25,.93,R)
 motiv(k,'see',24,1.84,42.572,3.51,1.96,P)
 for(const [x,z,belegt] of [[9,13,1],[9,31,2],[24,29,0],[28,16,3]]){
  const Y=6.52
  box(x,5.566,z-1.61,4.93,1.13,.16,wood,14)
  for(const j of [-1,1]){
   const X=x+j*1.87
   wire(X,Y-.25,z-1.47,X,Y+.27,z-1.07,.053,gold)
   cyl(X,Y+.29,z-1.07,.48,.29,.48,green)
   cyl(X,Y+.13,z-1.07,.435,.045,.435,cream,belegt===2||belegt===1?12:0)
  }
  if(belegt===1){
   tasche(k,x+1.04,6.17,z+.77,blue)
   flat(x-.7,6.17,z+.57,1.26,.71,light,17,.27)
  }else if(belegt===2){
   // Verrutschtes Bett. Die alte Kontur bleibt im Flor sichtbar.
   for(const j of [-1,1])flat(x+j*2.54+.95,5.038,z+.49,.057,3.55,0x83524a)
   flat(x+.95,5.039,z+2.25,5.14,.058,0x83524a)
   wire(6,7.76,26,6.91,5.086,28.6,.071,red,'tube',12)
   wire(6.91,5.086,28.6,8,5.086,30,.071,red,'tube',12)
   box(8.88,6.155,31.1,1.33,.041,.81,cream)
   sign('BELEGT   /   107',8.88,6.18,31.05,1.17,.216,0,ox,cream,0,-R)
  }else if(!belegt)for(let j=0;j<3;j++)box(x-.7,6.22+.095*j,z+.34,1.36,.085,.81,white)
 }
 // Westfenster mit Brüstung, offener Mitte und Vorhängen vor den Pfosten.
 for(let j=0;j<12;j++){
  const z=40*j/12
  for(const a of [0,1,2])cyl(.34+.059*(a%2),7.69,z+.134*a,.21,4.04,.25,a%2?ox:0x713732,17)
 }
 sign('107   /   SERVICE',14.74,7.23,25.23,2.23,.32,-R,gold,green)
 // Die Nordwand bleibt geschlossen, wo kein Durchgang vorgesehen ist.
 for(const [x,w] of [[10,19.82],[37.52,20.54]])box(x,8.74,.4,w,.12,.12,wood)
}
function server(k){
 const {box,wire,sign,cyl}=k
 motiv(k,'netz',6.43,1.36,53.36,3.21,1.74)
 for(const x of [26,37])for(const z of [10,55]){
  // Die vier Manometer hängen an den Tanks und werden vom Rundgang aus abgelesen.
  messuhr(k,x,2.13,z+1.73,.86)
  sign((z===10?'A':'B')+(x===26?'1':'2')+'  /  BAR',x,2.82,z+1.76,1.45,.27,0,white,blue)
  for(const j of [-1,1]){
   wire(x,5.44,z+j*1.4,x,7.22,z+j*1.4,.26,slate)
   wire(x,7.22,z+j*1.4,x,7.22,z,.24,blue)
  }
 }
 for(const [x,z,X,Z] of [[31,55,33,55],[51.6,35,53,35],[54.85,27.4,53,27.4]]){
  wire(x,6.87,z,x,7.22,z,.23,steel)
  wire(x,7.22,z,X,7.22,Z,.25,blue)
  wire(X,7.22,Z,X,10.1,Z,.27,blue)
  sign(x===31?'B / RÜCKWASSER':'04 / RÜCKLAUF',x,2.84,z+.21,2.02,.26,0,black,gold)
 }
 for(const [x,z] of [[6,38],[15,27],[6,23],[34,19],[28,32],[34,45],[47,39],[55,33],[49,22],[47,10]]){
  for(const j of [-1,1]){
   const X=x+j*.79,Z=z+1.42,Y=6.35+j*.22
   wire(X,3.86,Z,X,Y,Z,.17,j===1?blue:ox)
   const dest=[7,15,29,33,45,53,61].sort((a,b)=>Math.abs(a-X)-Math.abs(b-X))[0]
   if(Math.abs(X-dest)>.01)wire(X,Y,Z,dest,Y,Z,.17,slate)
   wire(dest,Y,Z,dest,10.1,Z,.18,slate)
  }
 }
 // Auf dem Einlauf ist das alte Werkdatum aus der Farbe geschlagen.
 for(const z of [33,40]){
  cyl(.29,2.66,z,4.25,.13,4.25,charcoal,6,0,0,R)
  for(let i=-2;i<=2;i++)box(.44,2.66,z+i*.65,.21,3.94,.115,steel)
  sign('ZÜRICH   /   1937',.576,2.62,z,3.91,.5,R,cream,green)
 }
}
function zug(k){
 const {box,wire,cyl,sign,halo}=k
 for(const z of [29.3,37.7])for(const j of [-1,1]){
  const Z=z+j*2.14
  box(6,4.75,Z,6.55,.07,.27,gold,11)
  for(const d of [-1,1]){
   box(6+3.257*d,2.36,Z,.069,4.72,.27,gold,11)
   wire(6+3.29*d,1.36,Z,6+3.81*d,.08,Z,.081,black)
  }
 }
 for(const z of [61,41,26,9.8])for(const j of [-1,1]){
  const x=6+5.63*j
  for(const o of [-1,1])wire(x,1.23,z+o*1.29,x,1.99,z+o*.26,.126,ox)
  wire(x,1.99,z-.28,x,1.99,z+.28,.13,red)
  cyl(x,1.71,z,.23,.52,.23,gold)
 }
 for(const j of [-1,1]){
  const x=6+j*5.79
  box(x,2.02,70,.12,1.49,17,black,10)
  for(let z=62;z<80;z+=3)box(x,2.01,z,.17,1.6,.085,cream)
 }
 for(const x of [4.11,7.89]){
  box(x,1.79,82.28,.28,1.63,.113,steel,6)
  halo(x,1.61,82.36,.78,.78,.6,red)
  wire(x-.34,1.61,82.39,x+.34,1.61,82.39,.055,ox)
  wire(x,1.27,82.39,x,1.95,82.39,.055,ox)
 }
 sign('LUFT',4.09,2.21,82.41,.79,.215,0,black,gold)
 sign('ZUGBUS',7.89,2.21,82.41,.89,.215,0,black,gold)
 box(4.35,1.67,.23,2.37,.52,.09,blue)
 sign('FUNK    03.17',4.35,1.68,.29,2.13,.37,0,white,blue)
 for(const j of [0,1,2,3])wire(6.41,1.24+j*.091,1.94,6.65,1.31+j*.091,1.94,.046,black)
}
function sturm(k){
 const {box,wire,cyl,sign,halo,flat}=k
 for(const [x,y,z,a] of [[10.12,1.19,62.39,0],[47.6,7.12,31.44,P],[48,7.02,40.53,0],[48.54,7.2,50.61,P],[61,7.1,51.4,0]]){
  const j=a===0?1:-1
  halo(x,y,z,1.54,1.54,1.39,red)
  for(const n of [0,1,2,3]){
   const q=n*R+.59
   box(x+.676*Math.sin(q),y+.676*Math.cos(q),z+j*.029,.29,.236,.191,white,0,0,0,-q)
  }
 }
 motiv(k,'karte',7.76,1.21,62.39,2.25,1.23)
 motiv(k,'karte',49.01,7.09,51.37,3.72,2.05)
 motiv(k,'karte',48,7.09,31.78,3.54,1.92)
 sign('MESSE',51.51,7.89,36,2,.36,R,paper,blue)
 fuehrung(k,47.74,8.09,36,3.15,cream)
 for(const x of [49,54,59])for(const j of [-1,1])box(x+j*2.38,7.3,66.81,.28,1.88,.38,charcoal)
 box(54,8.44,66.65,14.88,.32,.58,blue)
 sign('MS  MÖWE    /    RÜCKLAUF',54,8.46,66.31,5.6,.31,P,white,blue)
 halo(55.17,6.47,66.32,1.47,1.47,1,wood)
 for(let i=0;i<4;i++)box(55.17,6.47,66.32,1.72,.054,.051,wood,0,0,0,i*P/4)
 cyl(55.17,6.47,66.32,.31,.36,.31,gold,0,R)
 for(const x of [48.6,60.24]){
  fuehrung(k,x,8.73,59.8,3.78,cream)
  for(const y of [6.24,8.18])box(x,y,66.74,4.36,.15,.28,steel,6)
 }
 for(const x of [53.55,56.45])flat(x,5.028,58,.088,13.64,gold)
 for(const z of [52,56,60,64])box(46.35,7.52,z,.23,2.94,.53,blue)
 // Überdachter Windschutz des Kais.
 box(8,3.09,62,10.56,.27,1.48,steel,6)
 for(const x of [4,12])cyl(x,1.55,62.39,.17,3.1,.17,charcoal,6)
}
function villa(k){
 const {box,wire,cyl,sign,ell,flat}=k
 // Unter dem Dach endet der Wandaufbau an den Balken, statt vor dem Himmel.
 for(const [x,z,w,d] of [[15,.08,30,.34],[.07,17,.34,34],[63.91,24,.34,48],[15,34.94,30,.46],[47,47.94,34,.46],[29.99,24,.56,48],[47,.06,34,.36]]){
  box(x,5.58,z,w,1.48,d,cream,17)
  box(x,5.18,z,w+.05,.13,d+.05,wood)
 }
 box(25.16,3.59,53.37,6.33,.24,4.47,green)
 for(const x of [22.43,27.87])cyl(x,1.8,54.55,.23,3.59,.23,wood)
 sign('GARTENLOGE',25.31,3.27,55.65,4.13,.52,0,gold,green)
 sign('←   LIEFERUNGEN',25.31,2.42,55.39,4,.48,0,cream,green)
 for(let i=0;i<5;i++)flat(20-i*1.33,.034,50.04-i*2.73,1.3,1.86,slate,3)
 box(6.72,4.52,38.11,13.33,.27,6.54,wood,14)
 fuehrung(k,7.52,3.84,38.23,4,cream)
 for(let i=0;i<5;i++)box(2.41,2.54+i*.25,38.44,3.54-i*.53,.27,2.19-i*.29,slate)
 box(2.41,3.99,38.44,.87,.87,.77,charcoal)
 sign('KÜCHE',9.41,2.9,35.43,3,.52,0,gold,green)
 motiv(k,'familie',10.4,2.69,34.66,4.37,2.54,P)
 motiv(k,'familie',18.72,2.89,14.7,3.18,1.82,-R)
 motiv(k,'morgenrot',19.29,2.38,17.32,2.7,1.63,R)
 motiv(k,'morgenrot',15,2.86,.47,4.04,2.75)
 // Aufgeschlagene Partitur, zwei Lichtkegel am Notenpult und Leselampe.
 box(9,2.05,10.27,2.18,1.16,.11,wood,14,-.21)
 motiv(k,'noten',9,2.07,10.345,2,1.04,0,-.21)
 for(const x of [7.44,10.56]){
  cyl(x,1.99,10.2,.075,.78,.075,gold)
  ell(x,2.36,10.2,.45,.27,.38,cream,12)
 }
 cyl(15.33,1.08,4.69,.07,2.14,.07,gold)
 cyl(15.33,2.03,4.69,.69,.43,.69,green)
 cyl(15.33,1.8,4.69,.61,.027,.61,cream,12)
 // Luftführung über den Walzen. Papier und Druck verlassen die Maschine
 // auf verschiedenen Seiten. Der erste Bogen bleibt am bekannten Brett.
 for(const [x,z] of [[39,32],[51,39],[57,29]]){
  box(x,3.58,z,3.02,.31,2,slate,6)
  box(x,4.44,z,.91,1.52,.88,steel,6)
  wire(x,5.21,z,62.96,5.21,z,.91,slate,'beam')
  for(const j of [-1,1])box(x+j*1.21,3.42,z,.07,1.18,.072,charcoal)
 }
 for(const j of [-1,1])wire(34.88,1.46,32+j*.57,37.25,2.39,32+j*.57,.079,steel)
 box(36.24,1.96,32,2.68,.059,1.09,paper,0,0,0,.37)
}
export function ortsbild(k,m){({bahnhof,hotel,server,zug,sturm,villa})[m.id](k)}
