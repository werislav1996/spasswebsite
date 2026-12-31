// Innere Langenthalstrasse, vom Kreisel bis zum Materialplatz.
// Grundrisse und Höhen aus swissBUILDINGS3D. Manuell verglichene Ansichten
// Mai/Juni 2023. Inneneinrichtungen und verdeckte Hofbereiche angenähert.
import {surface} from './werkhallen.js'
import {westHouse} from './westplaetze.js'
import {site} from './platzmodell.js'
import {vehicle} from './platzleben.js'

export const views=[
 {address:'Langenthalstrasse 7',name:'c+s ingenieure',wall:[-547.48,-234.50,-546.29,-242.35],photo:true,view:[-538.9,-242.8,.135],pano:[47.1144445,7.839972,273]},
 {address:'Langenthalstrasse 11',name:'Coiffure Haas',wall:[-602.11,-258.38,-617.76,-262.47],photo:true,view:[-612.2,-271.5,.155],pano:[47.1147459,7.8389852,176]},
 {address:'Langenthalstrasse 13a',name:'Schüpbach',wall:[-635.81,-266.79,-643.82,-268.93],photo:true,view:[-638.2,-276.7,.08],pano:[47.1148159,7.8386085,199]},
 {address:'Langenthalstrasse 15',name:'Brocki',wall:[-648.83,-267.1,-679.74,-276.75],photo:true,view:[-662.8,-285.9,.209],pano:[47.1148715,7.8383679,159]}
]
export const places=[
 {name:'Schüpbach',label:'Schüpbach',target:'Langenthalstrasse 13 und 13a',x:-639.5,z:-279.0,yaw:2.858,pitch:.134},
 {name:'Brocki',label:'Brocki',target:'Langenthalstrasse 15',x:-664.8,z:-286.7,yaw:3.02,pitch:.204}
]
const ivory=0xefe9d5,linen=0xd6d1be,ash=0xada89b,stone=0x918b80,wood=0x735141,
 oak=0x965f38,iron=0x383c3b,steel=0x919897,green=0x39514a,ink=0x302f31,
 glass=0x405463,white=0xf4f0e3,red=0xae352a,moss=0x53723c,pi=Math.PI
const plaster={1441491:0xf0ecdf,1441490:0xe9e1cb,9010554:0xdca78f,1441488:0xd1a597,
 9017398:0x936046,1441381:0xe7d1a6,1441431:0xf1e3b8,502116882:0xe9ddbd,
 9017401:0xe7cf88,502117062:0xbc8051}
export function hue(id){return plaster[id]}

export const kerbs=[
 [-461.6,-237.53,-458,-236.94],[-534.1,-250.36,-530.7,-249.73],
 [-570.4,-256.8,-568.5,-256.47],[-622.38,-267.4,-618.6,-266.46],
 [-649.35,-274.97,-645.03,-273.68],[-694.81,-291.45,-690.98,-289.84]
]
export function areas(){
 const a=[]
 function part(surface,...r){a.push({surface,type:surface==='garden'?'garden':'yard',rings:[r]})}
 // Haustüren und Garagen. Das Trottoir bleibt als eigener Belag erhalten.
 part('slabs',-443.42,-228.12,-445.23,-228.48,-444.27,-233.29,-442.41,-232.94)
 part('drive',-462.96,-232.12,-458.06,-231.38,-457.08,-235.39,-462.09,-236.31)
 part('slabs',-462.76,-232.27,-467.09,-233.32,-467.63,-230.82,-463.14,-229.94)
 part('slabs',-467.2,-233.21,-465.34,-232.84,-464.55,-236.84,-466.43,-237.22)
 part('garden',-477.11,-233.1,-467.48,-231.29,-466.38,-236.75,-475.98,-238.34)
 part('apron',-488.02,-228.08,-496.96,-229.64,-496.03,-236.21,-486.77,-234.56)
 // Kiesdreieck zwischen Abstellgleis und Einmündung Hirschmattstrasse.
 part('gravel',-538.26,-248.51,-515.66,-244.95,-535.55,-235.64,-538.38,-235.7)
 part('drive',-536.77,-248.63,-529.84,-247.62,-531.46,-239.82,-536.48,-239.29)
 part('apron',-545.14,-240.88,-546.87,-231.3,-549.4,-231.82,-547.49,-241.35)
 part('slabs',-546.31,-242.53,-543.71,-242.15,-544.74,-235.38,-547.6,-235.84)
 part('drive',-545.8,-242.04,-544.44,-251.03,-572.16,-255.89,-573.83,-245.93,-555.5,-242.77)
 part('garden',-548.08,-251.32,-566.68,-254.41,-565.47,-251.87,-549.26,-250.05)
 // Eine durchlaufende Vorzone, unterbrochen von den beiden Hofgassen.
 part('slabs',-601.73,-258.12,-617.9,-262.21,-617.24,-264.72,-601.29,-261.86)
 part('drive',-617.06,-264.61,-622.67,-266.07,-628.7,-243.02,-622.45,-242.51)
 part('apron',-623.39,-266.01,-623.86,-263.11,-643.9,-268.28,-643.26,-271.46)
 part('drive',-643.15,-271.32,-649.48,-273.12,-653.72,-253.79,-647.74,-252.48)
 part('slabs',-648.46,-266.8,-657.99,-269.14,-656.45,-275.32,-647.4,-272.47)
 part('drive',-661.3,-272.02,-680.05,-276.25,-678.57,-282.9,-659.91,-276.8)
 part('gravel',-716.93,-266.51,-715.1,-285.94,-703.52,-291.02,-696.32,-288.52,-698.74,-263.73)
 part('drive',-706.19,-288.21,-710.29,-288.06,-711.58,-265.14,-706.06,-264.64)
 return a
}

