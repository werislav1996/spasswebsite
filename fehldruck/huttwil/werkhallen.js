// Werkhöfe, Hallen und die kleinen Häuser an der Fiechtenstrasse.
// Die Fluchten stammen aus den Gebäuderingen. Höhen der Öffnungen
// prüfen wir auch bei Schräg- und Sheddächern über die volle Breite.
import {setNumber} from './numberplates.js'
import {silo} from './ruettihof.js'

const tin=0xa3aaa6,ink=0x33393a,glass=0x405762,stone=0xb3ad9f,wood=0x8f6143
const huts=[191744471,191744472,191744473,191744474]
const tanks=new Map([
 [192088716,[1327.905,-1772.085,1.883,39.30]],
 [192088715,[1327.32,-1768.145,1.883,39.30]],
 [192088714,[1326.585,-1763.815,1.883,39.30]],
 [192088718,[1365.73,-511.785,1.71,34.65]]
])
const colours=new Map([
 [191990499,0xb4ada0],[191968325,0x899197],[191968328,0xd5d5c9],
 [191996591,0xb2b5af],[192005121,0xdedccd],[192002585,0x858c90],
 [9010564,0xb6bec1],[9081551,0xc1bcb0],[191968990,0xe1d6be]
])
export function estateHue(id){
 if(tanks.has(id))return 0xc3c5b8
 if(huts.includes(id))return 0xa57a53
 return colours.get(id)
}

