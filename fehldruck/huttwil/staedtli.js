import {stoff} from './wind.js'
// Marktgasse und Brunnenplatz. Die Hausachsen kommen aus den Grundrissen,
// die Platzkante aus der AV und SWISSIMAGE 2024. Die Schaufenster und
// verschiebbaren Elemente zeigen verschiedene Jahre und sind angenähert.
// Marktgasse 2–10 im Oktober/November 2022, Brunnenplatz im Juni 2023,
// Eckhaus beim Brunnen und Optik nach Panoramaansichten 2019–2024.
import {banner} from './fahnen.js'
import {site} from './platzmodell.js'
import {axis} from './plaetze.js'
import {vehicle} from './platzleben.js'
import {fronts} from './fronts.js'
import {black,slate,paper,steel,ox,red} from '../druckbogen.js'

const pi=Math.PI,oak=0x996e4a,iron=0x353632,gold=0xe6be68,cream=0xeee0bd
const leaf=[0x546933,0x374f2c,0x466335,0x607c41,0x3c5a39]
// u wächst an der südlichen Ladenzeile nach Osten, v von der Hausflucht
// zur Einbahnstrasse. Die Fahrspur bleibt bis zur Randrinne durchgehend.
const rowAngle=-.349
const line=axis(170.59,-125.67,rowAngle)
const row=(u,v)=>line(u,-v)
export function stadtVorplatz(){
 const strip=(l,r,a,b,surface)=>({type:'paved',surface,
   rings:[[...row(l,a),...row(l,b),...row(r,b),...row(r,a)]]})
 return [
   strip(.1,60.8,0,1.94,'slabs'),strip(.1,60.8,1.94,2.16,'apron'),
   strip(.1,60.8,2.16,7.08,'altbelag'),strip(.1,60.8,7.08,7.38,'slabs')
 ]
}
// Die unterbrochenen blauen Striche liegen im Pflaster. Die Saisonterrasse
// des Pöstli belegt einen Teil der Reihe, der Durchgang am Haus bleibt frei.
const sections=[[1.5,12],[45.6,4]],width=2.89,skew=.56
export function stadtPaint({stroke,blau}){
 for(const [start,count] of sections)for(let j=0;j<=count;j++){
   const u=start+j*width
   const mark=v=>row(u+(v-2.21)*skew,v)
   stroke(mark(2.21),mark(2.96+.093*(j%3)),.095,blau)
   stroke(mark(6.19-.076*(j%4)),mark(7.03),.095,blau)
   if(j%3!==2)stroke(mark(4.14),mark(4.74),.079,blau)
 }
}

function facade(model,id,index=0){
 const {x,z,dx,dz,len,top,n}=fronts(id)[index]
 return {...site(model,x,z,Math.atan2(-dz,dx)),len,top,n}
}

// Die Laternen verjüngen sich unterhalb der Scheiben. Glas, Eckstäbe,
// umlaufende Gesimse und der Deckel haben je einen eigenen Querschnitt.
function lantern({k,pt,box,rod},u,y,v){
 box(u,y,v,.306,.417,.306,0xf5e7bf,12)
 box(u,y-.21,v,.36,.067,.36,iron)
 box(u,y+.236,v,.477,.076,.477,iron)
 for(const i of [-1,1])for(const j of [-1,1])
   rod([u+i*.143,y-.2,v+j*.143],[u+i*.194,y+.22,v+j*.194],.026,iron)
 k.shaft(...pt(u,y+.359,v),.537,.197,.537,iron)
 k.ell(...pt(u,y+.483,v),.089,.117,.089,gold)
}
function cluster({pt,k},u,y,v,r,seed){
 k.ell(...pt(u,y,v),r*1.82,r*1.76,r*1.81,leaf[seed%5])
 for(let j=0;j<6;j++){
   const t=1.0472*j+.6*seed
   k.ell(...pt(u+.546*r*Math.cos(t),y+r*(j%2?.24:-.21),v+.546*r*Math.sin(t)),
    1.01*r,1.12*r,r,leaf[(j+seed)%5])
 }
}
function geranium(s,u,y,v,w){
 for(let i=0;i<5;i++){
   const x=u+w*(i-2)*.17
   s.k.ell(...s.pt(x,y,v),w*.315,.174,.24,leaf[i])
   s.k.ell(...s.pt(x,y+.087+(i%2)*.062,v+.04),.14,.126,.135,i%2?0xbc2826:0xdf4137)
 }
}
function sidewalkLamp(model,x,z){
 const s=site(model,x,z,rowAngle),{k,pt}=s
 k.cyl(...pt(0,.278,0),.208,.683,.208,iron)
 k.cyl(...pt(0,1.802,0),.092,2.84,.092,iron)
 for(const h of [.59,1.78,3.156])k.cyl(...pt(0,h,0),.156,.067,.156,iron)
 k.cyl(...pt(0,1.923,0),.574,.217,.574,iron)
 geranium(s,0,2.078,0,.712)
 lantern(s,0,3.481,0)
 model.ground.post(x,z,.13)
}