// Sichtbare Tritte und Laufhöhe stammen aus denselben Polygonen. Die
// vordere Ecke der breiten Ladentreppe ist an der Hofgasse abgeschrägt.
export function steps(add){
 function run([x,z,X,Z],u,U,h,n,d,r,round=0){
   const l=Math.hypot(X-x,Z-z),a=(X-x)/l,b=(Z-z)/l
   const p=(s,t)=>[x+a*s-b*t,z+b*s+a*t]
   for(let j=0;j<n;j++){
     const t=d+j*.309,q=j?t-.309:.01,m=U+.055*j,c=round*(j+1)/n
     const edge=c?[...p(m,q),...p(m,t-c),...p(m-.293*c,t-.293*c),...p(m-c,t)]:[...p(m,q),...p(m,t)]
     const y=h-r*j
     add([...p(u-.055*j,q),...edge,...p(u-.055*j,t)],'stone',()=>y)
   }
 }
 run([-441.71,-228.02,-446.84,-229.04],1.42,3.79,-2.15,2,.74,.127)
 run([-463.15,-230.16,-474.2,-232.2],3.88,5.91,-2.44,2,.84,.122)
 run([-548.64,-226.95,-546.29,-242.35],9.15,14.93,-3.095,3,1.11,.16)
 run(views[1].wall,9.33,10.93,-5.204,3,.62,.157)
 run([-623.77,-263.66,-629.26,-265.1],.85,2.52,-5.795,2,.66,.13)
 run(views[2].wall,.21,8.055,-5.927,3,.88,.163,.242)
 // Die fünf bestehenden Stufenkörper am Brocki werden ebenfalls begehbar.
 const x=-662.26,z=-272.74,a=-.9746817,b=-.2235969,p=(s,t)=>[x+a*s-b*t,z+b*s+a*t]
 for(let i=0;i<5;i++){
   const t=2.805-i*.29,q=i===4?0:t-.29
   add([...p(1.64,q),...p(3.36,q),...p(3.36,t),...p(1.64,t)],'stone',()=>-6.864+.168*i)
 }
}
const yaw=w=>-Math.atan2(w.f.dz,w.f.dx)
function label(w,text,u,y,v,b,h,fg,bg){
 w.k.sign(text,...w.p(u,y,v),b,h,yaw(w),fg,bg)
}
function wire(w,a,b,r,c,kind){
 w.k.wire(...w.p(...a),...w.p(...b),r,c,kind)
}
function pot(w,u,v,y,h,c=wood){
 w.k.cyl(...w.p(u,y+.17,v),.433,.342,.433,c)
 w.k.cyl(...w.p(u,y+.322,v),.486,.092,.486,c)
 w.k.ell(...w.p(u,y+.31+h*.46,v),.556,h,.567,moss,23)
 for(let j=0;j<5;j++)w.k.ell(...w.p(u+.217*Math.cos(2.5*j),y+.5+h*j*.171,v+.159),.109,.097,.106,j%2?white:red)
}
function trim(w,u,y,b,h,c=ivory){
 for(const s of [-1,1]){
   w.box(u+s*b/2,y+h/2,.159,.067,h+.069,.095,c)
   w.box(u,y+(1+s)*h/2,.156,b+.049,.069,.097,c)
 }
}
function windowBay(w,u,y,b,h,shutter,panels=2,closed=false){
 const span=w.panes(u,b,y,h,panels,glass,.073,()=>36.214)
 if(!span)return
 trim(w,u,y,b,span)
 if(panels===2)w.box(u,y+span/2,.169,.058,span,.09,white)
 if(!shutter)return
 for(const side of [-1,1]){
   const a=u+side*b*(closed?.253:.777)
   w.box(a,y+.5*span,.204,b*.478,span,.084,shutter)
   for(let j=1;j<7;j++)w.box(a,y+j*span/7,.249,b*.451,.018,.027,ink)
   for(const t of [.13,span-.13])w.box(a,y+t,.242,b*.445,.049,.044,shutter)
 }
}
function railing(w,u,y,b,v,h,c=iron){
 for(const t of [.11,h-.11,h])w.box(u,y+t,v,b+.04,.037,.042,c)
 const n=Math.ceil(b/.16)
 for(let i=0;i<=n;i++)w.box(u-b/2+i*b/n,y+h*.5,v,.026,h,.029,c)
}
function cellar(w,u,y,b){
 const h=w.panes(u,b,y,.338,1,ink)
 if(!h)return
 for(let i=-2;i<=2;i++)w.box(u+i*b/6,y+.17,.193,.032,.329,.055,steel)
}
function mailbox(w,u,y,n,c){
 w.box(u,y,.21,.454,.211*n,.308,c)
 for(let j=0;j<n;j++){
   const h=y+(j-(n-1)*.5)*.211
   w.box(u,h+.047,.371,.364,.042,.038,iron)
   w.box(u-.057,h-.038,.371,.218,.049,.018,ivory)
 }
}
function entrance(w,u,b,y,col=wood){
 const deck=w.door(u,b,col,y-w.base(u))
 if(deck===undefined)return
 w.box(u,deck+.464,.217,b-.083,.84,.084,col)
 for(const s of [-1,1])w.box(u+s*b*.2,deck+.467,.258,b*.338,.667,.068,oak)
 w.box(u,deck+1.51,.226,.047,1.305,.087,col)
}
function awning(w,u,y,b,depth,drop,c,striped=false,back=.15){
 const n=striped?Math.ceil(b/.294):1,angle=Math.atan2(drop,depth)
 w.box(u,y,back-.015,b+.143,.128,.251,steel)
 for(let j=0;j<n;j++){
   const a=u+((j+.5)/n-.5)*b,col=j%3===1?0xc45648:c
   w.k.box(...w.p(a,y-drop*.5,back+depth*.5),b/n+.004,.072,Math.hypot(depth,drop),col,0,angle,yaw(w))
   w.box(a,y-drop-.103,back+depth,b/n+.004,.254,.065,col)
   if(striped)w.box(a,y-drop-.207,back+.039+depth,b/n,.033,.02,j%2?linen:ivory)
 }
 for(const s of [-1,1]){
   const t=u+s*(b*.5-.061)
   wire(w,[t,y-.22,back-.019],[t,y-drop-.052,back+depth-.01],.039,steel)
 }
}

