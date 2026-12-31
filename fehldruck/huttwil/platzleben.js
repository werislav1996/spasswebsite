import {parkieren} from './fuhrpark.js'
import {rib,ribYaw,hof,hofYaw,hofRows,ribRows} from './plaetze.js'
import {site} from './platzmodell.js'
import {white,paper,slate,steel,light,charcoal,red} from '../druckbogen.js'
const pi=Math.PI

export const vehicle=parkieren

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
