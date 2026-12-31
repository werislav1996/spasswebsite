// Bei FLYER treffen Entwicklung, Verwaltung und Ausstellung aufeinander.
// Die Ausstellung greift graue Podeste, Kugelleuchten und Begrünung aus
// Aufnahmen des Velojournals auf. Die Raumfolge ist fürs Spiel entworfen.
import {bike} from './hallenraum.js'

const pi=Math.PI,schwarz=0x222931,grau=0x4a555d,alu=0xb5c1c2,papier=0xfbf8eb,
 rot=0xc3373b,ocker=0xdb9831,petrol=0x2e6166,eiche=0xd6ad7d,gruen=0x62804b

function fenster(r,s){
 const {box}=r
 const x=12.919*s
 // Gedämpftes Licht hinter der dunklen Textilfassade. Die Stürze
 // und ungleich hoch stehenden Storen geben dem Band Tiefe.
 for(let k=0;k<5;k++){
   const d=4.109+7.04*k
   box(x,1.829,d,.104,2.087,6.677,schwarz)
   for(let j=-2;j<=2;j++){
     box(x-.059*s,1.835,d+j*1.321,.038,1.937,1.259,
       (j+k)%4===0?0xb3c5ca:0xc5d4d7,12)
   }
   box(x-s*.092,2.286,d,.065,.071,6.622,grau)
   box(x-s*.035,.762,d,.214,.067,6.75,alu)
   const h=.202+.214*((k+2*s+3)%4)
   box(x-s*.099,2.816-h*.5,d,.052,h,6.56,0x697575,6)
   box(x-s*.102,2.785-h,d,.075,.043,6.595,schwarz)
   for(let i=0;i<5;i++)box(x-s*.097,2.754-h-i*.06,d,.043,.017,6.541,grau)
   box(x-s*.103,1.719,d+3.12,.024,1.952,.023,grau)
   box(x-s*.108,.978,d+3.12,.058,.124,.046,schwarz)
 }
 for(const u of [s*2.817,s*8.451]){
   box(u,1.807,.462,5.367,2.078,.08,schwarz)
   for(let j=-1;j<=1;j++)box(u+j*1.758,1.809,.526,1.69,1.951,.063,0xd6dfdc,12)
   for(const y of [.761,2.176,2.855])box(u,y,.531,5.402,.075,.146,grau)
   for(let i=0;i<6;i++)box(u,2.743-.086*i,.579,5.249,.041,.064,0x687174)
 }
}

function licht(r,x,d,b){
 const {box,cyl}=r
 for(const s of [-1,1])cyl(x+b*.413*s,3.027,d,.023,.44,.023,grau)
 box(x,2.822,d,b,.143,.228,schwarz)
 box(x,2.746,d,b-.073,.039,.207,papier,12)
}
function kugel(r,x,d,y){
 r.cyl(x,(r.h+y)/2,d,.023,r.h-y,.023,grau)
 r.cyl(x,y+.203,d,.129,.103,.129,grau)
 r.ell(x,y,d,.454,.454,.454,0xfff8d8,12)
}
function baum(r,x,d,h){
 r.block(x,d,.653,.653)
 r.cyl(x,.333,d,.631,.665,.631,grau)
 r.cyl(x,.642,d,.654,.103,.654,alu)
 r.cyl(x,.692,d,.584,.014,.584,0x583f2c)
 for(let i=0;i<10;i++){
   const a=i*2.399,u=Math.cos(a),v=Math.sin(a)
   const y=.736+(h-.737)*(.422+i*.052)
   r.wire(x,.696,d,x+.291*u,y,d+.291*v,.027,gruen)
   r.ell(x+.314*u,y+.129,d+.314*v,.195,.609,.116,i%2?gruen:0x425c42,0,-a,0,-.793)
 }
}

// Durchsichtige Innenwände mit einer kontrastreichen Sichtmarkierung.
// In den Lücken bleibt auch auf Augenhöhe der Blick in den Raum offen.
function trennung(r,x,d,b,a=0){
 const {block,box,h}=r
 const n=Math.ceil(b/1.95)
 block(x,d,b,.106,a)
 for(let j=0;j<=n;j++){
   const u=(j/n-.5)*b
   box(x+u*Math.cos(a),h*.5,d+u*Math.sin(a),.071,h,.109,schwarz,0,a)
 }
 box(x,h*.5,d,b,h-.071,.029,0x9bbdc3,8,a)
 for(const y of [.064,2.542,h-.061])box(x,y,d,b,.094,.116,grau,0,a)
 for(const y of [1.071,1.136])box(x,y,d,b,.031,.038,papier,0,a)
}

