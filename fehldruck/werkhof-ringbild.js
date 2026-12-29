import {ladehalt,kanalZ} from './werkhof-plan.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbf44,rost=0xa65032,blau=0x356e88,gruen=0x376656,glas=0x233944
// Der weite Bildwinkel der Luftkameras zeigt auch die Nachbarquartiere.
// Zwei gemeinsame Zeichenaufrufe hinter den gesperrten Zufahrten.
export function umgebung({begin,end,box,flat}){
 const kulisse=begin()
 flat(0,-.52,0,1600,1600,0x585e58)
 for(let i=-10;i<=10;i++)for(let j=-9;j<=9;j++){
  const x=36*i,z=34*j
  if(Math.abs(x)<162&&Math.abs(z)<162||j===3&&i>0)continue
  const n=Math.abs(37*i+13*j+17*i*j)
  flat(x,-.43,z,30,28,n%4?0x77756a:0x515e4e)
  if(n%7===0)continue
  const h=6+n%13,w=15+n%10,d=11+(n*3)%11
  box(x,h/2-.43,z,w,h,d,n%3?0x737a7e:0x897e73,5)
  box(x,h-.22,z,w+.45,.51,d+.45,n%2?0x596268:0x93918b)
  if(n%4)box(x+w*.23,h+.63,z-2,w*.27,1.2,d*.46,slate,6)
 }
 flat(455,-.28,kanalZ,610,16,0x315466,4)
 end()
 return kulisse
}

// Die Markierungen funktionieren sowohl aus dem Hof als auch aus der Luft.
// Nur bodenbündige Markierungen und Details, alle Deckungen im Grundriss.
export function ringboden({flat,box,sign}){
 const schild=(t,x,y,z,w,h,a,c,f=paper)=>sign(t,x,y,z,w,h,a,f,c,0,0,54)
 for(const a of [-1,1]){
  for(const z of [-16,19]){
   for(let x=75;x<119;x+=4.2)flat(a*x,.016,z,2.2,.12,paper,12)
   for(const i of [-1,1])flat(a*97,.012,z+i*3.1,45,.085,gelb,12)
  }
  for(let z=-84;z<=84;z+=6)flat(a*115,.012,z,.15,3,paper,12)
  for(let x=-113;x<=113;x+=6)flat(x,.012,a*92,3,.15,paper,12)
  schild('HQ   ↑',75.66*a,2.5,1,4,.95,a*R,red)
  schild('07   RANGIERBAHNHOF',a*42,3.4,-65.65,11,.91,P,petrol)
  schild('07   RANGIERBAHNHOF',a*42,2.85,-95.14,11,.91,0,petrol)
  for(const x of [-4,-45]){
   const richtung=x===-4?-1:1
   flat(x+a*3.8,.017,richtung*77,.14,36,gelb,12)
   for(let j=0;j<4;j++)flat(x+a*2.4,.024,richtung*(62+j*1.2),1.85,.22,white,12)
  }
 }
 for(const [name,[x,z]] of Object.entries(ladehalt)){
  for(const a of [-1,1])for(const i of [-1,1]){
   flat(x+a*2.15,.022,z+i*2.9,.16,2.2,gelb,12)
   flat(x+a*1.55,.022,z+i*4,1.36,.16,gelb,12)
  }
  sign('HALTEZONE',x,.032,z,3.85,.82,name==='Nord'?0:P,black,gelb,0,-R)
 }
 // Eingelassene Schienen mit zwei freien Querungen.
 for(const z of [-89,-72]){
  for(let x=-111;x<=111;x+=2)if(Math.abs(x+4)>5)flat(x,.006,z,.36,3.15,0x644c3c,5)
  for(const a of [-1,1]){
   flat(0,.019,z+a*.76,226,.24,charcoal,7)
   flat(0,.025,z+a*.76,226,.12,light,6)
  }
 }
 // Stellplätze, Wartungsstreifen und Leuchten unter dem Depotdach.
 flat(-98,.002,-37,26,28,light,5)
 for(const z of [-44,-30,-5,6,35,48]){
  for(const a of [-1,1])flat(-100,.014,z+a*2.4,24,.13,paper,12)
  for(const x of [-112,-100,-88])flat(x,.014,z,.13,4.8,paper,12)
 }
 for(const a of [-1,1]){
  box(-98,4.48,-37+13.3*a,23.75,.52,1.72,blau,6)
  schild('08   BUSDEPOT',-98,3.4,-37+13.25*a,9,1.1,a<0?P:0,blau)
  for(const z of [-44,-30]){
   box(-98+12*a,4.67,z,.42,.66,10,blau,6)
   schild('08   BUSDEPOT',-98+12.23*a,4.67,z,6.8,.56,a*R,blau)
   for(const x of [-105,-98,-91])box(x,4.83,z+a*2,.24,.18,3.3,white,12)
  }
 }
 for(const z of [-47,-31,-3,9,36,52])for(const a of [-1,1])
  flat(99.5,.009,z+a*3.9,z===52?20:30,.13,gelb,12)
 for(const a of [-1,1]){
  box(97,3.48,36+a*3,29,.98,.4,petrol,6)
  schild('09   UMSPANNWERK',101,3.48,36+a*3.23,8.2,.85,a<0?P:0,petrol)
 }
 for(const x of [-90,-13,85]){
  for(const a of [-1,1]){
   flat(x+a*5,.009,74,1.84,20,slate,7)
   flat(x+a*5,.016,74,.17,20,light,6)
   schild('10   VERLADEKAI',x,9.78,74+a*.87,8,.83,a>0?0:P,gelb,black)
  }
 }
 for(let x=-38;x<=119;x+=4){
  flat(x,.007,94,4,.58,charcoal,7)
  flat(x,.017,94,1.97,.58,gelb,12)
 }
 for(const a of [-1,1])flat(41.5+a*1.17,6.332,56.5,.09,24.8,gelb,12)
 for(const [x,z,t,yaw,c] of [[-72,-16,'08   BUSDEPOT',R,blau],[72,19,'09   UMSPANNWERK',-R,petrol],[-4,-61,'07   GLEIS',0,petrol],[-45,62,'10   KAI',P,rost]])
  sign(t,x,.035,z,5.4,1,yaw,white,c,0,-R)
}