// Schräg abgestützte Tafeln mit eigenem Rahmen, Rückblatt und Scharnier.
function board(s,u,v,word,col=0x303e3c){
 const {pt,box,k,a,rod,rise,block}=s,y=rise(u,v)
 for(const side of [-1,1]){
   for(const x of [u-.275,u+.275])
     rod([x,rise(x,v+.23*side)-.012,v+.23*side],[x,y+1.071,v],.039,oak)
   box(u,y+.591,v+.107*side,.56,.931,.036,oak,0,-.215*side)
   box(u,y+.591,v+.132*side,.502,.865,.023,col,0,-.215*side)
 }
 rod([u-.307,y+1.067,v],[u+.307,y+1.067,v],.042)
 k.sign(word,...pt(u,y+.853,v+.095),.459,.116,a,paper,col,0,-.215)
 for(let i=0;i<4;i++)box(u,y+.658-i*.109,v+.14+i*.024,.32-i%2*.105,.021,.012,cream)
 block(u,v,.581,.474)
}

function stadthaus(model){
 const s=facade(model,9017433),{k,pt,box,len}=s,dist=(len-.55)/7
 // Die Wappen über den beiden östlichen Bögen und ihre Wandlichter.
 for(const i of [-1,1]){
   const u=.275+dist+i*.31,y=s.rise(u,1)+3.532
   box(u,y,.098,.56,.578,.121,i===1?ox:0x376383)
   k.cyl(...pt(u,y-.273,.098),.56,.119,.56,i===1?ox:0x376383,0,pi/2,s.a)
   if(i===1)k.poster(banner(k,2),...pt(u,y,.167),.522,.553,s.a)
   else{
     for(const j of [-1,1]){
       s.rod([u-.165*j,y+.125,.172],[u+.165*j,y-.248,.172],.046,paper)
       k.halo(...pt(u+.147*j,y-.255,.172),.132,.132,.29,paper,0,0,s.a)
       box(u-.129*j,y+.085,.183,.097,.113,.022,paper)
     }
     k.ell(...pt(u,y+.172,.176),.103,.112,.048,gold)
   }
 }
 for(const u of [.302,dist+.275,dist*2+.275]){
   const y=s.rise(u,1)+2.21
   box(u,y,.188,.072,.516,.32,iron)
   box(u,y,.345,.235,.413,.228,cream,12)
   for(const t of [-1,1])box(u,y+t*.224,.345,.289,.057,.27,iron)
 }
}

function stockli(model){
 const s=facade(model,1441602),{k,pt,box,rod,a,rise}=s
 const level=rise(s.len/2,.55)
 for(const [i,u] of [.76,3.01,5.17,7.055].entries()){
   const y=level+4.164,theta=.413+i*.021,d=.917
   box(u,y,.124,.137,.251,.217,iron)
   rod([u,y,.179],[u,y+1.52*Math.sin(theta),.179+1.52*Math.cos(theta)],.035,steel)
   const h=y+.999*Math.sin(theta)-d*.5*Math.cos(theta)
   const v=.18+.999*Math.cos(theta)+d*.5*Math.sin(theta)
   box(u,h,v,.024,d,d,[gold,0x385283,ox,red][i],stoff(d/2,false,true),-theta)
   for(const side of [-1,1])k.poster(banner(k,i),...pt(u+.017*side,h,v),d,d,a+side*pi/2,-side*theta,0,stoff(d/2,true,true))
 }
 rod([7.653,level+3.153,.082],[7.653,level+3.153,.66],.06)
 lantern(s,7.653,level+2.923,.649)
 // Hinter den Bögen sind die drei kleinen Schrifteinsätze verschieden.
 for(const [u,w,text] of [[1.45,1.49,'CHAPEAU MAGIQUE'],[3.475,1.24,'Kunsthandwerk'],[5.49,1.38,'Pro Regio Huttwil']]){
   box(u,level+2.199,.401,w,.241,.035,cream)
   k.sign(text,...pt(u,level+2.199,.425),w*.942,.147,a,0x244138,cream)
 }
 const baker=facade(model,1441544)
 board(baker,4.804,1.163,'BIRRER')
 board(baker,.877,1.41,'BECK',0x43648a)
 const h=baker.rise(8.407,.767)
 baker.box(8.407,h+.292,.767,.166,.604,.226,0x346195)
 baker.box(8.407,h+.045,.767,.396,.112,.357,0x2a5489)
 baker.box(8.407,h+.866,.767,.414,.701,.357,0x235498)
 baker.box(8.407,h+1.088,.952,.342,.053,.037,black)
 k.sign('20',...baker.pt(8.407,h+.844,.955),.261,.225,baker.a,paper,0x235498)
 baker.block(8.407,.767,.425,.38)
 const y=baker.rise(3.18,.55)
 baker.box(3.684,y+1.448,.405,1.28,1.749,.039,0x204285)
 for(const [text,dy,w,b] of [['BÄCKEREI',.545,1.019,.14],['BIRRER',.174,1.125,.314],['KONDITOREI',-.212,1.013,.122]])
   k.sign(text,...baker.pt(3.684,y+1.448+dy,.431),w,b,baker.a,paper,0x204285)
}