export function surface(model,id,f){
 const {kit:k,height,ground}=model
 const {x,z,dx,dz,len}=f,yaw=-Math.atan2(dz,dx)
 const p=(u,h,v)=>[x+dx*u-dz*v,h,z+dz*u+dx*v]
 const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 const base=(u,v=.2)=>height(...at(u,v))
 const box=(u,h,v,w,t,d,c,m=0)=>k.box(...p(u,h,v),w,t,d,c,m,0,yaw)
 const poster=(uv,u,h,v,w,t)=>k.poster(uv,...p(u,h,v),w,t,yaw)
 const obstructions=[]
 const free=(u,w)=>obstructions.every(([s,r,y])=>y>base(u)+2.1||Math.abs(u-s)>w/2+r)
 const s={k,model,f,p,box,poster,free}
 function opening(u,w,y,h){
   const ceiling=f.clear(u,w/2+.03)
   const top=Math.min(y+h,ceiling-.14)
   if(top<y+.38||u-w/2<.02||u+w/2>len-.02)return
   ;(model.worksOpenings??=[]).push({id,top,ceiling})
   obstructions.push([u,w/2,y])
   return top-y
 }
 function panes(u,w,y,span,n,colour=glass,v=.091,glazing=null){
   const h=opening(u,w,y,span)
   if(!h)return
   box(u,y+h/2,v,w,h,.116,ink)
   for(let j=0;j<n;j++){
     const mid=u-w/2+(j+.5)*w/n
     box(mid,y+h/2,v+.058,w/n-.089,h-.145,.035,
       (id+j)%5===0?0x758383:colour,glazing?.(mid,y)??3)
     if((id+j)%4===1&&h>1.18)
       box(mid,y+h*.756,v+.089,w/n-.053,.048,.041,ink)
   }
   box(u,y-.025,v+.031,w+.078,.07,.232,tin,6)
   return h
 }
 function door(u,w=1.28,c=ink,deck=.07){
   const y=Math.max(base(u-w/2),base(u),base(u+w/2))+deck
   const h=opening(u,w,y,2.31)
   if(!h||h<1.94)return
   box(u,y-.122,.194,w+.22,.247,.55,stone,37)
   box(u,y+h/2,.071,w,h,.226,c)
   const n=w>1.7?2:1
   for(let i=0;i<n;i++){
     const m=u-w/2+w*(i+.5)/n
     box(m,y+h*.535,.188,w/n-.134,h-.316,.038,glass,3)
     box(m,y+.81,.218,w/n-.078,.088,.048,c)
     box(m+(i===0?1:-1)*(w/n/2-.16),y+1,.234,.038,.518,.075,tin,6)
   }
   setNumber(s,id,u,y,w,true,.189)
   return y
 }
 function gate(u,w,lift=0,colour=tin){
   const floor=Math.max(base(u),base(u-w/2),base(u+w/2))
   const y=floor+lift,h=opening(u,w,y,lift?3.05:3.69)
   if(!h)return
   box(u,y+h/2,.067,w+.23,h+.255,.207,ink)
   box(u,y+h/2,.181,w,h,.106,colour,6)
   for(let i=1;i<7;i++)box(u,y+h*i/7,.234,w,.035,.014,ink)
   for(let j=-1;j<=1;j++)box(u+.3*w*j,y+h*.583,.25,w*.265,h*.116,.052,glass,3)
   if(!lift)return
   box(u,y-lift/2-.16,.322,w+.38,lift+.32,.718,stone,37)
   box(u,y-.061,.513,w+.415,.123,.54,ink)
   for(const d of [-1,1]){
     box(u+d*(w/2-.05),y+h/2,.351,.295,h+.155,.45,ink)
     box(u+d*(w/2-.05),y+h/2,.582,.061,.85,.022,0xf5eab9)
     box(u+d*(w/2-.52),y-.29,.731,.284,.486,.235,ink)
     const [a,b]=at(u+d*(w/2+.44),1.31),low=height(a,b)
     k.cyl(a,low+.536,b,.177,1.2,.177,0xe4bc40)
     for(const t of [.56,.87])k.cyl(a,low+t,b,.182,.14,.182,ink)
     ground.post(a,b,.117)
   }
   ground.block([...at(u-w/2-.2,0),...at(u+w/2+.2,0),...at(u+w/2+.2,.76),...at(u-w/2-.2,.76)])
 }
 function canopy(u,y,w,d,supports=[]){
   box(u,y,d/2-.025,w,.183,d+.1,ink)
   box(u,y+.086,d,w+.05,.218,.091,tin,6)
   for(const m of supports){
     const v=d-.28,b=base(m,v)-.145
     box(m,(b+y)/2,v,.159,y-b,.159,ink)
     box(m,b+.271,v,.247,.523,.247,stone,37)
     ground.post(...at(m,v),.155)
   }
 }
 function sign(text,u,y,w,h,bg=ink){
   box(u,y,.147,w+.088,h+.087,.207,bg)
   k.sign(text,...p(u,y,.292),w,h,yaw,0xfff8db,bg)
 }
 // Abgesetzte Modulfelder mit hellen Profilen und Unterkonstruktion.
 function solar(u,v,y,w,d,n,m){
   box(u,y+.069,-v,w,.156,d,ink)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     box(u-w/2+(i+.5)*w/n,y+.174,-v-d/2+(j+.5)*d/m,w/n-.074,.079,d/m-.094,
       (i+j)%4===0?0x394857:0x303d50,6)
 }
 return {f,k,len,p,at,base,box,panes,door,gate,canopy,sign,solar,ground}
}