// Zwei verschiedene Eingangsseiten. Die Gartenfassade von Nr. 3 bleibt
// frei für die bestehende vermessene Laube mit zugehöriger Balkontür.
function whiteHouse(wall){
 const w=wall(6)
 w.box(2.615,.713,.013,5.218,6.21,.085,0xdad7cb)
 for(const u of [1.044,2.615,4.187])windowBay(w,u,1.604,.884,.899,null,1)
 entrance(w,2.615,1.304,-2.15)
 for(const u of [2.22,2.48,2.74,3.0])w.box(u,-.589,.289,.025,1.174,.034,iron)
 w.box(2.615,.409,1.094,2.631,.198,2.278,linen)
 w.box(2.615,.516,1.094,2.675,.051,2.324,steel)
 for(const u of [1.473,3.757]){
   const b=w.base(u,1.997)
   w.box(u,(b+.33)*.5,1.997,.096,.389-b,.096,white)
   w.ground.post(...w.at(u,1.997),.071)
 }
 mailbox(w,3.886,-1.02,1,red)
 for(const i of [4,8]){
   const side=wall(i)
   windowBay(side,i===4?2.032:1.621,-1.014,.773,.681,null,1)
   side.box(side.len*.5,-2.206,.035,side.len,.565,.122,ash,37)
 }
}
function villa(wall){
 const garage=wall(4),w=wall(6)
 garage.box(2.12,-1.54,.102,3.55,2.418,.247,iron)
 for(let j=0;j<17;j++)garage.box(.56+j*.195,-1.543,.264,.185,2.28,.087,0x858579,6)
 garage.box(2.12,-2.18,.315,.354,.053,.042,steel)
 entrance(w,4.91,1.24,-2.44,0x62402a)
 mailbox(w,3.65,-1.247,1,0x516880)
 w.box(3.07,.011,1.266,5.98,.174,2.638,linen)
 w.box(3.07,.046,2.533,6.038,.148,.136,steel)
 w.box(5.873,-1.343,2.394,.114,2.815,.114,white)
 w.ground.post(...w.at(5.873,2.394),.093)
 for(const [u,b] of [[7.11,1.523],[9.442,1.42]]){
   windowBay(w,u,-1.869,b,1.88)
   railing(w,u,-1.852,b+.172,.316,.584)
 }
 for(const [u,b,bottom,n] of [[2.451,1.819,.599,2],[6.08,1.842,1.163,2],[9.58,.991,1.163,1]]){
   windowBay(w,u,bottom,b,2.754-bottom,null,n)
   if(bottom<1)railing(w,u,bottom,b+.102,.38,.825,0x6e766b)
 }
}
function engineers(wall){
 const timber=0x865640,smoke=0x38464a
 function boards(w,low,high){
   const n=Math.ceil((high-low)/.263)
   for(let j=0;j<n;j++){
     const d=(high-low)/n
     w.box(w.len/2,low+(j+.5)*d,.027,w.len+.024,d-.014,.114,[timber,0x966647,0x865744,0x9a6c4e][j%4],19)
   }
 }
 function band(w,start,end,y,n,h,volets=[]){
   const b=(end-start)/n
   w.box((start+end)/2,y+h/2,.106,end-start+.144,h+.135,.139,iron)
   for(let j=0;j<n;j++){
     const u=start+(j+.5)*b
     w.box(u,y+h/2,.185,b-.078,h,.061,j%3===1?0x506064:smoke,3)
     const d=volets[j]
     if(!d)continue
     w.box(u,y+h-d*.5,.227,b-.119,d,.026,0x8a887e,6)
     for(let t=.061;t<d;t+=.126)w.box(u,y+h-t,.248,b-.125,.021,.012,iron)
   }
   w.box((start+end)/2,y-.057,.182,end-start+.228,.096,.245,steel)
 }
 const east=wall(7),street=wall(8),main=wall(10),side=wall(12)
 // Leicht vorstehende Dachkante auf +0.24 m. Oberes Band beginnt
 // oberhalb dieser Platte, unter der zweiten vermessenen Kante auf +3.80 m.
 for(const w of [east,street,main,wall(11),side,wall(6)]){
   boards(w,-3.096,3.695)
   w.box(w.len/2,-3.622,.052,w.len,.975,.151,ash,37)
   w.box(w.len/2,3.751,.094,w.len+.113,.15,.224,iron)
 }
 band(east,.413,15.17,.978,9,1.646,[1.26,.93,1.59,.36,0,0,.42])
 band(street,.37,8.86,.984,5,1.634,[0,1.49,.96,.96])
 band(main,.23,12.46,.981,7,1.639,[.43,.295,.295,0,1.233,.65,1.605])
 band(main,.23,12.46,-2.437,7,1.632,[.152,.152,1.618,.276,0,1.6])
 band(side,.46,14.72,.975,9,1.645,[0,1.6,1.6,.2,.2,1.1])
 band(side,.46,14.72,-2.429,9,1.714,[1.512,.2,1.14,0,0,.528])
 band(street,.245,8.66,-3.019,5,2.39,[.445,0,1.717])
 for(const u of [1.769,4.704,7.64])east.panes(u,1.479,-2.48,1.553,2)
 band(east,9.243,11.03,-3.019,1,2.387)
 band(east,13.325,15.249,-3.019,1,2.387)
 east.door(12.177,2.182,smoke,0)
 for(const t of [10.14,14.287])east.box(t,-1.94,.237,1.62,.147,.052,ivory)
 for(const t of [9.127,15.364])east.box(t,-1.589,.25,.181,3.114,.441,wood)
 east.box(12.17,-.259,.874,6.637,.61,1.897,timber,19)
 east.box(12.17,.075,.874,6.698,.073,1.944,iron)
 east.box(12.17,-.179,1.848,4.371,.562,.153,white)
 label(east,'c+s ingenieure ag',12.17,-.179,1.932,4.202,.417,iron,white)
 for(const u of [10.276,10.692])east.box(u,-.44,1.931,.327,.058,.028,red)
 for(const v of [.22,1.018,1.646])east.box(9.268,-2.727-(v>1.12?.287:0),v,.048,.871,.048,steel)
 wire(east,[9.268,-2.30,.179],[9.268,-2.30,.982],.061,steel)
 wire(east,[9.268,-2.30,.982],[9.268,-2.662,1.763],.061,steel)
 const annex=wall(14)
 boards(annex,-3.759,-.122)
 for(const u of [2.91,7.734,12.79])annex.panes(u,1.512,-2.71,1.463,2)
}

