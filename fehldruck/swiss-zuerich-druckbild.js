import {ausgabe} from './swiss-zuerich-ausgabe.js'
import {lieferzettel} from './swiss-zuerich-r17.js'
import {antrieb} from './swiss-zuerich-rotation.js'
import {black,charcoal,slate,steel,light,paper,white,ox} from './world-ink.js'
const P=Math.PI,R=P/2,tanne=0x225957,blau=0x2b5062,gelb=0xe8b543,holz=0xb98653,warm=0xffe0a2,kalt=0xc6e6df
const schrift=(k,text,x,y,z,w,h,a=0,bg=tanne,fg=paper)=>k.sign(text,x,y,z,w,h,a,fg,bg,0,0,32)

function personal(k,m){
 const {box:B,wire:W,cyl:C,flat:F}=k
 const n=m.nodes
 // Die Türen sind ständig offen. Die beiden Aussenschwellen tragen
 // auf der Innenseite des Personalgangs eigene Richtungsangaben.
 for(const [name,text] of [['Behandlung','BEHANDLUNG'],['Schichtgarderobe','GARDEROBE'],['Verbrauchsmaterial','MATERIAL'],['Schichtbüro','SCHICHTBÜRO']]){
  const {x,z}=n[name].zugang,s=Math.sign(184-x)
  for(const j of [-1,1])B(x,5.215,z+j*.897,.228,2.43,.094,tanne,6)
  B(x,6.492,z,.228,.124,1.89,tanne,6)
  schrift(k,text,x+s*.097,6.744,z,1.57,.23,s*R)
  F(x,4.023,z,.234,1.69,steel,7)
 }
 for(const s of [-1,1]){
  const z=222+s*7.883
  B(184,6.974,z,2.394,.413,.116,blau)
  schrift(k,s<0?'VERSAND':'PAPIERLAGER',184,6.974,z-s*.066,2.11,.286,s<0?0:P,blau)
 }
 B(184,8.1,222,.35,.197,3.54,steel)
 B(184,7.99,222,.237,.036,3.39,kalt,12)
 // Untersuchungsliege in der Nische. Schwenkleuchte am Wandarm,
 // abwischbare Felder und eine beschlagene, abschliessbare Instrumentenbox.
 F(179.16,4.021,218,6.07,7.78,0xabbeb4,3)
 for(const b of m.solids){
  const {druckwerk:t,x,z,w,h,d,y}=b
  if(t==='Sichtschutz'){
   B(x,y,z,w,h,d,0x507875,14)
   for(let i=-1;i<=1;i++)B(x,y,z+i*(d/2-.047),.11,h,.087,steel)
   B(x,4+h,z,.113,.062,d,light)
  }else if(t==='Medizinschrank'||t==='Umkleide'){
   const spind=t==='Umkleide',a=spind?P:-R,L=spind?w:d,T=spind?d:w,g=spind?6:3
   const teil=(u,H,v,W,D,F,c,m=0)=>B(x+u*Math.cos(a)+v*Math.sin(a),4+H,z-u*Math.sin(a)+v*Math.cos(a),W,D,F,c,m,0,a)
   teil(0,h/2,0,L,h,T,charcoal,6)
   for(let i=0;i<g;i++){
    const u=L*((i+.5)/g-.5)
    teil(u,h/2,T/2,L/g-.036,h-.14,.052,spind?i%2?0x437071:0x577674:0xd8e7dc,6)
    teil(u+.21,1.06,T/2+.047,.05,.22,.056,steel)
    teil(u+.21,.887,T/2+.034,.059,.057,.043,black)
    teil(u,1.641,T/2+.034,.192,.074,.015,light)
    if(spind)for(let j=0;j<3;j++)teil(u,1.839+j*.061,T/2+.033,.424,.026,.014,slate)
    else if(i===1)for(const s of [0,1])teil(u,1.32,T/2+.036,s?.23:.072,s?.072:.23,.014,tanne)
   }
  }else if(t==='Materialregal'){
   for(const i of [-1,1])for(const j of [-1,1])B(x+i*(w/2-.045),y,z+j*(d/2-.043),.083,h,.082,blau)
   for(let j=0;j<4;j++){
    const H=4.125+.579*j
    B(x,H,z,w,.076,d,steel,7)
    for(let i=-3;i<=3;i++){
     const a=.348+(i+j+4)%3*.054
     B(x,H+.04+a/2,z+i*.65,.666,a,.576,i%3?0xb49364:0x49847b,14)
     B(x-.339,H+.205,z+i*.65,.018,.112,.257,paper)
    }
   }
  }else if(t==='Schichtpult'){
   for(const i of [-1,1])for(const j of [-1,1])B(x+i*.42,4.38,z+j*1.25,.079,.76,.079,charcoal)
   B(x,4.788,z,w,.084,d,holz,19)
   B(x+.246,5.041,z,.081,.481,.124,slate)
   B(x+.17,5.218,z,.11,.547,.938,charcoal)
   B(x+.108,5.218,z,.02,.481,.862,0x387270,12)
   for(let j=0;j<4;j++)B(x+.093,5.341-j*.084,z-.083,.012,.032,.526-.048*j,paper)
   B(x-.225,4.856,z,.269,.051,.719,slate,7)
   ausgabe(k,x,4.83,z+.877,.592,.43,-R)
   C(x+.29,4.852,z-.946,.21,.048,.21,tanne)
   W(x+.29,4.867,z-.946,x+.36,5.274,z-.946,.037,steel)
   W(x+.36,5.274,z-.946,x-.077,5.441,z-.946,.034,steel)
   C(x-.077,5.399,z-.946,.222,.112,.222,tanne)
   C(x-.077,5.331,z-.946,.183,.034,.183,warm,12)
   W(x+.258,4.751,z,x+.258,4.176,z,.023,black)
   W(x+.258,4.176,z,191.918,4.176,z,.023,black)
   B(191.904,4.2,z,.048,.161,.214,white)
  }else if(t==='Drehstuhl'){
   B(x,4.47,z,w,.113,d,tanne,14)
   B(x-.237,4.81,z,.14,.635,d,slate,14)
   C(x,4.21,z,.112,.42,.112,steel)
   for(let j=0;j<3;j++)B(x,4.061,z,.61,.098,.068,black,0,0,j*P/3)
  }
 }
 B(176.143,5.91,216.16,.137,.247,.269,steel)
 W(176.14,5.91,216.16,176.75,6.21,216.16,.062,light)
 W(176.75,6.21,216.16,177.416,5.95,216.26,.066,light)
 C(177.416,5.891,216.26,.454,.137,.454,tanne)
 C(177.416,5.814,216.26,.383,.031,.383,kalt,12)
 B(180.19,5.283,221.82,.216,.35,.147,white)
 B(180.19,5.154,221.73,.177,.063,.052,blau)
 B(179.456,5.636,221.879,1.064,.852,.07,0x6f9da3,6)
 B(179.456,6.115,221.834,1.19,.079,.172,kalt,12)
 B(177.733,5.299,221.725,1.248,.674,.36,tanne,6)
 B(177.733,5.304,221.531,1.154,.578,.047,0xc6dcd2)
 B(178.161,5.306,221.496,.07,.084,.034,charcoal)
 // Haken oberhalb der vorhandenen Fundbank bleiben frei für die Weste.
 B(176.149,5.87,224.7,.148,.206,2.61,holz,19)
 for(let j=-2;j<=2;j++){
  B(176.301,5.841,224.7+j*.563,.187,.038,.045,steel)
  B(176.381,5.894,224.7+j*.563,.04,.119,.045,steel)
 }
 F(179.149,4.02,226.67,3.16,1.41,0x2c474d,7)
 // Die Schichtleitung prüft im Büro die Verteilung des nächsten
 // Drucklaufs. Daneben liegen die vier Farbauszüge zum Vergleich.
 B(188.624,5.729,223.49,2.865,1.32,.116,slate)
 B(188.624,5.729,223.554,2.742,1.226,.022,0xd2cbb2)
 for(let j=0;j<4;j++){
  const x=187.655+j*.644
  B(x,6.206,223.575,.597,.136,.031,[0x24b5cd,0xc43e74,0xeebb31,0x18242a][j])
  for(let i=0;i<6;i++)B(x-.09+.045*(j+i)%0.2,6.013-i*.148,223.574,.247+.14*((i+j)%2),.048,.024,(i+j)%4?blau:ox)
 }
 // Ein Warnüberwurf hängt am äusseren Haken. Die vorhandene
 // Schutzweste auf der Bank bleibt als eigener Fund erkennbar.
 B(176.311,5.47,223.575,.154,.763,.457,0xca8531,14)
 for(const h of [5.278,5.386])B(176.395,h,223.575,.024,.05,.456,light)
}

