import {orte88,trassen88,verteiler88,leitern88,schacht88,flutgang88} from './werkhof-stadt88.js'
import {verkehrsplan88} from './werkhof-verkehr88.js'
import {wetterlage} from './werkhof-wetter82.js'
import {black,charcoal,slate,steel,light,paper,white,red,petrol} from './world-ink.js'

const P=Math.PI,R=P/2,gelb=0xffbe3b,glas=0x1a3544,blaulicht=0x41afff,holz=0x765138,militaer=0x576553
const schild=(k,t,x,y,z,w,a,c,fg=paper)=>k.sign(t,x,y,z,w,.61,a,fg,c,0,0,46)

// Transporter und Pkw teilen Fahrgestell und Licht. Bei den Fahrzeugen
// in Garage und Parkhaus steckt die tragende Hülle bereits im Grundriss.
function wagen(k,x,y,z,w,d,h,c,amStand=false){
 const {box,cyl}=k
 if(!amStand)box(x,y+h*.43,z,w,h*.61,d,c,6)
 const haus=h>2
 box(x,y+h*.82,z+(haus?d*.36:.09),w*1.017,h*.31,d*(haus?.3:.57),glas,6)
 box(x,y+h,z+(haus?d*.34:.09),w,h*.08,d*(haus?.31:.6),c,6)
 for(const a of [-1,1]){
  const u=x+w*.35*a
  box(u,y+h*.36,z+d*.5,.37,.16,.06,paper,12)
  box(u,y+h*.36,z-d*.5,.31,.17,.06,red,12)
  if(haus){
   box(u,y+h+.19,z+d*.34,.41,.21,.23,blaulicht,12)
   for(let i=0;i<5;i++)box(x+w*.5*a,y+h*.5,z-d*.41+i*d*.12,.08,h*.64,d*.11,steel,6)
   box(x+w*.52*a,y+h*.41,z,.08,.18,d,gelb,12)
  }
  for(const b of [-1,1]){
   const v=z+d*.33*b
   cyl(x+w*.49*a,y+.4,v,.79,.24,.79,black,6,0,0,R)
   cyl(x+w*.55*a,y+.4,v,.42,.08,.42,steel,6,0,0,R)
  }
 }
}