function cutGable(w,u){
 // Stehende Lukarne im grossen Dach über dem Coiffeur. Die seitlichen
 // Wangen reichen in die vermessene Schräge, die Deckung hat 12 cm Stärke.
 w.box(u,1.754,.135,2.045,1.786,2.007,wood,19)
 for(let i=0;i<7;i++)w.box(u,2.698+i*.143,.135,1.902-i*.276,.153,2.017,wood,19)
 w.box(u,1.675,1.146,1.27,1.37,.103,ink)
 for(const q of [-1,1]){
   w.box(u+q*.295,1.695,1.207,.514,1.255,.033,glass,3)
   w.k.box(...w.p(u+q*.635,3.076,-.331),1.97,.128,3.665,0x655149,31,0,yaw(w),-q*.842)
   wire(w,[u+q*1.315,2.309,1.493],[u,3.786,1.493],.149,wood,'box')
   wire(w,[u+q*.846,.076,.127],[u+q*.846,1.139,1.134],.125,wood,'box')
 }
 w.box(u,.963,1.185,1.596,.12,.621,wood)
 railing(w,u,1.007,1.417,1.455,.687)
 w.k.cyl(...w.p(u,2.932,1.156),.221,.081,.221,ink,0,pi/2,yaw(w))
}
function salon(wall){
 const w=wall(8),beam=0x674232,dark=0x4c3332
 w.box(8.09,-5.424,.039,16.19,.934,.133,ash,37)
 for(const u of [.17,1.692,2.458,10.73])w.box(u,-2.22,.062,.162,6.117,.147,beam)
 for(const h of [-2.171,.584])w.box(5.403,h,.062,10.812,.182,.16,beam)
 for(const q of [0,1])wire(w,[1.67,-4.959+2.649*q,.103],[2.486,-2.31-2.649*q,.103],.12,beam,'box')
 entrance(w,.936,1.114,-5.307,beam)
 mailbox(w,2.115,-4.024,2,steel)
 windowBay(w,3.93,-4.547,1.24,1.888,dark)
 for(const u of [3.526,6.828,14.966])cellar(w,u,-5.429,.729)
 for(const [i,u] of [1.012,3.976,6.727,9.344].entries()){
   windowBay(w,u,-1.694,i?1.171:.984,1.976,i?dark:null,2,i===3)
   if(i!==3)railing(w,u,-1.715,1.184,.292,.455,steel)
 }
 cutGable(w,5.891)
 // Das rechte Schaufenster steht unter einer eigenen flachen Attika.
 w.box(13.482,-2.455,.159,5.393,.498,.364,beam)
 w.box(13.482,-2.176,.161,5.469,.061,.388,iron)
 w.door(10.126,1.284,ink,0)
 for(const [u,b] of [[7.544,3.449],[13.138,3.642]]){
   const h=w.panes(u,b,-4.822,1.853,1,glass,.092,()=>36.307)
   if(!h)continue
   trim(w,u,-4.822,b,h,white)
   awning(w,u,-2.549,b+.126,.774,.326,dark)
   label(w,'Haas',u,-2.976,.972,1.047,.217,ivory,dark)
 }
 // Helle Produkte auf der linken Auslage, rechts der feine Lamellenvorhang.
 w.box(7.547,-4.684,.235,3.218,.081,.221,linen)
 for(let i=0;i<9;i++){
   const u=6.217+i*.204,h=.242+i%3*.065
   w.k.cyl(...w.p(u,-4.632+h/2,.206),.099,h,.099,[0xbb9364,0x7b9581,0xb4807b,ivory][i%4])
   w.box(u,-4.601+h,.202,.057,.058,.054,ink)
 }
 for(let j=0;j<19;j++)w.box(11.427+j*.181,-3.98,.178,.072,1.547,.029,0x85938a)
 w.box(13.079,-3.825,.217,2.12,.211,.058,glass)
 label(w,'createam coiffure',13.079,-3.825,.256,2.082,.177,white,glass)
 awning(w,10.126,-2.547,1.467,.774,.324,dark)
 for(const u of [9.013,11.26]){
   pot(w,u,1.019,w.base(u,1.019),.924,0x657250)
   w.ground.post(...w.at(u,1.019),.186)
 }
 wire(w,[9.437,-4.49,.228],[9.437,-4.49,.56],.054,steel)
 wire(w,[9.437,-4.49,.56],[9.437,-4.89,1.243],.054,steel)
 w.box(9.437,-5.057,.555,.049,1.174,.053,steel)
 w.box(9.437,-5.282,1.242,.047,.807,.049,steel)
 // Leichter Unterstand zwischen Nr. 11 und Nr. 13.
 const side=wall(9)
 side.box(3.689,-3.114,1.56,5.672,.169,3.218,0x675740,19)
 for(let j=0;j<9;j++)side.box(1.041+j*.668,-3.218,1.562,.075,.176,3.18,wood)
 for(const t of [1.01,6.377]){
   const h=side.base(t,2.976)
   side.box(t,(h-3.13)/2,2.976,.114,-3.126-h,.124,iron)
   side.ground.post(...side.at(t,2.976),.083)
 }
 side.box(1.648,-2.791,.323,.768,.542,.458,linen)
 for(let i=0;i<5;i++)side.box(1.648,-2.98+i*.085,.552,.662,.029,.052,iron)
}
function balconies(wall){
 const door=wall(2),centre=wall(4),wing=wall(6)
 for(const s of [door,centre,wing]){
   s.box(s.len/2,-5.891,.046,s.len,.799,.163,ash,37)
   for(const h of [-2.637,.421])s.box(s.len/2,h,.081,s.len,.132,.194,0xb6b09e)
 }
 entrance(door,1.667,1.218,-5.795)
 mailbox(door,2.769,-4.421,5,0x696d67)
 for(const u of [.286,3.082])door.box(u,-2.868,.049,.139,6.371,.153,ash)
 for(const q of [0,1])wire(door,[.338,-3.318+.648*q,.089],[3.063,-2.67-.648*q,.089],.107,ash,'box')
 door.box(1.664,-3.427,.526,2.197,.113,1.134,steel,6)
 windowBay(door,1.645,-1.997,1.135,1.829)
 for(const [s,u] of [[door,4.335],[wing,1.837]]){
   for(const y of [-4.999,-1.987])windowBay(s,u,y,1.245,1.823,green)
   cellar(s,u,-5.818,1.183)
 }
 for(const [y,d] of [[-5.204,.698],[-2.328,1.351]]){
   windowBay(centre,1.643,y,1.541,2.18)
   centre.box(1.641,y-.106,d*.5,3.177,.207,d+.067,ivory)
   railing(centre,1.641,y,3.046,d,.922)
   for(const i of [.121,3.166]){
     for(const t of [.114,.81,.934])centre.box(i,y+t,d*.5,.045,.042,d,iron)
     for(let j=.13;j<d;j+=.184)centre.box(i,y+.456,j,.029,.911,.028,iron)
   }
   const u=d>1?2.564:.666
   centre.box(u,y+.752,d+.117,.864,.203,.203,0x9aaf41)
   for(let i=-2;i<=2;i++)centre.k.ell(...centre.p(u+i*.16,y+.905,d+.127),.227,.196,.267,i%2?moss:0x718639,23)
 }
 centre.ground.block([...centre.at(.062,0),...centre.at(3.218,0),...centre.at(3.218,.802),...centre.at(.062,.802)])
 for(const u of [.506,2.71]){
   centre.box(u,-1.869,.639,.458,.063,.494,0x6a815c)
   centre.box(u,-1.61,.426,.442,.498,.053,0x6a815c)
   for(const side of [-1,1])centre.box(u+side*.153,-2.095,.647,.064,.459,.354,iron)
 }
 // Lesebank am kurzen Balkon, mit freiem Durchgang zum Gehweg.
 for(let j=0;j<4;j++)wing.box(1.793,-5.817,.392+j*.117,1.861,.061,.104,green)
 for(const t of [.998,2.589])wing.box(t,-6.067,.561,.125,.491,.391,iron)
 for(let j=0;j<3;j++)wing.box(1.793,-5.576+.134*j,.286,1.861,.12,.066,green)
 wing.ground.block([...wing.at(.849,.249),...wing.at(2.736,.249),...wing.at(2.736,.778),...wing.at(.849,.778)])
}
function appliances(wall){
 const w=wall(2)
 w.box(4.146,-6.222,.077,8.291,.687,.164,ash,37)
 // Eigener Eingang des Vorbaus. Die linke Laibung hat eine tiefere Traufe.
 w.door(2.652,1.255,white,0)
 for(const [u,b] of [[1.047,1.667],[4.538,2.292],[6.912,2.239]]){
   const h=w.panes(u,b,-5.728,1.929,1,0x455659,.078,()=>36.143)
   if(!h)continue
   trim(w,u,-5.728,b,h,white)
   w.box(u,-5.599,.223,b-.128,.201,.209,ivory)
 }
 // Weisse Frontlader mit dunklen Bullaugen und unterschiedlich hohen
 // Geräten. Klare Tiefenstaffelung zwischen Rückwand, Auslage und Rahmen.
 for(const [u,h,c,round] of [[.715,.872,white,0],[1.353,.88,ash,0],[3.823,.86,ivory,1],[4.547,.875,white,1],[5.235,1.234,steel,0],[6.296,1.484,ivory,0],[7.016,.78,white,0],[7.642,.92,white,1]]){
   const y=-5.51+h
   w.box(u,y-h*.5,.211,.558,h,.112,c)
   w.box(u,y-.134,.273,.51,.025,.021,iron)
   w.box(u+.106,y-.065,.276,.179,.051,.022,glass)
   if(round){
     w.k.cyl(...w.p(u,y-.481,.297),.404,.068,.404,steel,0,pi/2,yaw(w))
     w.k.cyl(...w.p(u,y-.481,.337),.306,.028,.306,glass,3,pi/2,yaw(w))
   }else w.box(u-.197,y-.366,.283,.022,.312,.036,iron)
 }
 // Die vermessene Dachkante ragt bis 1,02 m vor. Blende und
 // Markisenwelle sitzen davor, damit die Ziegel die Schrift freilassen.
 awning(w,4.134,-3.394,8.053,.654,.168,0xb73329,true,1.134)
 w.box(4.138,-3.343,.598,8.271,.153,1.148,iron)
 w.box(4.138,-2.954,1.112,8.271,.824,.163,white)
 w.box(4.138,-2.522,1.105,8.287,.078,.226,steel)
 label(w,'Schüpbach',2.403,-2.955,1.208,4.342,.532,red,white)
 label(w,'haushalt-apparate',6.435,-3.003,1.208,3.472,.314,iron,white)
 pot(w,7.619,.588,-5.927,.474,white)
 w.ground.post(...w.at(7.619,.588),.165)
 const side=wall(3)
 side.box(.394,-5.041,.144,.411,2.071,.123,white)
 for(let i=0;i<5;i++)wire(side,[.213,-5.989+.386*i,.201],[.571,-5.776+.386*i,.201],.134,red,'box')
 side.box(3.278,-4.343,.087,3.957,1.021,.142,ivory)
 label(side,'Schüpbach',3.278,-4.225,.175,3.271,.466,red,ivory)
 label(side,'haushalt-apparate',3.278,-4.603,.175,2.912,.235,iron,ivory)
}