// Alle Bestandteile einschliesslich der Speichen folgen der Drehung
// des Podests. Die gleichen Velos werden im Geschoss darunter montiert.
function podest(r,x,d,a,farbe,name,mtb){
 const c=Math.cos(a),s=Math.sin(a)
 const p=(u,y,v)=>[x+c*u-s*v,y,d+s*u+c*v]
 const teil=f=>(u,y,v,w,h,t,b,m=0,o=0,...rest)=>f(...p(u,y,v),w,h,t,b,m,a+o,...rest)
 const modell={box:teil(r.box),ell:teil(r.ell),halo:teil(r.halo),
   wire:(u,y,v,U,Y,V,...rest)=>r.wire(...p(u,y,v),...p(U,Y,V),...rest)}
 r.block(x,d,2.744,1.417,a)
 modell.box(0,.058,0,2.63,.116,1.325,schwarz)
 modell.box(0,.137,0,2.744,.068,1.417,alu)
 modell.box(0,.174,.614,2.717,.016,.063,farbe)
 for(const u of [-.551,.551]){
   modell.box(u,.189,-.084,.499,.051,.118,schwarz)
   modell.wire(u-.145,.189,-.146,u,.537,-.133,.032,alu)
   modell.wire(u+.145,.189,-.146,u,.537,-.133,.032,alu)
 }
 bike(modell,0,.196,-.084,farbe,mtb,true)
 modell.wire(-1.077,.18,.471,-1.077,.994,.471,.046,grau)
 modell.box(-1.077,.941,.471,.443,.372,.056,schwarz)
 r.sign(name,...p(-1.077,1.028,.508),.407,.137,papier,schwarz,a+pi)
 for(let k=0;k<4;k++)modell.box(-1.034,.93-.038*k,.505,.311-.029*k,.016,.013,alu)
 kugel(r,x+.651,d-.138,2.637)
 kugel(r,x-.871,d+.512,2.844)
}

function buehne(r){
 const {box,sign,block,wire}=r
 block(0,10.873,5.968,1.463)
 box(0,1.624,10.214,5.891,3.246,.129,schwarz)
 for(let k=-16;k<=16;k++){
   const x=k*.174
   box(x,1.585,10.322,.121,3.161,.083,k%3?0x384047:grau)
 }
 box(0,.176,10.909,5.961,.348,1.388,grau)
 box(0,.37,10.941,5.948,.051,1.369,alu)
 box(0,.223,11.612,5.843,.06,.026,rot,12)
 box(0,2.373,10.379,5.904,1.038,.071,schwarz)
 sign('FLYER',0,2.467,10.429,3.043,.648,papier,schwarz,pi)
 sign('H U T T W I L',0,1.992,10.429,1.769,.184,papier,schwarz,pi)
 for(const s of [-1,1]){
   box(1.991*s,1.61,10.431,.066,2.84,.098,rot,12)
   wire(.55*s,.37,10.69,.55*s,.998,11,.052,alu)
 }
 bike(r,0,.64,11.001,rot,true,true)
 licht(r,0,11.19,3.227)
 for(const s of [-1,1]){
   // Oberer Abschluss und Einfassung der seitlichen Flure
   for(let k=0;k<3;k++){
     const d=[13.18,18.302,23.561][k]
     trennung(r,s*6.074,d,[2.127,3.064,2.213][k],pi/2)
   }
   trennung(r,s*9.489,24.664,6.822)
   sign(s<0?'FARBEN  &  MATERIAL':'KONSTRUKTION',s*9.481,2.581,24.747,3.717,.379,papier,schwarz,pi)
 }
 podest(r,-3.417,15.843,.248,0x2c7782,'TOUR',false)
 podest(r,3.402,15.937,-.203,0xee862f,'TRAIL',true)
 podest(r,-3.012,21.274,-.281,0x9aa665,'CITY',false)
 podest(r,3.163,21.028,.327,0x385371,'CROSS',true)
 for(let j=-11;j<=11;j++){
   box(.456*j,3.176,17.625,.084,.143,11.606,eiche,19)
 }
 for(const s of [-1,1])baum(r,s*4.723,23.712,2.159)
}

