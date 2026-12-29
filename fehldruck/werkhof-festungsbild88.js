// Zentrale, Helipad und Panoramadeck. Auf der Lageplatte melden sich
// die vier Bezirke mit ihrer aktuellen Farbe und einem Angriffssignal.
import {werkhof} from './werkhof-plan.js'
import {bezirke84,imBesitz} from './werkhof-felder85.js'
import {helipad88,pult88,karte88} from './werkhof-hqbau84.js'
import {strom86} from './werkhof-posten86.js'
import {black,charcoal,steel,slate,white,paper,petrol,red} from './world-ink.js'
import {clamp} from './space.js'
const R=Math.PI/2,beide=[-1,1],gold=0xf6ba50,mint=0x7af4c3,dunkel=0x183447,gruen=0x577557
function garage({box,flat,wire,sign}){
 for(const x of [3.05,8.95]){
  wire(x,7.58,13.47,x,3.94,19.35,.182,steel,'beam',6)
  box(x,3.64,16.5,.213,.16,6.11,dunkel,6)
  for(let i=0;i<11;i++)flat(x,.041,14.11+i*.466,.114,.316,gold,12)
 }
 for(const x of [4,8]){
  box(x,3.56,16.84,.224,.068,2.89,white,12)
  flat(x,.041,16.96,.171,3.13,white,12)
  for(const a of beide)flat(x+a*.27,.04,18.25,.201,.984,gold,12,-a*.64)
 }
 box(6,3.487,19.537,6.79,.444,.148,dunkel,6)
 sign('FAHRZEUGHALLE    /    SÜD',6,3.494,19.623,5.95,.399,0,paper,dunkel)
 sign('AUSFAHRT   /   F',6,.053,16.58,2.51,.423,Math.PI,paper,dunkel,0,-R)
}
function leitstand({box,cyl,flat,sign},y){
 const {x,z}=karte88,u=y+1.03
 box(x,u,z,2.82,.081,1.783,dunkel,6)
 for(let n=-3;n<=3;n++)flat(x+n*.34,u+.052,z,.009,1.57,steel,12)
 for(let n=-2;n<=2;n++)flat(x,u+.052,z+n*.321,2.72,.01,steel,12)
 for(const a of beide){
  box(x,u,z+a*.912,2.85,.114,.053,gold,6)
  box(x+1.416*a,u,z,.055,.115,1.772,gold,6)
  box(-4.6,y+3.461,z+a*1.73,3.65,.077,.156,white,12)
 }
 for(let n=0;n<9;n++)for(const a of beide){
  box(x+(n-4)*.29,u+.091,z+a*(.32+n%2*.14),.156,.07+(n%3)*.029,.11,slate,6)
 }
 cyl(x,u+.148,z,.195,.17,.195,mint,12)
 sign('LAGE   /   F',x,y+.767,z+.906,1.34,.243,0,white,dunkel)
 box(-7.08,y+.75,3.78,1.13,.147,2.519,paper,6)
 box(-7.08,y+.881,2.891,.935,.15,.413,white,6)
 box(-7.08,y+.879,4.17,1.064,.114,1.626,gruen,6)
 for(const [w,d] of [[.57,.124],[.124,.573]])flat(-7.08,y+.953,4.09,w,d,red,12)
 for(const a of beide)box(-7.08+a*.532,y+.925,3.96,.047,.283,1.79,steel,6)
 sign('SANITÄT',-6.4,y+2.55,1.868,1.93,.343,0,white,red)
 sign('LAGEZENTRALE',-3.18,y+2.55,1.868,3.24,.336,0,white,dunkel)
 sign('HQ 16   /   KOMMANDO',-1.122,y+2.63,3.48,2.73,.33,R,white,dunkel)
}
export function deck88(k,hp,y){
 const {box,cyl,wire,flat,sign}=k
 for(const p of pult88)if(p.hp===hp){
  sign('LUFTWACHE   /   F',p.x,y+.691,p.z-.434,1.77,.191,Math.PI,paper,dunkel)
  sign('LUFTWACHE   /   F',p.x,y+.691,p.z+.434,1.77,.191,0,paper,dunkel)
 }
 if(hp===100000){
  garage(k);leitstand(k,y)
 }else if(hp===135000){
  const {x,z}=helipad88
  for(let j=0;j<64;j++){
   const a=j*Math.PI/32
   flat(x+Math.sin(a)*5.29,y+.042,z+Math.cos(a)*5.29,.561,.197,white,12,a)
  }
  for(const a of beide){
   flat(x+a*1.43,y+.048,z,.544,4.64,white,12)
   wire(-.4,y-3.82,z+a*5.07,x+3.15,y-.27,z+a*5.07,.227,slate,'beam',6)
   for(const b of beide)cyl(x+a*5.06,y+.146,z+b*5.39,.21,.292,.21,mint,12)
  }
  flat(x,y+.048,z,2.87,.566,white,12)
  sign('H   /   02',x,y+.05,3.366,3.57,.64,0,paper,dunkel,0,-R)
 }else{
  for(const [n,x,z,a] of [['N',-4.5,-.25,0],['O',.26,6,-R],['S',-4.5,13.21,Math.PI],['W',-9.21,6,R]])
   sign(n,x,y+.036,z,.87,.676,a,white,dunkel,0,-R)
  for(const a of beide){
   for(let n=0;n<26;n++)flat(-4.5+a*4.14,y+.032,.79+n*.443,n%5?.205:.478,.051,gold,12)
   box(-4.5,y-.146,6.5+a*7.489,10.96,.273,.094,dunkel,6)
   sign('ZENTRALFESTUNG   /   18',-4.5,y-.146,6.5+a*7.551,5.46,.254,a<0?Math.PI:0,white,dunkel)
  }
 }
}
export function festungsbild88(k){
 const {box,cyl}=k
 const gruppen=(zeichnen,x=0,y=0,z=0)=>{
  const g=k.begin(x,y,z)
  zeichnen();k.end()
  return g
 }
 const karte=bezirke84.map(r=>[mint,gold,red].map(c=>gruppen(()=>{
  const x=karte88.x+r.x*.0098,z=karte88.z+r.z*.0086
  cyl(x,33.47,z,.174,.194,.174,c,12)
  box(x,33.621,z,.266,.044,.225,c,12)
 })))
 const laeden=werkhof.solids.filter(b=>b.art==='laden88').map(b=>{
  const {x,y,z,w,d,h}=b
  const g=gruppen(()=>{
   for(let i=-2;i<=2;i++)box(x,y+i*h/5,z,w,h/5-.01,d,i===-2?gold:i%2?steel:slate,6)
  },x,y+h/2,z)
  return {b,g}
 })
 const alarm=gruppen(()=>{
  for(const a of beide)for(const z of [1.925,10.685])box(-4.64+a*2.91,35.17,z,.231,.185,.243,red,12)
 })
 const scan=gruppen(()=>box(-7.08,33.297,3.8,1.078,.124,.09,mint,12))
 const kran=gruppen(()=>{
  box(0,0,0,.773,.567,.765,gruen,6)
  for(const a of beide)box(a*.203,0,0,.088,.599,.795,gold,6)
 })
 const team=beide.map(a=>gruppen(()=>{
  box(0,.52,0,.452,.604,.436,gruen,6)
  cyl(0,.91,0,.319,.33,.319,0xcda783,6)
  cyl(0,1.062,0,.404,.187,.404,slate,6)
  for(const q of beide){
   box(q*.163,.197,0,.156,.366,.472,charcoal,6)
   box(q*.284,.61,-.242,.147,.149,.552,gruen,6)
  }
  box(0,.542,-.497,.479,.118,.139,steel,6)
  box(.227*a,.562,-.482,.102,.194,.147,gold,6)
 }))
 return (s,opt,stufe)=>{
  const h=s.hof,t=h.zeit,aktiv=stufe>=16
  const licht=aktiv&&strom86(h,karte88)
  alarm.visible=aktiv&&(h.notlicht88||!licht)&&(opt.motion||opt.flash||Math.sin(t*6)>-.35)
  for(const {b,g} of laeden){
   const offen=!(h.quartier84?.tore?.[b.tor84]>0),v=opt.motion?1:clamp((t-(h.antrieb84?.[b.tor84]??-1))/.47)
   g.visible=aktiv&&(!offen||v<1)
   g.scale.y=Math.max(.01,offen?1-v:v)
  }
  karte.forEach((reihe,i)=>{
   const status=h.druck84?.[i]>0?2:imBesitz(h,bezirke84[i])?0:1
   reihe.forEach((g,j)=>{g.visible=licht&&j===status})
  })
  scan.visible=aktiv&&h.behandlung88>t-1.78
  if(scan.visible)scan.position.z=opt.motion?0:.922*Math.sin(5*t)
  kran.visible=stufe>=17&&h.lieferung88>t-2.28
  if(kran.visible)kran.position.set(0,16.2+20.74*clamp((t-h.lieferung88)/2.28),12.56)
  team.forEach((g,i)=>{
   const p=h.reparatur88,a=i?1:-1
   g.visible=aktiv&&!!p&&t-p.ab<1.87
   if(g.visible){
    g.position.set(p.x+a*1.52,p.y,p.z)
    g.rotation.set(opt.motion?0:Math.sin(t*12)*.126,a*R,0,'YXZ')
   }
  })
 }
}