// Die Ladenrampe mit Treppe, die Rundung und der hintere Hallenbau sind
// bereits vorhanden. Die Obergeschosse stehen hinter dem Vordach zurück.
function brocki(model,faces){
 westHouse(model,9017401,faces)
 const get=i=>surface(model,9017401,faces[i])
 const left=get(16),ramp=get(30),tower=get(27),slit=get(25)
 const yellow=0xe0b333,claret=0xb83833
 const a=-662.16,b=-270.19,dx=-677.51-a,dz=-273.74-b,len=Math.hypot(dx,dz)
 // Eigene Wandkante oberhalb der Laderampe. Das untere Vordach endet auf
 // -2.35, die Wand am Traufblech auf +3.90. Der Grundriss umfasst beides.
 const upper=surface(model,9017401,{x:a,z:b,dx:dx/len,dz:dz/len,len,clear:()=>3.65})
 function arch(w,u,y){
   for(let j=0;j<6;j++){
     const xy=t=>[u+.632*Math.cos(t*pi/6),y+.231*Math.sin(t*pi/6),.168]
     wire(w,xy(j),xy(j+1),.092,0xb69768,'box')
   }
 }
 for(let j=0;j<3;j++)for(const h of [.85,4.31,7.52]){
   const u=1.22+2.91*j
   arch(left,u,left.base(u)+h+1.823)
 }
 for(const u of [1.474,4.279,7.113,9.931,12.726,14.637]){
   for(const h of [-1.865,1.234]){
     upper.panes(u,1.069,h,1.738,2,glass)
     upper.box(u,h+1.294,.187,1.076,.054,.068,linen)
     arch(upper,u,h+1.773)
   }
 }
 upper.box(len/2,.788,.065,len,.134,.193,0xc19e69)
 // Hölzerner Austritt am westlichen Eckfenster.
 upper.box(13.992,1.06,.664,3.157,.202,1.456,wood)
 for(const s of [-1,1]){
   wire(upper,[13.994+s*1.237,.078,.085],[13.994+s*1.237,1.08,1.211],.127,wood,'box')
   upper.box(13.994+s*1.473,1.638,.724,.099,.939,1.331,wood,19)
 }
 for(let i=0;i<21;i++)upper.box(12.53+i*.146,1.655,1.341,.128,.981,.088,wood,19)
 upper.box(13.992,2.148,1.341,3.124,.061,.129,ink)
 const top=ramp.base(7)+.876
 // Stufen an der Laderampe, Kniebüge und eine Reihe alter Wagenräder.
 for(const u of [3.18,7.86,12.54,17]){
   for(const side of [-1,1])wire(ramp,[u,top+2.06,3.77],[u+.672*side,top+2.861,3.77],.112,steel,'box')
 }
 wire(ramp,[1.782,top+.883,.593],[1.782,top+.101,2.886],.057,steel)
 for(const [v,h] of [[.593,top+.883],[2.886,top+.101]])ramp.box(1.782,h-.474,v,.063,.974,.063,steel)
 for(const [u,d] of [[5.873,.768],[6.687,.818],[9.584,.917],[13.765,.939]]){
   const y=top+d*.496
   ramp.k.halo(...ramp.p(u,y,3.219),d,d,.767,0x573b29,0,0,yaw(ramp))
   ramp.k.cyl(...ramp.p(u,y,3.219),.153,.154,.153,wood,0,pi/2,yaw(ramp))
   for(let j=0;j<5;j++){
     const x=.433*d*Math.cos(j*pi/5),h=.433*d*Math.sin(j*pi/5)
     wire(ramp,[u-x,y-h,3.219],[u+x,y+h,3.219],.034,wood)
   }
 }
 ramp.box(15.543,top+2.91,4.102,3.619,.916,.151,claret)
 label(ramp,'brocki.ch',15.543,top+2.91,4.195,3.294,.714,white,claret)
 tower.box(1.089,-3.768,.172,2.541,.934,.241,claret)
 label(tower,'brocki.ch',1.089,-3.768,.306,2.409,.666,white,claret)
 const poster=get(21)
 poster.box(.308,-5.314,.137,1.04,1.391,.142,0x4e6c85)
 label(poster,'Brocki',.308,-5.024,.223,.86,.223,white,0x4e6c85)
 for(let j=0;j<3;j++)poster.box(.284,-5.341-j*.127,.218,.543+.085*j,.058,.024,linen)
 slit.box(.438,-3.518,.196,.048,4.188,.058,yellow)
 const x=1.209,y=left.base(x,.578)
 left.box(x,y+.633,.629,.161,1.257,.16,iron)
 left.box(x,y+1.304,.629,.742,.714,.474,0xf7bd32)
 left.box(x,y+1.479,.894,.632,.075,.089,ink)
 left.box(x,y+1.193,.869,.349,.193,.042,ivory)
 left.ground.post(...left.at(x,.629),.267)
}
function yardShed(wall){
 const w=wall(4),side=wall(3)
 function boards(s){
   const n=Math.ceil(s.len/.262),d=s.len/n
   for(let j=0;j<n;j++){
     const u=(j+.5)*d,y=s.base(u)-.411,h=s.f.clear(u,d*.41)-.065
     if(h<y)continue
     s.box(u,(y+h)*.5,.028,d-.012,h-y,.103,[0xb77948,0xb77f54,0xc08a5a,0xb3784b][j%4],19)
   }
 }
 boards(w)
 boards(side)
 for(const u of [2.76,9.36]){
   w.box(u,-5.24,.14,4.438,3.844,.168,0x965939)
   for(let i=0;i<13;i++)w.box(u-1.997+i*.333,-5.263,.235,.314,3.739,.119,0xad7046,19)
   for(const t of [-1,1])w.box(u+1.916*t,-5.176,.336,.089,3.676,.117,0x735138)
   wire(w,[u-1.91,-6.784,.343],[u+1.91,-3.57,.343],.123,0x805233,'box')
 }
 w.door(6.104,1.318,wood)
 w.box(6.12,-3.242,.287,11.929,.16,.262,iron)
 for(const u of [4.279,5.646,8.182])w.panes(u,1.028,-2.633,.756,2)
 w.box(9.387,-4.323,.468,3.739,1.047,.147,ivory)
 label(w,'Schulthess & Co',9.387,-4.16,.568,3.459,.399,iron,ivory)
 label(w,'BAUMATERIALIEN',9.387,-4.568,.568,3.264,.202,iron,ivory)
 for(const u of [2.656,8.203,13.411])side.panes(u,3.322,-3.577,1.027,4)
}