function tisch(r,x,d,w,t,b=eiche){
 const {block,box}=r
 block(x,d,w,t)
 box(x,.754,d,w,.072,t,b,b===eiche?19:0)
 for(const s of [-1,1]){
   const u=x+s*(w*.5-.179)
   for(const j of [-1,1])box(u,.364,d+j*(t*.5-.124),.079,.729,.074,schwarz)
   box(u,.057,d,.087,.071,t-.164,schwarz)
 }
}
function stuhl(r,x,d,s,b){
 r.block(x,d,.57,.651)
 r.box(x,.478,d,.528,.089,.496,b)
 r.box(x,.737,d+.239*s,.493,.48,.068,b,0,0,s*.121)
 r.cyl(x,.271,d,.089,.346,.089,schwarz)
 for(const v of [-1,1]){
   r.box(x+v*.26,.577,d,.033,.244,.044,grau)
   r.box(x+v*.26,.708,d,.067,.039,.343,schwarz)
 }
 for(let k=0;k<5;k++){
   const a=k*.4*pi
   const u=x+.263*Math.cos(a),v=d+.263*Math.sin(a)
   r.wire(x,.122,d,u,.074,v,.054,schwarz)
   r.wire(u-.028,.043,v,u+.028,.043,v,.086,grau)
 }
}
function tasse(r,x,d,f){
 r.cyl(x,.849,d,.092,.121,.092,f)
 r.cyl(x,.911,d,.074,.009,.074,0x5e4433)
 r.halo(x+.053,.847,d,.063,.081,.085,f)
}
function mappe(r,x,d,f){
 r.box(x,.804,d,.347,.028,.283,f)
 r.box(x,.822,d,.32,.014,.269,papier)
 for(let i=0;i<4;i++)r.box(x-.033,.831,d-.075+i*.038,.169+.021*i,.005,.012,grau)
 r.box(x+.147,.839,d,.016,.017,.224,ocker)
}

function kontrasttafel(r){
 const {box,block,sign}=r
 block(0,3.764,.349,6.691)
 box(0,1.626,3.764,.163,3.24,6.691,schwarz)
 // Präsentationsfläche sowie Markierungen und Musterkärtchen
 box(-.111,1.644,3.752,.109,1.795,3.951,papier)
 sign('PROJEKT  /  VELO',-.176,2.331,3.772,2.064,.238,schwarz,papier,-pi/2)
 for(let i=0;i<8;i++){
   const z=2.299+i*.417
   box(-.17,1.539,z,.031,1.137,.008,alu)
   const h=.318+(i*5%7)*.081
   box(-.185,.982+h*.5,z,.019,h,.252,i%3?petrol:rot)
 }
 box(-.204,.743,3.781,.154,.073,3.959,alu)
 sign('ENTWICKLUNG',.178,2.563,3.792,3.311,.398,papier,schwarz,pi/2)
 for(let k=0;k<7;k++){
   const z=1.139+.868*k
   r.halo(.178,1.647,z,.702,.702,.543,k%3===0?alu:grau,0,pi/2)
   r.wire(.079,1.967,z,.257,1.967,z,.039,alu)
 }
}

function sitzung(r){
 const {box,sign}=r
 const x=-6.639,d=5.531
 trennung(r,-9.478,12.116,6.82)
 sign('BESPRECHUNG',-9.478,2.526,12.19,3.02,.412,schwarz,papier,pi)
 box(x,.006,d,7.46,.012,4.708,0x627573)
 tisch(r,x,d,5.644,1.64)
 for(let k=0;k<4;k++)for(const s of [-1,1]){
   const u=x-2.119+1.414*k+(k===2?.093:0)
   stuhl(r,u,d+s*(k===3?1.264:1.131),s,k===1?0xb4583e:petrol)
   if(k===1||s<0&&k<3)mappe(r,u,d+s*.512,k===1?rot:grau)
   if(k===2||k===3&&s>0)tasse(r,u+.295,d+s*.534,papier)
 }
 box(x,.813,d,2.765,.044,.149,grau)
 for(const s of [-1,1]){
   r.cyl(x+1.789*s,.918,d,.112,.249,.112,0x5b8797)
   r.cyl(x+1.789*s,1.081,d,.054,.096,.054,alu)
   for(const u of [-1,1])r.cyl(x+1.925*s,.861,d+.119*u,.089,.137,.089,0xc5d3d6,8)
 }
 for(const s of [-1,1])licht(r,x+s*1.46,d,2.384)
 for(const u of [-11.861,-1.441])baum(r,u,1.531,2.209)
}