// Ziegelbachstrasse 4. Deutlich abgesetztes Lager, horizontal geschalter
// Holzbau, zwei Andockstellen und der zurückgesetzte Ladeneingang.
function biofarm(walls){
 const walnut=0x684638
 for(const [j,w] of walls.entries()){
   const {len,box,base,panes}=w,mid=len/2
   if(j===0||j===13||j===1){
     const low=j===0?42.74:Math.min(base(.1),base(len-.1))-.37
     box(mid,(low+54.14)/2,.032,len+.065,54.14-low,.124,walnut,19)
     for(let i=0;i<Math.floor((54.05-low)/.39);i++)
       box(mid,53.98-i*.39,.091,len+.14,.034,.04,i%3?0x49342c:0x8a6045)
     for(let y of [44.16,47.49,50.86]){
       const run=(s,width)=>panes(s,width,y,1.49,Math.round(width/1.31),0x364650,.164)
       if(j===0){
         run(7,11.2)
         if(y<50)run(21.95,12.3)
         else run(18.87,6.14)
       }else if(j===13){
         run(6.86,9.67);run(17.33,8.17)
       }else if(j===1)run(mid-.32,len-2.86)
     }
     box(mid,54.155,.106,len+.21,.156,.174,ink)
     for(const q of [.22,len-.22]){
       const foot=base(q)
       box(q,(foot+54.1)/2,.139,.126,54.1-foot,.162,ink)
     }
   }
   if(j>=2&&j<=5){
     const b=base(mid)-.37
     box(mid,(50.08+b)/2,.014,len+.066,50.08-b,.098,0x484445,6)
     for(let i=0;i<20;i++)box(mid,49.95-i*.54,.069,len,.029,.027,0x313031)
     box(mid,50.103,.042,len+.214,.134,.208,tin)
   }
   if(j===7||j===8||j===9){
     const h=base(mid)-.94
     for(let i=2.94;i<len;i+=3.101)box(i,(57.68+h)/2,.01,.027,57.68-h,.027,0x8a8376)
     for(let y=42.6;y<57.3;y+=3.29)box(mid,y,.021,len,.032,.058,0x978d7e)
     box(mid,57.69,.07,len+.15,.16,.17,tin)
   }
 }
 const front=walls[0]
 front.sign('biofarm',25.42,51.58,5.41,1.328,walnut)
 front.box(14.75,40.64,.017,29.41,4.18,.158,ink)
 front.panes(7.03,12.28,39.52,2.97,8,glass,.145)
 front.panes(22.16,12.15,39.52,2.97,8,glass,.145)
 front.door(14.78,2.105)
 front.panes(14.78,2.11,41.66,.825,2,glass,.147)
 front.canopy(16.04,42.85,26.59,3.06,[3.49,8.57,13.3,16.07,22.17,28.42])
 // Die Solarmodule gruppieren sich um zwei Reihen von Oblichtern.
 for(const [u,w] of [[3.96,5.84],[13.31,6.48],[24.64,7.84]]){
   front.solar(u,12.11,54.3,w,18.54,3,6)
 }
 for(const u of [8.56,18.43])for(const v of [10.74,16.14,21.78]){
   front.box(u,54.46,-v,1.48,.32,1.451,tin,6)
   front.box(u,54.64,-v,1.16,.11,1.151,glass,3)
 }
 // Die beiden Tore liegen an den Stirnseiten des versetzten Anbaus.
 // Das gemeinsame Vordach läuft um die Ecke zum seitlichen Ladeplatz.
 walls[2].gate(2.47,3.26,.91,0x414b50)
 walls[4].gate(1.87,2.79,.946,0x535858)
 front.box(33.53,43.48,-8.19,8.47,.235,7.427,ink)
 front.box(33.53,43.61,-4.49,8.554,.194,.134,tin,6)
 for(const m of [29.73,37.17]){
   const y=front.base(m,-4.76)
   front.box(m,(y+43.49)/2,-4.76,.161,43.49-y,.161,ink)
   front.ground.post(...front.at(m,-4.76),.125)
 }
 const returnWall=walls[1]
 returnWall.box(17.79,52.14,.05,18.48,3.93,.188,walnut,19)
 for(let j=0;j<9;j++)returnWall.box(17.79,53.97-j*.39,.143,18.48,.04,.07,0x49342c)
 const flank=walls[5]
 flank.canopy(6.98,43.48,14.74,2.24,[1.67,12.82])
 flank.gate(7.07,4.26,.878,0x777470)
 for(const u of [2.95,7.16,11.44]){
   flank.box(u,50.36,-3,1.63,.327,1.502,tin)
   flank.box(u,50.56,-3,1.32,.122,1.199,glass,3)
 }
 walls[13].panes(11.6,18.44,40.29,2.757,11)
 const link=walls[12]
 link.box(5.1,46.78,.033,10.3,14.78,.14,ink)
 for(let j=0;j<23;j++)link.box(.2+.45*j,46.78,.119,.052,14.78,.067,0x60605b)
 const rear=walls[8]
 rear.panes(14.42,25.2,41.72,1.47,16)
 rear.box(14.44,50.94,.029,28.9,13.36,.089,ink)
 for(let i=0;i<16;i++)for(let j=0;j<6;j++)
   rear.box(.949+i*1.799,45.39+j*2.2,.087,1.768,2.17,.072,0x3b4145,6)
 rear.solar(14.45,10.95,57.85,25.04,18.08,11,6)
}

