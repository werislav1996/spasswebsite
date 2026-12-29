// Die Kommandoräume und ihre Geräte benutzen die Anschlüsse aus dem
// Bauplan. Je Stufe bleiben die unbeweglichen Teile gemeinsam instanziert.
import {werkhof,hqHoehe} from './werkhof-plan.js'
import {hoch85,schutzdeck84,schrank85} from './werkhof-hqbau84.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbe47,gruen=0x8bf8bb,marine=0x183442,blau=0x275967,cyan=0x75dcfc
const plan=werkhof.solids.filter(b=>b.abAusbau>=10000)
function paneel(k,x,y,z,a,text){
 const {box,sign}=k
 box(x,y,z,.125,.88,1.63,black,6)
 box(x+a*.065,y,z,.018,.79,1.55,marine,6)
 sign(text,x+a*.087,y+.234,z,1.48,.237,a*R,white,blau,0,0,40)
 for(let j=-1;j<=1;j++){
  box(x+a*.088,y-.114,z+j*.5,.023,.274,.413,blau,6)
  for(let i=-1;i<=1;i++)box(x+a*.104,y-.114+i*.065,z+j*.5,.019,.027,.21+.049*((i+j+2)%3),i?cyan:gruen,12)
 }
}
function hochsicherheit(k){
 const {box,sign,cyl,wire,flat}=k
 const g=k.begin()
 g.name='HQ 09 · Leitstelle, Sanitätsraum und Ersatzdiesel'
 for(const {x,y,z,w,d,h,art,abAusbau} of plan){
  if(abAusbau!==10000)continue
  if(art==='diesel85'){
   box(x,y,z,w,h,d,blau,6)
   for(const a of [-1,1]){
    cyl(x,y+1.19,z+a*.925,.46,.74,.46,steel,6)
    box(x,y,z+a*1.52,w+.018,h+.014,.18,gelb,6)
    for(let i=0;i<7;i++)box(x-.874,y+.136*i-.42,z+a*1.11,.045,.056,.5,black,6)
   }
   sign('DIESEL  /  G-2',x-.897,y+.757,z,1.64,.196,-R,black,gelb,0,0,42)
   wire(x,-.736,z,x,-.736,5,.14,steel)
   wire(x,-.736,5,4.8,-.47,5,.14,steel)
  }
  if(art==='wand85'){
   box(x,y,z,w,h,d,marine,6)
   for(const a of [-1,1])box(x,y+.38*a,z,w+.02,.077,d+.02,petrol,12)
  }
  if(art==='sani85'){
   box(x,y,z,w,h,d,light,6)
   box(x,y+.47,z,w+.04,.091,d+.02,paper,6)
   box(x-.4,y+1.29,z,.21,1.65,d,marine,6)
   for(let i=-1;i<=1;i++){
    box(x+.53,y,z+i*1.16,.022,.68,1.09,blau,6)
    box(x+.55,y+.15,z+i*1.16,.036,.058,.411,light,6)
    box(x-.26,y+1.514,z+i*1.16,.14,.67,.77,paper,6)
    box(x-.18,y+1.514,z+i*1.16,.04,.41,.13,red,12)
    box(x-.18,y+1.514,z+i*1.16,.04,.13,.41,red,12)
   }
   for(const a of [-1,1]){
    box(x+.12,y+.715,z+1.24*a,.48,.389,.716,red,6)
    for(let i=0;i<3;i++)cyl(x+.13,y+.656,z+a*(.22+.167*i),.116,.287,.116,cyan,6)
    flat(x+1.55,-3.18,z+1.13*a,1.35,.076,gruen,12)
   }
   sign('ERSTE HILFE    /    F',x-.152,y+1.053,z,2.56,.25,R,white,blau,0,0,42)
  }
 }
 box(-5.44,-.608,10.7,2.61,.61,.16,blau,6)
 sign('SANITÄT',-5.44,-.606,10.61,2.24,.36,P,white,blau,0,0,48)
 sign('F   /   LEITSTELLE',7.434,.954,3.65,1.94,.264,-R,black,gelb,0,0,42)
 box(-1.765,9.908,7,.032,.86,3.55,charcoal,6)
 for(const a of [-1,1])for(let j=-2;j<=2;j++)box(-1.738,9.9+.129*j,7+1.279*a,.039,.071,.665,j===2?petrol:steel,j===2?12:6)
 paneel(k,-1.69,9.883,7,1,'F   /   LEITSTELLE')
 paneel(k,-3.816,schutzdeck84+.714,12,1,'F   /   DROHNE')
 const {x,z}=schrank85
 box(x-.169,1.774,z,.16,1.18,2.23,charcoal,6)
 for(let i=-2;i<=2;i++)box(x-.074,1.773,z+i*.405,.066,1.07,.061,steel,6)
 for(let j=0;j<2;j++){
  const y=1.39+j*.371
  box(x,y,z+.29,.159,.134,.777,j?marine:slate,6)
  box(x,y-.05,z+.818,.14,.171,.333,black,6)
  cyl(x,y,z-.454,.07,.796,.07,steel,6,R)
  box(x,y-.123,z+.061,.117,.185,.173,black,6,-.17)
  box(x,y+.087,z+.263,.093,.056,.289,petrol,12)
 }
 sign('WAFFENWERKBANK    /    F',x+.078,2.178,z,2.143,.274,R,black,gelb,0,0,44)
 sign('F   /   WAFFEN',x+.07,.96,z,1.789,.272,R,white,blau,0,0,40)
 for(const y of [-.322,3.884,7.883,11.887])for(const a of [-1,1]){
  wire(a*1.39,y,2,a*1.39,y,12,.059,red,'beam',6)
  for(const z of [3,7,11])cyl(a*1.39,y-.101,z,.148,.193,.148,steel,6)
 }
 k.end()
 return g
}

