// Ein kaltes, abgestelltes Auto hat weder die Silhouette noch die Scheiben
// des Vorfeldbusses. Sämtliche Masse beziehen sich auf die Fahrzeugmitte.
import {black,charcoal,steel,light,paper,red,ox} from './world-ink.js'
import {bewegteBauten,dienstort} from './swiss-requisiten.js'
import {kennfarbe,torwarnung} from './swiss-werktross.js'
const R=Math.PI/2,honig=0xffb74d
export function personenkraftwagen(k,x,y,z,a,i,fahrer=false){
 const c=[0x40566b,0x96342f,0xd9d1bb,0x646c74,0x212833,0x588581][i]
 const pos=(u,v,w)=>[x+u*Math.cos(a)+w*Math.sin(a),y+v,z+w*Math.cos(a)-u*Math.sin(a)]
 const B=(u,v,w,b,h,d,f,t=0,r=0)=>k.box(...pos(u,v,w),b,h,d,f,t,r,a)
 k.shade(x,y,z,Math.abs(Math.sin(a))*2.7+2.37,Math.abs(Math.cos(a))*2.7+2.37)
 B(0,.43,0,1.93,.35,4.51,charcoal)
 B(0,.715,0,1.96,.45,4.56,c,6)
 B(0,.985,-.28,1.74,.26,2.86,c,6)
 B(0,1.258,-.33,1.68,.46,2.11,fahrer?0x69949e:0x273a46,fahrer?8:6)
 B(0,1.507,-.33,1.73,.11,2.16,c,6)
 if(!fahrer&&i%3===1){
  B(0,1.257,-1.599,1.684,.461,.582,0x263746,6)
  B(0,1.507,-1.569,1.73,.109,.554,c,6)
  for(const j of [-1,1])B(j*.61,1.601,-.49,.054,.077,2.17,steel)
 }else if(!fahrer&&i%3===2){
  B(0,1.038,-1.878,1.69,.094,.451,c,6)
  for(const j of [-1,1])B(j*.71,1.018,-1.759,.12,.131,.108,charcoal)
 }
 for(const l of [-1,1]){
  B(0,1.195,l*1.31-.33,1.68,.11,.77,0x385466,6,l*.78)
  B(l*.851,1.25,-.41,.045,.54,.105,black)
  B(l*.92,1.042,.81,.18,.13,.24,c)
  B(l*.979,.71,-.75,.021,.044,.2,light)
  for(const j of [-1,1]){
   const p=pos(l*.88,.345,j*1.39)
   k.cyl(...p,.667,.25,.667,black,0,0,a,R)
   k.cyl(...p,.397,.268,.397,steel,6,0,a,R)
   B(l*.67,.753,j*2.291,.46,.15,.057,j===1?paper:red,fahrer?12:0)
  }
  B(0,.525,l*2.309,.55,.13,.045,paper)
 }
 if(fahrer){
  B(.36,1.1,.12,.46,.38,.37,charcoal)
  k.ell(...pos(.36,1.359,.21),.24,.27,.26,0xb77c59)
  B(.36,1.467,.2,.251,.065,.28,charcoal)
 }
}
export function transporter(k,x,y,z,panne,bewegt){
 const B=(u,v,w,...a)=>k.box(x+u,y+v,z+w,...a)
 k.shade(x,y,z,7,2.87)
 B(0,.69,0,6.55,.49,2.32,charcoal)
 B(-1,1.67,0,4.48,1.65,2.3,panne?0x7f7352:0x697476,6)
 for(let i=-3;i<1.3;i+=.72)B(i,1.64,0,.065,1.82,2.373,steel)
 B(2.23,1.31,0,2.03,1.19,2.36,ox,6)
 B(2.23,2.15,0,1.97,.8,2.299,0x344f5c,6)
 B(2.23,2.62,0,2.08,.16,2.39,red,6)
 for(const j of [-1,1]){
  B(2.93,2.14,j*1.154,.12,.86,.075,ox)
  for(const u of [-2.28,-1.3,2]){
   const tief=panne&&j<0&&u===2
   k.cyl(x+u,y+(tief?.369:.474),z+j*1.093,.96,.35,tief?.728:.96,black,0,R,0,tief?.22:0)
   k.cyl(x+u,y+(tief?.369:.474),z+j*1.093,.47,.382,.47,steel,6,R)
  }
  B(-2.58,1.14,j*1.166,.85,.31,.075,paper)
  B(-.62,2.23,j*1.187,3.39,.144,.022,paper)
 }
 k.sign('R 17',x-3.275,y+1.65,z,1.37,.53,-R,paper,ox)
 if(!panne)return
 for(const i of [-1,1]){
  B(-1,1.964,i*1.231,4.44,.41,.069,kennfarbe,7)
  for(const u of [-.18,.18])B(-1+u,1.964,i*1.275,.14,.42,.041,paper,7,0,0,-.29)
 }
 B(-1,2.54,0,2.23,.057,2.16,kennfarbe,7)
 for(const u of [-.17,.17])B(-1+u,2.59,0,.139,.046,2.12,paper,7)
 B(.24,1.31,-1.42,1.42,.106,.69,ox,6,-.23)
 B(.24,.972,-1.166,1.28,.54,.067,black)
 for(let i=0;i<5;i++)B(-.34+i*.25,.981,-1.22,.141,.376,.095,i%2?honig:steel)
 const l=k.begin(x,y,z)
 for(const a of [-1,1])for(const j of [-1,1])B(3.28*a,1.01,j*.9,.095,.231,.29,honig,12)
 k.end()
 bewegt.push((s,o)=>l.visible=o.motion||s.t%1.35<.64)
}
function fahrendeLadung(k,id,bewegt){
 const {x,y,z}=dienstort(id,0),g=k.begin(x,y,z)
 const B=(u,v,w,...a)=>k.box(x+u,y+v,z+w,...a)
 if(id==='nacht'){
  personenkraftwagen(k,x,y,z,R,5,true)
  for(const seite of [-1,1])B(2.33,.76,seite*.66,.06,.14,.38,0xffebc3,12)
 }else{
  const r17=id==='r17'
  for(const a of r17?[0]:[0,-3.2,-6.4]){
   const l=r17?5.4:2.8
   B(a,.44,0,l,.32,1.79,steel,6)
   B(a,.63,0,l,.1,1.84,honig,11)
   for(const j of [-1,1])for(const i of [-1,1]){
    k.cyl(x+a+j*l*.31,.33,z+i*.8,.65,.23,.65,black,0,R)
    k.cyl(x+a+j*l*.31,.33,z+i*.8,.32,.25,.32,light,6,R)
   }
   if(!a){
    const cab=r17?1.92:.66
    B(cab,1.08,0,1.45,.83,1.72,honig,6)
    B(cab,1.58,0,1.31,.45,1.6,charcoal,8)
    B(cab,1.83,0,1.48,.08,1.73,paper)
    B(cab,1.94,0,.17,.18,.18,honig,12)
    if(r17){
     B(-.77,1.86,0,3.7,2.34,1.97,paper)
     for(const i of [-1,1]){
      B(-.77,1.91,i,3.66,.9,.03,ox)
      k.sign('R 17',x-.77,1.91,z+i*1.021,2.55,.64,i>0?0:Math.PI,paper,ox)
     }
    }else B(-.72,.84,0,1.1,.4,1.68,honig)
   }else{
    B(a+1.59,.39,0,.5,.14,.12,steel)
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)
     B(a-.84+j*.84,.85+i*.43,0,.8,.4,1.58,[0x934633,0x4c667a,0x394341][(j+i)%3],6)
   }
  }
 }
 k.end()
 bewegt.push(s=>{
  g.visible=!!s.sw.verkehr
  if(g.visible)g.position.x=dienstort(id,s.sw.verkehr[id]).x
 })
}
export function kontrolleBild(k,m,bewegt){
 if(m.n===1)fahrendeLadung(k,'nacht',bewegt)
 if(m.n===2)for(const id of ['gepaeck','r17'])fahrendeLadung(k,id,bewegt)
 if(m.n===7){
  transporter(k,-259,1,-21,true,bewegt)
  const kontrolle=k.begin()
  for(const j of [-1,1]){
   k.box(400.16,69.24,-135+j*9.85,.14,.74,.31,0xdf451f,12)
   k.flat(398.85,65.027,-135+j*8.46,4.8,3.4,0xe34418,13)
  }
  k.sign('KONTROLLE',399.32,71.48,-135,5.6,.87,-R,paper,ox)
  k.end()
  const spuren=k.begin()
  for(const j of [-1,1])for(let i=0;i<12;i++){
   k.box(363+i*2.7,65.027,-135+j*.98-i*.245,2.39,.015,.298,0x534b3b,4,0,.091)
   k.box(362+i*2.31,65.026,-135+j*.77+i*.438,2.187,.014,.213,0x49483d,4,0,-.184)
  }
  k.end()
  bewegt.push(s=>{
   kontrolle.visible=torwarnung(s)
   spuren.visible=s.sw.konvoi.some(v=>v.anlass==='passstrasse'&&v.x>380)
  })
  for(const x of [-262,-260,-258]){
   k.box(x,1.043,-23.91,.429,.076,.429,charcoal)
   k.shaft(x,1.341,-23.91,.329,.638,.329,0xe3632a)
   k.cyl(x,1.331,-23.91,.208,.076,.208,paper)
  }
 }
 if(![2,8].includes(m.n))return
 const park=m.n===2,x=park?-256:-283,y=park?12:10,z=park?-101:-145
 const wagen=k.begin(x,y,z)
 if(park)personenkraftwagen(k,x,y,z,R,4,true)
 else transporter(k,x,y,z,false,bewegt)
 k.end()
 let arm
 if(park){
  const limo=k.begin(206,0,262.7)
  personenkraftwagen(k,206,0,262.7,0,4,true)
   k.sign('R 17',206,.55,260.36,.63,.16,Math.PI,black,paper)
   for(const j of [-1,1])k.box(206+j*.71,.85,260.364,.36,.113,.043,0xff3926,12)
  k.end()
  bewegt.push(s=>{
   const b=bewegteBauten(s).at(-1)
   limo.position.x=b.x
   limo.position.z=b.z
   limo.rotation.y=b.winkel
  })
  for(const j of [-1,1]){
   k.box(206+j*3.79,2.21,274,.32,4.42,.35,honig,11)
   k.box(206+j*3.79,4.45,274,.31,.19,.34,0x92eed7,12)
  }
  k.box(-252.8,13.38,-90.64,.74,.58,.075,black)
  k.sign('AUSFAHRT',-252.8,13.48,-90.59,.64,.13,0,paper,0x15536f)
  k.box(-252.8,13.18,-90.59,.36,.04,.063,honig,12)
  arm=k.begin(-252.4,12.97,-103)
  k.box(-252.4,12.97,-101.02,.14,.125,3.96,red,11)
  k.end()
 }
 bewegt.push(s=>{
  const [v,b]=bewegteBauten(s)
  wagen.position.x=v.x
  if(arm){arm.visible=b?.kind==='sschranke';arm.scale.z=(b?.d||.01)/3.96}
 })
}
