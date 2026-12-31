import {clay,drawClay,tennisGround} from './tennisplatz.js'
// Sportanlage am Dornackerweg. Belagsgrenzen, Anläufe und Spielmarkierungen
// im lokalen Meternetz aus SWISSIMAGE 2024 ©swisstopo. Die Ausstattung
// entspricht dem sichtbaren Standort, Masse und Materialien sind angenähert.
const sports=(type,ring)=>({type,rings:[ring]})
export const sportsAreas=[
 ...clay,
 sports('turf',[263.5,81.6,270.2,76.6,346.4,70.9,354.8,72,357.6,85.3,360.4,120.1,363.4,121.7,
    361.7,125.7,269.6,140.2,267.5,132.5]),
 sports('turf',[388.3,83.7,392,79.4,477.3,123.8,480.1,125.1,491.5,136.3,490.3,182.1,
    448.3,179.3,416.9,164.4,365.2,136.6,363.4,134.8,364.1,129.4]),
 sports('court',[233.48,100.62,259.39,96.44,263.43,135.68,239.68,139.68]),
 sports('trackred',[232.05,145.8,341.32,128.48,342.02,133.47,232.89,150.72]),
 sports('runout',[341.32,128.48,359.15,125.72,359.95,130.51,342.02,133.47]),
 sports('runout',[357,78.7,361.7,78.55,361.92,83.73,357.87,83.92]),
 sports('trackred',[357.88,83.92,361.89,83.7,363.87,117.5,360.2,117.75]),
 sports('trackred',[274.08,75.98,275.37,75.88,276.87,77.56,324.3,72.48,324.47,73.81,
    277.16,78.85,275.67,80.93,274.71,81.14]),
 sports('runout',[324.25,71.52,334.32,70.33,334.77,74.23,324.68,75.33]),
 sports('runout',[364.92,85.04,370.94,86.06,366.84,106.46,364.72,106.1]),
 sports('court',[335.7,140.51,354.73,137.37,357.18,159.57,337.74,162.55]),
 sports('grit',[272.42,149.23,328.47,140.19,332.46,165.25,276.15,176.71])
]
const white='#f1edd7',gold='#e9b951'

// Die Linien sind ebenso wie der Belag in der Bodenkarte verankert. Die
// Transformation berücksichtigt den schrägen Verlauf zum Höhenraster.
export function paintSports(ctx,ox,oz,size){
 drawClay(ctx,ox,oz,size)
 if(ox>375||ox+size<230||oz>151||oz+size<70)return
 function line(x,z,X,Z,c=white,w=.115){
   ctx.strokeStyle=c;ctx.lineWidth=w
   ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(X,Z);ctx.stroke()
 }
 function rect(x,z,w,h,c=white){
   ctx.strokeStyle=c;ctx.lineWidth=.123;ctx.strokeRect(x,z,w,h)
 }
 function arc(x,z,r,c,a=0,b=Math.PI){
   ctx.lineWidth=.105;ctx.strokeStyle=c
   ctx.beginPath();ctx.arc(x,z,r,a,b);ctx.stroke()
 }
 ctx.save()
 ctx.translate(235.94,102.68);ctx.rotate(-.1575)
 rect(0,0,20,34.43)
 line(0,17.215,20,17.215)
 for(const k of [0,1]){
   ctx.save()
   if(k){ctx.translate(20,34.43);ctx.rotate(Math.PI)}
   // Zwei Korbräume, die gestrichelten Freiwurflinien und die gelben
   // Querfelder mit kurzen Aufschlaglinien des Badmintonplatzes.
   arc(10,0,7.43,white)
   ctx.setLineDash([.33,.37]);arc(10,0,9.06,white);ctx.setLineDash([])
   rect(3.3,2.06,13.4,6.10,gold)
   rect(3.3,10.12,13.4,6.10,gold)
   for(const z of [2.06,10.12]){
     for(const t of [.47,5.63])line(3.3,z+t,16.7,z+t,gold,.079)
     for(const x of [4.06,8.02,11.98,15.94])line(x,z,x,z+6.10,gold,.081)
     line(3.3,z+3.05,8.02,z+3.05,gold,.088)
     line(11.98,z+3.05,16.7,z+3.05,gold,.088)
   }
   ctx.restore()
 }
 ctx.restore()
 ctx.save()
 ctx.translate(232.05,145.8);ctx.rotate(-.1572)
 for(let j=1;j<4;j++)line(.5,1.242*j,110.46,1.242*j,white,.094)
 for(const x of [3.24,63.24,83.24,103.24]){
   line(x,0,x,4.91,white,.106)
   for(let j=0;j<4;j++)line(x-.6,j*1.24+.59,x-.14,j*1.24+.59,white,.101)
 }
 ctx.restore()
 for(let j=1;j<3;j++)line(357.87+j*1.316,84.1,360.2+j*1.19,117.4)
 line(358.29,84.21,361.53,83.99,white,.28)
 line(323.81,72.54,323.92,73.84,white,.25)
}

