// Äussere Langenthalstrasse. Wandfluchten nach swissBUILDINGS3D,
// Gehwegränder nach der AV. Strassenansichten Mai 2023 (bis Nr. 51)
// und Juni 2023 (BKW und Ausfahrt). Details, verdeckte Seiten, Stufen
// und Vegetation sind mit den Mitteln von FEHLDRUCK angenähert.
import {surface} from './werkhallen.js'
import {setNumber} from './numberplates.js'
import {paneMode} from './windowstyles.js'
import {roofLimit} from './eaves.js'
import {site} from './platzmodell.js'

export const views=[
 {address:'Langenthalstrasse 41',name:'Garagenhof',wall:[-966,-431.87,-966.94,-443.92],photo:true,
  view:[-954.18,-444.6,.131],pano:[47.1163155,7.8345573,229]},
 {address:'Langenthalstrasse 47',name:'Ründi',wall:[-1112.16,-621.88,-1121.09,-627.12],photo:true,
  view:[-1107.8,-637.55,.11],pano:[47.1180855,7.8325604,223]},
 {address:'Langenthalstrasse 49',name:'Werkstatt',wall:[-1139.6,-662.32,-1160.86,-687.31],from:.27,photo:true,
  view:[-1145.3,-685.57,.093],pano:[47.1184855,7.8320293,234]},
 {address:'Langenthalstrasse 53a',name:'BKW',wall:[-1226.98,-823.4,-1223.75,-849.07],photo:true,
  view:[-1207.5,-842,.034],pano:[47.119901,7.8312771,265]}
]
export const places=[
 {name:'Daheim',label:'Daheim',target:'Langenthalstrasse 33',x:-878.48,z:-385.52,yaw:-2.589,pitch:.194},
 {name:'Ründi',label:'Ründi',target:'Langenthalstrasse 47',x:-1107.8,z:-637.55,yaw:-2.547,pitch:.11}
]
export const kerbs=[
 [-765.03,-322.91,-772.87,-326.6],[-776.12,-328.21,-780.59,-330.31],
 [-790.95,-335.22,-794.14,-336.76],[-804.38,-341.7,-808.54,-343.72],
 [-831.15,-354.59,-835.26,-356.55],[-848.3,-362.24,-856.4,-367.57],
 [-874.28,-377.01,-877.85,-379.19],[-941.91,-428.81,-947.87,-434.76],
 [-951.17,-438.13,-957.42,-445.05]
]

const snow=0xece8db,iron=0x3e4141,tin=0x9aa29e,stone=0xb4ae9f,slate=0x636867,
 green=0x305549,leaf=0x526e38,red=0xa2342c,oak=0x90613e,timber=0x5e3e31,
 glass=0x435765,clay=0xb56441,umber=0x764031,blue=0x516679
const tones={
 1441334:0xe8e5d9,1441335:0xb8d1b5,1441336:0xe5d5a9,502116877:0xbab6a8,
 1441338:0xeddeaf,1441339:0xd9d3c3,1441340:0xc5c2ba,1441341:0xddd8c5,
 1441342:0x8cb3d0,1441343:0xebe6d5,3071714:0xf1dd98,1441358:0xead7a8,
 1441359:0xd5bb83,1441360:0xdfdcd0,1441267:0xe7d8bb,160016959:0x755240,
 190618048:0xd5a33b,190618068:0x76503d,502116870:0xd9dad3
}
export function hue(id){return tones[id]}

// Örtliche Achsen beginnen an der linken Hausecke, zur Strasse ist v positiv.
const wall={
 19:[-741.17,-307.62,-747.33,-310.52],20:[-747.33,-310.52,-757.45,-315.06],
 21:[-757.45,-315.06,-762.63,-317.35],23:[-782.3,-327.24,-792.28,-332.08],
 25:[-795.71,-333.63,-805.73,-338.53],27:[-821.13,-343.96,-824.87,-345.78],
 29:[-837.54,-352.02,-846.8,-356.6],31:[-858.97,-362.61,-868.33,-367.23],
 33:[-879.96,-375.01,-887.66,-378.73],35:[-894.89,-385.31,-904.62,-391.82],
 39:[-948.5,-416.25,-949.17,-426.34],41:views[0].wall,47:views[1].wall,53:views[3].wall
}
function axis(n){
 const [x,z,X,Z]=wall[n],a=-Math.atan2(Z-z,X-x),dx=Math.cos(a),dz=-Math.sin(a)
 return {x,z,a,at:(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]}
}
function ring(n,l,r,b,t){
 const {at}=axis(n)
 return [...at(l,b),...at(r,b),...at(r,t),...at(l,t)]
}
export function areas(){
 const out=[]
 function put(surface,...r){out.push({surface,type:surface==='garden'?'garden':'yard',rings:[r]})}
 const strip=(s,...r)=>put(s,...ring(...r))
 // Mauersockel bis zum Trottoir. Zwischen den zwei Häusern liegt
 // eine eingelassene Treppe, bei 21a folgen die Garageneinfahrten.
 strip('slabs',19,-.45,6.81,0,2.21)
 strip('slabs',20,0,11.1,0,2.23)
 strip('apron',21,0,11.83,0,2.32)
 put('drive',-768.05,-319.75,-769.37,-317.43,-775.29,-320.29,-773.11,-324.92,-767.08,-322.15)
 strip('drive',23,-4.57,0,-4.82,1.83)
 strip('slabs',23,0,11.1,0,1.81)
 strip('drive',25,-3.74,0,-5.92,1.82)
 strip('apron',25,0,11.15,0,1.84)
 strip('drive',25,11.15,15.86,-5.68,1.84)
 strip('garden',27,-7.55,11.14,0,3.71)
 strip('slabs',27,2.74,4.18,0,3.79)
 strip('drive',29,-4.73,.05,-7.21,3.33)
 strip('slabs',29,.03,2.48,0,3.14)
 put('splitt',-839.58,-353.01,-846.8,-356.6,-845.67,-358.88,-840.71,-356.84,-838.33,-355.62)
 strip('slabs',31,0,10.44,0,1.14)
 put('splitt',-859.65,-364.31,-867.88,-368.21,-866.62,-370.82,-861.98,-368.32,-858.67,-366.29)
 strip('drive',33,-4.19,0,-6.1,2.86)
 strip('garden',33,0,8.74,0,2.91)
 strip('garden',35,-2.45,6.95,0,1.69)
 strip('slabs',35,6.95,10.46,0,1.81)
 // Die Flucht von Nr. 39 folgt der Querstrasse, die Einfahrt der Kurve.
 put('garden',-948.52,-416.24,-949.06,-423.2,-940.48,-425.24,-939.69,-422.71,-939.83,-418.88,-940.68,-416.54)
 put('slabs',-948.74,-420.34,-948.86,-422.33,-944.76,-422.61,-945.11,-426.81,-943.31,-426.92,-943,-421.06)
 put('drive',-949.03,-423.27,-943.2,-424.79,-942.36,-426.69,-948.76,-433.22,-956.39,-427.86,-957.03,-425.8,-949.19,-426.33)
 put('apron',-956.9,-425.77,-960.72,-425.46,-960.95,-428.32,-965.95,-428.6,-966.99,-444.02,-959.4,-444.59,-949.01,-433.3)
 strip('slabs',41,0,12.27,0,1.03)
 put('drive',-1112.16,-621.88,-1121.09,-627.12,-1128.18,-630.51,-1133.82,-633.9,-1130.87,-639.04,-1117.95,-632.45,-1108.76,-627.81)
 put('gravel',-1134.8,-634.41,-1149.91,-643.04,-1147.76,-647.35,-1130.93,-639.04)
 // Schmaler Vorplatz der Werkhallen hinter dem Occasionsplatz.
 put('apron',-1210.26,-681.16,-1231.71,-711.43,-1219.92,-717.97,-1215.1,-711.2,-1208.56,-705.34,-1199,-689.3)
 put('gravel',-1218.37,-718.38,-1224.9,-738.75,-1221.2,-739.29,-1217.56,-727.16,-1214.03,-718.3)
 strip('slabs',53,0,26.1,0,4.01)
 put('gravel',-1218.82,-819.09,-1211.36,-818.83,-1212.86,-834.84,-1216.19,-868.4,-1218.02,-868.66,-1220.3,-846.72,-1223.45,-822.86)
 return out
}