function entwurf(r){
 const {box,wire,halo,sign,block}=r
 trennung(r,9.478,12.116,6.821)
 sign('PROTOTYPEN',9.478,2.526,12.19,2.993,.414,schwarz,papier,pi)
 // Messstand mit eingespannter Rahmenstudie und Lochreihe
 const x=5.161,d=4.692
 block(x,d,4.155,1.358)
 box(x,.34,d,4.111,.68,1.323,grau)
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     box(x+s*1.487,.131+.223*j,d+.672,.97,.202,.076,alu)
     box(x+s*1.487,.175+.223*j,d+.733,.47,.031,.089,schwarz)
   }
   box(x+s*1.998,1.3,d-.542,.092,2.6,.102,schwarz)
 }
 box(x,.734,d,4.141,.11,1.373,eiche,19)
 box(x,1.684,d-.499,3.977,1.814,.067,0x566877,6)
 box(x,2.623,d-.331,4.113,.125,.509,schwarz)
 box(x,2.551,d-.163,3.987,.039,.115,papier,12)
 box(x,.832,d+.084,2.649,.086,.297,alu)
 for(let j=-9;j<=9;j++)box(x+.128*j,.836,d+.234,.013,.061,.012,schwarz)
 for(const s of [-1,1]){
   box(x+s*.551,.986,d+.084,.067,.297,.086,grau)
   wire(x+s*.551,1.134,d-.052,x+s*.551,1.134,d+.163,.065,ocker)
 }
 bike(r,x,.777,d+.079,0xdaad58,true,false)
 for(let k=0;k<4;k++){
   const u=x+1.176+k*.176
   halo(u,2.116,d-.423,.126,.126,.311,alu)
   box(u,1.87,d-.421,.034,.399,.029,alu)
   box(u,1.643,d-.421,.096,.122,.056,k%2?rot:schwarz)
 }
 for(let s=0;s<3;s++){
   const v=d+.143*s
   wire(x-1.743,.858,v,x-1.233,.858,v,.128,papier)
   wire(x-1.755,.858,v,x-1.733,.858,v,.086,grau)
 }
 tisch(r,8.469,8.132,4.98,1.425)
 stuhl(r,9.134,9.273,1,rot)
 // Zeichnung eines Rahmens mit fixierten Achsabständen
 box(8.59,.803,8.143,2.343,.021,1.167,papier)
 for(const u of [7.971,9.191])halo(u,.822,7.971,.579,.579,.081,grau,0,0,-pi/2)
 const linie=(x,z,X,Z)=>wire(8.581+x,.825,7.971+z,8.581+X,.825,7.971+Z,.019,petrol)
 linie(-.61,0,-.088,-.084)
 linie(-.61,0,-.23,.467)
 linie(-.088,-.084,-.23,.467)
 linie(-.23,.467,.367,.415)
 linie(-.088,-.084,.367,.415)
 linie(.367,.415,.61,0)
 mappe(r,6.468,8.1,rot)
 tasse(r,10.579,8.336,petrol)
 licht(r,8.469,8.132,3.176)
 baum(r,11.512,2.224,1.76)
}

function arbeit(r,x,d,i){
 const {box,wire,cyl}=r
 tisch(r,x,d,3.935,1.548,papier)
 for(const s of [-1,1]){
   const u=x+.973*s
   stuhl(r,u,d+1.18+s*.127,1,s===1?grau:petrol)
   box(u,.817,d-.268,.436,.051,.283,schwarz)
   box(u,1.021,d-.276,.056,.387,.071,alu)
   box(u,1.254,d-.174,.947,.57,.079,schwarz)
   box(u,1.254,d-.127,.876,.508,.016,0x254656,12)
   for(let j=0;j<5;j++)box(u+.263,1.367-.058*j,d-.113,.133+j*.013,.021,.017,j%2?alu:0x96dada,12)
   if(s===1){
     r.halo(u-.259,1.184,d-.098,.179,.179,.08,0xbcdfe2)
     r.halo(u+.072,1.184,d-.098,.179,.179,.08,0xbcdfe2)
     wire(u-.259,1.184,d-.098,u-.151,1.338,d-.098,.018,ocker)
     wire(u-.151,1.338,d-.098,u+.033,1.321,d-.098,.018,ocker)
     wire(u+.033,1.321,d-.098,u+.072,1.184,d-.098,.018,ocker)
   }else for(let k=0;k<4;k++){
     const h=.056+.044*((k+i)%5)
     box(u-.312+k*.114,1.09+h*.5,d-.107,.071,h,.028,k===1?ocker:0x8acac4,12)
   }
   box(u,.821,d+.333,.567,.049,.198,grau)
   for(let k=0;k<3;k++)box(u,.851,d+.285+.043*k,.527,.013,.029,alu)
   r.ell(u-.459,.833,d+.366,.086,.061,.148,schwarz)
 }
 mappe(r,x,d+.23,rot)
 tasse(r,x+1.719,d+.111,petrol)
 cyl(x-1.682,.881,d-.142,.148,.18,.148,alu)
 for(let j=-1;j<=1;j++)wire(x-1.682,.878,d-.142,x-1.682+j*.061,1.068,d-.091,.023,j?ocker:petrol)
 licht(r,x,d,3.893)
}