// An der Kammernwaldstrasse laufen die beiden Fahrgassen zwischen den
// Hallen. Die Bürofenster bleiben von den Rolltoren getrennt.
function kammern(id,walls){
 const east=id===191968325
 const entry=walls[east?1:2]
 for(const [j,{len,box,base,panes}] of walls.entries()){
   const top=east?45.18:44.67,m=len/2
   const low=Math.min(base(.3),base(len-.3),base(m))-.29
   box(m,top-.16,.072,len+.17,.235,.167,ink)
   box(m,low+.5,.015,len,1.11,.103,stone,37)
   for(let u=.29;u<len;u+=1.176)
     box(u,(top+low)/2,.058,.058,top-low-.3,.079,east?0x657178:tin,6)
   if(east&&j===0){
     panes(m,17.4,36.21,2.5,11)
     panes(m,17.4,40.56,2.43,11)
     continue
   }
   const bays=Math.ceil(len/8.8)
   for(let i=0;i<bays;i++)panes((i+.5)*len/bays,len/bays-1.91,41.06,1.761,4)
 }
 if(east){
   entry.panes(7.51,12.6,36.245,2.115,8)
   entry.door(17.309,1.668)
   entry.sign('TRÜSSEL AG',11.59,39.62,4.97,.894)
   entry.canopy(17.32,38.49,4.09,1.9)
   for(const u of [24.5,32.7,40.9,48.6])entry.gate(u,4.64,0,0x495359)
   walls[0].solar(10,26.2,45.18,18.82,50.64,8,16)
 }else{
   entry.door(1.2,1.11)
   entry.panes(10.95,15.84,35.16,2.536,9)
   entry.canopy(1.71,37.32,3.46,1.88)
   walls[1].gate(5.31,4.46);walls[1].gate(12.59,4.46)
   walls[0].solar(9.93,7.45,44.67,17.69,12.3,7,4)
   for(let j=0;j<3;j++){
     walls[0].box(4.2+j*5.32,44.94,-16.06,2.36,.591,1.69,tin)
     walls[0].box(4.2+j*5.32,45.26,-16.06,2.41,.084,1.744,ink)
   }
 }
}

function workshop(id,walls){
 const large=id===9010564||id===9081551
 const which=large?(id===9010564?19:10):id===191968990?1:2
 const entry=walls[which],level=entry.base(entry.len*.5)
 const u=({9010564:71.09,9081551:2.28,191996591:4.7,192005121:10.72,191968990:6.08,192002585:12.56})[id]
 const high=id===191996591||id===192005121
 for(const [i,side] of walls.entries()){
   const {len,f,panes,base,box}=side
   if(len<3.4)continue
   const floor=Math.min(base(.31),base(len*.5),base(len-.31))-.379
   const h=f.clear(len/2,len/2-.23)
   if(!(h>floor+2))continue
   box(len/2,floor+.479,.019,len,1.021,.098,stone,37)
   box(len/2,h-.14,.073,len+.108,.256,.152,ink)
   const bays=Math.ceil(len/(large?9.42:6.44)),w=len/bays
   for(let j=0;j<bays;j++){
     const m=w*(j+.5),l=j*w+.106,low=base(l)-.17
     box(l,(low+h)/2,.057,.177,h-low,.135,tin,6)
     if(high){
       panes(m,w-1.059,level+6.9,2.22,3)
       if(i!==which&&(i+j)%3)panes(m,w-1.584,base(m)+1.697,1.667,3)
     }else if(i!==which||Math.abs(m-u)>w/2+1.69){
       if((large&&i===which&&j%4===2)||(!large&&i===which&&len>15)){
         side.gate(m,Math.min(w-1.04,4.77),0,j%2?tin:0x6b7978)
       }else if(len>5){
         const top=f.clear(m,(w-1.02)/2)
         const y=Math.max(base(m)+1.37,top-2.17)
         panes(m,w-1.29,y,1.63,Math.ceil(w/1.72))
       }
     }
   }
 }
 if(high){
   if(entry.len>16)for(const m of [4.83,16.77])entry.gate(m,4.39)
   else for(const m of [1.73,7.78])entry.panes(m,2.642,level+1,2.231,2)
 }
 entry.door(u,large||high?1.71:1.3)
 entry.canopy(u,entry.base(u)+3.03,Math.min(3.39,entry.len-.63),1.62)
 if(id===192002585)walls[0].solar(13.2,10.35,45.53,24,18.7,10,6)
 if(high)walls[1].solar(walls[1].len/2,4.6,34.89,walls[1].len-2.09,7.9,10,3)
}