function festung(k){
 const {box,cyl,wire,sign,flat}=k
 const g=k.begin()
 g.name='HQ 10 · Nordplattform, Ecktürme und Kommandoschutz'
 for(const {x,y,z,w,h,d,art,floor} of plan){
  if(art==='wand85'&&y>0){
   box(x,y,z,w,h,d,marine,6)
   for(let i=-2;i<=2;i++)box(x,y+i*.225,z,w+.026,.153,d-.05,steel,6)
  }
  if(art!=='hoch85')continue
  box(x,y,z,w,h,d,floor?slate:marine,6)
  if(floor)continue
  box(x,y+.409,z,w+.017,.079,d+.017,steel,6)
  box(x,y+.294,z,w+.024,.044,d+.024,gelb,12)
 }
 for(const {x,y,z,w,d,seite:a,name} of hoch85){
  const xx=x+a*(w/2+.086),nord=z<0?-1:1
  const links=x===0
  for(const j of [-1,1]){
   // Träger an den Aussenkanten, Treppen und freier Wehrgang liegen
   // innerhalb der Streben. Die Scharte liegt zur Dachmitte.
   const X=links?j*3.46:-a*12.83,Z=links?-3.83:z+j*1.21
   wire(X,hqHoehe,Z,X,y-.165,Z,.204,marine,'beam',6)
   wire(X,hqHoehe+2.14,Z,links?X:x+.55*a,y-.175,links?z+1.27:Z,.184,steel,'beam',6)
   box(X,y-.45,Z,.24,.438,.24,gelb,6)
   wire(xx,hqHoehe,z+j*.5,xx,y+.442,z+j*.5,.071,gelb)
   for(const b of [-1,1]){
    const u=x+j*(w/2-.135),v=z+b*(d/2-.135)
    box(u,y+.475,v,.307,.965,.301,blau,6)
    cyl(u,y+1.023,v,.178,.159,.178,b===nord?red:gruen,12)
   }
   flat(x,y+.007,z+j*(d/2-.416),w-.7,.054,gelb,12)
  }
  const stufen=Math.round((y-hqHoehe)/.316)
  for(let i=1;i<=stufen;i++)box(xx,hqHoehe+(y-hqHoehe)*i/stufen,z,.091,.057,.999,steel,6)
  box(xx,y-.518,z,.063,.371,1.723,blau,6)
  sign(name.toUpperCase(),xx+a*.039,y-.518,z,1.586,.226,a*R,white,blau,0,0,40)
  sign(name.toUpperCase(),x,y+.409,z+nord*(d/2+.009),w*.77,.34,nord>0?0:P,white,blau,0,0,40)
  for(let i=-1;i<=1;i++)flat(x,y+.018,z+i*.197,.75,.063,steel,6)
 }
 k.end()
 return g
}

export function kommandobild85(k){
 const basis=hochsicherheit(k),komplex=festung(k)
 const luefter=k.begin(6.64,-1.22,3)
 for(let i=0;i<4;i++)k.box(6.64,-1.22,3,.066,.126,1.16,steel,6,0,i*P/4)
 k.end()
 const strom=k.begin()
 for(let i=0;i<6;i++)k.box(5.834,-1.567,2.442+i*.221,.032,.077,.148,gruen,12)
 k.end()
 const sani=k.begin()
 k.box(-7.371,5.986,3.47,.044,.042,1.45,gruen,12)
 k.box(-6.89,-2.17,13.3,.044,.042,1.45,gruen,12)
 k.end()
 const sprueher=k.begin()
 for(const x of [-1.39,1.39])for(const z of [3,7,11])for(let i=0;i<12;i++){
  const u=Math.sin(2.4*i),v=Math.cos(2.4*i),r=.434+.24*(i%4),y=2.78-r*1.64
  k.wire(x+r*u,y,z+r*v,x+(r+.121)*u,y-.298,z+(r+.121)*v,.034,cyan,'beam',13)
 }
 k.end()
 const reparatur=k.begin(0,hqHoehe,8)
 k.halo(0,hqHoehe,8,3.36,3.36,.282,gruen,13,R)
 k.end()
 return (s,opt,stufe,v)=>{
  const h=s.hof,t=h.zeit
  basis.visible=stufe>=9
  komplex.visible=stufe>=10
  basis.position.y=stufe===9?(v-1)*.71:0
  komplex.position.y=stufe===10?(v-1)*.93:0
  luefter.visible=basis.visible
  strom.visible=basis.visible&&h.notbetrieb85
  if(!opt.motion&&strom.visible)luefter.rotation.y=t*7
  sani.visible=basis.visible&&h.quartier84?.hilfe85!==h.welle
  const wasser=h.wasser85
  sprueher.visible=basis.visible&&!!wasser&&t-wasser.ab<1.9
  if(sprueher.visible)sprueher.position.y=wasser.p.y+(opt.motion?0:.18-.32*((t-wasser.ab)*4%1))
  reparatur.visible=komplex.visible&&!opt.flash&&t-h.wartung85<1.21
  if(reparatur.visible)reparatur.position.y=hqHoehe+.24+(opt.motion?0:(t-h.wartung85)*1.61)
 }
}