function material(r){
 const {sign,box,cyl,block,wire}=r
 const x=-9.491,d=23.814
 const lack=[0xbdb9a8,0x648179,0x284362,0x862933,0xe27843,ocker,0x425448]
 block(x,d,5.134,1.145)
 box(x,1.249,d+.216,5.098,2.498,.242,schwarz)
 box(x,.417,d,5.151,.834,1.135,grau)
 box(x,.851,d-.039,5.169,.079,1.135,eiche,19)
 sign('LACK  /  MUSTER',x,2.244,d+.066,2.328,.302,papier,schwarz)
 for(let k=0;k<7;k++){
   const u=x+(k-3)*.652
   box(u,1.578,d+.016,.586,.84,.158,lack[k])
   wire(u-.125,.927,d-.261,u+.15,1.042,d-.261,.12,lack[k])
   box(u,.959,d-.269,.411,.124,.161,alu)
   box(u,.618,d-.568,.549,.079,.076,alu)
 }
 tisch(r,x,17.674,3.928,1.559,eiche)
 for(let i=0;i<7;i++){
   const a=i*.304
   box(x+.225*Math.cos(a),.805+i*.018,17.714+.225*Math.sin(a),.674,.024,.149,lack[i],0,a)
   box(x-1.136+i*.162,.872,17.343,.121,.161,.313,lack[6-i])
 }
 cyl(x,.866,17.714,.059,.162,.059,alu)
 for(let j=0;j<3;j++){
   const z=17.391+j*.239
   wire(x+1.013,.889,z,x+1.638,.889,z,.194,j%2?grau:alu)
   wire(x+1.622,.889,z,x+1.66,.889,z,.139,schwarz)
 }
 stuhl(r,x-.116,16.381,-1,0xa25c4d)
 for(const z of [17.65,22.191])licht(r,x,z,3.803)
}

function kaffee(r){
 const {block,box,cyl,wire,sign}=r
 const x=-7.699,d=35.461
 block(x,d,7.425,1.04)
 box(x,.455,d,7.366,.91,.973,petrol)
 box(x,.942,d,7.418,.066,1.037,eiche,19)
 for(let j=0;j<8;j++){
   const u=x+(j-3.5)*.913
   box(u,.478,d-.48,.875,.817,.066,j===4?0x48645e:0x345356)
   box(u,.786,d-.541,.294,.038,.081,alu)
 }
 box(x,1.69,d+.429,7.421,1.474,.181,0xdae0d8,6)
 box(x,2.443,d+.109,7.471,.174,.834,petrol)
 box(x,2.337,d-.144,6.985,.044,.123,0xfff9d4,12)
 sign('KAFFEE',x,1.773,d+.264,1.534,.415,petrol,papier)
 // Siebträgermaschine und Tassenstapel
 const u=x-2.244
 box(u,1.333,d,1.153,.714,.611,schwarz)
 box(u,1.493,d-.341,1.177,.329,.308,alu)
 box(u,1.027,d-.321,1.137,.081,.371,alu,6)
 for(const s of [-1,1]){
   box(u+s*.262,1.471,d-.508,.192,.084,.062,petrol,12)
   cyl(u+s*.262,1.304,d-.398,.106,.102,.106,grau)
   cyl(u+s*.262,1.131,d-.399,.137,.128,.137,papier)
 }
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)
   cyl(u-.353+i*.231,1.75+j*.113,d,.136,.112,.136,j?papier:rot)
 for(let j=0;j<3;j++)cyl(x+2.619,1.016+j*.059,d,.371,.059,.371,papier)
 box(x+1.453,.996,d,.821,.049,.516,alu)
 box(x+1.453,1.024,d,.711,.019,.406,grau)
 wire(x+1.453,1.013,d+.274,x+1.453,1.341,d+.274,.048,alu)
 wire(x+1.453,1.341,d+.274,x+1.453,1.341,d,.048,alu)
 for(const s of [-1,1]){
   const a=x+2.34*s,z=30.71
   block(a,z,1.529,1.529)
   cyl(a,.043,z,.815,.086,.815,schwarz)
   cyl(a,.41,z,.105,.728,.105,alu)
   cyl(a,.754,z,1.517,.073,1.517,eiche,19)
   for(const v of [-1,1])stuhl(r,a+.093*v,z+1.107*v,v,v<0?petrol:rot)
   tasse(r,a+.237,z-.247,papier)
   tasse(r,a-.128,z+.316,grau)
   kugel(r,a,z,2.612)
 }
 licht(r,x,34.049,3.879)
}