function innen(k,q){
 const {x,z,d,w,n,id,c}=q,{box,cyl,flat,sign}=k
 if(id==='metro'){
  for(const a of [-1,1]){
   box(x,-3.131,z+a*.86,w,.11,.13,steel,6)
   flat(x,-3.18,z+a*2,w,.18,gelb,12)
   box(x+12.82*a,-1.66,z+3.99,2.2,2.82,.12,c,6)
   for(const b of [-1,1])box(x+12.82*a+.54*b,-1.72,z+3.91,.95,1.4,.11,b>0?paper:glas,6)
   schild(k,a>0?'U3  /  RICHTUNG HAFEN →':'← U2  /  WERKHOF',x+8*a,-1.48,z-5.89,8,0,c)
  }
  for(let i=-14;i<=14;i++)box(x+i,-3.16,z,.19,.11,3.44,holz)
  return
 }
 // Über dem Strassenbelag liegen eigene Nutzböden. Im Erdgeschoss
 // bleiben Fahrbahnmarkierungen und Leitungen ausserhalb der Räume.
 const spital=id==='klinik',wohn=id==='hotel'||id==='wohnen'
 flat(x,.034,z,w-.09,d-.09,spital?0xb5c7c1:wohn?0x85644c:0x727b80,spital||wohn||id==='markt'?0:5)
 if(spital||id==='markt'){
  for(let j=2;j<w;j+=2)flat(x-w*.5+j,.038,z,.022,d,steel)
  for(let j=2;j<d;j+=2)flat(x,.038,z-d*.5+j,w,.022,steel)
 }
 if(wohn||id==='polizei')flat(x,.041,z,w-.34,2.39,wohn?0xa43a2f:0x274562)
 for(const a of [-1,1]){
  schild(k,q.name.toUpperCase(),x,3.35,z+a*(d/2+.018),Math.min(w-2,Math.max(5.3,q.name.length*.63)),a>0?0:P,c)
  for(let j=0;j<n;j++){
   const y=4*j
   // Markierte Eckfenster, Sockel und vorstehende Traufe.
   const hallen=['flug','wehr','park'].includes(id)
   box(x,y+3.73,z+a*(d*.5+.12),w+.59,.18,.51,c,6)
   if(!hallen)for(const b of [-1,1]){
    const u=x+b*(w*.5-1.54),v=z+a*(d*.5-.12)
    box(u,y+1.87,v,2.33,2.11,.04,0x43697d,8)
    box(u-1.14*b,y+1.86,v,.14,2.2,.25,stahl,6)
    box(u,y+2.31,v,2.36,.12,.24,stahl,6)
    box(u,y+.79,v+.11*a,2.58,.13,.41,light,6)
   }
   box(x,y+3.83,z+a*d/2,w,.12,.11,paper)
   box(x+a*w/2,y+3.83,z,.12,.12,d,paper)
   for(const b of [-1,1]){
    box(x+a*2,y+1.48,z+b*(d/2-.12),.16,2.96,.29,c,6)
    box(x+a*(w/2-.15),y+1.55,z+b*(d/2-1.16),.26,2.84,.12,c,6)
   }
   const u=x+a*6.98
   if(id==='klinik'){
    const v=x+7.6*a,t=z+3.9
    box(v,y+2.97,z+1.42,.14,1.47,.11,stahl,6)
    box(v,y+.99,t,2.31,.16,.92,petrol)
    box(v+a*.92,y+1.13,t,.42,.14,.86,paper)
    box(v,y+2.33,z+1.42,1.31,.82,.13,glas,6)
    for(let i=0;i<13;i++)box(v-.54+i*.09,y+2.33+.16*Math.sin(i*5),z+1.5,.068,.08,.04,petrol,12)
    cyl(v,y+3.27,t,.07,.92,.07,steel,6)
    cyl(v,y+2.81,t,.73,.13,.73,paper,12)
    schild(k,j?'INTENSIV':'OP   /   01',v,y+3.24,z+1.18,3,P,c)
    for(const b of [-1,1])box(v,y+.78,t+b*.55,2.61,.18,.091,steel,6)
    box(x+10.4*a,y+1.55,z-4.28,2.73,.41,.12,black,6)
    if(!j)schild(k,'NOTSTROM',x+10.4*a,1.51,z-4.18,2.62,0,black,gelb)
   }else if(id==='wehr'||id==='park'){
    const gross=id==='wehr'
    wagen(k,x+(gross?7.6:6.81)*a,y,z+(gross?.55:.2),gross?2.59:2.05,gross?6.2:4.31,gross?2.35:1.28,gross?c:j===1?c:grau,true)
    flat(x+a*(gross?5.44:5.28),y+.045,z,.1,d-.25,paper)
    if(gross){
     for(const b of [-1,1])box(x+7.6*a+.48*b,2.53,z-.3,.13,.21,4.61,light,6)
     for(let i=0;i<10;i++)box(x+7.6*a,2.52,z-2.4+i*.49,.98,.12,.08,light,6)
    }else sign('P '+j,x+5.3*a,y+.04,z+3.55,1.8,.63,0,paper,c,0,-R,42)
   }else if(id==='wohnen'||id==='hotel'||id==='polizei'||id==='haft'){
    const hotel=id==='hotel',v=hotel?4.66:3.05
    if(hotel||id==='wohnen'){
     box(u,y+.7,z+v,2.58,.15,1.41,paper)
     box(u+a*.95,y+.84,z+v,.45,.16,1.19,light)
     box(u-a*.36,y+.83,z+v,1.68,.08,1.35,hotel?c:j===2?gelb:petrol)
     for(const b of [-1,1])box(x+a*7+b*.61,y+.92,z-v+.35,1.18,1.81,.052,holz,6)
     flat(u,y+.045,z-.27,3.65,1.86,j===1?0x4f6862:0xa96b44)
     schild(k,String(100*(j+1)+(a<0?1:2)),u,y+2.48,z+1.41,1.33,P,c)
    }else{
     box(x+a*6.2,y+.66,z+2.55,.86,.13,1.85,light)
     if(id==='polizei'&&!j){
      schild(k,'WAFFENKAMMER',x+8.61*a,2.42,z-3.15,3.06,0,c)
      box(x+8.61*a,1.18,z-3.16,2.75,1.85,.1,black,6)
      for(let i=-2;i<=2;i++){
       const m=x+8.61*a+i*.48
       box(m,1.34,z-3.05,.09,1.34,.09,steel,6)
       box(m,.97,z-3.01,.16,.76,.16,holz,6)
      }
     }else schild(k,'ZELLE '+(j*2+(a>0?2:1)),x+6.6*a,y+3.17,z+1.22,2.53,P,c)
    }
   }else if(id==='markt'){
    for(const b of [-1,1]){
     const v=z+3.6*b
     for(let i=0;i<3;i++){
      box(x+7*a,y+.39+i*.53,v,4.96,.07,1.03,steel,6)
      for(let m=-4;m<=4;m++)box(x+7*a+m*.49,y+.25+i*.53,v,.39,.22,.93,[gelb,petrol,c,red][(i+m+4)%4])
     }
     schild(k,j?'02  /  MODE':'01  /  FOOD',x+7*a,y+2.32,v,3.62,b<0?0:P,c)
    }
   }
  }
  if(id==='hotel'){
   const u=x+6.26*a
   cyl(u,9.69,z+3.93,.09,2.81,.09,steel,6)
   cyl(u,11.06,z+3.93,4.24,.12,4.24,c,6)
   cyl(u,11.17,z+3.93,2.61,.12,2.61,paper)
   for(const b of [-1,1])box(u,8.51,z+3.93+b*1.12,1.81,.89,.46,light)
  }
  if(id==='klinik'){
   const v=z+d*.5+.08
   box(x+a*8,2.24,v-.064,1.57,1.64,.075,c,6)
   box(x+a*8,2.17,v,.45,1.33,.1,paper,12);box(x+a*8,2.17,v,1.33,.45,.1,paper,12)
  }
  if(id==='flug'){
   const u=x+9*a
   box(u,1.57,z-2,1.62,.61,7.58,c,6)
   box(u,1.96,z-.91,1.34,.61,2.39,glas,6)
   box(u,2.29,z-5.29,.27,1.96,1.32,c,6)
   box(u,2.14,z-5.17,4.34,.14,1.1,c,6)
   for(const b of [-1,1]){
    box(u+b*3.89,1.3,z-2.42,.56,.54,1.45,gelb,6)
    cyl(u+b, .39,z-2,.77,.29,.77,black,6,0,0,R)
   }
   cyl(u,1.13,z+1.91,.38,.49,.38,steel,6,R)
   box(u,1.13,z+2.18,.09,2.11,.13,black,6,0,0,.51)
   flat(u,.045,z+4,.15,11,gelb,12)
   box(u,2.84,z+9.98,4.35,.68,.1,black)
   schild(k,a<0?'HANGAR   A':'HANGAR   B',u,2.81,z+10.06,4.21,0,black,gelb)
  }
  if(id==='kai'){
   for(let i=-1;i<=1;i++){
    const v=x+6*a+i*1.47
    box(v,1.24,z+3,1.39,.17,1.74,militaer,6)
    for(const b of [-1,1])box(v+.44*b,.64,z+3,.12,1.32,1.79,steel,6)
   }
   schild(k,'NACHSCHUB',x+a*6,1.86,z+2.96,3.61,P,c)
  }
 }
}
const grau=0x687783,stahl=0x324050