function kundenseite(k,m){
 const {box:B,flat:F,wire:W}=k
 const N=m.nodes
 for(const [r,seiten] of [[N.Zeitungsverkauf,['N','E']],[N.Abonnementsbüro,['N','W']]]){
  for(const seite of seiten){
   const [a,b]=r.sides[seite][0],quer=seite==='N',t=quer?r.z-r.d/2:r.x+(seite==='W'?-1:1)*r.w/2
   const platz=(u,H,l,h,d,c,mode=0)=>B(quer?u:t,H,quer?t:u,quer?l:d,h,quer?d:l,c,mode)
   const c=quer?tanne:0x8e4a31
   for(const j of [-1,1])platz(j<0?a-.069:b+.069,5.26,.138,2.52,.234,c,6)
   platz((a+b)/2,6.602,b-a+.274,.183,.258,c,6)
   platz((a+b)/2,4.018,b-a,.036,.342,steel,7)
  }
 }
 // Die Durchreiche liegt auf derselben Höhe wie der innenstehende Tresen.
 B(182.6,5.019,273.38,3.29,.072,.643,holz,19)
 for(const s of [-1,1])B(182.6+s*1.603,5.739,273.5,.102,1.444,.251,tanne)
 B(182.6,6.752,273.368,3.538,.451,.13,ox)
 schrift(k,'MORGENROT  /  NACHTAUSGABE',182.6,6.752,273.295,3.387,.298,P,ox)
 schrift(k,'PERSONAL',187.37,6.612,273.356,1.76,.194,P)
 schrift(k,'WERK',213.26,6.613,273.855,1.46,.191,P)
 schrift(k,'DRUCKSAAL',213.26,6.613,274.144,1.768,.187)
 for(const x of [182.05,182.82,183.59])ausgabe(k,x,5.055,274.129,.62,.414,P,.167)
 ausgabe(k,182.91,5.055,273.309,.544,.341,P)
 for(const x of [196.982,204.018]){
  const s=x<200?1:-1
  B(x+s*.122,6.892,275.628,.129,.51,2.81,ox)
  schrift(k,s>0?'ZEITUNGEN':'ABONNEMENTS',x+s*.195,6.892,275.628,2.585,.326,s*R,ox)
 }
 B(204.63,4.467,275.68,.889,.934,2.305,tanne,6)
 B(204.62,4.967,275.68,.94,.082,2.36,holz,19)
 ausgabe(k,204.65,5.008,275.21,.638,.416,-R)
 B(204.884,5.041,276.28,.217,.065,.284,slate,7)
 for(const s of [-1,1]){
  B(200.5,7.474,278.99+s*3.276,7,.266,.179,tanne,6)
  W(197.114,6.952,278.99+s*3.276,198.158,7.45,278.99+s*3.276,.103,steel,'box')
  W(203.896,6.952,278.99+s*3.276,202.846,7.45,278.99+s*3.276,.103,steel,'box')
  B(200.5,7.513,278.99+s*1.24,4.57,.194,.241,charcoal)
  B(200.5,7.397,278.99+s*1.24,4.23,.042,.181,warm,12)
 }
 F(200.5,4.019,278.99,6.82,6.974,0x978c7d,3)
 F(200.5,4.028,278.99,6.67,2.737,0x625446,7)
 for(const z of [275.56,282.416])F(200.5,4.036,z,6.888,.125,slate,7)
 for(const [x,z,w] of [[185.12,272.38,9.24],[213.28,272.36,6.23]]){
  B(x,7.463,z,w,.192,.297,tanne)
  B(x,7.351,z,w-.62,.043,.167,warm,12)
  F(x,4.015,z,w-.24,2.25,warm,13)
 }
}