export function house(model,id,faces){
 if(id===9017401){
   brocki(model,faces)
   return true
 }
 if(![1441491,1441490,9017398,1441381,1441431,502116882,502117062].includes(id))return false
 function wall(i){
   const f=faces[i]
   f.pitch=0
   return surface(model,id,f)
 }
 if(id===1441491)whiteHouse(wall)
 if(id===1441490)villa(wall)
 if(id===9017398)engineers(wall)
 if(id===1441381)salon(wall)
 if(id===1441431)balconies(wall)
 if(id===502116882)appliances(wall)
 if(id===502117062)yardShed(wall)
 return true
}

// Niedrige Gartenmauern, aufgelockerte Hecken und die beiden schmalen
// Nadelbäume am Weg zur Haustür. Die Hecken lassen Platz für die Portale.
function garden(model){
 const {kit:k,height,ground,ways}=model
 function hedge(x,z,X,Z,h){
   const l=Math.hypot(X-x,Z-z),s=site(model,x,z,Math.atan2(z-Z,X-x))
   const n=Math.ceil(l/.772),d=l/n
   for(let i=0;i<n;i++){
     const u=(i+.5)*d,v=s.rise(u,0),p=s.xy(u,0)
     if(['walk','road'].includes(ways.cover(...p))||ground.occupied(...p,.244))continue
     s.box(u,v+.091,0,d+.024,.374,.248,ash,37)
     s.box(u,v+.272,0,d+.021,.064,.291,linen,37)
     const b=h*(1+.073*Math.sin(4.41*i))
     k.ell(...s.pt(u,v+.174+b*.447,0),d*1.549,b,.819,i%3===2?0x658037:moss,23)
     k.ell(...s.pt(u-.287*d,v+.248+b*.655,.166),d,b*.719,.588,i%4?0x44642f:0x708642,23)
     s.block(u,0,d,.48)
   }
 }
 hedge(-449.97,-233.818,-445.03,-232.861,.417)
 hedge(-441.843,-232.197,-437.146,-231.295,.632)
 hedge(-475.859,-236.994,-468.386,-235.563,1.483)
 hedge(-475.971,-236.791,-476.64,-232.814,1.316)
 for(const [x,z,h] of [[-445.799,-231.316,4.249],[-441.39,-230.658,3.721]]){
   const y=height(x,z)
   k.cyl(x,y+.811,z,.123,1.797,.123,wood)
   k.ell(x,y+h*.441,z,.884,h*.778,.918,0x364f36,23)
   k.ell(x-.043,y+h*.686,z,.633,h*.62,.609,0x445d3d,23)
   ground.post(x,z,.144)
 }
 // Kurzer Halbrundschirm an der Einmündung zum Nelkenweg.
 const n=site(model,-492.031,-229.066,pi-.138)
 for(let j=0;j<10;j++){
   const t=(j+.5)*pi/10
   n.box(1.167*Math.cos(t),2.324+.639*Math.sin(t),.853,.389,.089,1.758,0x899993,6,0,Math.atan2(-.639*Math.cos(t),1.167*Math.sin(t)))
 }
 for(const u of [-1.186,1.186]){
   const y=n.rise(u,1.598)
   n.box(u,(2.364+y)*.5,1.598,.074,2.394-y,.074,steel)
   ground.post(...n.xy(u,1.598),.062)
 }
}
function crossing(model){
 const {ground,kit:k,height}=model
 // Geöffnete Schranke im schmalen Zwickel neben dem Trottoir. Die
 // Schienen und die Gummiplatten bleiben Teil des bestehenden Übergangs.
 const mast=site(model,-508.178,-243.098,-.181)
 mast.box(0,.086,0,.566,.284,.589,stone,37)
 mast.box(0,.671,0,.439,1.022,.45,0x85877b,6)
 mast.box(0,.888,-.232,.294,.439,.048,ash)
 mast.box(0,1.175,-.079,.256,.261,.594,iron)
 for(let j=0;j<10;j++){
   const t=(j+.5)*.447
   mast.box(0,1.133+t,-.341-.032*t,.101,.455,.124,j%2?white:red,0,-.032)
 }
 k.cyl(...mast.pt(.42,1.743,.151),.09,3.411,.09,steel)
 mast.box(.418,2.77,.127,.184,1.082,.479,iron)
 for(const t of [2.537,2.981]){
   for(const d of [-1,1]){
     k.cyl(...mast.pt(.418+.138*d,t,.127),.267,.143,.267,0x552e2c,0,0,mast.a,pi/2)
     mast.box(.418+.163*d,t+.144,.127,.203,.044,.293,iron)
   }
 }
 mast.block(.136,0,.746,.417)
 const lot=site(model,-524.56,-245.08,-.174)
 for(const [u,t,n,m] of [[-3.56,1.844,2,0],[-.836,1.825,8,1],[2.147,1.101,5,3]]){
   vehicle(model,...lot.xy(u,t),lot.a+pi/2,n,m)
 }
 // Kleine weiss gestrichene Poller mit durchhängender Kette am Kiesplatz.
 let last
 for(const u of [-5.107,-2.29,.527,3.344,6.161]){
   const y=lot.rise(u,-.756),point=lot.pt(u,y+.638,-.756)
   k.cyl(...lot.pt(u,y+.339,-.756),.081,.779,.081,white)
   k.cyl(...lot.pt(u,y+.59,-.756),.088,.103,.088,red)
   if(last){
     const mid=point.map((n,i)=>(last[i]+n)/2-(i===1?.139:0))
     k.wire(...last,...mid,.026,iron)
     k.wire(...mid,...point,.026,iron)
   }
   ground.post(...lot.xy(u,-.756),.062)
   last=point
 }
 for(const [x,z] of [[-549.92,-250.801],[-438.893,-230.777]]){
   const s=site(model,x,z,0),blue=0x396391
   k.cyl(...s.pt(0,.334,0),.192,.756,.192,blue)
   k.cyl(...s.pt(0,.739,0),.217,.094,.217,steel)
   k.cyl(...s.pt(0,.523,0),.137,.373,.137,blue,0,0,0,pi/2)
   ground.post(x,z,.137)
 }
 // Birke an der Ecke. Helle Rinde und dunkle Einschlüsse folgen beiden Stämmen.
 const x=-551.47,z=-250.923,y=height(x,z)
 for(const sign of [-1,1]){
   k.wire(x,y-.191,z,x+.784*sign,y+5.16,z-.09,.211,0xc5c1ad)
   for(let j=1;j<=8;j++)k.cyl(x+j*.086*sign,y+j*.581,z-.01*j,.215,.073,.217,0x7a7b69)
   for(let j=0;j<4;j++)k.ell(x+sign*(.711+j*.327),y+6.973-j*.662,z+1.08*Math.sin(4*j),2.231-j*.199,3.841-j*.465,2.245, j%2?0x71893b:0x5e7737,23)
 }
 ground.post(x,z,.176)
 vehicle(model,-560.09,-248.713,-.162,1,0)
 vehicle(model,-566.482,-249.778,-.162,4,1)
 vehicle(model,-619.936,-259.644,1.32,1,3)
}
function railBarrier(model){
 const {kit:k,height,ground,ways}=model
 // Im schmalen Abstand zwischen Gleis und Strasse bleibt die sichtbare
 // Schiene auf der Feldseite. Lücken am Bahnübergang und am Anschluss.
 const line=[[-513.42,-254.624],[-537.3,-259.153],[-551.54,-261.877],[-578.14,-266.52],
  [-605.2,-271.997],[-624.7,-276.3],[-641.7,-280.967],[-656.4,-285.551],[-668.04,-289.445]]
 let prev
 for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],[A,B]=line[i],n=Math.ceil(Math.hypot(A-a,B-b)/3.49)
   for(let j=prev?1:0;j<=n;j++){
     const x=a+(A-a)*j/n,z=b+(B-b)*j/n,y=height(x,z)
     if(['road','walk','rail'].includes(ways.cover(x,z))||ground.occupied(x,z,.079)){
       prev=null
       continue
     }
     k.box(x,y+.303,z,.108,.769,.109,steel)
     ground.post(x,z,.059)
     if(prev){
       const [u,v,h]=prev
       for(const t of [.505,.614])k.wire(u,h+t,v,x,y+t,z,.119,t>.57?0xb6bab4:steel,'box',6)
     }
     prev=[x,z,y]
   }
 }
}
function supplies(model){
 // Die Paletten auf der Nordseite bestehen bereits. Davor und dahinter
 // stehen durchbrochene Schachtringe und gebundene Rohrpakete.
 const {kit:k}=model,s=site(model,-710.34,-282.84,pi-.145)
 function ring(u,v,d,h,n){
   const b=s.rise(u,v),r=(d-.164)/2
   for(let j=0;j<14;j++){
     const theta=j*2*pi/14
     k.box(...s.pt(u+r*Math.sin(theta),b+n*h/2-.025,v+r*Math.cos(theta)),.449*d*.5+.009,n*h+.064,.159,ash,37,0,s.a+theta)
   }
   for(let i=1;i<n;i++)k.halo(...s.pt(u,b+i*h,v),d*1.075,d*1.075,.763,stone,0,pi/2)
   s.block(u,v,d*.903,d*.903)
 }
 ring(1.228,-2.389,1.391,.677,3)
 ring(2.923,-2.211,1.578,.638,2)
 ring(4.579,-2.428,1.245,.552,2)
 ring(2.033,-.692,1.039,.513,1)
 ring(3.553,-.631,1.379,.77,2)
 for(const [u,v,n,col] of [[-5.147,.049,5,0xca582c],[-1.19,.06,3,0xce6338],[-7.022,2.214,4,0x888d8a]]){
   const y=s.rise(u,v)
   for(const t of [-1.032,1.032]){
     s.box(u+t,y+.054,v,.213,.197,1.369,wood)
     s.box(u+t,y+.163,v,.105,.073,1.381,iron)
   }
   for(let i=0;i<n;i++)for(let j=0;j<5;j++){
     const h=y+.321+i*.245,z=v+(j-2)*.245
     k.cyl(...s.pt(u,h,z),.243,3.648,.243,col,0,0,s.a,pi/2)
     for(const side of [-1,1])k.cyl(...s.pt(u+side*1.825,h,z),.185,.017,.185,ink,0,0,s.a,pi/2)
   }
   for(const t of [-1.263,1.263]){
     for(const q of [-.61,.61])s.box(u+t,y+.194+n*.1225,v+q,.048,n*.245,.043,iron)
     s.box(u+t,y+.2+n*.245,v,.048,.044,1.256,iron)
   }
   s.block(u,v,3.649,1.28)
 }
}
export function life(model){
 garden(model)
 crossing(model)
 railBarrier(model)
 supplies(model)
}

// Die Parkwinkel folgen der privaten Vorfahrt. Der Pfeil sitzt vollständig
// in der Zufahrt zwischen Ladentreppe und Rundbau, hinter der Gehwegkante.
export function paint({stroke,path,text,arrow,gelb}){
 text('STOP',[-541.096,-248.983],[-540.621,-251.645],1.392,undefined,1.191)
 stroke([-542.338,-251.168],[-539.646,-250.672],.329)
 arrow([-645.68,-271.16],[-646.924,-266.043])
 const at=(u,v)=>[-569.43+.987*u-.161*v,-251.325+.161*u+.987*v]
 for(let i=0;i<3;i++)for(const s of [-1,1]){
   const u=i*6.114
   if(i<2)path([at(u+.564,s*1.084),at(u,s*1.084),at(u,s*.653)],.093,gelb)
   if(i>0)path([at(u-.564,s*1.084),at(u,s*1.084),at(u,s*.653)],.093,gelb)
 }
}