function handball({kit:k,ground,height},side){
 const angle=.1575+(side?Math.PI:0),dx=Math.cos(angle),dz=-Math.sin(angle)
 const x=side?251.24:245.82,z=side?135.14:101.11
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v],y=height(x,z)
 const bar=(u,v,h,w,d,b,c=0xf2ecdc)=>k.box(x+dx*u-dz*v,y+h,z+dz*u+dx*v,w,b,d,c,0,0,angle)
 const red=0xad3833,steel=0x505b59
 for(const t of [-1,1]){
   const u=t*1.54
   bar(u,0,1.02,.084,.086,2.14)
   for(let j=0;j<5;j++)bar(u,0,.32+j*.403,.091,.094,.2,red)
   bar(u,-.49,.044,.052,1.02,.052,steel)
   bar(u,-.49,2.,.05,1.02,.046,steel)
   bar(u,-1,1.02,.046,.046,2.04,steel)
   for(const v of [-1,0])ground.post(...at(u,v),.072)
 }
 bar(0,0,2.04,3.13,.08,.08)
 for(let j=-3;j<=3;j++)bar(j*.4,0,2.04,.2,.086,.088,red)
 for(let i=-8;i<=8;i++)bar(i*.18,-.98,1,.014,.014,2,0xe5dcca)
 for(let j=1;j<11;j++)bar(0,-.98,j*.18,3.06,.014,.014,0xe5dcca)
 // Rückwand und Basketballkorb sitzen auf einer eigenen Konsole.
 bar(0,-1.45,1.91,.16,.16,4.08,steel)
 bar(0,-.55,3.49,.143,1.89,.133,steel)
 ground.post(...at(0,-1.45),.14)
 bar(0,.46,3.52,1.84,.093,1.09)
 bar(0,.519,3.28,.084,.19,.52,red)
 for(const t of [-1,1])bar(.305*t,.519,3.4,.046,.017,.476,steel)
 for(const j of [3.165,3.61])bar(0,.519,j,.661,.021,.043,steel)
 bar(0,.63,3.05,.143,.346,.059,red)
 const [X,Z]=at(0,.977)
 k.halo(X,y+3.05,Z,.521,.521,.521,red,0,Math.PI/2)
 for(let j=0;j<10;j++){
   const a=j*.6283
   k.wire(X+.228*Math.cos(a),y+3.05,Z+.228*Math.sin(a),X+.14*Math.cos(a+.37),y+2.71,Z+.14*Math.sin(a+.37),.013,0xe4e1cc)
 }
}

// Sitzreihen neben den beiden Mannschaftszonen an der Nordostseite.
function shelter({kit:k,ground,height},x,z){
 const angle=-.482,dx=Math.cos(angle),dz=-Math.sin(angle)
 const p=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const y=height(x,z),steel=0x414f53
 const box=(u,h,v,w,r,d,c)=>k.box(x+dx*u-dz*v,y+h,z+dz*u+dx*v,w,r,d,c,0,0,angle)
 for(const t of [-2.1,0,2.1]){
   box(t,.89,-.43,.075,2.14,.095,steel)
   box(t,.198,.077,.081,.58,.078,steel)
   box(t,1.8,.075,.073,.094,1.1,steel)
 }
 box(0,1.88,0,4.43,.101,1.26,0xbfc5b9)
 box(0,1.,-.44,4.23,1.53,.041,0x7a8c8c)
 for(let j=0;j<8;j++){
   const u=(j-3.5)*.525,c=j%2?0x2c575a:0x426866
   box(u,.434,.043,.497,.109,.48,c)
   box(u,.664,-.159,.497,.435,.084,c)
 }
 ground.block([...p(-2.15,-.49),...p(2.15,-.49),...p(2.15,.33),...p(-2.15,.33)])
}

export function athletics(model){
 tennisGround(model)
 const {kit:k,height,ground}=model
 for(const side of [0,1])handball(model,side)
 for(const [x,z] of [[425.16,96.86],[442.51,106.02]])shelter(model,x,z)
 for(const [x,z,a,h] of [[269.28,136.6,1.95,10],[359.1,124.85,-2.1,10],[373.82,140.06,2.1,15],
     [439.33,172.1,2.91,15],[404.3,86.81,-.45,15],[467.9,121.25,-.47,15]]){
   const y=height(x,z)
   k.cyl(x,y+h/2,z,.16,h,.16,0x787c72,57)
   k.cyl(x,y+.6,z,.274,1.4,.274,0x535852,57)
   k.cyl(x,y+1.29,z,.291,.085,.291,0x3e474e,57)
   k.cyl(x,y+.084,z,.492,.225,.492,0x95968a)
   k.box(x+.134*Math.sin(a),y+.79,z+.134*Math.cos(a),.124,.354,.034,0x3e474e,6,0,a)
   for(const d of [-1,1])
     k.wire(x,y+h-.54,z,x+d*.774*Math.cos(a),y+h,z-d*.774*Math.sin(a),.056,0x626859)
   k.box(x,y+h,z,1.92,.091,.104,0x3e474e,0,0,a)
   for(const t of [-.683,0,.683]){
     const X=x+t*Math.cos(a),Z=z-t*Math.sin(a)
     k.box(X,y+h+.271,Z,.57,.451,.321,0x414b50,0,.75,a)
     k.box(X+.13*Math.sin(a),y+h+.145,Z+.13*Math.cos(a),.511,.367,.034,0xede6c6,0,.75,a)
   }
   ground.post(x,z,.137)
 }
}