function wagen(k,b){
 const {box:B,cyl:C}=k,{x,z,w,d,h}=b
 B(x,4.205,z,w,.09,d,tanne,6)
 for(const i of [-1,1]){
  for(const j of [-1,1]){
   const X=x+i*(w/2-.044),Z=z+j*(d/2-.063)
   C(X,4.093,Z,.186,.079,.186,charcoal,0,0,0,R)
   B(X,4+(h+.22)/2,Z,.064,h-.22,.064,steel)
  }
  for(let j=0;j<3;j++)B(x+i*(w/2-.044),4.373+j*(h-.427)/2,z,.057,.061,d-.07,tanne)
  B(x,4+h-.054,z+i*(d/2-.063),w,.077,.08,steel)
  B(x,4+h-.241,z+i*(d/2-.063),w,.063,.073,gelb)
 }
 for(let j=0;j<4;j++)for(const i of [-1,1])ausgabe(k,x,4.25+j*.253,z+i*.28,.837,.524,0,.247)
 k.shade(x,4,z,w+.28,d+.21)
}
function andocken(k,m){
 const {box:B,flat:F,wire:W}=k
 for(const b of m.solids){
  const {x,y,z,w,h,d,druckwerk:t}=b
  if(t==='Versandpfosten'){
   const unten=y-h/2
   B(x,unten+.084,z,w,.168,d,slate,6)
   B(x,unten+(h+.168-.145)/2,z,w,h-.168-.145,d,charcoal)
   B(x,unten+h-.0725,z,w,.145,d,gelb)
  }else if(t==='Ladepuffer'){
   B(x,y,z,w,h,d,black,7)
   for(let i=0;i<3;i++)B(x-w/2-.01,4.29+i*.471,z,.031,.197,d,gelb,11)
  }else if(t==='Falzwagen'||t==='Lieferwagenkorb')wagen(k,b)
  else if(['Kundendach','Werkdach','Ausgabedach','Buchtdach'].includes(t))B(x,y,z,w,h,d,tanne,6)
  else if(b.taktik==='Papierauslauf')ausgabe(k,x,4.94,z,.91,.785,0,.211)
 }
 // Die erhöhte, geschlossene Andockkante hat beidseitig lesbare
 // Buchtnummern und eine seitlich angeschlagene Leuchte.
 B(197.582,5.274,161.72,1.142,.273,7.41,slate,7)
 B(196.974,5.325,161.72,.082,.165,7.41,gelb,11)
 B(196.925,5.197,161.72,.048,.069,7.41,warm,12)
 B(196.117,7.949,161.72,.281,.181,6.272,steel)
 B(196.117,7.848,161.72,.217,.049,6.053,warm,12)
 F(194.184,4.024,161.72,5.513,6.39,warm,13)
 B(195.667,7.501,161.72,.227,1.09,4.031,tanne)
 schrift(k,'02   /   VERSAND',195.545,7.501,161.72,3.874,.531,-R)
 for(const i of [-1,1]){
  const z=161.72+i*3.22
  W(196.881,6.989,z,195.799,8.064,z,.104,steel,'box')
  B(196.034,7.537,z,1.041,.929,.131,gelb)
  schrift(k,'02',196.034,7.537,z+i*.073,.844,.665,i<0?P:0,gelb,black)
 }
 for(const z of [169.4,174.38,179.36,184.34])for(const j of [-1,1]){
  const x=189.16-(z-169.4)*.298
  B(x+j*.27,4.018,z-.244,.741,.016,.106,gelb,0,0,j*.735)
 }
 // Standfeld des Rollen-Nachschubs und Übergabeachse des Falzwagens.
 for(const i of [-1,1]){
  F(200.51,4.024,241.62+i*1.046,3.891,.091,gelb)
  F(200.51+i*1.901,4.024,241.62,.09,2.103,gelb)
  F(229.13+i*.761,4.023,235.646,.067,6.18,gelb)
 }
 F(229.13,4.026,232.563,1.578,.073,gelb)
}
export function druckbild(k,m,bewegt){
 personal(k,m)
 kundenseite(k,m)
 andocken(k,m)
 const {x,y,z}=lieferzettel
 // Ein von der Rollenbahn abgegriffener Auftragsbogen am Federbügel.
 k.box(x,y,z+.024,1.03,.52,.036,0x795638,19)
 k.box(x,y,z+.003,.946,.467,.008,paper)
 k.sign('R17',x,y+.042,z-.006,.75,.263,P,ox,paper)
 k.sign('LIEFERHOF   /   RAMPE',x,y-.151,z-.006,.88,.094,P,charcoal,paper)
 k.box(x,y+.223,z-.012,.246,.059,.029,steel,6)
 for(const i of [-1,1])k.box(x+i*.394,y-.129,z-.014,.026,.052,.015,slate)
 // Heller Schnittstaub direkt an der Übergabe und Tinte am Greifrand.
 for(let i=0;i<20;i++){
  const a=2.37*i,h=.034+.004*(i%4)
  k.flat(200.4+Math.sin(a)*2.16,4+h,244.5+1.42*Math.cos(i*3.1),.13+i%4*.085,.053,0xc9bfa5,7,a)
 }
 for(let i=0;i<4;i++)k.box(x+.597+i*.043,4.794-.009*i,z+.046,.024,.068,.014,0x252723,0,0,0,.21)
 antrieb(k,m.solids.find(b=>b.taktik==='Vierfarbwerk'),bewegt)
}