export function ringteil({box,cyl,sign,flat,wire},b){
 const {x,y,z,w,h,d,art}=b
 if(art==='gueterwagen'||art==='ladung'){
  const zug=art==='gueterwagen',sockel=zug?.83:.06,mitte=(h+sockel)*.5
  const c=[gruen,rost,blau,petrol][Math.abs(x+z)%4]
  box(x,mitte,z,w,h-sockel,d-.08,c,6)
  box(x,sockel-.075,z,w-.1,zug?.32:.15,d-.12,charcoal,7)
  for(const a of [-1,1]){
   for(let j=-4;j<=4;j++)box(x+j*w*.112,mitte,z+a*d/2,.13,h-sockel-.05,.08,steel,6)
   box(x,mitte+.27,z+a*(d/2+.05),4.6,.97,.11,c,6)
   sign(zug?'SBB   /   CARGO':'ZÜRICH   /   KAI',x,mitte+.27,z+a*(d/2+.12),4,.72,a<0?P:0,paper,zug?petrol:rost,0,0,54)
   box(x+a*w*.5,mitte,z,.09,h-sockel,.09,slate,6)
   if(zug)for(const u of [-5.95,-4.7,4.7,5.95])
    cyl(x+u,.47,z+a*.89,.94,.35,.94,charcoal,7,R)
  }
 }else if(art==='prellbock'){
  for(const a of [-1,1])wire(x+a*.78,0,z-.63,x+a*.78,.95,z+.56,.28,slate,'beam')
  box(x,.92,z,w,.48,d,red,6)
  box(x,.92,z,1,.5,d+.02,paper)
 }else if(art==='linienbus'){
  const a=z<0?1:-1
  box(x,1,z,w,1.3,d,blau,6)
  box(x,2.24,z,w-.04,1.34,d-.04,glas,6)
  box(x,3,z,w,.34,d,paper,6)
  box(x,3.2,z,4.5,.12,2.38,steel,7)
  for(const i of [-1,1]){
   box(x,1.56,z+i*d/2,w,.23,.05,paper)
   for(let j=-4;j<=4;j++)box(x+j*1.27,2.24,z+i*d/2,.13,1.26,.06,blau,6)
   for(const u of [-3.25,3.25]){
    cyl(x+u,.58,z+i*1.56,1.16,.36,1.16,black,0,R)
    cyl(x+u,.58,z+i*1.75,.58,.04,.58,steel,6,R)
   }
   for(const l of [-1,1])box(x+i*w/2,1.11,z+l*1.14,.06,.26,.53,i===a?white:red,12)
  }
  sign('08   WERKHOF',x+a*(w/2+.03),2.6,z,2.8,.4,a*R,gelb,black,0,0,48)
 }else if(art==='trafo'){
  flat(x,.012,z,w+.45,d+.45,light,5)
  box(x,.38,z,w,.74,d,slate,5)
  box(x,1.86,z,w-.69,2.32,d-.08,gruen,6)
  box(x,3,z,w-.12,.18,d,steel,7)
  for(const a of [-1,1]){
   for(let i=-4;i<=4;i++)box(x+a*2,1.84,z+i*.64,.5,1.88,.25,slate,6)
   for(const i of [-1,0,1]){
    const u=x+a*1.32
    cyl(u,3.3,z+i*1.5,.26,.51,.26,paper,6)
    cyl(u,3.39,z+i*1.5,.47,.14,.47,charcoal,7)
   }
   sign('20 kV',x,1.98,z+a*d/2,1.52,.61,a>0?0:P,black,gelb,0,0,46)
  }
 }else if(art==='kasten'){
  box(x,y,z,w,h,d,steel,6)
  for(const a of [-1,1])for(const i of [-1,1]){
   box(x+i*.99,y,z+a*d/2,1.89,h-.19,.07,slate,6)
   box(x+i*.18,y,z+a*(d/2+.06),.08,.42,.08,gelb,6)
  }
 }else if(art==='poller'){
  cyl(x,.42,z,.8,.84,.8,charcoal,7)
  cyl(x,.84,z,1,.24,1,gelb,6)
 }else if(art==='kranbein'){
  box(x,y,z,w,h,d,gelb,6)
  box(x,.57,z,w+.14,1.14,d+.16,slate,7)
  for(let i=0;i<3;i++)box(x,1.46+i*.66,z,w+.05,.32,d+.05,black)
 }else if(art==='kran'){
  box(x,y,z,w,h,d,gelb,6)
  box(x,10.32,z,w,.14,d+.15,slate,7)
  box(x-4.43,10.83,z,4,1.05,d,rost,6)
  for(const a of [-1,1]){
   wire(x+a*5,7.4,z,x+a*3,9.25,z,.32,gelb,'beam')
   cyl(x+a*2.3,10.65,z,.64,d,.64,steel,6,R)
  }
 }else return false
 return true
}
