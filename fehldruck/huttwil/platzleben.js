import {rib,ribYaw,hof,hofYaw,hofRows,ribRows} from './plaetze.js'
import {site} from './platzmodell.js'
import {white,paper,slate,steel,light,black,charcoal,red} from '../druckbogen.js'
const pi=Math.PI
const paints=[0xbbbdbb,0xf4eee4,0x2c3744,0x9bafa9,0x242a30,0xd14b40,0xdbded6,
 0x39424c,0x294975,0xeceadf,0x4f5358,0xababab,0x3a514e,0x721f2e,0xe8e7df]

// Kleine Limousinen, Kombis, Lieferwagen und Kompakte. Die Radebene
// folgt der Steigung zwischen Vorder- und Hinterachse.
export function vehicle(model,x,z,a,seed,kind){
 const {ground,height,kit:k}=model
 const [l,w,h,tail,nose]=[[4.47,1.81,1.47,1.44,1.09],[4.57,1.82,1.58,1.98,1.13],
   [4.71,1.88,2.17,2.21,1.23],[3.69,1.69,1.51,1.53,1.03]][kind]
 const van=kind===2,colour=paints[seed%paints.length],pane=0x3a505d
 const half=l/2,track=w/2,axle=l*.307,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[x+c*u+s*v,z+c*v-s*u]
 const base=(u,v)=>height(...at(u,v))
 const ends=[-axle,axle].map(u=>(base(u,-.768)+base(u,.768))/2)
 const pitch=Math.atan2(ends[1]-ends[0],2*axle)
 const foot=(ends[0]+ends[1])/2
 const point=(u,y,v)=>{
   const [X,Z]=at(u*Math.cos(pitch)-y*Math.sin(pitch),v)
   return [X,foot+u*Math.sin(pitch)+y*Math.cos(pitch),Z]
 }
 const box=(u,y,v,d,b,r,col,m=0,tilt=0)=>k.box(...point(u,y,v),d,b,r,col,m,0,a,pitch+tilt)
 const outline=[[-half,-track],[half,-track],[half,track],[-half,track]].flatMap(q=>at(...q))
 // Keine parkierenden Fahrzeuge in Toren, Mauern oder auf den Gehwegen.
 if(Math.abs(pitch)>.19||[0,.5,1].some(t=>[-1,0,1].some(j=>{
   const p=at((t-.5)*l,j*track)
   return ground.occupied(...p,.08)||!['paved','parking','yard'].includes(model.ways.cover(...p))
 })))return false
 ground.block(outline)
 box(0,.389,0,l-.11,.23,w-.114,charcoal)
 box(0,.654,0,l,.474,w,colour)
 box(-.062,.889,0,l-.289,.108,w-.056,colour)
 const mid=(nose-tail)/2,cabin=nose+tail,cap=h-.047,rise=h-.956
 box(mid,cap,0,cabin-.082,.119,w-.137,colour)
 box(mid,.889+rise/2,0,cabin-.034,rise,w-.182,van?colour:pane)
 const slope=(u,run)=>{
   const b=Math.hypot(run,rise),theta=Math.atan2(run,rise)
   box(u+run/2,.898+rise/2,0,.101,b,w-.191,pane,0,theta)
   for(const v of [-1,1])box(u+run/2,.898+rise/2,(track-.081)*v,.085,b,.072,colour,0,theta)
 }
 slope(nose-.02,kind===3?.367:.461)
 if(!van)slope(-tail+.047,kind===0?-.463:-.144)
 for(const side of [-1,1]){
   const v=side*(track-.062)
   if(van){
     box(.69,1.408,v,.989,.793,.086,pane)
     box(-1.06,1.527,v,1.758,.723,.046,0xc4c6bf)
     box(-.035,1.288,v,.047,1.442,.041,slate)
   }else{
     box(mid,.89+rise/2,v,.096,rise,.087,charcoal)
     if(kind===1){
       box(-1.32,1.145,v,.104,rise,.087,colour)
       box(-.413,h+.057,v*.74,2.71,.047,.067,slate)
     }
   }
   box(.96,1.026,side*(track+.038),.204,.116,.178,colour)
   box(0,.501,side*track,l-.263,.052,.036,slate)
   for(const u of [-axle,axle]){
     const wheel=van?.348:.317,m=track-.027
     const H=base(u,side*m)-foot-u*Math.sin(pitch)+wheel-.024
     k.cyl(...point(u,H,side*m),wheel*2,.163,wheel*2,black,0,pi/2,a)
     k.cyl(...point(u,H,side*(m+.088)),wheel*1.24,.038,wheel*1.24,light,6,pi/2,a)
     k.cyl(...point(u,H,side*(m+.116)),wheel*.531,.035,wheel*.531,slate,0,pi/2,a)
     box(Math.sign(u)*cabin*.223-.184,.806,side*track,.181,.042,.038,steel)
   }
   box(side*half,.416,0,.082,.109,w-.127,charcoal)
   box(side*half,.684,0,.033,.281,.996,side>0?charcoal:colour)
   box(side*(half+.03),.577,0,.033,.118,.491,paper)
   for(const t of [-1,1])box(side*half,.732,t*(track-.241),.063,.157,.376,side>0?0xffefba:red,12)
 }
 if(van){
   box(-half,1.457,0,.085,1.221,w-.171,colour)
   box(-half-.052,1.457,0,.024,1.174,.024,slate)
 }
 return true
}