function lounge(r){
 const {box,sign,block}=r
 const x=7.573,d=30.83
 box(x,.008,d,6.671,.016,5.436,0xcdbb9d)
 for(const s of [-1,1]){
   const z=d+s*1.677,f=s<0?0x9f4233:petrol
   block(x,z,3.893,1.089)
   box(x,.188,z,3.73,.341,.923,schwarz)
   box(x,.552,z+.423*s,3.841,.832,.248,f)
   for(const j of [-1,1]){
     box(x+j*1.794,.458,z,.267,.609,1.088,f)
     box(x+j*.813,.453,z-s*.101,1.602,.197,.807,f)
     box(x+j*1.339,.786,z,.542,.536,.195,j>0?ocker:papier,0,.14,s*.208,.081)
   }
 }
 block(x,d,2.337,1.015)
 for(const s of [-1,1])box(x+.894*s,.191,d,.107,.382,.839,schwarz)
 box(x,.401,d,2.348,.073,1.049,eiche,19)
 for(let k=0;k<3;k++)box(x-.619,.472+k*.069,d,.441,.068,.362,k===1?petrol:papier,0,.119*k)
 for(let i=0;i<3;i++)kugel(r,x+1.181*(i-1),d,i===1?2.799:2.493)
 // Reihe von Jahresbänden mit wechselnden Rücken und leeren Fächern
 block(x,35.676,7.191,.613)
 box(x,1.174,35.867,7.18,2.348,.221,petrol)
 for(let j=0;j<5;j++)box(x,.119+j*.446,35.674,7.177,.069,.588,eiche,19)
 for(let i=0;i<=6;i++)box(x-3.53+1.177*i,.978,35.682,.086,1.878,.586,eiche,19)
 for(let i=0;i<6;i++){
   for(let j=0;j<4;j++)if((i+j)%3){
     for(let k=0;k<6;k++){
       const f=[papier,grau,rot,alu,petrol,ocker][(k+i+j)%6]
       const h=.245+.036*((i+k)%4)
       box(x-3.342+i*1.177+.125*k,.155+j*.446+h*.5,35.627,.12,h,.411,f)
     }
   }
 }
 sign('ARCHIV',x,2.125,35.743,1.576,.314,papier,petrol)
 baum(r,11.314,34.021,2.164)
}

// Der Plotter teilt sich die Ablage mit den Entwurfsserien.
// Bei den Ordnern bleiben einzelne Plätze für entnommene Mappen frei.
function ablage(r){
 const {box,block,wire,sign}=r
 const x=9.569,d=24.172
 box(x,.342,d,5.387,.684,.706,petrol)
 box(x,.715,d,5.436,.072,.746,eiche,19)
 block(x,d,5.437,.769)
 for(let i=-3;i<=3;i++){
   box(x+i*.758,.345,d-.367,.727,.617,.051,0x456365)
   box(x+i*.758,.529,d-.403,.221,.037,.045,alu)
 }
 for(let j=0;j<2;j++){
   const u=x-1.939+j*1.231
   box(u,1.027,d,.062,.549,.509,grau)
   for(let k=0;k<9;k++){
     if(k===4&&j===1)continue
     const v=u+.125+.113*k
     box(v,.951,d,.109,.404,.369,j===0?0x435872:k===5?rot:grau)
     box(v,1.008,d-.191,.079,.211,.022,papier)
     wire(v,.822,d-.19,v,.822,d-.21,.047,schwarz)
   }
 }
 const u=x+1.661
 box(u,.921,d,1.582,.344,.631,grau)
 box(u,1.133,d+.067,1.646,.178,.476,alu)
 box(u,.976,d-.322,1.305,.093,.058,schwarz)
 box(u,.947,d-.419,1.048,.014,.268,papier)
 sign('A1',u-.601,1.131,d-.208,.179,.084,schwarz,papier)
}

