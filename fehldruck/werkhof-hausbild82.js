import {fahrbahnflaechen} from './werkhof-haus82.js'
// Fahrbahn nur bis zur Kante der beiden Treppenschächte. Der Mittelstreifen
// dazwischen ist zugleich die Decke der Unterführung im Kollisionsplan.
import {black,slate,steel,white,paper,red,petrol} from './world-ink.js'
const P=Math.PI,R=P/2,gelb=0xffbf44
export function unterfuehrung({box,flat,cyl,sign}){
 for(const [l,r,v,b] of fahrbahnflaechen(-147.5,147.5,-120,96)){
  box((l+r)/2,-.21,(v+b)/2,r-l,.4,b-v,0x525960,4)
 }
 for(const a of [-1,1]){
  const z=-16+a*18
  sign(a<0?'SÜD   ↑':'NORD   ↑',67,-3.167,z-1.28*a,2.34,.63,a<0?0:P,white,petrol,0,-R)
  sign('11   /   UNTERFÜHRUNG',67,.036,z+a*9,3.95,.74,a<0?P:0,black,gelb,0,-R)
  flat(67+a*1.64,-3.173,-16,.097,35.95,gelb,12)
  cyl(67+1.76*a,-.54,-16,.23,35.91,.23,steel,7,R)
  for(let i=-2;i<=2;i++){
   const pos=-16+i*7
   box(67+1.964*a,-1.68,pos,.08,.31,6.94,petrol)
   sign(a>0?'SÜD  →':'NORD  →',67+1.913*a,-1.68,pos,2.63,.27,-a*R,paper,petrol,0,0,44)
   box(67+1.89*a,-.67,pos,.18,.73,.11,slate)
   if(a>0){
    box(67,-.34,pos,1.83,.14,.24,white,12)
    flat(67,-3.18,pos,3.54,3.88,0x95d5cf,13)
   }
  }
 }
}

export function ringraeume({box,flat,cyl,sign}){
 for(const x of [-97,-76]){
  const nord=x===-76
  flat(x,.043,-72,14.82,3.14,0x785446,5)
  for(const a of [-1,1]){
   const z=-72+1.72*a
   for(const j of [-1,1]){
    for(let i=0;i<4;i++)box(x+j*(2.23+1.5*i),1.69,z,.092,3.35,.11,steel,6)
    cyl(x+j*5.46,.45,z,.91,.19,.91,black,6,R)
    cyl(x+j*5.46,.45,z+a*.1,.41,.045,.41,steel,6,R)
   }
   box(x+a*1.75,1.31,z,.12,2.61,.1,gelb,12)
   sign('SBB   /   CARGO',x,3.03,z,3.34,.54,a>0?0:P,white,petrol)
   sign('07',x+3.84*a,1.85,z+a*.08,1.07,1.18,a>0?0:P,white,petrol)
   box(x+3*a,3.34,-72,2.4,.12,.22,white,12)
  }
  sign('DACH   ↑',x,.034,nord?-83.85:-60.15,2.85,.81,nord?P:0,black,gelb,0,-R)
 }
 for(const x of [-98.5,-95.5,-92.5,-80.5,-77.5,-74.5])flat(x,3.76,-72,1.4,.14,gelb,12)
 for(const x of [86.6,104.4]){
  const a=x>90?1:-1
  sign('SCHALTWARTE',x+a*.132,2.83,36,2.51,.43,a*R,paper,petrol)
  box(x-a*3.5,3.73,36,.17,.21,4.8,white,12)
  sign('20 kV',x-a*4.35,1.83,38.98,2.11,.68,P,black,gelb)
 }
 sign('09   /   SCHALTWARTE',94.17,2.89,32.789,3.1,.56,P,paper,petrol)
 for(let i=-4;i<=4;i++)flat(95.5+1.9*i,.021,36,1.14,.18,gelb,12)
 sign('11   /   TUNNEL',67,.02,-16,3.84,.78,P,paper,slate,0,-R)
}