function topiary(s,u,v,index,small=false){
 const {rise,pt,k,block}=s,y=rise(u,v),r=small?.328:.451
 const trunk=small?1.194:1.492+index*.024
 const paint=small?0x995a43:0x414651
 k.cyl(...pt(u,y+.252,v),.437,.544,.437,paint)
 k.cyl(...pt(u,y+.504,v),.466,.066,.466,paint)
 k.cyl(...pt(u,y+.539,v),.394,.027,.394,0x473723)
 k.cyl(...pt(u,y+(trunk+.497)/2,v),.061,trunk-.492,.061,0x694f36)
 cluster(s,u,y+trunk,v,r,index)
 // Die hinteren Hoteltöpfe liegen bereits in der geschlossenen Trogreihe.
 if(!small||u<7.9)block(u,v,.443,.443)
}

function north(model){
 const hotel=facade(model,1441599),{k,pt,box,len,rise,a}=hotel
 // Gestreifte Volants über den bestehenden sechs Vordächern. Das
 // historische Wirtshausschild bleibt auch bei den jüngeren Farben.
 const base=rise(3.55,.88),y=base+2.561
 for(let j=0;j<6;j++){
   for(let i=0;i<15;i++){
     const u=(j+(i+.5)/15)*len/6,w=len/90-.003,col=i%2?0xb17069:0xf1dbb9
     box(u,y,1.244,w,.166,.034,col)
     box(u,y+.197,.625,w,.021,1.234,col,0,.16)
   }
 }
 for(const [i,u] of [7.513,11.013,15.049,18.84,22.529].entries())topiary(hotel,u,.952,i,true)
 const menu=6.582
 box(menu,base+.174,1.052,.675,.364,.391,0x79433c,19)
 for(const t of [-.266,.266])box(menu+t,base+.793,1.059,.055,1.037,.08,ox)
 box(menu,base+1.088,1.05,.707,.828,.109,ox)
 k.sign('HOTEL',...pt(menu,base+1.246,1.115),.567,.212,a,ox,paper)
 k.sign('Restaurant',...pt(menu,base+.899,1.115),.566,.207,a,black,paper)
 hotel.block(menu,1.05,.703,.387)
 // Die beiden Schaufensterhälften tragen je zwei Kugelbäume. Zwischen
 // ihnen bleiben Kleiderständer, linke Tür und die mittlere Tür frei.
 for(const [i,id] of [9017436,502116807].entries()){
   const s=facade(model,id),g=s.rise(s.len/2,.55),line=g+3.24
   const pitch=(s.top-s.pt(0,line,0)[1])/2
   for(const [j,u] of (i?[1.122,5.553]:[2.88,6.628]).entries())topiary(s,u,1.28,2*i+j)
   const spacing=(s.len-.48)/s.n
   for(let j=0;j<s.n;j++)for(let level=0;level<2;level++){
     const u=.24+(j+.5)*spacing
     const h=line+pitch*(level+.49)-Math.min(1.69,pitch*.603)*.5
     const balcony=!level&&(i?j===0:j===s.n-1)
     const v=balcony?1.15:.283,b=balcony?line+.93:h+.008
     s.box(u,b,v,.851,.197,.256,0x794533,19)
     geranium(s,u,b+.161,v+.044,.895)
   }
 }
 const half=facade(model,9017436),u=half.len-.317,h=half.rise(u,.69)+6.13
 half.rod([u,h,.085],[u,h,1.609],.053)
 half.rod([u,h-.764,.085],[u,h,1.009],.038)
 k.cyl(...half.pt(u,h-.515,1.077),.929,.083,.929,gold,0,pi/2,half.a+pi/2)
 for(const side of [-1,1]){
   const yaw=half.a+side*pi/2
   k.cyl(...half.pt(u+side*.05,h-.515,1.077),.847,.034,.847,0x274b48,0,pi/2,yaw)
   k.sign('N',...half.pt(u+side*.075,h-.515,1.077),.476,.591,yaw,gold,null)
 }
}