function werkstatt(r){
 const {box,cyl,ell,wire,halo,sign,block}=r
 // Zerlegtes Schaustück des Mittelmotors auf einem Prüfstand
 const x=10.562,d=3.169
 block(x,d,2.24,1.273)
 box(x,.399,d,2.161,.796,1.205,petrol)
 box(x,.825,d,2.232,.079,1.26,eiche,19)
 sign('ANTRIEB',x,.516,d+.632,1.279,.263,papier,petrol,pi)
 for(let j=0;j<6;j++){
   const u=x+(j-2.5)*.315
   box(u,1.006,d,.039,.314,.074,grau)
   if(j===0||j===5){
     ell(u,1.176,d,.289,.579,.578,grau)
     wire(u-.151,1.176,d,u+.151,1.176,d,.177,alu)
   }else{
     halo(u,1.176,d,.483,.483,.551,j%2?alu:ocker,0,pi/2)
     for(let k=0;k<5;k++){
       const a=k*.4*pi
       wire(u,1.176,d,u,1.176+.224*Math.cos(a),d+.224*Math.sin(a),.039,grau)
     }
   }
 }
 wire(x-.963,1.176,d,x+.963,1.176,d,.067,schwarz)
 for(const s of [-1,1]){
   cyl(x+s*.943,.883,d+.494,.073,.031,.073,alu)
   cyl(x+s*.943,.914,d+.494,.037,.052,.037,schwarz)
 }
 licht(r,x,d,2.311)
}

function wandschmuck(r){
 const {box,sign,wire,halo}=r
 // Eine gerahmte Velozeichnung an der Stirnseite der Leseecke.
 box(1.838,1.641,31.16,.071,1.977,3.782,schwarz)
 box(1.887,1.641,31.16,.046,1.882,3.681,papier)
 for(const s of [-1,1]){
   const z=31.16+s*.831
   halo(1.931,1.352,z,1.005,1.005,.293,grau,0,pi/2)
   wire(1.959,1.352,z,1.959,2.013,31.16+s*.437,.05,rot)
 }
 wire(1.96,2.013,30.723,1.96,2.013,31.597,.062,rot)
 wire(1.96,2.013,30.723,1.96,1.237,31.031,.054,rot)
 wire(1.96,2.013,31.597,1.96,1.237,31.031,.054,rot)
 wire(1.96,1.352,30.329,1.96,1.237,31.031,.054,rot)
 box(1.96,2.088,30.699,.066,.064,.365,schwarz)
 sign('FLYER',1.937,2.358,31.16,.962,.241,grau,papier,pi/2)
 // Wandregale mit Bohnenvorrat und Teedosen
 const d=31.286
 box(-1.841,1.659,d,.08,1.874,3.626,petrol)
 sign('KAFFEE  /  TEE',-1.912,2.346,d,2.52,.247,papier,petrol,-pi/2)
 for(let k=0;k<3;k++){
   const y=.928+.407*k
   box(-1.954,y,d,.31,.072,3.197,eiche,19)
   for(let j=0;j<11;j++){
     if((j+k)%5===0)continue
     const z=d+(j-5)*.26
     r.cyl(-1.984,y+.145,z,.134,.22,.134,k===2?0x895b38:j%4?papier:ocker)
     r.cyl(-1.984,y+.271,z,.142,.031,.142,k===2?alu:petrol)
   }
 }
 r.block(-1.956,d,.308,3.197)
}

export function velobuero(r){
 for(const s of [-1,1])fenster(r,s)
 buehne(r)
 kontrasttafel(r)
 sitzung(r)
 entwurf(r)
 arbeit(r,9.512,14.992,1)
 arbeit(r,9.512,20.517,2)
 material(r)
 kaffee(r)
 lounge(r)
 ablage(r)
 werkstatt(r)
 wandschmuck(r)
}