// Elemente mit breitem Betonsockel, geneigter Schulter und schmalem Kopf.
export function barrier(model,x,z,yaw,index){
 const {box,rise,block}=site(model,x,z,yaw)
 const w=1.874+.061*(index%3),h=.696+.041*(index%4)
 const lower=Math.min(rise(-w/2,0),rise(w/2,0),0)-.15
 const concrete=[0xb4b1a6,0xbebdb2,0xa6a599][index%3]
 box(0,(lower+.217)/2,0,w,.217-lower,.511,concrete,37)
 box(0,h/2+.107,0,w-.031,h-.178,.224,concrete,37)
 for(const s of [-1,1])box(0,.29,s*.148,w-.027,.276,.111,concrete,37,-s*.51)
 for(const u of [-.543,.543])box(u,.049,0,.178,.103,.525,slate)
 block(0,0,w,.521)
}
export function lamp(model,x,z,a,twin){
 const {k,pt,box,rod}=site(model,x,z,a),h=twin?6.414:5.93
 k.cyl(...pt(0,h/2-.05,0),.114,h+.15,.114,steel)
 k.cyl(...pt(0,.231,0),.202,.577,.202,slate)
 for(const side of twin?[-1,1]:[1]){
   rod([0,h,0],[side*.588,h+.131,0],.067,steel)
   box(side*.718,h+.188,0,.78,.139,.303,0xb1b3a9,0,0,.138*side)
   box(side*.718,h+.12,0,.69,.063,.281,paper,12,0,.138*side)
 }
 model.ground.post(x,z,.115)
}
export function parkingSign(model,x,z,yaw){
 const {k,pt,box}=site(model,x,z,yaw)
 k.cyl(...pt(0,1.21,0),.076,2.556,.076,steel)
 box(0,2.261,0,.584,.714,.071,light)
 box(0,1.724,0,.582,.242,.072,white)
 k.sign('P',...pt(0,2.261,.042),.544,.661,yaw,white,0x215396)
 for(let i=-1;i<=1;i++)box(0,1.726+i*.043,.041,.396-.071*Math.abs(i),.014,.012,slate)
 model.ground.post(x,z,.095)
}