function schiene(k){
 const {box}=k
 for(let x=-100;x<=-10;x+=1.26)box(x,.03,-94.5,.18,.07,2.82,holz)
 for(const a of [-1,1])box(-55,.082,-94.5+a*.88,91,.1,.13,steel,6)
}
function panzerzug(k){
 const {box,cyl}=k
 box(0,1.03,0,18.91,1.01,2.71,slate,6)
 box(0,2.25,0,18.59,1.91,2.63,militaer,6)
 box(0,3.53,0,5.07,.72,2.54,slate,6)
 box(0,3.88,0,5.42,.15,2.69,steel,6)
 for(const a of [-1,1]){
  box(a*6.3,3.34,0,5.84,.49,2.47,militaer,6)
  box(a*5.77,3.65,0,4.58,.16,2.44,charcoal,6)
  for(const b of [-1,1]){
   const z=1.35*b
   box(a*9.3,2.74,b*.72,.13,.5,1.14,glas,6)
   box(a*9.48,1.35,b*.95,.15,.27,.39,paper,12)
   box(0,1.33,z,18.53,.16,.11,gelb,6)
   for(let i=0;i<6;i++){
    const u=a*(1.23+i*1.46)
    cyl(u,.55,z,.96,.21,.96,black,6,R)
    cyl(u,.55,z+.12*b,.62,.11,.62,steel,6,R)
    box(u,2.28,z,.97,1.42,.13,i%2?0x434c3a:militaer,6)
    box(u,2.64,z+b*.08,.7,.21,.07,glas,6)
   }
  }
 }
}
function schiff(k,q){
 const {w,d,art}=q,{box,cyl}=k,klein=art==='boot'
 const t=klein?.46:1,c=klein?0x445b53:0x215670
 box(0,.44*t,0,w*.89,1.14*t,d,c,6)
 box(0,.9*t,0,w,.55*t,d*.81,c,6)
 box(0,.83*t,0,w*.96,.22*t,d*.94,paper,6)
 box(-w*.29,1.94*t,0,w*.23,1.72*t,.85*d,light,6)
 box(-w*.29,2.45*t,0,w*.24,.58*t,d*.87,glas,6)
 box(-w*.29,2.91*t,0,w*.27,.27*t,d*.95,slate,6)
 cyl(-w*.29,3.42*t,0,.17,1.11*t,.17,black,6)
 for(const a of [-1,1]){
  box(-w*.29,3.15*t,a*d*.43,.18,.21,.17,a>0?red:petrol,12)
  if(!klein)for(let i=0;i<3;i++){
   box(w*(-.04+i*.17),1.96,a*d*.205,3.42,1.55,1.72,i===1?c:militaer,6)
   box(w*(-.04+i*.17),2.77,a*d*.205,3.53,.11,1.83,steel,6)
  }
  box(0,.014,d*.62*a,w*.94,.03,.25,0xbdd8d9)
 }
}
function betrieb(k){
 schiene(k)
 const gruppen=verkehrsplan88.map(q=>{
  const g=k.begin()
  if(q.art==='zug')panzerzug(k)
  else if(q.art==='schiff'||q.art==='boot')schiff(k,q)
  else wagen(k,0,0,0,q.w,q.d,q.h,q.art==='auto'?0xb77042:militaer)
  k.end()
  return g
 })
 return (h,opt)=>{
  for(let i=0;i<gruppen.length;i++){
   const g=gruppen[i],m=h.mobil84?.[i+2],q=verkehrsplan88[i]
   g.visible=!!m
   if(!m)continue
   const wasser=i>=3
   g.position.set(m.x,wasser?-.17+(opt.motion?0:.063*Math.sin(3.12*h.zeit)):0,m.z)
   if(i===0||wasser)continue
   // Die Wagen wenden nur im Stillstand an ihren Endhaltestellen.
   const u=m.t/q.zeit,ab=Math.floor(u),t=Math.min(1,(m.t%q.zeit)/1.78)
   g.rotation.y=P*(ab-1+t*t*(3-2*t))
  }
 }
}
function stoerungen(k){
 const {box,cyl,flat,begin,end}=k
 const aktiv=Array.from({length:4},(_,r)=>{
  const g=begin()
  for(const {x,y=0,z,n,w,d,r:id} of orte88)if(id===r){
   for(let j=0;j<n;j++)for(const a of [-1,1]){
    box(x+a*(w/2-1.55),y+j*4+(y?2.69:3.63),z,.26,.13,d*.6,0xffecc6,12)
    box(x,y+j*4+(y?2.62:2.88),z+a*(d/2-.23),2.38,.14,.31,0xffecc6,12)
   }
  }
  end()
  const aus=begin()
  for(const {x,z,d,r:id,y=0} of orte88)if(r===id){
   for(const a of [-1,1])box(x,y+2.63,z+a*(d/2-.26),.68,.14,.21,red,12)
  }
  end()
  return [g,aus]
 })
 const wasser=begin()
 for(const [l,r,a,b] of flutgang88){
  const u=r-l>b-a
  flat((l+r)/2,-2.54,(a+b)/2,r-l,b-a,0x376579)
  for(let j=0;j<Math.max(b-a,r-l);j+=4)box(u?l+j:(l+r)/2,-2.526,u?(a+b)/2:a+j,u?.14:2,.021,u?2:.14,0x85afac)
 }
 end()
 const sperre=trassen88.map(({x,z,w,d,dx})=>{
  const g=begin()
  flat(x,.036,z,w,d,0x304354)
  for(const a of [-1,1]){
   box(x+(dx?0:2.9*a),.16,z+(dx?2.9*a:0),dx?w:.18,.31,dx?.18:d,0xa44135,6)
   for(let i=-2;i<=2;i++)
    box(x+(dx?.76*i:2.9*a),.32,z+(dx?2.9*a:.76*i),dx?.46:.18,.11,dx?.18:.46,gelb,12)
  }
  end()
  return g
 })
 const krater=Array.from({length:16},()=>{
  const g=begin()
  cyl(0,.05,0,2,.04,2,0x433732)
  cyl(0,.075,0,1.47,.02,1.47,0x292623)
  for(let i=0;i<13;i++){
   const u=i*2*P/13
   box(.91*Math.sin(u),.088,.91*Math.cos(u),.39,.11+.06*(i%3),.17,i%2?slate:0x5f554e,6,0,u,.27*Math.sin(9*u))
  }
  end();return g
 })
 return (h,opt)=>{
  const dunkel=wetterlage(h).ausfall
  for(let i=0;i<4;i++){
   const an=!(h.netzAus88&1<<i)&&!dunkel
   aktiv[i][0].visible=an;aktiv[i][1].visible=!an
   sperre[i].visible=!!(h.strassenAus88&1<<i)
  }
  wasser.visible=h.flut88===true;wasser.position.y=opt.motion?0:.017*Math.sin(3.7*h.zeit)
  for(let i=0;i<krater.length;i++){
   const g=krater[i],q=h.krater88?.[i]
   g.visible=!!q
   if(q){g.position.set(q.x,0,q.z);g.scale.set(q.r,1,q.r)}
  }
 }
}
export function stadtbild88(k){
 const {box,cyl,flat,sign}=k
 for(const q of orte88)innen(k,q)
 for(const q of verteiler88)sign(q.name.toUpperCase(),q.x,.04,q.z+1.09,3.12,.69,0,black,gelb,0,-R,42)
 for(const {x,z,y} of leitern88){
  for(let j=.29;j<y;j+=.37)box(x-.67,j,z,.11,.08,.98,steel,6)
  for(const a of [-1,1])box(x-.67,y*.5,z+a*.49,.14,y,.09,gelb,6)
  sign('↑',x,.039,z,1.25,.83,-R,black,gelb,0,-R,38)
 }
 const {x,z}=schacht88
 for(const y of [0,-3.2]){
  flat(x,y+.031,z,2.21,1.9,charcoal)
  sign(y?'EG ↑':'U3 ↓',x,y+.046,z,1.75,.73,0,paper,0x345e97,0,-R,45)
 }
 for(const x of [101.5,109]){
  cyl(x,4.79,-101,5,9.58,5,0xbfbdb3,6)
  for(let i=0;i<6;i++)cyl(x,i*1.64+.56,-101,5.17,.11,5.17,steel,6)
  cyl(x,9.58,-101,5.14,.37,5.14,0xa56530,6)
  cyl(x,9.97,-101,2.67,.51,2.67,slate,6)
 }
 flat(135,.016,-94.31,34,2.3,0x474e54)
 for(let i=-5;i<=5;i++)flat(135+3*i,.023,-94.31,1.8,.13,paper,12)
 const fahren=betrieb(k),lage=stoerungen(k)
 return (s,opt)=>{fahren(s.hof,opt);lage(s.hof,opt)}
}
