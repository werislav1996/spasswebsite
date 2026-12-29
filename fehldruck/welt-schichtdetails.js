// Zweite Schicht. Die grossen Stücke stehen auf ihren Kollisionskörpern.
// Anzeigen werden beim Laden direkt aus dem jeweiligen Auftrag abgeleitet.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {gast} from './publikum.js'
import {kaiWind,druckVerzug,archivRollen} from './schicht-orte.js'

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
function gedeck(k,b){
 const {box,cyl,ell,sign,halo,flat}=k,{x,z,w,h,d}=b,top=b.y+h/2
 box(x,b.y,z,w,h,d,green,17)
 box(x,top-.04,z,w+.02,.08,d+.02,paper,17)
 flat(x,top+.006,z,.37,d,ox,17)
 for(const j of [-1,1]){
  const X=x+j*.69
  cyl(X,top+.024,z,.51,.044,.51,white)
  halo(X,top+.049,z,.43,.43,.09,gold,0,R)
  if(j<0)for(const a of [-1,0,1])ell(X+.098*a,top+.084,z+.053*a*a,.143,.108,.148,gold)
  box(X+.336*j,top+.013,z,.041,.028,.412,steel)
  box(X,top+.058,z-.37,.47,.153,.016,paper,0,-.26)
  sign(j<0?'DIANA':'M. KELLER',X,top+.071,z-.36,.41,.088,0,ox,paper,0,-.26)
  ell(X+.14,top+.042,z-.35,.154,.046,.027,0xb9966f,8)
 }
 cyl(x,top+.112,z-.28,.183,.226,.183,white)
 cyl(x,top+.222,z-.28,.153,.022,.153,wood)
 ell(x+.11,top+.018,z+.25,.57,.016,.274,wood)
 cyl(x-.04,top+.105,z+.31,.196,.236,.196,white,0,0,0,1.39)
 halo(x-.06,top+.206,z+.31,.112,.117,.162,white)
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
export function sonnensegel(k,m){
 const {x,y,z,h,d}=m.sichtstoff[5],oben=y+h/2
 const {cyl,box,flat,sign,halo}=k
 cyl(x,oben+.104,z,.123,d*m.sichtstoff.length+.17,.123,green,0,R)
 for(const [i,b] of m.sichtstoff.entries()){
  const neigung=(i%2?1:-1)*.18,breite=b.d/Math.cos(neigung)
  box(x,b.y,b.z,b.w,b.h,breite+.014,i%2?green:paper,17,0,neigung)
  const saum=b.y-b.h/2+.039
  box(x,saum,b.z,b.w+.011,.061,breite,gold,0,0,neigung)
  cyl(x,saum-.061,b.z,.079,breite,.079,i%2?green:paper,17,R,neigung)
  halo(x,oben+.071,b.z,.213,.214,.097,gold,0,0,R)
 }
 // Der Läufer und die offenen Enden kennzeichnen den Durchgang.
 flat(x+.69,10.022,z,5.7,1.77,green,17)
 for(const j of [-1,1]){
  flat(x+.69,10.027,z+j*.764,5.7,.054,gold)
  sign('DURCHGANG  ↑',x+j*1.05,10.034,z,1.42,.43,j*R,paper,green,0,-R)
  sign('DU  LAC    /    PETIT  DÉJEUNER',x+j*.102,oben-.28,z,3.82,.384,j*R,paper,green)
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
  sign('MÖWE   /   TROCKEN',x,.74,z+a*(d/2+.015),2.12,.354,a<0?P:0,white,blue)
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
 case 'fruehstueck':return gedeck(k,b)
 case 'dachbeet':return dachbeet(k,b)
 case 'mast':return k.cyl(b.x,b.y,b.z,b.w,b.h,b.d,steel)
 case 'druckstand':return messstand(k,b,moving)
 case 'decklast':return decklast(k,b,moving)
 case 'poller':return festmacher(k,b,moving)
 }
}
// Die Bibliotheksfahne und der Handabzug zeigen dieselbe Korrektur der
// Autorenzeile. Die Satzfächer bleiben für den Griff von Norden frei.
export function abzug(k){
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