// Vier kleine, versetzt aufgestellte Holzhäuser. Der gepflasterte
// Zugang bleibt mittig frei, auch bei den beiden schmaleren Sitzplätzen.
function hut(model,id,walls){
 const index=huts.indexOf(id),front=walls[1],{k,box,base,at,p,ground}=front
 const fabric=[0xcab78a,0xb7b585,0xb14e39,0x586a68][index]
 for(const [i,w] of walls.entries()){
   const eave=w.f.clear(w.len/2,w.len/2-.025)
   if(!Number.isFinite(eave))continue
   for(let h=w.base(.21)+.24;h<eave;h+=.232)
     w.box(w.len/2,h,.022,w.len,.046,.053,0x78513a,19)
   if(i%2===0)w.panes(1.39,1.46,w.base(1.39)+.97,1.437,2)
 }
 front.panes(1.116,1.512,base(1.116)+.91,1.413,2)
 front.panes(4.658,1.324,base(4.658)+1.083,1.229,2)
 const y=front.door(2.866,1.041,0x49382d,.14)
 if(!Number.isFinite(y))return
 const right=index===0||index===2,d=right?1:-1
 const u=2.866+d*.549,m=u+d*1.106
 box(u,y-.21,.944,3.61,.417,1.923,0x8b8578,37)
 for(let j=0;j<11;j++)box(u,y+.017,(j+.5)*.173,3.613,.055,.161,0xc3a580,19)
 front.canopy(2.86,y+2.622,2.12,.936)
 for(const v of [.25,1.814]){
   const a=u+d*1.735
   box(a,y+.457,v,.075,.951,.081,ink)
   if(v<1)continue
   box(a,y+.917,1.024,.082,.073,1.741,0x513f31)
   for(let i=0;i<9;i++)box(a,y+.435,.42+i*.156,.041,.842,.041,ink)
 }
 box(m,y+.402,1.034,.071,.74,.071,ink)
 box(m,y+.769,1.034,.578,.074,.629,fabric)
 for(const a of [-.178,.178])box(m+a,y+.087,1.034,.065,.066,.399,ink)
 const [x,z]=at(m,1.034)
 ground.post(x,z,.328)
 const c=m-d*.586
 box(c,y+.46,1.136,.435,.088,.444,wood,19)
 for(const a of [-.176,.176]){
   box(c+a,y+.238,1.136,.051,.403,.334,ink)
   box(c+a,y+.674,1.323,.055,.436,.067,ink)
 }
 box(c,y+.833,1.323,.463,.149,.063,fabric)
 ground.post(...at(c,1.136),.231)
 const a=2.87-d*.809
 k.cyl(...p(a,y+.199,1.473),.346,.306,.346,0xb0583c)
 k.ell(...p(a,y+.418,1.473),.382,.318,.373,0x547335,32)
 for(let j=0;j<4;j++)k.ell(...p(a+.117*Math.sin(j*2),y+.522,1.473+.111*Math.cos(j*2)),.113,.103,.12,j%2?0xffcc63:0xd95035)
}

// Bei eigenen Hallen die Fassadentextur ohne zweites Fensterraster nutzen.
export function estate(model,id,faces){
 if(estateHue(id)===undefined)return false
 for(const f of faces)f.pitch=0
 if(tanks.has(id)){
   const grain=id!==192088718
   silo(model,id%2===0,tanks.get(id),grain?-1.41:.49)
   return true
 }
 const walls=faces.map(f=>surface(model,id,f))
 if(id===191990499)biofarm(walls)
 else if(id===191968325||id===191968328)kammern(id,walls)
 else if(huts.includes(id))hut(model,id,walls)
 else workshop(id,walls)
 return true
}