// Dieselben Profile definieren die Trittflächen und die massiven Stufen.
// Auf Nr. 47 führen die Treppen seitlich hinter die niedrige Brüstung.
function levels(slab){
 slab(19,0,5.46,0,1.83,-9.12)
 slab(19,5.46,6.81,0,.77,-9.12)
 for(let i=0;i<3;i++)slab(19,5.46,6.81,.77+i*.319,1.089+i*.319,-9.29-.17*i)
 slab(20,0,10.95,0,1.58,-9.44)
 for(let i=0;i<3;i++)slab(20,4.81,6.18,1.58+i*.2,1.78+i*.2,-9.59-.15*i)
 slab(39,3.56,5.57,0,.85,-16.79)
 for(let i=0;i<3;i++)slab(39,3.56,5.57,.85+i*.304,1.154+i*.304,-16.93-.134*i)
 slab(47,3.15,7.61,0,1.72,-20.35)
 for(let i=0;i<5;i++){
   slab(47,2.86-i*.29,3.15-i*.29,.11,1.63,-20.495-i*.145)
   slab(47,7.61+i*.29,7.9+i*.29,.11,1.63,-20.494-i*.153)
 }
}
export function steps(add){levels((n,l,r,b,t,y)=>add(ring(n,l,r,b,t),'stone',()=>y))}

// Das Geländeraster springt mitten im Hof von Nr. 51 um 1.5 Meter.
// Nur vor den Toren ausgleichen, an der Rückseite bleibt der Hang erhalten.
export function grade(edits){
 const clamp=t=>Math.max(0,Math.min(1,t))
 for(let a=-1233;a<=-1199;a++)for(let b=-716;b<=-680;b++){
   const u=-(a+1210.26)*.578-(b+681.16)*.816,v=(a+1210.26)*.816-(b+681.16)*.578
   const weight=clamp((u+1)*.5)*clamp((38-u)*.5)*clamp((v+1.9)*.77)*clamp((9.3-v)*.31)
   if(weight)edits.set(a*8192+b,{a,b,weight,target:-22.64-.009*u+.032*v})
 }
}

