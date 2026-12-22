import {lettering} from './world-personal.js'
import {brandbild} from './welt-brand.js'
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gelb=0xe0ad45,holz=0x966642

export function annahme(k,solids,scene,moving){
 const {box,cyl,flat,shade,wire}=k
 const {label,finish}=lettering(scene,512)
 const css=c=>'#'+c.toString(16).padStart(6,'0')
 const sign=(txt,x,y,z,w,h,a,fg,bg)=>label(txt,x,y,z,w,h,a,css(bg),css(fg))
 const band=(x,z,w,d,y=.018)=>flat(x,y,z,w,d,gelb,11)
 box(22.5,-.162,91,41,.324,14,0x53555a,4)
 box(10,4.2,91,16,.2,14,charcoal,7)
 for(const x of [6,14]){
  sign(x===6?'R / 01   ROLLEN':'R / 02   LEERGUT',x,3.81,83.77,3.97,.55,P,white,petrol)
  box(x,3.44,83.68,4.31,.14,.51,black)
  box(x,3.34,83.65,3.7,.07,.32,white,12)
  for(const a of [-1,1]){
   band(x+a*1.6,86,.087,8)
   for(let j=0;j<7;j++)box(x+a*1.95,.17+j*.33,83.68,.21,.33,.26,j%2?black:gelb)
  }
  band(x,89.87,3.29,.13)
 }
 // Die Papiereingangskontrolle liegt unter der Bahn. Tageslicht von den
 // beiden Einfahrten, Hängelicht am Übergabepult und zwei Ladeplätze.
 for(const x of [5,12,20,27,35,41]){
  box(x,3.98,87,2.21,.19,.46,black)
  box(x,3.86,87,2.01,.052,.38,white,12)
  shade(x,0,87,3,1.04)
 }
 for(const x of [15,30]){
  box(x,1.42,87,1.38,.45,2.03,ox)
  sign('17  →',x,1.42,85.96,1.26,.34,P,white,ox)
 }
 sign('PAPIEREINGANG  /  LAGER',17.84,3.62,89.75,3.82,.54,-R,white,ox)
 sign('ANLIEFERUNG   ·   RÜCKWÄRTS EINFAHREN',30,2.9,97.76,7.63,.74,P,white,petrol)
 for(let i=0;i<8;i++)band(23.5+i,92,.54,.095)
 for(const x of [33.5,36.9,40.3])band(x,93,.1,9.53)
 for(const b of solids){
  const {x,y,z,w,h,d}=b,Y=y-h/2
  const intakt=b.brand?k.begin():null
  if(b.kind==='ladegut'){
   box(x,Y+.095,z,w,.19,d,holz,17)
   box(x,y+.095,z,w,h-.19,d,paper,14)
   for(const a of [-1,1])box(x+a*w*.29,y+.086,z,.058,h-.139,d+.033,petrol,6)
  }else if(b.kind==='archivregal'){
   const breit=w>d,n=Math.floor(Math.max(w,d)/.49)
   for(let j=0;j<4;j++)box(x,Y+.1+j*.64,z,w,.083,d,slate,6)
   for(const a of [-1,1])box(x+a*(breit?w/2-.039:0),y,z+a*(breit?0:d/2-.039),breit?.075:w,h,breit?d:.075,black)
   for(let i=0;i<n;i++){
    const t=((i+.5)/n-.5)*(Math.max(w,d)-.18)
    for(const j of [0,1,2]){
     if((i+j*2)%7===6)continue
     box(x+(breit?t:0),Y+.381+j*.64,z+(breit?0:t),breit?.39:.52,.49,breit?.52:.39,(i+3*j)%4?light:petrol,17)
    }
   }
  }else if(b.kind==='pritsche'){
   // Der Motor zeigt zur freien Fahrgasse. Die Flügeltüren lassen den
   // Transfer vom Aufbau auf den Rollwagen an der Rückseite frei.
   box(x,.49,z,w,.39,d,black)
   box(x,1.47,z-2.73,w,1.69,2.11,petrol,6)
   box(x,1.82,z-2.76,w+.026,.83,2.075,black,8)
   box(x,2.34,z-2.76,w,.125,2.16,paper)
   box(x,1.72,z+1.08,w,2.28,5.46,light,6)
   for(const a of [-1,1]){
    box(x+a*1.321,1.02,z+1.08,.04,.29,5.44,ox)
    k.sign('MORGENROT   /   ROLLEN',x+a*1.336,1.95,z+1.09,4.57,.68,a*R,white,ox)
    for(const zz of [-2.65,2.55])cyl(x+a*1.18,.49,z+zz,.98,.25,.98,black,0,0,0,R)
    box(x+a*.86,.9,z-3.807,.44,.22,.04,paper,12)
   }
   box(x,1.8,z+3.82,.076,2.11,.05,slate)
   shade(x,0,z,3.69,8.13)
  }
  if(intakt){k.end();brandbild(k,b,intakt,moving)}
 }
 // Obergeschoss mit Lichtband und trockener Schleuse. Montage und
 // private Korrekturabzüge bleiben jenseits des Verglasungsstreifens.
 box(107.5,9.12,22,15,.24,20,slate,7)
 box(107.5,-.16,39,15,.32,14,steel,5)
 box(107.5,5.01,22,15,.016,20,0xaba698,3)
 for(const [x,y,z] of [[103,8.53,16.5],[111,8.53,17],[110,8.53,28],[111,4.24,37],[102,4.24,40],[110,4.24,44]]){
  const decke=y>5?9:4.76
  for(const a of [-1,1])wire(x+a*.89,y,z,x+a*.89,decke,z,.035,black)
  box(x,y,z,2.87,.17,.39,black)
  box(x,y-.102,z,2.68,.042,.34,white,12)
 }
 for(const [txt,z] of [['MATERIAL',26.96],['PLATTEN',16.07],['WERKSTATT',47.75]]){
  const y=z<32?7.79:2.93
  sign(txt,99.775,y,z,2.51,.53,-R,white,petrol)
 }
 sign('LICHTSCHLEUSE',103,7.86,21.97,3.72,.52,0,white,ox)
 sign('PLATTEN  /  17',110.8,7.18,12.23,4.18,.64,0,white,petrol)
 sign('GARDEROBE',101.94,2.73,46.22,2.78,.43,0,white,petrol)
 sign('WERKSTATT',110,2.81,40.5,2.68,.55,0,white,ox)
 for(const [x,y,z] of [[109,5.9,13.21],[112.7,5.9,26.6],[108.6,.9,33.1],[7.88,.9,87]]){
  box(x,y+.04,z,.66,.085,.46,paper,14)
  box(x+.08,y+.09,z,.26,.017,.37,black,6)
  for(let i=0;i<4;i++)box(x+.08,y+.1,z-.12+i*.08,.19,.013,.048,i===2?ox:light)
  cyl(x-.57,y+.15,z+.11,.16,.29,.16,petrol,6)
 }
 for(const a of [16.21,19.79]){
  for(const y of [5.14,7.98])box(57.95,y,a,11.9,.18,.13,slate)
  for(let i=0;i<6;i++)box(53.14+i*1.9,6.4,a,1.31,.057,.081,ox,11)
 }
 finish()
}