function shelter(model,u,v,yaw,w,d){
 const {pt,box,rise,block}=site(model,...hof(u,v),yaw)
 const h=2.514
 for(const s of [-1,1])for(const t of [-1,1]){
   const m=(w/2-.17)*s,b=(d/2-.145)*t,y=rise(m,b)-.139
   box(m,(h+y)/2,b,.091,h-y,.091,steel)
   box(m,y+.24,b,.168,.48,.168,slate)
 }
 box(0,h,0,w,.172,d,frameTone)
 box(0,h+.093,0,w-.262,.038,d-.215,0xa29a81,41)
 for(const t of [-1,1])box(0,1.019,t*(d/2-.161),w-.208,.139,.092,slate)
 for(let j=0;j<6;j++){
   const m=(j-2.5)*.29
   box(m,.641,.12,.144,.416,1.013,steel,6)
   box(m,.244,.12,.09,.082,.844,steel)
   box(m,.971,-.457,.154,.069,.226,red)
 }
 block(0,.024,w-.263,d-.199)
}
const frameTone=0xd5d2c0
function border(model,at,u,v,width){
 const a=hofYaw,{k,pt,rise,box,block}=site(model,...at(u,v),a)
 for(const t of [-1,1])box(0,.047,t*.479,width,.238,.127,light,37)
 const n=Math.round(width/.54)
 for(let j=0;j<n;j++){
   const m=-width/2+width*(j+.5)/n,z=Math.sin(j*41)*.183
   k.ell(...pt(m,rise(m,z)+.239,z),.657,.419+.21*Math.cos(j*2.271),.54,[0x73844b,0x43623b,0x586f39][j%3],32)
 }
 block(0,0,width,.864)
}
export function plazaLife(model){
 const cars=[],blocks=[]
 function park(a,b,yaw,i,style){
   if(vehicle(model,a,b,yaw,i,style))cars.push({x:a,z:b,yaw,style})
 }
 for(const [j,[u,v,n]] of ribRows.entries()){
   for(let i=0;i<n;i++){
     const m=u+2.53*(i+.5),key=i*13+j*71
     if((key*17+23)%31<(j===0?23:j===6?8:10)||j===0&&i>8)continue
     park(...rib(m+.115*Math.cos(key),v+.085*Math.sin(key*13)),
       ribYaw+pi/2+(key%5===1?pi:0)+Math.sin(key)*.028,key+7,key%13===4&&j%2?2:[0,1,3,1,0][key%5])
   }
 }
 for(const [i,[x,z,a]] of [[-285.75,-350.9,-1.044],[-278.02,-354.56,-1.133],[-274.67,-355.37,-1.245],
    [-269.27,-355.1,-1.47],[-278.23,-336.87,1.01],[-276.16,-335.14,1.07],[-271.31,-331.69,1.148]].entries())
   park(x,z,a,3*i+1,[3,0,1][i%3])
 for(const [j,[u,v,n]] of hofRows.entries())for(let i=0;i<n;i++){
   const m=j*43+i*31
   if(m%7===1||m%13===6)continue
   park(...hof(u+Math.sin(m)*.109,v+(i+.5)*2.51),hofYaw+(j%2?0:pi)+.027*Math.sin(m),m+4,m===43?2:[3,1,0,3][m%4])
 }
 for(const [i,u] of [[0,4.34],[1,10.66],[2,23.36]])
   park(...hof(u,4.799),hofYaw+pi,9+3*i,i===1?3:1)
 park(-645.94,-413.72,1.618,14,3)
 for(let i=0;i<32;i++){
   const u=4.23+i*3.46
   if(u>15&&u<28||u>83&&u<89)continue
   const [x,z]=rib(u,29.437)
   barrier(model,x,z,ribYaw,i)
   blocks.push([x,z])
 }
 for(const u of [1.03,39.55,78.78,116.38])lamp(model,...rib(u,29.313),ribYaw+pi/2,true)
 parkingSign(model,...rib(119.84,28.423),ribYaw+pi/2)
 parkingSign(model,-288.42,-347.21,ribYaw-pi/2)
 parkingSign(model,...hof(.562,3.556),hofYaw)
 lamp(model,...hof(29.88,4.63),hofYaw-pi/2,false)
 border(model,hof,40.16,15.141,9.45)
 border(model,hof,23.23,14.686,7.43)
 border(model,hof,9.04,14.596,3.73)
 shelter(model,23.37,16.947,hofYaw,6.416,2.648)
 shelter(model,9.206,18.527,hofYaw+pi/2,5.82,3.112)
 const {k,pt,box,block}=site(model,...hof(18.12,.866),hofYaw)
 for(let j=0;j<8;j++)k.ell(...pt(.856*Math.sin(j*2.31),.115,.388*Math.cos(j*3)),.482,.253,.421,j%2?light:steel,37)
 for(let i=0;i<3;i++)k.ell(...pt(-.526,.557+i*.546,0),.787-i*.164,1.37,.802-i*.154,0x416344,32)
 box(.69,.114,.246,.676,.314,.431,0xaa8970,37)
 block(0,0,2.36,.981)
 return {cars,blocks}
}