const angle=s=>-Math.atan2(s.f.dz,s.f.dx)
const brace=(s,a,b,w,col)=>s.k.wire(...s.p(...a),...s.p(...b),w,col,'box')
function plate(s,u,y,w=.7,d=.209,zugang){
 const poster=(uv,q,h,v,b,t)=>s.k.poster(uv,...s.p(q,h,v),b,t,angle(s))
 setNumber({...s,poster,free:()=>true},s.id,u,y,w,true,d,zugang)
}
function opening(s,u,b,w,h,margin=.13){
 const ceiling=s.f.clear(u,w/2+margin)
 const top=Math.min(b+h,ceiling-.19)
 if(!(top>b+.36)||u-w/2<.06||u+w/2>s.len-.06)return 0
 ;(s.model.worksOpenings??=[]).push({id:s.id,top,ceiling})
 return top-b
}
// Die seitlichen Läden werden bei der Dachprüfung mitgerechnet.
// Ein negatives Vorzeichen gibt ein geschlossenes Flügelpaar an.
function light(s,u,b,w,h,col=0,n=2,blind=0){
 const side=col>0?Math.min(.52,w*.387,(Math.min(u,s.len-u)-w/2-.154)):0
 h=opening(s,u,b,w,h,side+.124)
 if(!h)return
 const {box}=s
 box(u,b+h/2,.072,w+.188,h+.191,.145,stone,37)
 box(u,b+h/2,.134,w+.101,h+.083,.091,snow)
 for(let i=0;i<n;i++){
   const m=u+w*((i+.5)/n-.5)
   box(m,b+h/2,.184,w/n-.06,h,.042,glass,paneMode(s.id+u*409+b*19+i*29,h>1.7?3:1))
 }
 if(h>1.05)box(u,b+h*(h>1.7?.29:.685),.208,w+.052,.046,.037,snow)
 box(u,b-.081,.14,w+.287,.083,.325,0xc8c5b4,37)
 if(col<0||side>.2)for(const d of [-1,1]){
   const width=col<0?w*.51:side,m=u+d*(col<0?w*.26:w/2+.106+width/2)
   box(m,b+h/2,.229,width,h+.063,.073,Math.abs(col),19)
   for(const t of [.145,.855])box(m,b+h*t,.266,width-.03,.052,.034,Math.abs(col))
   box(m-d*width*.29,b+h*.5,.277,.069,.056,.045,iron)
 }
 if(blind>0){
   const k=h*blind
   box(u,b+h-k/2,.249,w+.036,k,.056,0xa9a89e,6)
   for(let l=.116;l<k;l+=.152)box(u,b+h-l,.281,w,.028,.024,0x86867f)
 }
}
function door(s,u,y,w,c,number=true,slit=false){
 const h=opening(s,u,y,w,2.166)
 if(h<1.816)return
 const {box}=s
 box(u,y+h/2,.074,w+.207,h+.136,.168,stone,37)
 box(u,y+h/2,.153,w+.079,h+.071,.104,iron)
 box(u,y+h/2,.207,w,h,.086,c,19)
 box(u,y+h*.616,.248,w*(slit?.176:.674),h*(slit?.591:.511),.058,glass,3)
 if(!slit)box(u,y+h*.676,.279,w*.728,.056,.045,c)
 box(u+.345*w,y+.996,.301,.047,.271,.112,tin,6)
 box(u,y-.067,.175,w+.244,.157,.388,stone,37)
 if(number)plate(s,u,y,w,.22)
}
function plinth(s,top,col=0x989487){
 const low=Math.min(s.base(.08),s.base(s.len/2),s.base(s.len-.08))-.27
 if(top>low)s.box(s.len/2,(top+low)/2,.034,s.len,top-low,.095,col,37)
}
function pipe(s,u,col=slate){
 const b=s.base(u)-.05,t=s.f.clear(u,.088)-.046
 if(t-b<.25)return
 s.k.cyl(...s.p(u,(b+t)/2,.227),.105,t-b,.105,col,6)
 for(let y=b+.34;y<t;y+=1.925)s.box(u,y,.145,.148,.051,.32,col)
}
function canopy(s,u,b,w,d){
 const t=Math.min(s.f.clear(u,w/2+.053)-.17,b+2.68)
 if(t<b+2.39)return
 const drop=.223
 s.k.box(...s.p(u,t-drop/2,d/2),w,.087,d+.04,0x8d9e9d,3,Math.atan2(drop,d),angle(s))
 for(const delta of [-1,0,1]){
   const a=u+delta*(w/2-.047)
   brace(s,[a,t,0],[a,t-drop,d],.078,iron)
   if(delta)brace(s,[a,t-.58,.09],[a,t-drop*.73,d*.73],.056,iron)
 }
 s.box(u,t-drop,d,w+.057,.116,.099,iron)
}
function garage(s,u,w,h,c,count=2,glassTop=false){
 const y=Math.max(s.base(u-w/2),s.base(u+w/2),s.base(u))+.023
 h=opening(s,u,y,w,h)
 if(!h)return
 s.box(u,y+h/2,.078,w+.176,h+.126,.16,iron)
 for(let j=0;j<count;j++){
   const a=u+w*((j+.5)/count-.5),d=w/count
   s.box(a,y+h/2,.157,d-.031,h,.117,c,19)
   if(glassTop)s.box(a,y+h*.858,.226,d-.174,.356,.068,glass,3)
   s.box(a+(j%2===0?1:-1)*(d/2-.114),y+.977,.254,.062,.248,.092,slate)
 }
}
function band(s,y,c,t=.116){
 s.box(s.len/2,y,.094,s.len+.026,t,.201,c)
}
function label(s,text,u,y,w,h,colour,bg,v=.159){
 s.box(u,y,v,w+.056,h+.066,.088,bg)
 s.k.sign(text,...s.p(u,y,v+.049),w,h,angle(s),colour,bg)
}
// Die weiss verschalte Laube von Nr. 19 ruht auf Holzstreben. Die
// Zwischenbretter stehen hinter dem ausgesägten Brüstungsband.
function laube(s){
 const y=-9.12,{box}=s
 plinth(s,y+.24)
 garage(s,2.26,3.02,2.24,snow)
 plate(s,3.43,y,.89,.251)
 light(s,5.18,y+.92,.96,1.18,-green)
 box(3.41,y+3.86,.153,6.81,2.39,.318,snow,19)
 for(let i=0;i<8;i++){
   const u=.45+i*.844
   box(u,y+2.59,.25,.114,.225,.568,timber)
   brace(s,[u,y+2.29,.048],[u,y+2.61,.452],.083,timber)
 }
 box(3.4,y+3.11,.373,6.79,.776,.107,slate)
 for(let i=0;i<39;i++){
   const u=.121+i*.173
   box(u,y+3.12,.449,.11,.818,.09,snow)
   for(const h of [2.87,3.321])box(u,y+h,.454,.172,.113,.105,snow)
 }
 for(const h of [2.737,3.526])box(3.41,y+h,.437,6.87,.114,.197,snow)
 for(const u of [1.86,4.78]){
   const h=opening(s,u,y+3.66,2.23,1.47)
   if(!h)continue
   box(u,y+3.66+h/2,.359,2.356,h+.136,.128,snow)
   for(let i=-1;i<=1;i++)box(u+i*.728,y+3.66+h/2,.432,.672,h,.051,glass,paneMode(329+u*67+i))
   box(u,y+3.66+h*.69,.469,2.24,.048,.047,snow)
 }
 pipe(s,.143)
}
function mint(s){
 const y=-9.44
 plinth(s,y+.21)
 door(s,5.47,y,1.12,snow,false,true)
 for(const u of [1.36,3.57,8.58])light(s,u,y+.74,1.018,1.36,green)
 for(const h of [3.59,6.22])for(const u of [1.52,4.14,6.87,9.49])light(s,u,y+h,1.14,1.43,green)
 for(const h of [2.87,5.63])band(s,y+h,0xd1dcc4)
 pipe(s,10.917,tin)
}
function brick(w){
 const y=-10.229,burgundy=0x883f36
 for(const [x,centres] of [[-757.45,[1.435,4.124]],[-764.99,[1.612]]]){
   const s=w(x)
   plinth(s,y+.52)
   for(let i=0;i<24;i++)band(s,y+.61+i*.211,0xd9c99e,.024)
   for(const u of centres){
     light(s,u,y+.91,1.075,1.429,burgundy)
     light(s,u,y+3.76,1.075,1.462,burgundy)
     s.box(u,y+.187,.109,.819,.293,.092,slate)
     for(let j=-2;j<=2;j++)s.box(u+j*.145,y+.18,.169,.026,.313,.036,tin)
   }
   if(x===-757.45){
     plate(s,4.98,y,.36)
     pipe(s,.175)
   }
 }
 const s=w(-762.54)
 plinth(s,y+.36)
 door(s,1.264,y,1.174,burgundy,false)
 canopy(s,1.25,y,2.348,.844)
 brace(s,[.78,y+.79,.292],[1.75,y+1.703,.292],.054,burgundy)
 brace(s,[1.75,y+.79,.292],[.78,y+1.703,.292],.054,burgundy)
 for(let i=0;i<2;i++)s.box(.298,y+1.16+i*.297,.198,.446,.273,.269,tin,6)
 light(s,1.24,y+5.748,.89,1.163,burgundy)
}
function fronts(s,teal){
 const y=teal?-11.767:-11.281,col=teal?0x517476:0x82563f
 plinth(s,y+.487)
 for(const u of [1.879,5.532,9.185]){
   light(s,u,y+3.846,1.286,1.575,col)
   if(!teal&&u===5.532){
     light(s,u,y+1.06,.834,1.347)
     for(let j=-2;j<=2;j++){
       const a=u+j*.174
       brace(s,[a,y+1.06,.273],[a,y+1.4,.393],.027,iron)
       brace(s,[a,y+1.4,.393],[a,y+2.37,.235],.027,iron)
     }
     s.box(u,y+1.397,.394,.972,.046,.046,iron)
   }else light(s,u,y+.925,1.316,1.584,!teal&&u>8?-col:col)
 }
 for(const u of [1.08,3.77,7.37,10.07]){
   const top=s.f.clear(u,.175)
   if(top>y+5.96){
     s.box(u,top-.209,.186,.247,.354,.373,snow,37)
     brace(s,[u,top-.57,.082],[u,top-.092,.511],.131,timber)
   }
 }
 plate(s,4.02,y,.25)
 if(teal){
   for(const h of [3.148,5.998])band(s,y+h,snow,.143)
   for(const u of [1.92,9.159])s.box(u,y+.182,.124,.884,.259,.084,slate)
   pipe(s,.177,tin)
 }else pipe(s,10.87,timber)
}
function projection(w){
 // Die Treppenhausachse springt im Gebäudering einen Meter aus der Flucht.
 const l=w(-821.13),tower=w(-824.4),r=w(-826.61),y=-12.418
 for(const s of [l,tower,r])plinth(s,y+.372)
 for(const h of [1.105,3.915])light(l,1.592,y+h,1.389,1.45,blue)
 door(l,3.484,y,.945,0x504940,false)
 canopy(l,3.312,y,1.598,1.07)
 for(const [s,u] of [[l,.188],[r,3.468]]){
   for(let i=0;i<12;i++)s.box(u,y+.665+.462*i,.069,i%2?.407:.317,.423,.168,snow,37)
 }
 for(const u of [-824.87,-826.12]){
   const s=w(u)
   s.box(s.len/2,y+2.987,.041,s.len,5.202,.101,snow,19)
 }
 tower.box(.96,y+2.89,.047,1.936,5.157,.117,snow,19)
 for(let i=0;i<17;i++)tower.box(.959,y+.644+i*.278,.115,1.932,.044,.039,0xd5d0bf)
 for(const h of [1.21,3.71])light(tower,.735,y+h,.889,.968)
 band(tower,y+2.959,0xdcb661,.138)
 plate(tower,.798,y,.91,.209,{f:l.f,mitte:3.484})
 pipe(r,3.136,tin)
}
function stoneGarden(w){
 const s=w(-837.54),y=-13.152
 plinth(s,y+.34)
 door(s,1.091,y,1.125,snow,true,true)
 for(const u of [4.44,8.268])for(const h of [.842,3.492])light(s,u,y+h,1.364,1.501,0x994536)
 s.box(2.523,y+1.019,.257,.765,.545,.408,slate,6)
 s.box(2.523,y+1.144,.46,.629,.047,.035,iron)
 pipe(s,.22)
 const end=w(-841.15)
 for(const u of [1.831,5.254])for(const h of [.97,3.46])light(end,u,y+h,1.173,1.452,0x994536)
 light(end,4.19,y+6.055,.952,1.225,0x994536)
}
function blueHouse(s){
 const y=-13.989
 plinth(s,y+.342,0x8f9593)
 for(const h of [.864,3.696]){
   light(s,1.298,y+h,.79,1.324,blue,1)
   for(const u of [4.05,8.505])light(s,u,y+h,1.39,1.376,0x506c86)
 }
 band(s,y+2.972,0xb3c7d0,.085)
 pipe(s,6.176,tin)
 plate(s,5.031,y,.295)
}
function daheim(w){
 const s=w(-879.96),y=-14.89
 plinth(s,y+.413)
 for(const u of [1.947,6.593])light(s,u,y+.795,1.611,1.341)
 light(s,4.285,y+1.72,.748,1.05,0,1)
 // Der Brettermantel läuft entlang der gemessenen Dachschrägen aus.
 for(let i=0;i<58;i++){
   const d=s.len/58,u=d*(i+.5),b=y+3.044
   const h=s.f.clear(u,d*.455)-b-.055
   if(h>.05)s.box(u,b+h/2,.029,d+.002,h,.087,timber,19)
 }
 for(let j=0;j<21;j++){
   const d=3.919*Math.max(0,Math.min(1,(8.026-j*.222-3.27)/2.54))
   if(d>.22)s.box(4.274,y+3.27+j*.222,.083,2*d,.026,.024,0x754931)
 }
 for(const u of [2.142,6.412])light(s,u,y+3.754,1.347,1.337,green)
 band(s,y+3.016,timber,.203)
 band(s,y+5.604,snow,.084)
 band(s,y+5.539,umber,.051)
 label(s,'Daheim',4.274,y+6.002,1.57,.31,snow,timber)
 light(s,4.274,y+6.45,.92,1.067,green)
 for(const u of [.47,8.076])brace(s,[u,y+5.336,.113],[u,y+5.778,.569],.135,timber)
 const end=w(-883.3)
 plate(s,3.791,y,1.132,.209,{f:end.f,mitte:5.741})
 door(end,5.741,end.base(5.741)+.112,1.203,timber,false)
 canopy(end,5.678,end.base(5.741),2.99,1.41)
 for(const u of [4.274,7.081])end.box(u,y+1.17,1.309,.127,2.824,.119,timber)
 for(const h of [.87,3.616])light(end,2.263,y+h,1.498,1.282,h>3?green:0)
}
function flats(w){
 const s=w(-894.89),g=w(-904.62),y=-15.448
 plinth(s,y+.482)
 plinth(g,y+1.416)
 for(let i=0;i<4;i++){
   const h=y+1.111+i*2.756
   light(s,6.212,h,.963,1.51,0,1,[0,.23,.57,.08][i])
   light(s,10.641,h,.906,1.451,0,1,[.33,.06,.81,0][i])
   if(i<3){
     light(s,8.431,y+3.042+i*2.75,1.83,1.073)
     light(g,1.062,h+.077,1.168,1.312,0,2,.13+i*.19)
     light(g,3.907,h+.929,1.714,1.322,0,2,[.69,0,.321][i])
   }
 }
 door(s,8.769,y,1.277,iron,false)
 for(let i=0;i<2;i++)for(let j=0;j<4;j++){
   const u=7.308+i*.347,b=y+.755+j*.287
   s.box(u,b,.157,.328,.269,.241,tin,6)
   s.box(u,b+.021,.284,.211,.033,.039,iron)
 }
 plate(s,7.928,y,.016,.342)
 canopy(s,8.355,y,2.99,1.575)
 for(const u of [6.152,10.59])s.box(u,y+.283,.1,.666,.217,.145,slate)
 pipe(s,11.455)
}

