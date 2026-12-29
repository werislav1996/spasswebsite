// Zweite Schicht. Die grossen Stücke stehen auf ihren Kollisionskörpern.
// Anzeigen werden beim Laden direkt aus dem jeweiligen Auftrag abgeleitet.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {gast} from './publikum.js'
import {vorhangBreite,kaiWind,druckVerzug,archivRollen} from './schicht-orte.js'

const P=Math.PI,R=P/2,gold=0xf4bb41,blue=0x164568,wood=0x82522e,green=0x214c47
function gepaeck(k,b,moving){
 const {box,cyl,sign,wire,begin,end}=k,{x,y,z,w,h,d}=b
 box(x,y,z,w,h,d,blue,6)
 box(x,h-.055,z,w+.025,.11,d+.025,steel,6)
 for(const j of [-1,1]){
  box(x+j*1.72,.49,z+.78,.46,.79,.04,charcoal,7)
  sign('GEPÄCK    /    BAND  2',x,.59,z+j*.79,2.78,.39,j<0?P:0,white,blue)
 }
 const X=x-.64
 // Der Schlafanzug ist noch festgeschnallt, der zweite Gurt liegt offen.
 box(X,h+.12,z,1.65,.24,1.02,wood,14)
 box(X,h+.251,z,1.52,.045,.9,ox,17)
 box(X,h+.39,z,1.22,.24,.67,paper,17)
 box(X-.22,h+.52,z,.74,.08,.66,blue,17)
 box(X,h+.66,z-.49,1.64,.87,.11,wood,14,-.13)
 for(const j of [-1,1])box(X+j*.33,h+.57,z+(j>0?.48:0),.074,.028,.98,gold,0,j>0?.62:0)
 wire(X-.17,h+.18,z+.61,X+.17,h+.18,z+.61,.058,black)
 // Der Vorschub der gelochten Marken folgt dem hörbaren Drucktakt.
 const u=x+1.25
 box(u,h+.22,z+.22,.87,.44,.74,charcoal,6)
 cyl(u,h+.49,z-.04,.39,.71,.39,paper,0,0,0,R)
 box(u,h+.34,z+.6,.68,.08,.04,black)
 box(u+.32,h+.15,z+.6,.079,.08,.04,petrol,12)
 const marke=begin(u,h+.34,z+.625)
 box(u,h+.34,z+.625,.53,.019,.65,paper)
 sign('ZRH   02',u,h+.355,z+.63,.45,.14,0,black,paper,0,-R)
 for(let i=-6;i<=6;i++)box(u+i*.034,h+.356,z+.805,i%3?.009:.021,.013,.106,black)
 end()
 moving.push(s=>{marke.position.z=z+.405+.319*Math.min(1,(s.t%2.4)/.64)})
}
export function hallenweg(k,moving){
 const {sign,wire,begin,end,box,flat,cyl}=k
 // Beide Pfeile hängen vor dem Hallenpfeiler und haben eine Rückseite
 // für Reisende, die von der Annahme zum Schalter zurückkommen.
 box(43.25,3.78,46,10.22,.95,.14,blue)
 sign('←  GALERIE   /   UNTERFÜHRUNG  →',43.25,3.78,46.08,10.12,.79,0,white,blue)
 sign('BILLETTE   /   HALLE    ↑',43.25,3.78,45.92,8,.74,P,white,blue)
 for(const x of [38.5,48])wire(x,4.24,46,x,13,46,.045,charcoal)
 // Ab dem oberen Absatz zieht sich ein gerippter Leitstreifen an
 // der Bank vorbei. Die Querlinie lässt die Fluchtbahn vor dem Kiosk frei.
 for(const j of [-1,0,1]){
  flat(62.04+j*.11,5.035,22.43,.046,6.41,gold)
  flat(56.31,5.035,25.64+j*.11,11.48,.046,gold)
 }
 for(let i=0;i<5;i++)flat(63.96,5.034,19+i*.11,2.65,.049,gold)
 // Zurückgelassener Schal und Reiseflasche auf der Sitzfläche.
 box(59.72,5.524,21.29,.83,.038,.43,ox,17)
 box(59.72,5.37,21.58,.83,.34,.036,ox,17)
 for(const j of [-1,1])box(59.72+j*.31,5.368,21.601,.056,.339,.01,gold)
 cyl(58.95,5.648,21.32,.141,.284,.141,blue)
 cyl(58.95,5.814,21.32,.152,.058,.152,steel)
 const gastgeber=gast(k,19.4,0,60.58,9)
 gastgeber.body.rotation.y=.51
 gastgeber.arm.rotation.z=1.51
 for(const offen of [true,false]){
  const schild=begin()
  sign(offen?'GLEIS  2   ↑':'HALLE   →',16,2.96,60.27,4.2,.62,0,offen?black:white,offen?petrol:blue)
  end()
  moving.push(s=>schild.visible=!!s.flags.emilWeg===offen)
 }
 moving.push(s=>{
  const {body,head,arm}=gastgeber
  body.visible=!s.flags.emilWeg
  const alarm=s.schutzAt!=null
  body.scale.y=alarm?.65:1
  head.rotation.y=alarm?-.6:.34*Math.sin(s.t)
  arm.rotation.z=alarm?.17:1.45+.14*Math.sin(s.t*2.5)
  arm.rotation.x=alarm?-2.6:0
 })
}
function zeitungsstand(k,b){
 const {box,sign,wire,flat,cyl}=k,{x,y,z,w,h,d}=b
 const lo=y-h/2,hi=lo+h,front=z-d/2
 box(x,y-.085,z,w,h-.17,d,wood,14)
 box(x,lo+.063,z,w+.034,.127,d+.027,charcoal)
 box(x,hi-.196,z,w+.041,.076,d+.033,ox)
 // Die gebündelten Exemplare liegen niedriger als die stehende
 // Augenlinie. Die Anzeige darüber hängt separat vom Hallendach.
 for(let i=-2;i<=2;i++){
  const X=x+i*.707,Y=hi-.027*Math.abs(i)
  box(X,y,front-.012,.647,.721,.037,paper)
  sign('MORGENROT',X,y+.27,front-.035,.619,.123,P,white,ox)
  for(let j=0;j<6;j++)box(X,y+.134-j*.071,front-.037,.48-(j+i+3)%3*.054,.024,.012,slate)
  box(X,(hi-.158+Y)/2,z,.574,Y-hi+.158,.79,paper)
  flat(X,Y+.009,z,.062,.804,ox)
  for(const j of [-1,1])box(X+.183*j,Y+.009,z+.28,.154,.022,.086,black)
 }
 box(x,8.05,z,4.26,1.03,.19,ox)
 for(const j of [-1,1]){
  wire(x+j*1.84,8.51,z,x+j*1.84,10.71,z,.049,steel)
  cyl(x+j*1.84,8.53,z,.11,.126,.11,steel)
  const a=j<0?P:0
  sign('MORGENROT',x,8.191,z+j*.108,3.91,.555,a,white,ox)
  sign('SPÄTAUSGABE    /    2  FR.',x,7.746,z+j*.108,4.24,.334,a,black,gold)
 }
}
function gedeck(k,b,moving){
 const {box,cyl,ell,sign,halo,flat,begin,end,wire}=k,{x,z,w,h,d}=b,top=b.y+h/2
 // Intarsien im Boden und acht Milchglaskugeln zwischen den Pflanztrögen.
 flat(x+1.25,10.011,z,10,10.8,0xc6ab80,14)
 for(const j of [-1,1]){
  flat(x+1.25,10.014,z+j*5.17,9.62,.142,green)
  flat(x+1.25+j*4.72,10.014,z,.142,10.45,green)
  cyl(54.36,12.04,13.3+j*4.8,.089,2.54,.089,green)
  ell(54.36,13.34,13.3+j*4.8,.207,.235,.207,gold)
 }
 const leine=i=>[54.36,12.64+.62*(i/4)**2,13.3+i*1.2]
 for(let i=-4;i<4;i++){
  const [X,Y,Z]=leine(i+.5)
  wire(...leine(i),X,Y,Z,.025,green)
  wire(X,Y,Z,...leine(i+1),.025,green)
  cyl(X,Y-.091,Z,.062,.193,.062,gold)
  ell(X,Y-.253,Z,.249,.249,.249,0xffe2a7,12)
 }
 box(x,b.y-.02,z,w,h-.04,d,green,17)
 box(x,top-.04,z,w+.02,.08,d+.02,paper,17)
 flat(x,top+.006,z,.37,d,ox,17)
 for(const j of [-1,1]){
  const X=x+j*.69
  cyl(X,top+.024,z,.51,.044,.51,white)
  halo(X,top+.049,z,.43,.43,.09,gold,0,R)
  if(j>0){
   // Die silberne Haube ist gerade abgenommen worden.
   for(let a=-3;a<=3;a++){
    const r=.139-.022*Math.abs(a)
    ell(X+.053*a,top+.096-.01*Math.abs(a),z+.014*a*a-.052,.097,r,r,a%2?0xc97b2e:0xe09b40,0,0,-.19*a)
   }
   cyl(X+.061,top+.061,z+.412,.439,.035,.439,steel)
   ell(X+.061,top+.094,z+.412,.418,.282,.418,steel)
   halo(X+.061,top+.25,z+.412,.113,.093,.166,gold)
  }
  box(X+.336*j,top+.013,z,.041,.028,.412,steel)
  box(X,top+.058,z-.37,.47,.153,.016,paper,0,-.26)
  sign(j<0?'DIANA':'M. KELLER',X,top+.071,z-.36,.41,.088,0,ox,paper,0,-.26)
  ell(X+.14,top+.042,z-.35,.154,.046,.027,0xb9966f,8)
 }
 // Espressotasse und Untertasse am Platz von Diana. Nach dem Trinken
 // bleibt der goldene Löffel mit einem Kaffeering auf dem Porzellan.
 const u=x-.69,tasse=begin(u,top,z)
 cyl(u,top+.123,z,.165,.144,.165,white)
 cyl(u,top+.194,z,.17,.019,.17,gold)
 cyl(u,top+.202,z,.145,.007,.145,0x522708)
 ell(u-.016,top+.206,z-.017,.097,.004,.046,0xdeaa6a)
 halo(u+.097,top+.134,z,.096,.097,.158,white)
 end()
 moving.push(s=>tasse.visible=!s.flags.espresso)
 halo(u,top+.05,z,.157,.157,.039,wood,0,R)
 box(u-.143,top+.057,z,.023,.014,.284,steel,0,0,.18)
 ell(u-.169,top+.066,z-.134,.065,.016,.083,gold)
 // Kanne mit Ausguss und Bügel, gefaltete Leinenserviette im Messingring.
 ell(x,top+.172,z-.16,.297,.374,.297,steel)
 cyl(x,top+.339,z-.16,.202,.042,.202,gold)
 ell(x,top+.379,z-.16,.077,.064,.077,green)
 halo(x+.144,top+.197,z-.16,.19,.218,.124,gold)
 wire(x-.111,top+.16,z-.16,x-.235,top+.31,z-.16,.066,steel)
 for(let i=-1;i<=1;i++)cyl(x,top+.079,z+.313+i*.068,.113,.488,.113,paper,17,0,0,R)
 halo(x,top+.083,z+.313,.255,.177,.15,gold,0,0,R)
 sign('CAFÉ   DU   LAC',x-1.243,top-.247,z,1.04,.185,-R,gold,green)
}
function dachbeet(k,b){
 const {box,ell,cyl,wire,sign}=k,{x,y,z,w,h,d}=b,oben=y+h/2
 box(x,y,z,w,h,d,wood,14)
 box(x,oben-.047,z,w+.038,.094,d+.041,green)
 box(x,oben,z,w-.081,.018,d-.11,charcoal)
 for(const j of [-1,1])box(x,y,z+j*(d/2-.25),w+.029,h,.061,steel)
 const lavendel=z<13
 sign(lavendel?'LAVANDE':'MENTHE',x-w/2-.01,y+.04,z,1.19,.217,-R,paper,green)
 for(let i=-4;i<=4;i++){
  const Z=z+i*.331,X=x+.099*Math.sin(i*4)
  ell(X,oben+.065,Z,.43,.294,.436,green)
  for(const j of [-1,1]){
   const H=oben+.34+.073*Math.cos(i+j)
   wire(X,oben+.119,Z,X+.11*j,H,Z-.057*j,.023,green)
   if(lavendel)cyl(X+.11*j,H,Z-.057*j,.081,.23,.081,i%2?0x9d90cf:0xb6a0ed)
   else ell(X+.11*j,H-.069,Z-.057*j,.257,.096,.14,0x76a359,0,0,i,-j*.598)
  }
 }
}
export function sonnensegel(k,m,moving){
 const {x,y,h,d}=m.sichtstoff[5],oben=y+h/2,z=13
 const {cyl,box,flat,sign,halo,begin,end}=k
 cyl(x,oben+.104,z,.123,d*m.sichtstoff.length+.17,.123,green,0,R)
 // Feste Blende vor der Schiene, darunter zwei unabhängig geraffte Hälften.
 box(x,oben-.199,z,.232,.516,6.98,green,17)
 box(x,oben-.462,z,.248,.047,6.98,gold)
 flat(x+.69,10.022,z,5.7,1.77,green,17)
 for(const j of [-1,1]){
  flat(x+.69,10.027,z+j*.764,5.7,.054,gold)
  // Eine Raute bleibt von beiden Zugängen aus lesbar.
  flat(x+j*1.1,10.034,z,.66,.66,gold,0,P/4)
  flat(x+j*1.1,10.036,z,.51,.51,green,0,P/4)
  flat(x+j*1.1,10.038,z,.18,.18,gold,0,P/4)
  sign('DURCHGANG   /   CAFÉ DU LAC',x+j*.123,oben-.196,z,4.23,.347,j*R,paper,green)
  const fluegel=begin(x,oben,z+j*3.5)
  for(const [i,b] of m.sichtstoff.entries()){
   if((b.z-z)*j<0)continue
   const neigung=(i%2?1:-1)*.18,breite=b.d/Math.cos(neigung)
   box(x,b.y,b.z,b.w,b.h,breite+.014,i%2?green:paper,17,0,neigung)
   const saum=b.y-b.h/2+.039
   box(x,saum,b.z,b.w+.011,.061,breite,gold,0,0,neigung)
   cyl(x,saum-.061,b.z,.079,breite,.079,i%2?green:paper,17,R,neigung)
   halo(x,oben+.071,b.z,.213,.214,.097,gold,0,0,R)
   if(Math.abs(b.z-z)<d)box(x,b.y,b.z-j*(d/2-.025),.083,b.h,.049,gold)
  }
  end()
  moving.push(s=>fluegel.scale.z=vorhangBreite(s))
 }
}
function messstand(k,b,moving){
 const {x,y,z,w,h,d}=b,{box,cyl,wire,sign,begin,end}=k
 box(x,y,z,w,h,d,green,6)
 const front=z+d/2
 for(const j of [-1,1]){
  const X=x+j*.574,ziel=j<0?10:55,farbe=j<0?petrol:gold
  // Abgriff über Kopf, unterhalb der Galerie. Die Querung auf der
  // Südseite sitzt über den Rackreihen und lässt den Weg am Band frei.
  wire(37,3.75,ziel,X,3.75,ziel,.124,farbe)
  wire(X,3.75,ziel,X,3.75,z,.124,farbe)
  wire(X,3.75,z,X,h,z,.124,farbe)
  cyl(X,1.44,front,.96,.19,.96,charcoal,0,R)
  cyl(X,1.44,front+.112,.83,.044,.83,paper,0,R)
  for(let i=-4;i<=4;i++){
   const a=i*P/6
   box(X+.335*Math.sin(a),1.44+.335*Math.cos(a),front+.147,.036,.092,.019,i===4?ox:slate,0,0,0,-a)
  }
  sign(j<0?'A   /   6 BAR':'B   /   3 BAR',X,2.114,front+.012,1.04,.231,0,farbe,black)
  const zeiger=begin(X,1.44,front+.17)
  box(X,1.58,front+.17,.035,.33,.024,red)
  cyl(X,1.44,front+.17,.127,.09,.127,black,0,R)
  end()
  const lampe=begin()
  box(X,.64,front+.012,.84,.19,.056,farbe,12)
  sign('BETRIEB',X,.64,front+.046,.74,.153,0,black,farbe)
  end()
  moving.push(s=>{
   lampe.visible=!!s.flags[j<0?'kaltA':'kaltB']
   zeiger.rotation.z=lampe.visible?(j<0?-P/3:P/6):2*P/3
  })
 }
 sign('↑  VERLAD  +5 m',x,.272,front+.014,w-.41,.228,0,white,blue)
 // Die letzte Steigleitung endet am Geländer des oberen Servicewegs.
 wire(x,2.36,z,x,5.91,z,.13,steel)
 wire(x,5.91,z,x,5.91,11,.13,steel)
 sign('SERVICEBRÜCKE    →',x,5.74,11.19,3.71,.434,0,black,gold)
}
function decklast(k,b,moving){
 const {x,y,z,w,h,d}=b,{box,sign,begin,end}=k
 box(x,y,z,w,h,d,wood,14)
 box(x,h,z,w+.06,.058,d+.04,blue,17)
 for(const a of [-1,1]){
  box(x+a*1.28,y,z,.116,h+.096,d+.134,gold,17)
  if(a>0)sign('MÖWE   /   TROCKEN',x,.74,z+d/2+.015,2.12,.354,0,white,blue)
 }
 // Der Deckruf wird vor dem Schwenken an der Nordseite der Kiste getrennt.
 const Z=z-d/2-.058
 box(x,.893,Z,1.641,1.021,.108,slate,6)
 box(x,.881,Z-.061,1.504,.916,.037,black)
 sign('KRAN   /   DECKRUF',x,1.209,Z-.084,1.47,.191,P,black,gold)
 sign('DECKRUF',x-w/2-.02,.828,z,2.34,.426,-R,black,gold)
 const hebel=begin(x,.81,Z-.109)
 box(x,.923,Z-.109,.113,.283,.074,steel)
 box(x,1.053,Z-.116,.419,.11,.087,red)
 end()
 moving.push(s=>hebel.rotation.z=s.flags.kaiRelais?P:0)
 for(const [zustand,farbe,text] of [[0,slate,'AUS'],[1,gold,'EIN'],[2,petrol,'GETRENNT'],[3,red,'GESPERRT']]){
  const lampe=begin(x,.788,Z-.099)
  for(const j of [-1,1])k.cyl(x+j*.54,.901,Z-.096,.208,.067,.208,farbe,zustand?12:0,R)
  sign(text,x-.481,.622,Z-.087,.489,.145,P,white,black)
  end()
  moving.push(({flags:f})=>lampe.visible=zustand===(f.kaiRelais?2:f.ketteA||f.deckAlarm?3:f.stromkai?1:0))
 }
 // Die lose Seite faltet sich bei Südschub hoch und bleibt an beiden
 // Spanngurten fest. Die Markierung ist auch vom Kran aus zu sehen.
 const lippe=begin(x,h,z+d/2)
 for(let n=-4;n<=4;n++){
  const X=x+n*.251,H=1.18-.025*n*n
  box(X,h-H/2,z+d/2+.06,.271,H,.043,blue,17,.024*n)
  box(X,h-H+.071,z+d/2+.091,.266,.093,.024,gold,17,.024*n)
 }
 end()
 moving.push((s,_,u,o)=>{
  const {spannung}=kaiWind(s.t)
  lippe.rotation.x=-.094-spannung*(1.62+(o.motion?0:.11*Math.sin(15*s.t)))
 })
}
function festmacher(k,b,moving){
 const {x,y,z,h}=b,{cyl,wire,begin,end}=k
 cyl(x,.104,z,.84,.208,.84,slate)
 cyl(x,y,z,.48,h,.48,black)
 cyl(x,h-.08,z,.78,.16,.78,gold)
 for(const offset of [.41,.56,.71])cyl(x,offset,z,.62,.14,.62,paper,17)
 // Zwei Seilhälften mit gemeinsamem Durchhang, an beiden Enden fixiert.
 const enden=[[x,.71,z],[42.4,4.65,55]],mitte=enden[0].map((a,i)=>(a+enden[1][i])/2)
 for(const [X,Y,Z] of enden){
  const seil=begin(X,Y,Z)
  wire(X,Y,Z,...mitte,.126,paper)
  end()
  moving.push(s=>{seil.scale.y=1-.71*(1-kaiWind(s.t).spannung)/(mitte[1]-Y)})
 }
}
export function schichtDetail(k,b,moving){
 k.shade(b.x,b.y-b.h/2,b.z,b.w+.2,b.d+.2)
 switch(b.detail){
 case 'etiketten':return gepaeck(k,b,moving)
 case 'zeitungsstand':return zeitungsstand(k,b)
 case 'fruehstueck':return gedeck(k,b,moving)
 case 'dachbeet':return dachbeet(k,b)
 case 'mast':return k.cyl(b.x,b.y,b.z,b.w,b.h,b.d,steel)
 case 'druckstand':return messstand(k,b,moving)
 case 'decklast':return decklast(k,b,moving)
 case 'poller':return festmacher(k,b,moving)
 }
}
export function bordweste(k,moving){
 const {box,flat,sign,begin,end}=k
 const x=49.8,y=11.103,z=63
 const weste=begin(x,y,z)
 box(x,y+.061,z,.812,.122,.596,green,17)
 for(const j of [-1,1]){
  box(x+j*.227,y+.09,z+.312,.181,.112,.242,green,17)
  box(x+j*.364,y+.09,z-.042,.073,.103,.549,black,17)
  box(x+j*.143,y+.16,z-.135,.228,.093,.192,slate,17)
  flat(x+j*.143,y+.211,z-.156,.204,.051,gold)
 }
 sign('SCHUTZ',x,y+.132,z+.14,.534,.13,P,white,black,0,-R)
 end()
 moving.push(s=>weste.visible=!s.flags.bordweste)
 sign('BORDWESTE',x,10.89,z-.655,1.788,.213,P,black,gold)
 sign('WESTE  +   ↑',44,7.023,40.89,2.35,.322,P,white,green)
}
// Die Bibliotheksfahne und der Handabzug zeigen dieselbe Korrektur.
export function abzug(k,moving){
 const {box,sign,wire,cyl,flat}=k
 // Auch in der Bibliothek kommt man von Norden an den Tisch.
 for(const [x,y,z] of [[24.58,.829,15.56],[57.76,1.224,15.51]]){
  box(x,y,z,1.19,.029,.89,paper)
  sign('MORGENROT',x,y+.021,z+.301,1.08,.176,P,black,paper,0,-R)
  for(let i=-2;i<=2;i++)flat(x,y+.021,z+i*.054,.92,.013,slate)
  sign('ANONYM',x+.25,y+.021,z-.277,.507,.143,P,black,paper,0,-R)
  wire(x+.512,y+.034,z-.324,x-.039,y+.034,z-.239,.022,red)
  sign('DIANA',x-.271,y+.021,z-.277,.458,.165,P,ox,paper,0,-R)
 }
 const stempel=k.begin(24.53,.857,15.56)
 sign('GUT ZUM DRUCK',24.53,.857,15.56,.794,.158,P,white,green,.153,-R)
 k.end()
 moving.push(s=>stempel.visible=!!s.flags.korrektur)
 box(23.801,.822,15.555,.251,.098,.17,wood)
 cyl(23.801,.945,15.555,.093,.166,.093,wood)
 k.ell(23.801,1.026,15.555,.16,.117,.16,ox)
 sign('KORREKTUR',24.58,.658,15.014,1.89,.218,P,paper,green)
 cyl(58.47,1.245,15.49,.037,.51,.037,ox,0,R,.164)
 // Eingelassene Rollen vor den beiden Archivportalen.
 for(const x of archivRollen.tore)for(let i=-2;i<=2;i++)
  cyl(x,.008,archivRollen.z+i*.106,.068,3.53,.068,steel,6,0,0,R)
}
export function druckStand(s){
 const zeit=(s.finalAt??s.t)-(s.druckStart??s.t)-druckVerzug(s)
 return s.flags.druckLaeuft?Math.min(16,Math.max(0,1+Math.floor((zeit-2.25)*2.48))):0
}
// Am Kran und am Kopf der Rampe ist dieselbe Windmessung ablesbar.
export function windanzeige(k,moving){
 const {box,sign,begin,end}=k,orte=[[27,3.37,31],[33,6.56,9.28]]
 for(const [x,y,z] of orte){
  box(x,y,z+.145,3.46,.76,.169,charcoal,6)
  for(let i=-1;i<=1;i++)box(x+i*1.59,y+.31,z+.234,.092,.045,.04,steel)
 }
 const anzeigen=['WINDPAUSE','BÖE NAHT','BÖE  /  DUCKEN'].map((text,i)=>{
  const feld=begin()
  for(const [x,y,z] of orte){
   sign(text,x,y,z+.243,3.11,.46,0,[petrol,gold,white][i],i===2?ox:black)
   box(x,y-.29,z+.242,3.06,.063,.021,[petrol,gold,red][i],12)
  }
  end();return feld
 })
 moving.push(s=>{
  const wind=kaiWind(s.t),index=wind.warnung?1:wind.spannung>.015?2:0
  for(let i=0;i<anzeigen.length;i++)anzeigen[i].visible=i===index
 })
}