// Blick zum Kirchhof. Die Verglasungen beidseits des Portals erhalten
// getrennte flache Oberlichter, gewölbten Türsturz und vergitterte Sockel.
function optik(model){
 const s=facade(model,1441600,1),{k,pt,box,rise,a}=s
 const y=rise(s.len/2,.55)
 for(const u of [1.67,7.01]){
   box(u,y+2.755,.879,2.981,.069,1.064,0xa5baae,0,.177)
   box(u,y+2.506,1.405,2.988,.313,.06,0x35363a)
   for(const i of [-1,1])k.halo(...pt(u+.194*i,y+2.505,1.443),.355,.211,.196,gold,0,0,a)
   box(u,y+2.533,1.444,.13,.034,.023,gold)
   for(const i of [-1,0,1])s.rod([u+i*1.346,y+2.79,.31],[u+i*1.346,y+2.63,1.396],.047,iron)
   box(u,y+.265,.398,.843,.196,.056,0x352d29)
   for(let i=-4;i<=4;i++)box(u+i*.089,y+.265,.433,.02,.192,.02,steel)
 }
 for(let i=-4;i<=4;i++){
   box(4.34+i*.223,y+2.593-i*i*.013,.477,.241,.168,.163,0xb4a591,37,0,-i*.111)
 }
 box(4.34,y+2.536,.556,.29,.312,.149,0xe6d8bf)
 k.halo(...pt(4.34,y+2.55,.637),.208,.213,.188,0xb7a88e,0,0,a)
}

// Stühle, Latten und Gedecke auf engem Vorplatz. U ist die Tischachse,
// die Auflager erhalten die örtliche Höhe des Bodens oder des Decks.
function cafe(s,u,v,floor,paint){
 const {k,pt,box,rod}=s,y=floor(u,v)
 k.cyl(...pt(u,y+.061,v),.383,.139,.383,iron)
 k.cyl(...pt(u,y+.407,v),.068,.689,.068,iron)
 box(u,y+.756,v,.688,.062,.633,paint,19)
 for(const i of [-1,1]){
   const x=u+i*.643,h=floor(x,v)
   for(const j of [-1,1]){
     const t=v+j*.187
     rod([x-.169,h-.016,t],[x+.167,h+.445,t],.03)
     rod([x+.169,h-.016,t],[x-.167,h+.445,t],.03)
     rod([x+.144*i,h+.434,t],[x+.231*i,h+.865,t],.036)
   }
   box(x,h+.44,v,.411,.056,.434,paint,19)
   for(const j of [0,1])box(x+i*(.205+j*.021),h+.716+j*.104,v,.048,.096,.419,paint,19)
   k.cyl(...pt(u+.191*i,y+.803,v+.067*i),.154,.027,.154,paper)
   k.cyl(...pt(u+.191*i,y+.853,v+.067*i),.104,.087,.104,cream)
   k.cyl(...pt(u+.191*i,y+.897,v+.067*i),.076,.009,.076,0x523726)
 }
}

function corner(model){
 const s=facade(model,1441550),{k,pt,box,rise,block,xy}=s
 const y=rise(3.12,1)
 // Die Auftritte bleiben am Eingang offen. Die einzelnen Tische liegen
 // auf der oberen Steinplatte und die Pflanzkästen auf kurzen Konsolen.
 for(const u of [1.87,4.985,10.022,13.397]){
   cafe(s,u,.971,()=>y,0x333d41)
   block(u,.971,1.789,.694)
   box(u,y-.064,1.657,2.265,.134,.624,0x888683)
   for(const i of [-1,1]){
     box(u+i*.841,y-.165,1.64,.135,.226,.627,iron)
     const x=u+.548*i
     box(x,y+.219,1.736,.994,.452,.432,0x4a5055)
     box(x,y+.453,1.736,.906,.031,.365,0x493b31)
     for(const t of [-1,1]){
       const h=1.025+.103*t+.109*i
       k.ell(...pt(x+t*.22,y+.48+h*.453,1.743),.489,h,.47,leaf[Math.round(u+t+i+3)%5])
     }
   }
   block(u,1.684,2.263,.531)
 }
 const wall=facade(model,1441550,1)
 board(wall,7.783,1.036,'PIZZA')
 sidewalkLamp(model,...xy(.416,2.29))
 // Dachlatten der Eckbeschriftung und durchlaufendes schmales Lichtband.
 box(.751,y+2.282,.478,.954,.196,.054,0x244464)
 k.sign('Brunnenplatz',...pt(.751,y+2.282,.514),.928,.159,s.a,paper,0x244464)
 box(7.736,y+2.578,.473,14.646,.041,.052,0xfff2c1,12)
}