// Rote Metallbrüstung mit zweiteiligem Handlauf und vier verzinkten
// Stützen. Die vorderen beiden stehen neben dem Aufgang zur Haustür.
function corner(w){
 const s=w(-948.5),side=w(-949.17),y=-16.79,h=y+2.892
 plinth(s,y+.061)
 light(s,1.912,y+.561,1.258,1.403,green)
 door(s,4.471,y,1.097,timber)
 door(s,7.658,s.base(7.66)+.093,1.157,slate,false,true)
 light(s,2.073,h+.679,1.167,1.376)
 light(s,4.431,h+.102,1.107,2.017)
 light(s,7.181,h+.776,1.275,1.381,green)
 light(s,9.261,h+1.04,.604,.916,0,1)
 const l=.879,r=5.741,d=1.737,m=(l+r)/2
 s.box(m,h-.111,d/2,r-l+.324,.217,d+.132,stone,37)
 for(const u of [l,r]){
   for(const v of [.338,d]){
     const b=s.base(u,v)-.11
     s.box(u,(h+b)/2,v,.104,h-b,.104,tin,6)
     s.ground.post(...s.at(u,v),.075)
   }
   s.box(u,h+.505,.96,.053,.711,1.592,0xb94239,6)
   for(const b of [.115,.939,1.077])s.box(u,h+b,.918,.072,.063,d-.072,red)
 }
 for(let j=0;j<=4;j++)s.box(l+j*(r-l)/4,h+.542,d,.069,1.121,.083,red)
 for(let j=0;j<4;j++)s.box(l+(j+.5)*(r-l)/4,h+.518,d,(r-l)/4-.081,.731,.054,0xaf302b,6)
 for(const b of [.115,.939,1.077])s.box(m,h+b,d,r-l+.064,.055,.081,red)
 pipe(s,9.895,timber)
 plinth(side,y+.05)
 for(const u of [1.51,4.019,6.382])for(const b of [.568,3.326])light(side,u,y+b,1.044,1.339,green)
 light(side,3.961,y+5.904,1.092,1.228,green)
 pipe(side,7.665,timber)
}
function garageCourt(w){
 const a=w(-966.03),s=w(-966),y=-18.012
 plinth(s,y+.317)
 garage(a,1.58,2.74,2.291,0xbdbeb6)
 for(const u of [1.962,5.558])garage(s,u,3.255,2.49,snow)
 plate(s,3.621,y,.116,.255)
 light(s,8.66,y+.847,2.196,1.364,0,3,1)
 s.box(8.66,y+1.542,.327,2.229,1.372,.081,0xb4c2a4,6)
 door(s,10.83,y,1.257,snow,false)
 canopy(s,10.846,y,2.124,1.009)
 for(const u of [2.081,5.674,9.659])light(s,u,y+3.341,1.598,1.304,0x798786)
 light(s,8.116,y+5.926,1.154,1.374,-slate)
 pipe(s,11.819,slate)
}
function farmhouse(w,roofs){
 const s=w(-1112.16),e=w(-1121.23),deck=-20.35,y=deck-.785
 plinth(s,y+.427)
 for(const u of [2.123,8.344])light(s,u,y+1.079,1.178,1.4,umber)
 for(const u of [2.123,5.245,8.344])light(s,u,y+3.61,1.217,1.477,umber)
 door(s,5.907,deck,1.155,timber)
 for(const t of [1.016,3.547,5.478])band(s,y+t,timber,t===5.478?.151:.083)
 const c=0xb4854b
 // Ründi und Konsolen folgen der effektiven Dachkante. Der niedrigere
 // Querdachteil schliesst rechts früher an den Giebel an.
 for(const u of [.511,9.75]){
   for(let i=0;i<5;i++)s.box(u,y+4.768+i*.167,.213+i*.041,.316,.119,.449+i*.082,timber)
 }
 // Die niedrigere Traufe gehört zum Pultdach des Tors. Erst oberhalb
 // seiner höchsten Ecke steht die Giebelwand wieder frei. Nur dort das
 // obere Dach über die gesamte Fenster- und Ladenbreite abtasten.
 const gable=[]
 let overhang=-Infinity
 for(let i=0;i<roofs.length;i+=9){
   const high=Math.max(roofs[i+1],roofs[i+4],roofs[i+7])
   if(high<deck+5.51)overhang=Math.max(overhang,high)
   else gable.push(...roofs.slice(i,i+9))
 }
 function highLimit(u,d){
   let top=Infinity
   const count=Math.ceil(d/.13)
   for(let i=0;i<=count;i++)for(const v of [.061,.32]){
     const limit=roofLimit(gable,...s.at(u+d*(2*i/count-1),v))
     top=Math.min(top,limit)
   }
   return Number.isFinite(top)?top:-Infinity
 }
 const attic={...s,f:{...s.f,clear:highLimit}}
 for(const u of [4.118,6.782])light(attic,u,overhang+.39,1.104,1.399,umber)
 const lower=u=>overhang+.123+Math.sqrt(Math.max(0,1-((u-5.398)/3.15)**2))*2.387
 const count=72
 for(let i=0;i<count;i++){
   const width=s.len/count,u=(i+.5)*width,t=highLimit(u,width*.471)-.032
   const b=lower(u)
   if(t>b)s.box(u,(t+b)/2,.174,width+.004,t-b,.223,c,19)
   if(t>b+.18)brace(s,[u-width/2,lower(u-width/2),.306],[u+width/2,lower(u+width/2),.306],.094,oak)
 }
 // Massives kleines Walmdach mit abgetreppten Schindellagen.
 for(let i=0;i<9;i++)s.box(5.387,deck+2.366+i*.103,.99-i*.059,
   4.771-i*.352,.146,2.17-i*.148,i%2?0x71513e:0x634837)
 for(const u of [3.379,5.12,7.38]){
   s.box(u,deck+1.199,1.579,.145,2.421,.145,c,19)
   for(const b of [.217,.609,1.748,2.257])s.box(u,deck+b,1.579,.248,.084,.232,timber)
   s.ground.post(...s.at(u,1.579),.118)
 }
 s.box(5.387,deck+2.296,1.584,4.341,.152,.211,timber)
 s.box(5.37,deck-.254,1.755,4.55,1.19,.264,snow,37)
 s.box(5.37,deck+.332,1.755,4.638,.109,.324,stone,37)
 s.ground.block(ring(47,3.135,7.663,1.621,1.887))
 for(const u of [1.937,5.584])garage(e,u,3.181,2.872,0xba8951,2,true)
 e.box(3.915,y+4.287,.073,7.833,2.386,.174,c,19)
 for(const u of [.107,3.74,7.632])e.box(u,y+2.698,.169,.179,5.871,.193,oak)
 e.box(3.921,y+3.006,.213,7.842,.172,.213,oak)
 pipe(e,7.487)
}
function shelter(s){
 // Die Unterstände stehen hinter der Böschung. Nur die tiefe Schattenfuge
 // und die Träger werden über die originale Gebäudeschale gelegt.
 const y=-21.332
 s.box(8.677,y+1.359,.046,17.353,2.828,.151,0x34332e)
 s.box(8.677,y+2.866,.218,17.523,.177,.507,timber)
 for(let i=0;i<=5;i++)s.box(.1+i*3.428,y+1.304,.215,.143,3.012,.191,oak)
 for(const u of [1.839,5.192,8.703]){
   s.box(u,y+1.289,.271,2.611,1.916,.386,0xdbdaca)
   s.box(u,y+1.683,.5,1.707,.629,.145,glass,3)
   s.box(u,y+.481,.532,2.744,.129,.173,slate)
   for(const t of [-1,1])s.box(u+t*1.037,y+.797,.481,.303,.164,.122,red)
 }
}
function hall(s){
 for(const u of [2.519,7.892,15.572,21.409]){
   const y=s.base(u)+.046
   garage(s,u,4.532,3.518,slate,1)
   for(let i=0;i<4;i++)s.panes(u,4.39,y+.507+i*.713,.636,4,i===1?0x67716d:glass,.248)
 }
 door(s,11.503,s.base(11.503)+.123,1.18,slate)
 for(const u of [26.922,31.183,34.735])s.panes(u,2.027,s.base(u)+.818,1.123,2)
 const t=s.f.clear(16,15.74)-.181
 s.box(17.972,t,.972,36.45,.227,2.341,0xc1bcb1,37)
 for(const u of [.31,10.454,18.434,24.356,36.492]){
   const y=s.base(u,1.841)-.13
   s.box(u,(y+t)/2,1.841,.133,t-y,.167,slate)
   s.ground.post(...s.at(u,1.841),.119)
 }
 s.box(30.201,t-.712,.174,11.751,1.274,.167,0xdedacc)
 // Die Schrift auf dem entfernten Firmenschild ist nicht sicher lesbar.
 for(let i=0;i<4;i++)s.box(27.095+i*.482,t-.741,.288,.301,.671-i*.069,.092,0x476447)
}
function supply(s){
 // BKW: Paneelfugen, paarweise Luftgitter und ein fünfteiliges Tor.
 const y=-22.954
 plinth(s,y+.074)
 band(s,y+2.955,tin,.052)
 for(let i=1;i<21;i++){
   const u=i*s.len/21
   s.box(u,y+2.143,.034,.031,4.278,.081,tin)
 }
 for(const u of [1.274,10.537,13.082,15.465])for(const b of [.43,3.795]){
   s.box(u,y+b,.091,.561,.534,.143,iron)
   for(let i=-2;i<3;i++)s.box(u,y+b+i*.101,.167,.519,.031,.086,slate)
 }
 label(s,'BKW',2.722,y+3.663,1.33,.473,iron,snow)
 s.box(1.846,y+3.662,.179,.259,.331,.092,0xed5726)
 pipe(s,16.413,slate)
 door(s,18.598,y,1.262,snow,false,true)
 s.panes(18.598,1.286,y+2.328,.558,1)
 garage(s,22.97,3.489,2.947,0xd4d3cc,5,true)
 plate(s,20.973,y,.232,.263)
}

