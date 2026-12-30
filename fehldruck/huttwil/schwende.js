import {car} from './landmarks.js'
import {schwendeRows} from './silopaint.js'

// Die einzelnen Belegungen orientieren sich an SWISSIMAGE. Die Wagen
// selbst, Typen und Farbtöne sind frei gestaltet.
const parked=[[0,2,3],[0,4],[0,2,3,5,8,17],[],[8,15],[5,6,10,11],[],[0,1,2,3,4,5,10]]
const paint=[0x414a51,0xb8bdb7,0x2a3134,0x823830,0xc3b694,0x2c464f,0xe5e2d9,0x656d74]

export function schwende({kit:k,height,ground}){
 const chargers=[],cars=[]
 for(const [row,[a,b,c,n]] of schwendeRows.entries()){
   const dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n,wx=c[0]-a[0],wz=c[1]-a[1]
   const yaw=-Math.atan2(wz,wx),head=-Math.atan2(dz,dx)
   const pos=(i,f)=>[a[0]+dx*i+wx*f,a[1]+dz*i+wz*f]
   for(const index of parked[row]){
     const [x,z]=pos(index+.5,.49)
     const colour=paint[(index+3*row)%paint.length]
     car(k,height,ground,x,z,yaw+((row+index)%3?0:Math.PI),colour,row===5&&index===10)
     cars.push({x,z,row,index})
   }
   // Doppelsäulen stehen paarweise zwischen den markierten Feldern,
   // mit Sockel, Anzeigefeld, Aufhängern und Schlaufen für die Kabel.
   const count=row===3?2:row===4?10:0
   for(let j=1;j<count;j+=2){
     const [x,z]=pos(j,.985),y=height(x,z)
     const point=(i,h,t)=>[x+Math.cos(head)*i+Math.sin(head)*t,y+h,z-Math.sin(head)*i+Math.cos(head)*t]
     const box=(i,h,t,w,l,d,m,c=0)=>k.box(...point(i,h,t),w,l,d,m,c,0,head)
     box(0,.049,0,.715,.229,.414,0xaaa499,37)
     box(0,.809,0,.246,1.483,.152,0x4c5459,6)
     box(0,1.294,0,.551,.647,.283,0xe1e3dc,6)
     box(0,1.311,.149,.389,.305,.037,0x263338)
     box(0,1.369,.171,.223,.079,.019,0x6ed4ad,12)
     for(const r of [-1,1]){
       box(.274*r,1.181,.079,.085,.21,.178,0x333937)
       let prev=point(.281*r,1.123,.103)
       for(let i=0;i<12;i++){
         const angle=i*Math.PI/11
         const next=point((.427-.153*Math.cos(angle))*r,1.11-i*.017-.697*Math.sin(angle),.102)
         k.wire(...prev,...next,.039,0x22272a);prev=next
       }
       k.wire(...prev,...point(.158*r,1.014,.114),.039,0x22272a)
     }
     ground.post(x,z,.321)
     chargers.push({x,z})
   }
 }
 return {cars,chargers}
}

// Vorplatz am Tennisplatz in Bäch. Keine gemalten Trennlinien im
// Luftbild. Der grüne, schattenwerfende Körper steht neben dem Haus.
export function tennis({kit:k,height,ground}){
 const colours=[0xb63c32,0x35414d,0x89939a,0x31383a,0xe7e6de,0x8d4930]
 const bays=[[-1351.4,11.33],[-1346.41,8.5],[-1343.59,7.77],[-1341.41,6.23],[-1336.14,4.14],[-1332.82,3.29]]
 for(const [i,[x,z]] of bays.entries())car(k,height,ground,x,z,-1.139+(i%2?Math.PI:0),colours[i],i===4)
 const angle=Math.atan2(6.735,4.475),dx=Math.cos(angle),dz=Math.sin(angle)
 const p=(u,v)=>[-1331+dx*u-dz*v,.15+dz*u+dx*v]
 const y=height(...p(4,0))
 const box=(u,h,v,w,t,d,c,m=6)=>{
   const [x,z]=p(u,v)
   k.box(x,y+h,z,w,t,d,c,m,0,-angle)
 }
 const green=0x648545
 box(4.022,1.172,0,8.075,2.63,2.34,green)
 for(let i=0;i<30;i++)for(const v of [-1.17,1.17])box(.201+i*.264,1.236,v,.086,2.262,.091,0x789853)
 for(const h of [.106,2.484])box(4.022,h,0,8.189,.147,2.458,0xa5c265)
 for(const v of [-.58,.58]){
   box(-.028,1.215,v,.083,2.203,1.096,0x8fae56)
   box(-.099,1.215,v*.61,.061,2.107,.045,0xd2d2b5)
 }
 ground.block([...p(-.09,-1.21),...p(8.12,-1.21),...p(8.12,1.21),...p(-.09,1.21)])
}