function deck(model){
 // Markttage und Winterbilder zeigen eine andere Belegung. Hier ist
 // die Sommerterrasse mit rotem Schirm vom Juni 2023 aufgebaut.
 const s=site(model,...row(41.619,4.713),rowAngle)
 const {k,pt,box,rise,block,rod}=s
 const h=Math.max(...[-2.691,2.691].flatMap(u=>[-1.883,1.883].map(v=>rise(u,v))))+.132
 for(let i=0;i<21;i++)box(0,h-.039,(i-10)*.181,5.432,.077,.174,0x9f805d,19)
 for(const v of [-1.822,1.822]){
   box(0,h-.126,v,5.47,.164,.133,0x605649)
   for(const u of [-2.644,0,2.644]){
     const low=rise(u,v)-.057
     box(u,(h+low)/2,v,.101,h-low,.103,iron)
   }
 }
 for(const i of [-1,1]){
   for(let j=-1;j<=1;j++)box(2.657*i,h+.507+j*.368,0,.081,.067,3.666,0x563f33,19)
   for(const v of [-1.838,0,1.82])box(2.657*i,h+.452,v,.091,1.022,.091,0x563f33)
   for(const v of [-.932,.932])cafe(s,i*1.299,v,()=>h,0x804139)
 }
 for(let i=0;i<5;i++)box((i-2)*1.324,h+.474,-1.828,.086,1.015,.094,iron)
 for(let j=0;j<3;j++)box(0,h+.174+j*.347,-1.814,5.284,.067,.081,0x664d39,19)
 for(const u of [-1.907,0,1.907]){
   box(u,h+.926,-1.917,1.73,.183,.315,0x703e36)
   geranium(s,u,h+1.128,-1.95,1.671)
 }
 k.cyl(...pt(0,h+1.382,0),.061,2.858,.061,oak)
 k.cyl(...pt(0,h+.091,0),.456,.128,.456,iron)
 k.shaft(...pt(0,h+2.619,0),3.659,.626,3.659,0xb5252b)
 k.cyl(...pt(0,h+2.284,0),3.66,.103,3.66,0x962026)
 for(let i=0;i<8;i++){
   const a=i*pi/4
   rod([0,h+1.986,0],[1.732*Math.cos(a),h+2.271,1.732*Math.sin(a)],.036,steel)
 }
 k.ell(...pt(0,h+2.93,0),.46,.087,.46,ox)
 block(0,0,5.449,3.836)
}
function south(model){
 const s=facade(model,9017315)
 for(const u of [3.329,5.877]){
   const y=s.rise(u,.827)
   s.k.cyl(...s.pt(u,y+.249,.827),.486,.528,.486,iron)
   s.k.cyl(...s.pt(u,y+.513,.827),.509,.066,.509,slate)
   geranium(s,u,y+.619,.827,.525)
   s.block(u,.827,.484,.482)
 }
 deck(model)
 sidewalkLamp(model,...row(34.576,2.163))
 sidewalkLamp(model,...row(47.392,2.173))
 // Parkwinkel und Versatz beziehen sich auf dieselben Striche wie stadtPaint.
 const yaw=rowAngle+Math.atan2(1,skew)
 // Längere Fahrzeuge stehen weiter eingerückt. Selbst die Heckkante
 // des Kombis endet vor der schmalen Randrinne.
 for(const [rowIndex,bay,kind,seed,back] of [
   [0,0,3,4],[0,2,0,12,true],[0,6,3,5],
   [0,9,1,8,true],[0,11,0,6],[1,1,0,13],[1,3,3,10]
 ]){
   const v=kind===3?4.746:4.61
   const u=sections[rowIndex][0]+width*(bay+.5)+(v-2.21)*skew
   vehicle(model,...row(u,v),yaw+(back?pi:0),seed,kind)
 }
}

export function staedtli(model){
 stadthaus(model)
 stockli(model)
 north(model)
 optik(model)
 corner(model)
 south(model)
}