export function house(model,id,faces,roofs,dressQuarter){
 if(tones[id]===undefined)return false
 const used=new Set()
 function w(x){
   const f=faces.find(q=>Math.abs(q.x-x)<.021&&q.len>.85)
   f.pitch=0
   used.add(f)
   return {...surface(model,id,f),id,model}
 }
 switch(id){
   case 1441334:laube(w(-741.17));break
   case 1441335:mint(w(-747.33));break
   case 1441336:brick(w);break
   case 502116877:{
     const s=w(-770.26)
     garage(s,2.74,5.054,2.148,slate,4)
     plate(s,2.75,s.base(2.75),.32,.279)
     break
   }
   case 1441338:fronts(w(-782.3),false);break
   case 1441339:fronts(w(-795.71),true);break
   case 1441340:projection(w);break
   case 1441341:stoneGarden(w);break
   case 1441342:blueHouse(w(-858.97));break
   case 1441343:daheim(w);break
   case 3071714:flats(w);break
   case 1441358:corner(w);break
   case 1441359:{
     const s=w(-959.99)
     door(s,6.472,s.base(6.472)+.109,1.171,green)
     for(const u of [1.815,4.315,9.033,11.641])light(s,u,-16.569,1.039,1.323,green)
     for(const u of [1.815,4.315])light(s,u,-13.614,1.159,1.312,green)
     break
   }
   case 1441360:garageCourt(w);break
   case 1441267:farmhouse(w,roofs);break
   case 160016959:shelter(w(-1134.76));break
   case 190618048:hall(w(-1210.26));break
   case 190618068:{
     const s=w(-1218.38)
     for(const u of [3.798,16.068])s.panes(u,4.361,s.base(u)+1.114,1.166,5)
     door(s,10.599,s.base(10.599)+.075,1.211,timber)
     band(s,-18.829,timber,.178)
     break
   }
   case 502116870:supply(w(-1226.98));break
 }
 // Bestehende Seitenflügel und rückwärtige Lauben weiterverwenden,
 // insbesondere die eiserne Galerie von Nr. 29 und die Haustür im Hof.
 const b=model.buildings.find(h=>h.id===id)
 dressQuarter(model,id,faces.filter(f=>!used.has(f)),b.walls)
 return true
}

