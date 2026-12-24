// Fest eingebaute Strassenmöbel. Alle Füsse stehen auf den Höhen aus
// swiss-strassenraum, die Zwischenräume bleiben offen und begehbar.
import {black,charcoal,slate,steel,light,paper,white,red,ox,petrol} from './world-ink.js'
import {personenkraftwagen} from './swiss-fahrbild.js'
import {mobiliar} from './swiss-requisiten-bild.js'
import {ortsspuren} from './swiss-strassendetails.js'
const P=Math.PI,R=P/2,warm=0xffdc97,gelb=0xf1ba42,holz=0x98653f,blatt=0x456531
export function strassenbild(k,m,bewegt){
 for(const a of m.trottoirs)if(!a.hafen)k.box(a.x,a.y+.003,a.z,a.w,.006,a.d,a.farbe,a.stil)
 for(const b of m.strassenraum){
  const {x,z,type,farbe:c,w,h,d}=b,y=b.y-h/2
  if(type==='nachtwagen'){personenkraftwagen(k,x,y,z,c%2?P:0,c);continue}
  if(type==='auto'){personenkraftwagen(k,x,y,z,b.angle,c);continue}
  if(type==='liege'||type==='wagenzug'||type==='velo'){mobiliar(k,b,m,bewegt);continue}
  const ort=fn=>(i,j,l,...rest)=>fn(x+i,y+j,z+l,...rest)
  const B=ort(k.box),C=ort(k.cyl),E=ort(k.ell)
  const W=(i,j,l,u,v,t,...rest)=>k.wire(x+i,y+j,z+l,x+u,y+v,z+t,...rest)
  k.shade(x,y,z,w+.35,d+.37)
  switch(type){
  case 'dachmast':
   C(0,h/2,0,w,h,d,c)
   W(0,4.14,0,0,5.56,3.13,.116,steel)
   break
  case 'kaigitter':
   B(0,.095,0,w,.19,.322,0x948773,17)
   for(const v of [.253,.942])W(-w/2,v,0,w/2,v,0,.066,c)
   for(let i=0;i<=Math.floor(w/.46);i++){
    const X=-w/2+w*i/Math.floor(w/.46)
    C(X,.581,0,.049,.78,.05,0x304044)
    if(!(i%5))C(X,.987,0,.106,.13,.108,0xbda574,6)
   }
   break
  case 'kaverne':
   B(0,h/2,0,w,h,d,c,17)
   for(const [a,v,t] of [[.19,.38,slate],[1.385,.217,0x2c6459],[4.42,.73,slate]])B(0,a,0,w+.044,v,d+.044,t,6)
   break
  case 'passsperre':
   for(let j=-2;j<=2;j++){
    B(0,.553,j*5.37,w,1.106,.326,slate,6)
    C(0,1.173,j*5.37,.178,.172,.178,gelb,12)
   }
   B(0,.829,0,.26,.314,d,c)
   B(0,.303,0,.168,.162,d,steel)
   for(let j=-9;j<=9;j++)B(0,.829,j*1.123,.274,.314,.581,paper)
   break
  case 'leiteisen':
   B(0,.681,0,w,.283,.211,c,6)
   B(0,.651,0,w,.076,.251,slate)
   for(let j=-4;j<=4;j++){
    B(j*2.381,.357,0,.117,.713,.123,steel)
    B(j*2.381,.744,0,.32,.131,.263,j%2?white:red)
   }
   break
  case 'linde':{
   const f=1+.17*Math.sin(x*.63)
   B(0,.025,0,1.68,.05,1.66,slate,7)
   for(let i=-2;i<=2;i++)B(0,.054,i*.289,1.52,.015,.048,charcoal)
   const platane=m.n===1&&z===168.5
   C(0,1.64,0,.45,3.28,.49,platane?0x928779:0x573c2c,19)
   if(platane)for(let i=0;i<7;i++){
    const a=i*2.39+x
    E(.192*Math.cos(a),.41+.322*i,.203*Math.sin(a),.157,.31+.15*Math.cos(i),.139,i%2?0xb8ab8e:0x655141,19)
   }
   for(const s of [-1,1]){
    W(0,2.14,0,s*1.36*f,4.04,s*.59,.18,0x543729)
    E(s*1.04*f,4.29+(platane?s*.44*Math.sin(x):0),s*.45,2.68*f,2.36,2.76,c,23)
   }
   E(0,5.29,0,3.94*f,2.98,3.65*f,0x667939,23)
   break
  }
  case 'post':
   B(0,.45,0,.182,.9,.18,charcoal)
   B(0,1.039,0,w,.78,d,c,6)
   B(0,1.227,.268,.5,.102,.024,black)
   B(0,1.304,.3,.56,.04,.13,c,6,.15)
   B(-.081,.93,.27,.34,.259,.021,paper)
   for(const v of [.869,.913,.994])B(-.081,v,.284,.239,.018,.012,black)
   B(.199,1.007,.269,.133,.135,.018,red)
   for(const r of [0,1])B(.199,1.007,.28,r?.032:.091,r?.091:.032,.017,white)
   break
  case 'parkuhr':
  case 'ruf':{
   const sos=type==='ruf'
   B(0,h*.5,0,w*.68,h,d*.68,c,6)
   B(0,h-.39,0,w,.78,d,c)
   B(0,h-.312,d*.508,w*.76,.264,.038,black)
   B(0,h-.293,d*.566,w*.61,.143,.012,0xb8ceb4,12)
   for(let j=0;j<3;j++)B(-.063+j*.063,h-.57,d*.512,.038,.057,.032,j===2?red:light)
   if(sos){
    B(0,h+.03,0,w+.064,.066,d+.083,charcoal)
    const text=m.n===9?'POSTAUTO':m.n===2?'TAXI':'SOS'
    for(const s of [-1,1])k.sign(text,x,y+h-.113,z+s*(d/2+.023),w*.91,.127,s>0?0:P,white,charcoal)
   }else k.sign('P',x,y+h-.088,z+.154,.147,.126,0,white,0x26496d)
   break
  }
  case 'hydrant':
  case 'poller':
   C(0,h/2,0,w,h,d,c,6)
   for(const i of [.073,h-.11])C(0,i,0,w+.14,.13,d+.14,i>.1?steel:slate)
   if(type==='hydrant'){
    C(0,.52,0,.138,.67,.138,red,6,0,0,R)
    for(const a of [-1,1])C(a*.309,.52,0,.207,.063,.207,steel,6,0,0,R)
    C(0,.908,0,.12,.09,.12,steel,6)
   }else C(0,.271,0,.148,.91,.146,c,6,0,0,R)
   break
  case 'strom':
   B(0,h*.49,0,w,h*.98,d,c,6)
   B(0,h-.028,0,w+.074,.067,d+.088,slate)
   for(const i of [-1,1]){
    B(i*.38,.68,.352,.702,1.13,.041,0x92958a,6)
    for(let j=0;j<5;j++)B(i*.38,.206+j*.051,.382,.536,.022,.02,charcoal)
    B(i*.074,.7,.39,.053,.17,.039,black)
   }
   B(-.52,1.023,.386,.218,.194,.03,gelb,11)
   break
  case 'korb':
  case 'tonne':{
   const rund=type==='korb',form=rund?C:B
   form(0,h*.456,0,w,h*.844,d,c,6)
   form(0,h-.052,0,w+.071,.116,d+.069,slate)
   if(rund)B(0,.75,.279,.327,.14,.047,black)
   else{
    B(0,1.044,.477,.321,.164,.032,paper)
    for(const i of [-1,1])for(const j of [-1,1])C(i*.612,.094,j*.36,.184,.081,.184,black,0,0,0,R)
   }
   break
  }
  case 'ampel':
   C(0,h/2,0,w,h,d,c)
   B(0,2.73,0,.428,.946,.334,charcoal)
   for(const s of [-1,1])for(let i=0;i<3;i++)C(.217*s,3.012-i*.283,0,.21,.062,.209,i===0?red:0x242929,i===0?12:0,0,0,R)
   B(0,1.049,0,.252,.334,.267,gelb)
   for(const s of [-1,1]){
    B(0,2.16,s*.121,.301,.361,.082,charcoal)
    B(0,2.16,s*.164,.172,.201,.028,0x71c489,12)
   }
   break
  case 'laterne':
   C(0,h/2,0,.141,h,.142,c,6)
   C(0,.227,0,.254,.454,.254,c,6)
   if(h>6){
    B(0,h,0,2.79,.268,.29,c,6)
    for(let j=-1;j<=1;j++){
     B(j*.851,h-.186,0,.736,.582,.322,slate,6,.58)
     B(j*.851,h-.261,.157,.626,.452,.053,0xfff1c4,12,.58)
    }
   }else{
    B(0,h-.277,0,.339,.462,.339,warm,12)
    for(const s of [-1,1])for(const i of [-1,1])B(s*.169,h-.277,i*.169,.046,.491,.046,c)
    B(0,h-.012,0,.564,.095,.563,c)
    C(0,h+.065,0,.211,.117,.212,c)
   }
   k.flat(x,y+.026,z,h*1.64,h*1.43,warm,13)
   break
  case 'terrasse':
   C(0,.397,0,.087,.794,.087,steel)
   C(0,.786,0,.837,.075,.837,paper)
   C(.216,.876,.106,.127,.094,.127,white)
   C(-.149,.838,-.077,.233,.029,.233,light)
   for(const i of [-1,1]){
    B(i*.729,.465,0,.47,.084,.49,c,19)
    B(i*.938,.816,0,.068,.412,.479,c,19)
    for(const j of [-1,1]){
     W(i*.542,.048,j*.196,i*.962,.911,j*.196,.041,steel)
     W(i*.937,.033,j*.196,i*.539,.471,j*.196,.041,steel)
    }
   }
   if(Math.round(x)%2){
    C(0,1.683,0,.054,2.134,.054,holz)
    for(let j=0;j<2;j++)B((j-.5)*1.262,2.61,0,1.326,.092,2.71,c,14,0,0,j?-.243:.243)
    for(const i of [-1,1])B(i*1.276,2.357,0,.074,.211,2.706,c,14)
   }
   break
  case 'trog':
   B(0,.25,0,w,.5,d,c,17)
   B(0,.51,0,w+.106,.115,d+.104,0xbeb49c,17)
   B(0,.588,0,w-.07,.11,d-.08,blatt,23)
   for(let j=0;j<Math.ceil(Math.max(w,d)*3);j++){
    const f=(j+.5)/Math.ceil(Math.max(w,d)*3)-.5
    E(f*w,.741,Math.cos(j*2)*.159,.302,.233,.313,j%3?red:paper)
   }
   break
  case 'sandkasten':
   B(0,.092,0,w,.184,d,0xd9bf8c,17)
   for(const s of [-1,1]){
    B(s*(w/2-.09),.16,0,.182,.32,d,holz,19)
    B(0,.196,s*(d/2-.09),w,.246,.182,c,19)
   }
   C(-.99,.329,.19,.31,.292,.31,red)
   E(.56,.257,.42,.69,.269,.723,0xbe996b,17)
   B(.82,.237,-.286,.122,.088,.58,0x3099a1,0,0,.68)
   break
  case 'spielturm':
   for(const i of [-1,1])for(const j of [-1,1])B(i*.933,1.262,j*.933,.133,2.524,.133,holz,19)
   B(0,1.04,0,w,.141,d,c,19)
   for(const i of [-1,1]){
    B(i*.58,2.633,0,1.31,.17,2.47,c,19,0,0,-i*.421)
    for(const a of [-1,1])B(i*.927,1.65,a*.656,.153,1.21,.52,0xc8934c,19)
   }
   for(let i=0;i<5;i++)C(0,.131+i*.2,1,.067,1.8,.067,gelb,0,0,0,R)
   break
  case 'blinker':
   B(0,.077,0,w,.154,d,black)
   for(let j=0;j<5;j++)B(0,.23+j*.171,0,.234,.174,.13,j%2?white:red,6)
   C(0,1.11,0,.259,.154,.259,c,12,R)
   break
  case 'schranke':
   B(0,.52,0,w,1.04,d,c,6)
   B(0,.727,0,w+.03,.27,d+.03,black,11)
   B(0,2.714,0,.147,3.71,.124,paper)
   for(let i=0;i<4;i++)B(0,1.58+i*.81,0,.16,.421,.135,red)
   break
  case 'rosen':
   for(const s of [-1,1])B(0,1.263,s*2.21,.11,2.526,.112,holz,19)
   for(let i=-3;i<=3;i++){
    W(0,.14,i*.41-.688,0,2.381,i*.41+.688,.046,holz)
    W(0,.14,i*.41+.688,0,2.381,i*.41-.688,.046,holz)
    E(0,1.186,i*.642,.792,2.177+.328*Math.cos(i*3),.917,c,23)
    for(const j of [-1,1])E(j*.351,1.728+.43*Math.sin(i*2.5),.637*i,.241,.256,.236,i%2?0xc33f4b:paper)
   }
   break
  case 'ring':
   B(0,.91,0,.121,1.82,.143,steel,6)
   for(let i=0;i<20;i++){
    const a=P*i/10
    B(.378*Math.sin(a),1.293+.378*Math.cos(a),.142,.137,.175,.176,i%5?c:paper,0,0,0,-a)
   }
   for(const s of [-1,1])W(.327*s,1.124,.241,.185*s,.292,.14,.023,paper)
   break
  case 'diesel':
   B(0,1.011,0,w,h,d,c,6)
   B(0,1.39,.393,1.062,.739,.053,light)
   B(0,1.523,.431,.864,.296,.035,black)
   for(let i=-2;i<=2;i++)B(i*.136,1.526,.451,.084,.087,.014,0x9db794,12)
   for(const s of [-1,1]){
    W(s*.621,1.771,0,s*.839,.37,0,.057,black)
    W(s*.839,.37,0,s*.637,1.032,.34,.054,black)
    B(s*.597,1.211,.427,.106,.431,.116,s>0?red:petrol)
   }
   B(0,.122,0,w+.1,.238,d+.138,charcoal)
   break
  case 'stuetze':
   B(0,h/2,0,w,h,d,c,b.mat==='metal'?6:17)
   B(0,.59,0,w+.031,.89,d+.032,gelb,11)
   B(0,h-.21,0,1.246,.429,1.25,slate)
   break
  case 'holzstoss':
   for(let i=-8;i<=8;i++)for(let j=0;j<5;j++){
    const z=(i+j)%3*.043
    C(.309*i,j*.288+.155,z,.301,1.129,.299,c,19,R)
    C(.309*i,j*.288+.155,z+.572,.241,.021,.241,(i+j)%3?0xbf8b55:0xd8af73,19,R)
   }
   B(0,1.536,0,w,.159,d+.181,holz,19)
   B(0,1.657,0,w+.126,.152,d+.229,0xe1edf3,21)
   break
  case 'zeitungen':
   B(0,.777,0,w,1.554,d,c,19)
   for(const i of [-1,1])for(let j=0;j<3;j++){
    B(i*.34,.39+j*.435,.546,.561,.403,.079,paper,0,-.168)
    B(i*.34,.524+j*.435,.589,.486,.071,.034,j===1?ox:black)
    B(i*.401,.361+j*.435,.612,.199,.192,.041,slate)
   }
   B(0,1.67,0,1.75,.18,1.351,ox)
   break
  }
 }
 ortsspuren(k,m)
}