// Abstände und Höhen beziehen sich auf den begehbaren Boden des Spiels.
// Aussparungen in Hecken und Zäunen sind Teil der Zugänge, auch im
// Kollisionsmodell.
function garden(model,n){
 const {x,z,a}=axis(n)
 const s=site(model,x,z,a)
 const {k,box,rise,pt,xy,block}=s
 const {ground,ways}=model
 function free(u,v,d=.14){
   const p=xy(u,v)
   return !ground.occupied(...p,d)&&!['road','walk','rail'].includes(ways.cover(...p))
 }
 function shrub(u,v,w,h,c=leaf){
   if(!free(u,v,w*.245))return
   const y=rise(u,v)
   k.ell(...pt(u,y+h*.493,v),w,h,w*.873,c,32)
   k.ell(...pt(u-w*.159,y+h*.625,v-.109),w*.777,h*.717,w*.814,c,32)
   ground.post(...xy(u,v),w*.23)
 }
 function pot(u,v,d,c,base=clay){
   if(!free(u,v,d*.24))return
   const y=rise(u,v)
   k.cyl(...pt(u,y+d*.366,v),d*.846,d*.798,d*.846,base,37)
   k.cyl(...pt(u,y+d*.754,v),d,.102,d,base)
   k.ell(...pt(u,y+d*.931,v),d*.942,d*.502,d*.984,leaf,32)
   for(let i=0;i<3;i++)k.ell(...pt(u+Math.cos(2.095*i)*d*.294,y+d*1.18,v+Math.sin(2.095*i)*d*.309),d*.317,.144,d*.312,i===2?snow:c)
   ground.post(...xy(u,v),d*.366)
 }
 function edge(l,r,v,h,H=0){
   const count=Math.ceil((r-l)/.756),w=(r-l)/count
   for(let i=0;i<count;i++){
     const u=l+w*(i+.5)
     if(!free(u,v,.218))continue
     const y=rise(u,v),c=[leaf,0x456130,0x4a672d,0x4b6a37][(n+i*3)%4]
     if(H)box(u,y+H*.5-.094,v,w+.014,H+.208,.464,stone,37)
     box(u,y+h*.419+H,v,w+.055,h*.878,.57,c,32)
     k.ell(...pt(u,y+h*.844+H,v),w+.255,h*.332,.714,c,32)
     block(u,v,w,.482)
   }
 }
 function picket(l,r,v){
   const N=Math.ceil((r-l)/1.733)
   for(let i=0;i<=N;i++){
     const u=l+(r-l)*i/N
     box(u,rise(u,v)+.417,v,.147,1.134,.14,stone,37)
   }
   for(const h of [.228,.742])s.rod([l,rise(l,v)+h,v],[r,rise(r,v)+h,v],.069,timber)
   for(let u=l+.13;u<r-.082;u+=.179)box(u,rise(u,v)+.478,v+.04,.088,.846,.064,oak,19)
   block((l+r)/2,v,r-l,.133)
 }
 function rock(u,v,d,i){
   const c=[0x938880,0x817e71,0xaea490,0xb7af9e][i%4]
   k.ell(...pt(u,rise(u,v)+d*.132,v),d,d*.556,d*.768,c,37,0,i*1.866)
 }
 return {...s,free,pot,edge,picket,shrub,rock}
}
function stripGardens(model){
 const la=garden(model,19)
 // Hohle Betonringe an der Laube, mit zurückgesetztem dunklem Boden.
 for(let i=0;i<7;i++){
   const u=.58+.629*(i%4),v=.746+Math.floor(i/4)*.647,y=la.rise(u,v)
   la.k.cyl(...la.pt(u,y+.203,v),.488,.41,.488,0xb7b5ac,37)
   la.k.cyl(...la.pt(u,y+.406,v),.388,.017,.388,slate)
 }
 la.block(1.506,1.064,2.376,1.085)
 la.rod([5.385,la.rise(5.385,.413)+.92,.413],[5.385,la.rise(5.385,1.814)+.49,1.814],.049,iron)
 for(const v of [.413,1.814])la.box(5.385,la.rise(5.385,v)+.448-(v>1?.208:0),v,.053,v>1?.52:.96,.053,iron)
 garden(model,21).pot(5.16,.902,.539,red)
 const s=garden(model,25)
 s.picket(10.99,11.938,1.339)
 s.shrub(10.384,.998,.874,1.743,0x385f3b)
 const gate=garden(model,27)
 gate.edge(-5.66,2.527,3.129,1.201,.151)
 gate.edge(4.459,10.637,3.092,1.143,.147)
 for(const u of [2.566,4.422]){
   const y=gate.rise(u,3.057)
   gate.box(u,y+.562,3.057,.223,1.309,.241,stone,37)
   gate.box(u,y+1.217,3.057,.265,.084,.269,snow)
   gate.block(u,3.057,.223,.241)
 }
 // Das schmale Tor steht offen in der Flucht des Fusswegs.
 for(const h of [.194,1.041])gate.box(2.59,gate.rise(2.59,2.276)+h,2.276,.057,.062,1.526,slate)
 for(let i=0;i<11;i++)gate.box(2.59,gate.rise(2.59,2.276)+.599,1.549+i*.144,.028,.812,.03,tin)
 gate.block(2.59,2.276,.057,1.526)
 const warm=garden(model,29),cold=garden(model,31)
 warm.shrub(3.636,1.774,1.624,1.652,0x783733)
 warm.shrub(5.861,1.049,.962,.634)
 warm.shrub(8.765,1.479,1.409,.978,0x355937)
 for(let i=0;i<14;i++)warm.rock(2.855+.494*i,2.247-.109*Math.sin(i),.414+(i%4)*.076,i)
 warm.box(-.447,.514,-4.12,.551,.109,1.953,oak,19)
 warm.box(-.234,.814,-4.12,.095,.517,1.953,timber,19)
 for(const v of [-4.855,-3.386])warm.box(-.471,.22,v,.369,.533,.124,slate)
 warm.block(-.475,-4.12,.453,1.905)
 for(let i=0;i<18;i++){
   const u=1.109+.493*i,v=2.883+.391*Math.sin(i*1.162)
   cold.rock(u,v,.275+.063*(i%5),i)
 }
 for(const [u,v,d] of [[2.26,2.24,.923],[4.152,2.291,.754],[7.53,2.159,.818],[9.303,2.479,.953]]){
   cold.rock(u,v,d,Math.round(u))
   cold.shrub(u-.482,v-.187,.763,.512)
 }
 for(let i=0;i<6;i++)cold.pot(2.273+i*.506,1.194,.337+.044*(i%3),[red,0xe6b348,0xbc5074][i%3])
 for(let i=0;i<3;i++){
   const u=5.924+i*.629,y=cold.rise(u,.623),h=[.762,.858,.704][i]
   cold.k.cyl(...cold.pt(u,y+h/2,.623),.559,h,.559,[iron,0x759985,slate][i])
   cold.k.cyl(...cold.pt(u,y+h,.623),.594,.054,.594,slate)
 }
 cold.block(6.554,.623,1.876,.567)
 cold.box(.735,.544,1.026,.078,1.178,.072,slate)
 cold.box(.735,1.098,1.026,.691,.397,.349,tin,6)
 cold.box(.735,1.149,1.219,.511,.056,.035,iron)
 cold.block(.735,1.026,.412,.25)
 const chalet=garden(model,33)
 chalet.picket(.011,8.54,2.601)
 for(let i=0;i<6;i++)chalet.shrub(.609+i*1.344,1.626+.199*Math.sin(i),.638+(i%3)*.091,.36+.184*(i%4))
 for(let i=0;i<5;i++)chalet.pot(.773+1.614*i,.654,.422,i%2?0xdd8b53:red)
 chalet.edge(8.965,10.571,2.356,1.384)
 const g=garden(model,35)
 g.edge(-2.235,4.944,1.127,1.277,.124)
 g.edge(10.919,11.809,1.209,.742,.155)
 for(let i=0;i<3;i++)g.shrub(5.099+.617*i,.944,.712,.422,0x813832)
}
function courtGardens(model){
 const k=garden(model,39)
 k.edge(-1.386,6.871,7.356,1.29,.224)
 for(let i=0;i<7;i++)k.shrub(6.891,7.016-.62*i,.854,1.337)
 k.shrub(2.562,4.517,2.093,1.722,0x6b3834)
 for(let i=0;i<3;i++)k.pot(1.426+.652*i,1.239,.458,i===2?0xdba844:red)
 for(let i=0;i<12;i++)k.box(.371,.911,.966+i*.176,.085,1.891,.151,oak,19)
 k.block(.371,1.926,.081,2.062)
 const p=garden(model,47)
 for(const u of [1.128,9.514])p.pot(u,.744,.732,red)
 for(const u of [1.115,9.124]){
   const y=p.rise(u,5.065)
   p.box(u,y+.247,5.065,1.012,.558,1.012,slate,37)
   p.box(u,y+.521,5.065,1.08,.121,1.08,stone,37)
   p.k.ell(...p.pt(u,y+.698,5.065),.863,.394,.782,leaf,32)
   p.block(u,5.065,.993,.993)
 }
 p.shrub(5.31,2.336,1.204,.925,0x385536)
 p.shrub(-1.733,1.943,1.914,3.714,0x305038)
 for(let j=0;j<11;j++)p.rock(3.089+j*.425,2.245,.296+.047*(j%3),j)
 for(const [x,z,h,c] of [[-1111.67,-618.84,7.6,0x294832],[-1109.12,-620.36,5.65,0x405938],
     [-1129.99,-634.44,2.72,0x395836],[-1204.86,-712.27,3.13,0x763833],[-1201.2,-708.26,3.43,0x3d6337]]){
   if(model.ground.occupied(x,z,.778))continue
   const y=model.height(x,z)
   model.kit.cyl(x,y+h*.32,z,.191,h*.719,.191,timber)
   for(let i=0;i<4;i++){
     const d=h*(.521-i*.082)
     model.kit.ell(x+.091*Math.sin(i),y+h*(.34+i*.164),z,d,h*.416,d*.941,c,32)
   }
   model.ground.post(x,z,.227)
 }
}

export function life(model){
 stripGardens(model)
 courtGardens(model)
 railEdge(model)
 roadEdge(model)
 meadow(model)
}

// Die Betonfugen sitzen auf der bereits vorhandenen Wand in langenthal.js.
// Weder Rampe noch Portal oder die Höhe der Überdeckung werden verändert.
function railEdge({kit:k}){
 const dx=4.26/Math.hypot(4.26,2.09),dz=2.09/Math.hypot(4.26,2.09)
 const p=(s,d,h)=>[-817.98+s*dx+d*dz,h,-360.13+s*dz-d*dx]
 for(const s of [-21.436,-17.381,-13.359,-9.33,-5.28]){
   const top=-11.119+.0215*s,bottom=-14.676+.046*(-s-1.52)
   k.box(...p(s,-.376,(top+bottom)/2),.033,top-bottom,.029,0x716d66,37,0,-Math.atan2(dz,dx))
 }
 for(const side of [-1,1]){
   const s=side*1.481
   k.wire(...p(s,.16,-12.826),...p(s,6.991,-12.598),.104,0xdaba69,'box')
   k.wire(...p(s,.16,-12.713),...p(s,6.991,-12.485),.041,0xe5dfc4,'box')
 }
}

// Talseitiger Abschluss zwischen der Einmündung nach Nr. 41 und
// dem Bahnübergang. Ein Rasterquadrat kann bis in die Böschung reichen.
// Die Höhen werden darum einen knappen Meter auf der Fahrbahn gemessen.
const parapet=[[-1033.52,-557.64],[-1024.79,-544.34],[-1016.01,-530.97],
 [-1007.26,-517.57],[-998.51,-504.18],[-989.73,-490.8],[-980.86,-477.38]]
export function paint({path}){
 path(parapet.map(([x,z])=>[x+.489,z-.322]),.127)
}
function roadEdge(model){
 const {kit:k,ground,height,ways}=model
 for(let i=1;i<parapet.length;i++){
   const [x,z]=parapet[i-1],[X,Z]=parapet[i]
   const d=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x)
   const s=site(model,x,z,a),n=Math.ceil(d/2.18)
   const at=(u,h)=>{
     const [X,Z]=s.xy(u,.114)
     return [X,height(...s.xy(u,-.87))+h,Z]
   }
   for(let j=0;j<n;j++){
     const u=j*d/n,U=(j+1)*d/n
     const [A,b,B]=at(u,-.063),[C,c,D]=at(U,-.063)
     k.box((A+C)/2,(b+c)/2,(B+D)/2,d/n+.019,.532,.311,stone,37,0,a,Math.atan2(c-b,d/n))
     k.box(...at(u,.586),.078,.837,.082,slate,6,0,a)
     for(const h of [.406,.688,.977])
       k.wire(...at(u,h),...at(U,h),h>.85?.073:.044,0x887e6b,'box')
   }
   if(i===parapet.length-1)k.box(...at(d,.586),.078,.837,.082,slate,6,0,a)
   s.block(d/2,.114,d,.287)
 }
 // Auf der offenen Strecke wechseln die Seiten der weissen Leitpfosten.
 // Die vorhandenen Randlinien und das Schotterbett bleiben unverändert.
 for(const [x,z,a] of [
   [-1181.09,-738.08,.467],[-1184.52,-769.04,.334],[-1201.49,-795.18,.285],
   [-1207.92,-823.21,.108],[-1210.1,-843.72,.094],[-1212.49,-866.85,.094],
   [-1204.78,-885.75,.122],[-1217.93,-914.18,.173],[-1216.91,-945.32,.302],
   [-1235.19,-970.38,.394],[-1239.62,-1001.3,.425],[-1259.79,-1025.11,.425],
   [-1264.55,-1055.9,.425],[-1284.54,-1079.75,.425],[-1289.53,-1110.47,.425],
   [-1309.31,-1134.42,.425],[-1314.56,-1164.93,.425],[-1346.46,-1216.4,.425]
 ]){
   if(ground.occupied(x,z,.23)||['road','walk','rail'].includes(ways.cover(x,z)))continue
   const s=site(model,x,z,a)
   s.box(0,.442,0,.139,1.089,.088,snow)
   s.box(0,.689,0,.145,.323,.104,iron)
   for(const side of [-1,1])s.box(0,.689,side*.057,.057,.171,.036,0xfff3c8)
   ground.post(x,z,.078)
 }
}

// Schmale Wiese zwischen Zufahrtsstrasse und Hauptstrasse. Die beiden
// Fahrbahnen bleiben ebenso frei wie die angrenzende Kieszufahrt.
function meadow(model){
 const {x,z,a}=axis(47),s=site(model,x,z,a)
 const blades=[0x778c39,0x5a7534,0x899443,0x657e2b]
 for(let i=0;i<72;i++){
   const u=-2.2+i*.307,v=11.763+1.032*Math.sin(i*1.411)
   if(model.ways.cover(...s.xy(u,v))!=='field')continue
   const y=s.rise(u,v),h=.193+.042*(i%5)
   for(let j=-1;j<=1;j++){
     const t=h*(j?.711:1)
     s.k.ell(...s.pt(u+j*.09,y+t*.402,v+j*.045),.081,t,.117,blades[(i+j+1)%4],32,0,a,j*.369)
   }
   if(i%5===2)s.k.ell(...s.pt(u,y+h*.928,v),.092,.051,.099,i%2?snow:0xe6b733)
 }
}
