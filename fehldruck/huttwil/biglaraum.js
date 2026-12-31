import {deckenplatte} from './treppenhaus.js'

// Industriestrasse 7. Feinblech, Stahlrohr und Holz, Schul- und
// Büromöbel nach https://bigla.ch/arbeitsort/ und https://bigla.ch/bigla/.
// Die Raumfolge samt Musteratelier ist ein Entwurf für den Rundgang.
const rot=0xac3634,bordeaux=0x7e2c2b,creme=0xf7f4e7,glas=0xabc6cd,licht=0xfffce0
const lack=0xdeddd4,schwarz=0x212934,metall=0x606e71,zink=0xaebec0,senf=0xe9ab28
const rost=0xc9693c,petrol=0x206765,mint=0x77aaa1,blau=0x285e88,leder=0x884d37
const buche=0xe2b47a,nuss=0x805138,esche=0xf0d29e,grau=0xb4b5b0
const muster=[petrol,rot,senf,blau,rost,mint,bordeaux,0x526643]
const holz=[buche,0xd5a163,esche,0xa06743,nuss,0xcb9260]
const paar=[-1,1],pi=Math.PI,q=pi/2

function lichtband(r,x,d,y,w){
 const {box}=r
 box(x,y,d,w,.099,.35,metall)
 for(const s of paar)box(x,y-.062,d+s*.082,w-.12,.04,.093,licht,12)
}
function feld(r,x,d,a,w,y,h,n){
 const c=Math.cos(a),s=Math.sin(a)
 function teil(u,v,Y,W,H,T,f){
   r.box(x+c*u-s*v,Y,d+s*u+c*v,W,H,T,f,0,a)
 }
 teil(0,0,y,w,h,.07,metall)
 for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5)
   teil(u,-.036,y,w/n-.07,h-.095,.039,i%3===1?0x94b4bd:glas)
   if(i%4===0)teil(u,-.056,y-h*.313,w/n-.14,.045,.024,0x74939c)
 }
 teil(0,-.073,y+.201*h,w,.056,.043,lack)
 teil(0,-.074,y-.5*h,w+.12,.087,.17,zink)
}
function rolltor(r,x,d,s){
 const {box,block}=r
 box(x,2.145,d+s*.057,4.85,4.29,.114,schwarz)
 for(let i=0;i<10;i++)box(x,.213+.421*i,d+s*.138,4.718,.404,.094,metall)
 for(const a of paar){
   box(x+2.48*a,2.11,d+s*.105,.177,4.22,.21,zink)
   for(let j=0;j<2;j++)box(x+a*(.572+1.14*j),1.901,d+s*.192,.986,.287,.042,glas)
   r.cyl(x+2.48*a,.444,d+s*.491,.195,.888,.195,senf)
   for(const y of [.29,.554])r.cyl(x+2.48*a,y,d+s*.491,.199,.096,.199,schwarz)
   block(x+2.48*a,d+s*.344,.217,.654)
 }
 box(x,4.299,d+s*.196,5.214,.249,.337,zink)
 box(x,4.238,d+s*.377,2.659,.069,.093,senf)
}
function traeger(r,x,d,w){
 const {box}=r
 box(x,4.924,d,w,.52,.097,metall)
 for(const y of [4.648,5.187])box(x,y,d,w,.068,.324,zink)
}
function konstruktion(r){
 const {box,block}=r
 for(const z of [1.21,9.91,18.92,28.36,37.71,47.35,56.46,65.94,74.58]){
   const l=z<37.5?-70.58:-40.21
   if(z>5&&z<20){
     traeger(r,-39.79,z,61.58)
     traeger(r,33.01,z,48.02)
   }else traeger(r,(l+57.02)*.5,z,57.02-l)
   for(let x=l<-45?-65:-35;x<55;x+=10){
     if(z>5&&z<20&&Math.abs(x)<9)continue
     const d=z<74?z+2.4:z-2.2
     lichtband(r,x,d,4.57,6.93)
     for(const s of paar)box(x+s*2.9,4.937,d,.056,.646,.046,zink)
   }
 }
 for(let i=-6;i<=5;i++){
   const x=i*10
   if(x===0)continue
   const t=i<=-4?37.41:75.41
   box(x,5.123,t*.5,.229,.211,t-.58,grau)
   for(const d of [18.92,37.71,56.46]){
     if(d>t)continue
     box(x,2.409,d,.288,4.818,.312,metall)
     for(const s of paar)box(x+s*.147,2.41,d,.046,4.82,.447,zink)
     box(x,.387,d,.457,.774,.518,senf)
     box(x,.49,d,.462,.161,.523,schwarz)
     block(x,d,.462,.523)
   }
 }
 // Die drei Tore treffen die Teilung der Fassade in werkhallen.js.
 for(let i=0;i<14;i++){
   const x=(i+.5)*128.46/14-71.09
   if(i%4===2)rolltor(r,x,.26,1)
   else if(Math.abs(x)>6)feld(r,x,.328,pi,7.9,3.411,1.385,5)
 }
 for(let i=0;i<15;i++)feld(r,-90.6+10.15*i,75.35,0,8.12,3.51,1.429,5)
 for(let i=0;i<8;i++){
   feld(r,56.95,4.75+9.4*i,-q,7.881,3.526,1.57,5)
   if(i<4)feld(r,-70.51,4.75+9.34*i,q,7.762,3.526,1.57,5)
 }
 for(const x of [-90,-80,-70,-60,-50]){
   traeger(r,x,70.74,10)
   lichtband(r,x,68.78,4.441,5.86)
   for(const a of paar)box(x+a*2.52,4.843,68.78,.057,.827,.054,zink)
   if(x<-50){
     traeger(r,x,61.21,10)
     lichtband(r,x,63.14,4.441,5.86)
     for(const a of paar)box(x+a*2.52,4.843,63.14,.057,.827,.054,zink)
   }
 }
}

function sitz(r,x,d,s,f,gestell=metall){
 const {box,wire}=r
 for(const i of paar){
   const u=x+.195*i
   wire(u,.047,d-.17*s,u,.418,d-.147*s,.026,gestell)
   wire(u,.047,d+.197*s,u,.419,d+.15*s,.027,gestell)
   wire(u,.041,d-.18*s,u,.041,d+.207*s,.029,gestell)
   wire(u,.416,d+.157*s,u,.802,d+.235*s,.025,gestell)
   box(u,.404,d,.033,.039,.38,gestell)
   for(const k of paar)box(u,.018,d+k*.143,.042,.036,.065,schwarz)
 }
 box(x,.441,d,.439,.056,.433,f)
 box(x,.472,d-.192*s,.418,.036,.061,f,0,0,-s*.183)
 box(x,.741,d+.226*s,.436,.22,.046,f,0,0,-s*.175)
}
function pult(r,x,d,w,t,platte,rohr,h=.751){
 const {box}=r
 for(const s of paar){
   const u=x+s*(w*.5-.113)
   box(u,.055,d,.074,.065,t-.073,rohr)
   for(const k of paar)box(u,.019,d+k*(t/2-.118),.082,.038,.088,schwarz)
   box(u,h*.3,d,.096,h*.53,.105,rohr)
   box(u,h*.703,d,.081,h*.484,.084,zink)
   box(u,h-.063,d,.113,.074,t-.102,rohr)
 }
 box(x,h-.15,d+.148,w-.225,.104,.061,rohr)
 box(x,h-.018,d,w,.036,t,platte,19)
}
function leuchte(r,x,d,s){
 const {cyl}=r
 cyl(x,s-.018,d,.105,.036,.105,metall)
 cyl(x,s-.287,d,.016,.555,.016,schwarz)
 cyl(x,s-.583,d,.312,.133,.312,rot)
 cyl(x,s-.649,d,.286,.026,.286,licht,12)
}
function prospekte(r,x,y,d){
 for(let i=0;i<4;i++)r.box(x,y+.017+i*.034,d,.287,.034,.396,i===3?petrol:creme,0,i*.05-.125)
 r.flatSign('bigla',x,y+.141,d-.121,.188,.074,creme,petrol)
}
function korpus(r,x,d,f){
 const {box,cyl}=r
 for(const s of paar)for(const k of paar)cyl(x+s*.18,.05,d+.219*k,.094,.067,.094,schwarz,0,0,0,q)
 box(x,.356,d,.454,.538,.608,f)
 box(x,.623,d,.464,.046,.615,f)
 for(let i=0;i<3;i++){
   const y=.19+i*.17
   box(x,y,d-.304,.41,.156,.027,lack)
   box(x,y+.053,d-.334,.36,.023,.044,f)
 }
}
function pflanze(r,x,d){
 const {cyl,wire}=r
 cyl(x,.24,d,.491,.48,.491,lack)
 cyl(x,.473,d,.439,.028,.439,nuss)
 for(let i=0;i<11;i++){
   const a=i*2.4,h=.74+.31*Math.sin(i)
   const p=Math.cos(a)*.26,z=Math.sin(a)*.26
   wire(x,.486,d,x+p,h+.311,d+z,.028,0x63703e)
   r.ell(x+p,h+.274,d+z,.184,.479,.077,[0x426b44,0x6d9146,0x325143][i%3],0,a,.675)
 }
 r.block(x,d,.49,.49)
}
function empfang(r){
 const {box,block,sign}=r
 const o=r.stock[0]
 deckenplatte(box,o.l,o.r,o.v,o.t,2.621,.102,lack,o.stiege)
 for(const s of paar){
   box(s*8.493,2.763,12.09,.183,.342,12.103,bordeaux)
   box(0,2.763,s>0?18.072:6.107,16.904,.342,.184,bordeaux)
   for(const z of [6.26,12.059,17.883]){
     if(s<0&&z>17)continue
     box(s*8.292,1.285,z,.193,2.57,.217,bordeaux)
     block(s*8.292,z,.202,.218)
   }
   for(const x of [-5.654,.002,5.654]){
     if(x<0&&s>0)continue
     feld(r,x,s>0?18.176:5.998,s>0?pi:0,5.32,4.047,1.722,4)
   }
   for(const z of [9.1,15.106]){
     if(z>12&&s<0)continue
     feld(r,s*8.63,z,s*q,5.22,4.047,1.722,4)
   }
   for(const d of [9.34,14.63]){
     if(d>12&&s<0)continue
     lichtband(r,s*5.431,d,2.492,3.105)
   }
 }
 // Offene Anmeldung mit Lamellen, Wegweisern und Stühlen zum Probesitzen.
 box(1.1,1.286,10.713,5.399,2.572,.184,rot)
 block(1.1,10.713,5.423,.352)
 for(let i=0;i<19;i++)box(-1.465+i*.099,1.28,10.577,.048,2.564,.112,buche,19)
 sign('bigla',2.117,1.792,10.579,2.512,.798,creme,rot)
 sign('STAHL    /    HOLZ',1.103,1.531,10.848,3.31,.356,creme,rot,pi)
 for(const x of [-.191,.989,2.169])leuchte(r,x,8.163,2.566)
 block(.931,8.161,4.156,1.095)
 box(.931,.529,8.161,3.954,1.058,.934,creme)
 box(.931,.11,8.161,4.017,.22,.968,metall)
 box(.931,1.091,8.161,4.153,.066,1.094,buche,19)
 box(.926,.542,7.605,2.692,.363,.057,rot)
 sign('WERK   HUTTWIL',.926,.542,7.537,2.238,.192,creme,rot)
 for(let j=0;j<4;j++)box(-.553+j*.958,.672,7.671,.911,.746,.069,0xddd9c9)
 prospekte(r,2.365,1.124,8.017)
 box(-.123,1.223,8.449,.228,.203,.088,metall)
 box(-.123,1.437,8.423,.627,.385,.085,schwarz)
 box(-.123,1.439,8.374,.169,.054,.018,metall)
 pflanze(r,4.392,9.295)
 for(const [s,name] of [[-1,'FEINBLECH'],[1,'HOLZWERK']]){
   const x=5.755*s
   sign(name,x,2.804,6.003,3.244,.279,creme,bordeaux)
   for(let i=0;i<3;i++)sitz(r,x+i*.674-.674,2.06,-1,muster[i+(s>0?3:0)])
   block(x,2.038,1.919,.596)
   box(x,.009,2.321,3.735,.018,1.912,s>0?petrol:bordeaux,64)
   leuchte(r,x,2.136,5.256)
 }
 sign('↑   MUSTERATELIER',-6.61,2.333,12.365,2.882,.26,creme,bordeaux)
 for(const s of paar){
   const x=8.266*s
   box(x,1.203,9.151,.081,2.411,5.449,glas,8)
   for(const d of [7.731,9.151,10.571])box(x,1.28,d,.08,2.56,.054,zink)
   block(x,9.138,.138,5.619)
 }
}

function terminal(r,x,d,c){
 const {box,cyl}=r
 box(x,.879,d,.729,1.758,.431,c)
 box(x,1.377,d-.227,.671,.601,.144,schwarz)
 box(x,1.377,d-.304,.554,.457,.023,0x56828c)
 for(let i=0;i<3;i++)box(x-.05*i,1.5-.11*i,d-.322,.416-.089*i,.041,.022,0x9ec9bf)
 for(const s of paar)cyl(x+.161*s,.967,d-.223,.127,.072,.127,s<0?rot:senf,0,0,q)
 for(let i=0;i<4;i++)box(x,.233+i*.057,d-.217,.492,.026,.025,metall)
}
function rollen(r,x,d,w,t){
 const {box,cyl}=r
 r.block(x,d,w,t)
 for(const s of paar){
   const v=d+s*(t*.5-.055)
   for(const i of [-1,0,1])box(x+i*(w*.5-.178),.417,v,.115,.834,.11,metall)
   box(x,.769,v,w,.165,.112,petrol)
 }
 const n=Math.ceil(w/.309)
 for(let i=0;i<n;i++)cyl(x+w*((i+.5)/n-.5),.806,d,.16,t-.256,.16,zink,0,0,q)
}
function platten(r,x,d,w,n,i){
 const {box}=r
 const h=.124+n*.074,c=holz[i%6]
 for(const s of paar){
   box(x+s*w*.337,.062,d,.144,.124,1.991,nuss,19)
   for(const z of paar)box(x+s*w*.326,h*.5,d+z,.058,h,.021,petrol)
   box(x+s*w*.326,h+.008,d,.058,.016,2.021,petrol)
 }
 for(let j=0;j<n;j++)box(x+.019*(j%2),.161+j*.074,d,w,.069,1.988,j===n-1?c:buche,19)
 r.block(x,d,w+.022,2.023)
}
function fraese(r,x,d,f,s){
 const {box,cyl,wire}=r
 r.block(x,d,8.19,3.682)
 box(x,.461,d,8.119,.922,3.287,lack)
 for(let i=0;i<11;i++)box(x-3.723+.746*i,.989,d,.34,.149,2.761,metall)
 box(x,.238,d-1.645,7.972,.317,.06,f)
 box(x+.12,1.099,d,6.924,.084,2.23,buche,19)
 for(const i of paar){
   box(x,1.023,d+i*1.526,8.159,.168,.174,zink)
   box(x+s,1.771,d+i*1.487,1.414,1.46,.428,f)
   for(const j of paar)box(x+s+.577*j,1.582,d+i*1.695,.076,.831,.072,zink)
   for(let j=0;j<6;j++)box(x+s,1.482+.117*j,d+i*1.695,.848,.052,.042,schwarz)
 }
 box(x+s,2.487,d,1.714,.721,3.61,f)
 box(x+s,2.873,d,1.729,.102,3.649,senf)
 r.sign('HOLZ   /   CNC',x+s,2.498,d-1.849,1.408,.23,creme,f)
 box(x+s-.2,1.984,d+.25,1.03,.591,1.009,metall)
 cyl(x+s-.2,1.505,d+.25,.58,.42,.58,zink)
 cyl(x+s-.2,1.236,d+.25,.06,.161,.06,schwarz)
 terminal(r,x+3.544,d-1.81,f)
 r.block(x+3.544,d-1.934,.74,.543)
 wire(x+s,2.92,d,x+s,4.27,d,.481,zink)
 wire(x+s,4.27,d,x+s,4.27,17.097,.481,zink)
 for(let i=0;i<7;i++)cyl(x+s,3.004+.179*i,d,.53,.041,.53,metall)
}
function bekanten(r,x,d,c){
 const {box,cyl}=r
 rollen(r,x-5.567,d,4.362,2.121)
 rollen(r,x+5.567,d,4.362,2.121)
 r.block(x,d,6.792,2.677)
 box(x,.438,d,6.763,.876,2.46,metall)
 box(x,1.748,d+.497,6.618,1.752,1.29,lack)
 box(x,2.485,d-.296,6.712,.307,2.01,c)
 for(let j=-3;j<=3;j++){
   box(x+j*.904,1.912,d-1.121,.878,.857,.112,c)
   box(x+j*.904,1.928,d-1.185,.738,.656,.051,0x48646b)
   box(x+j*.904,1.476,d-.42,.127,1.067,.196,metall)
   cyl(x+j*.904,1.151,d-.42,.441,.262,.441,zink)
 }
 for(const s of paar){
   box(x+5.113*s,.929,d-.226,3.563,.076,1.176,esche,19)
   cyl(x+.93*s,2.759,d,.998,.206,.998,s<0?buche:creme)
   cyl(x+.93*s,2.884,d,.32,.227,.32,metall)
 }
 terminal(r,x+2.947,d-1.293,c)
 r.block(x+2.947,d-1.401,.772,.511)
}
function holzwerk(r){
 const {box,cyl,wire}=r
 for(const x of [21,32])fraese(r,x,10.89,x===21?petrol:blau,x===21?-1.3:.81)
 wire(19.7,4.27,17.097,54.41,4.27,17.097,.58,zink)
 for(const x of [38.5,44.994,51.8]){
   for(const [j,d] of [3.597,8.536,13.587].entries()){
     const n=j+Math.floor(x)
     platten(r,x,d,4.227+.396*(n%3),6+(n*3)%17,n)
   }
 }
 for(const x of [52.75,54.49]){
   cyl(x,2.285,17.097,1.633,3.841,1.633,zink)
   cyl(x,.269,17.097,1.113,.538,1.113,metall)
   cyl(x,4.112,17.097,1.721,.225,1.721,petrol)
   for(const y of [.653,1.699,3.659])cyl(x,y,17.097,1.671,.071,1.671,metall)
   r.block(x,17.097,1.66,1.66)
 }
 for(const x of [23.51,43.617]){
   bekanten(r,x,25.04,x<26?blau:petrol)
   for(let i=0;i<3;i++)platten(r,x-6.193+i*5.913,31.262,4.283,4+(i*5)%11,Math.ceil(x)+i)
 }
 for(const s of paar){
   box(34+s*19.972,.009,9.637,.104,.018,13.181,senf)
   box(34+s*19.972,.009,27.099,.104,.018,12.914,senf)
 }
}

function rohrstapel(r,x,d,n,c){
 const {box,cyl}=r
 r.block(x,d,6.19,1.453)
 for(const s of paar){
   box(x+2.136*s,.126,d,.15,.252,1.453,metall)
   for(const v of paar)box(x+2.136*s,.93,d+v*.681,.128,1.86,.104,blau)
 }
 for(let j=0;j<n;j++){
   const z=d+.201*(j%2)-.45
   for(let i=0;i<3;i++){
     const y=.395+j*.295,p=z+i*.348
     cyl(x,y,p,.313,6.181,.313,i===2?zink:c,0,0,0,q)
     for(const a of paar)cyl(x+a*3.092,y,p,.249,.014,.249,schwarz,0,0,0,q)
   }
 }
}
function kantbank(r,x,d,c){
 const {box,cyl}=r
 r.block(x,d,5.968,3.44)
 for(const s of paar){
   box(x+2.54*s,1.843,d,.77,3.686,2.998,c)
   box(x+2.54*s,1.92,d-1.534,.543,3.56,.101,lack)
   cyl(x+2.54*s,3.829,d,.551,.53,.551,metall)
   box(x+1.44*s,.557,d-1.387,.197,1.114,.571,metall)
   box(x+1.44*s,1.089,d-1.117,.329,.115,1.097,zink)
 }
 box(x,3.069,d-.164,5.975,1.054,2.814,c)
 r.sign('FEINBLECH',x,3.06,d-1.62,2.991,.371,creme,c)
 box(x,.494,d-.28,4.664,.988,1.874,lack)
 box(x,1.117,d-.7,4.326,.225,.236,schwarz)
 box(x,1.259,d-.896,3.114,.057,1.184,zink)
 box(x,1.481,d-.331,3.114,.474,.047,zink)
 box(x,2.302,d-.801,4.54,.822,.698,lack)
 box(x,1.907,d-.773,4.323,.16,.51,senf)
 for(let i=0;i<21;i++)box(x+(.198*(i-10)),1.706,d-.789,.183,.251,.224,metall)
 terminal(r,x+2.526,d-1.865,c)
 r.block(x+2.526,d-1.972,.746,.495)
}
function stapelblech(r,x,d,n){
 for(const s of paar)r.box(x+s*1.916,.081,d,.286,.162,2.611,nuss)
 for(let j=0;j<n;j++)r.box(x,.214+j*.11,d,5.338,.103,2.514,j%3?zink:grau)
 r.block(x,d,5.337,2.611)
}
function beschichtung(r){
 const {box,wire}=r
 // Hängebahn mit unterschiedlichen, frisch lackierten Tischgestellen.
 const d=26.29
 box(-40.06,4.04,d,51.534,.198,.264,schwarz)
 box(-40.06,3.879,d,51.535,.093,.407,zink)
 for(let x=-63;x<=-15;x+=4)box(x,4.723,d,.094,1.074,.099,metall)
 for(const x of [-53,-25]){
   r.block(x,d,7,4.131)
   box(x,2.047,d,6.932,4.094,4.119,lack)
   for(const s of paar){
     box(x+s*3.482,1.844,d,.071,3.688,2.963,metall)
     for(let i=0;i<8;i++)box(x+s*3.531,1.845,d+(i-3.5)*.348,.052,3.689,.339,0x485559)
   }
   box(x,3.538,d-2.074,6.939,.891,.133,bordeaux)
   r.sign(x<-35?'GRUNDIERUNG':'LACK',x,3.561,d-2.189,4.381,.452,creme,bordeaux)
   for(let i=-2;i<=2;i++){
     box(x+i*1.319,1.609,d-2.104,1.281,2.819,.116,grau)
     box(x+i*1.319,1.767,d-2.164,.966,1.186,.116,0x673931)
     box(x+i*1.319,2.231,d-2.225,.885,.06,.044,rost)
   }
 }
 for(let i=0;i<25;i++){
   const x=-64.064+i*2.019
   if(Math.abs(x+53)<4.45||Math.abs(x+25)<4.45)continue
   const c=x<-53?zink:muster[(i+2)%muster.length]
   box(x,3.79,d,.214,.164,.38,senf)
   wire(x,3.756,d,x,3.219,d,.032,metall)
   for(const s of paar){
     const u=x+s*.752
     wire(x,3.29,d,u,2.739,d,.027,metall)
     box(u,2.409,d,.081,.757,.069,c)
     box(u,2.025,d,.099,.07,.854,c)
     box(u,2.776,d,.067,.05,.718,c)
   }
   box(x,2.634,d,1.531,.121,.071,c)
 }
 for(const s of paar){
   const v=d+s*2.387
   box(-40.06,.007,v,51.536,.014,.102,senf)
   box(-40.06,.936,v,51.536,.084,.079,senf)
   box(-40.06,.447,v,51.536,.069,.069,metall)
   for(let i=0;i<=17;i++)box(-65.805+i*3.031,.51,v,.085,1.02,.087,metall)
 }
 // Der ganze Zaun schliesst die beidseitigen Führungen ein.
 r.block(-40.06,d,51.536,4.854)
 for(const s of paar)for(const y of [.447,.936])box(-40.06+s*25.749,y,d,.079,.079,4.779,senf)
}
function metallwerk(r){
 for(let i=0;i<3;i++){
   const x=-62.23+i*15.58
   kantbank(r,x,12.346,i===1?blau:petrol)
   stapelblech(r,x,4.316,3+i*4)
   for(let j=0;j<2;j++)rohrstapel(r,x+7.527,5.984+j*7.557,2+(i+j)%3,i?grau:metall)
 }
 rollen(r,-15.608,6.147,7.975,2.568)
 for(let i=0;i<7;i++)r.cyl(-15.149,.97,5.572+.219*i,.193,6.121,.193,zink,0,0,0,q)
 kantbank(r,-16.42,14.266,rot)
 beschichtung(r)
 for(let j=0;j<5;j++)stapelblech(r,-60.137+9.265*j,33.08,2+(j*4)%11)
}

function montage(r,x,d,i){
 const {box,block,cyl}=r
 const c=muster[i%muster.length],f=holz[i%holz.length]
 rollen(r,x,d,9.14,1.978)
 // Auf dem Band sind die Teile bewusst in verschiedenen Bauzuständen.
 for(let j=0;j<3;j++){
   const u=x-2.847+2.85*j
   box(u,.929,d,2.131,.083,.983,f,19)
   if(j===0)continue
   box(u,1.119,d,1.789,.113,.108,c)
   for(const s of paar){
     box(u+s*.866,1.28,d,.112,.652,.136,c)
     if(j===1)continue
     box(u+s*.866,1.644,d,.152,.092,.916,c)
     for(const v of paar)box(u+s*.866,1.712,d+v*.383,.085,.054,.08,schwarz)
   }
 }
 for(const u of [x-3.512,x+3.512]){
   box(u,1.801,d+.961,.122,3.602,.136,zink)
   for(const s of paar){
     box(u+s*.371,1.397,d+.847,.692,.461,.52,c)
     box(u+s*.371,1.426,d+.58,.449,.141,.029,creme)
     for(let j=0;j<3;j++)cyl(u+s*.371-.155+j*.146,1.585,d+.843,.098,.26,.098,zink)
   }
 }
 box(x,3.583,d+.963,7.158,.112,.178,metall)
 lichtband(r,x,d+.747,3.434,5.261)
 for(const s of paar){
   const u=x+1.38*s
   r.wire(u,3.611,d+.927,u,2.847,d+.277,.051,schwarz)
   cyl(u,2.839,d+.277,.217,.224,.217,senf)
   cyl(u,2.543,d+.277,.068,.387,.068,metall)
   box(u+.118,2.731,d+.287,.197,.072,.121,schwarz)
 }
 // Ein Transportwagen für die fertigen Gestelle.
 const v=x+6.189
 block(v,d,2.329,1.509)
 for(const s of paar)for(const u of paar)cyl(v+s*.933,.127,d+u*.597,.246,.131,.246,schwarz,0,0,0,q)
 box(v,.312,d,2.326,.176,1.509,petrol)
 for(const s of paar){
   box(v+s*1.071,.9,d,.112,1.135,.116,metall)
   for(let j=0;j<3;j++)box(v+s*.988,.593+j*.357,d,.192,.135,1.358,c)
 }
 for(let j=0;j<3;j++)box(v,.593+j*.357,d,1.818,.138,.123,c)
}
function packtisch(r,x,d,i){
 const {box,block,cyl}=r
 block(x,d,8.178,2.003)
 pult(r,x,d,8.174,2.004,buche,metall,.938)
 for(let j=0;j<3;j++){
   const a=x-2.452+j*2.45
   const n=(i+j)%4
   if(n===0){
     for(let k=0;k<4;k++)box(a,.993+.108*k,d,2.201,.104,1.149,holz[(i+k)%6],19)
   }else if(n===1){
     for(const s of paar){
       box(a+s*.949,1.343,d,.13,.802,.176,lack)
       box(a+s*.949,1.681,d,.153,.126,1.12,lack)
     }
     box(a,1.047,d,1.888,.143,.137,lack)
   }else {
     box(a,1.21,d,2.198,.546,1.167,0xb99867)
     for(const s of paar){
       box(a+s*.732,1.212,d,.056,.557,1.179,0x376453)
       if(n===3)box(a+s*1.091,1.736,d,.049,.465,1.137,0xd0ad77,0,0,0,-s*.25)
     }
     box(a,1.26,d-.59,.432,.228,.012,creme)
   }
 }
 for(const s of paar){
   const v=x+s*3.877
   box(v,1.595,d+.518,.066,1.317,.093,metall)
   cyl(v,2.18,d,.604,1.521,.604,creme,0,0,q)
   cyl(v,2.18,d,.119,1.733,.119,nuss,0,0,q)
 }
}
function lager(r,x,d,n){
 const {box,block}=r
 const w=8.81,t=2.879
 block(x,d,w,t)
 for(const s of paar){
   const v=d+s*1.388
   for(const u of [x-4.348,x,x+4.348])box(u,2.092,v,.115,4.184,.114,blau)
   for(let i=0;i<3;i++)box(x,.294+i*1.363,v,w,.154,.123,rost)
   for(let j=0;j<3;j++)r.wire(x+4.348*s,.201+j*1.28,d-1.269,x+4.348*s,1.47+j*1.28,d+1.269,.041,zink,'box')
 }
 for(let i=0;i<3;i++){
   const y=.37+i*1.363
   box(x,y,d,w,.067,2.788,metall)
   for(const s of paar){
     const u=x+2.179*s,k=(i*8+n*5+s+13)%7
     if(k===1&&i!==0)continue
     box(u,y+.107,d,3.99,.162,2.464,buche,19)
     if(k>3){
       for(let j=0;j<4;j++)box(u,y+.273+j*.176,d,3.917,.167,2.271,holz[(n+i+j)%6],19)
     }else{
       const h=.481+k*.157
       for(const a of paar){
         box(u+a*.975,y+.188+h/2,d,1.904,h,2.195,n%3?0xb58f62:0xcba877)
         box(u+a*.975,y+.188+h/2,d,.096,h+.021,2.211,bordeaux)
         box(u+a*.975-.292,y+.166+h*.68,d-1.102,.316,.147,.018,creme)
       }
     }
   }
 }
}
function stapler(r,x,d){
 const {box,block,cyl,wire}=r
 block(x,d-.149,2.433,5.419)
 for(const s of paar){
   for(const z of [-.667,1.704]){
     cyl(x+s*.974,.479,d+z,.941,.397,.941,schwarz,0,0,0,q)
     cyl(x+s*1.164,.479,d+z,.512,.093,.512,zink,0,0,0,q)
     cyl(x+s*1.227,.479,d+z,.197,.084,.197,senf,0,0,0,q)
   }
   for(const z of [-.757,1.138])box(x+s*.891,1.921,d+z,.114,1.991,.129,schwarz)
   box(x+s*.663,1.71,d-1.489,.174,3.342,.228,schwarz)
   box(x+s*.663,1.41,d-1.651,.102,2.619,.113,zink)
   box(x+s*.663,.13,d-2.275,.218,.126,1.155,metall)
   box(x+s*.663,.567,d-1.748,.218,1.014,.134,metall)
   box(x+s*.762,1.173,d+2.437,.314,.143,.162,rot)
   box(x+s*.762,1.316,d+2.437,.314,.143,.162,creme)
   box(x+s*.898,2.68,d-.85,.25,.184,.216,schwarz)
   box(x+s*.898,2.68,d-.964,.192,.132,.028,licht,12)
   cyl(x+s*.39,1.269,d-1.253,.125,1.687,.125,metall)
   cyl(x+s*.39,2.601,d-1.253,.091,1.033,.091,zink)
   box(x+s*1.051,.812,d+.493,.063,.288,.954,schwarz)
   for(let i=0;i<5;i++)box(x+s*1.085,.812,d+.198+i*.145,.035,.213,.025,metall)
 }
 for(let i=-3;i<=3;i++)box(x+i*.165,.703,d+2.476,.075,.466,.034,schwarz)
 box(x,.689,d+.591,2.063,.781,3.751,senf)
 box(x,1.243,d+1.731,1.941,.524,1.402,rot)
 box(x,1.251,d+.67,.82,.339,.822,schwarz)
 box(x,1.606,d+1.068,.824,.888,.143,schwarz,0,0,-.17)
 wire(x,1.064,d-.591,x,1.623,d-.317,.092,metall)
 r.halo(x,1.623,d-.317,.564,.564,.524,schwarz,0,0,1.11)
 box(x,2.89,d+.234,2.021,.134,2.239,schwarz)
 cyl(x+.598,3.074,d+.631,.197,.248,.197,senf)
 for(const y of [.758,1.178,3.21])box(x,y,d-1.482,1.564,.122,.177,metall)
 box(x,1.074,d-1.676,1.757,.203,.14,senf)
}
function versand(r){
 const {box,sign}=r
 for(let i=0;i<6;i++){
   const x=-34.91+i*15.876
   montage(r,x,42.61,i)
   packtisch(r,x+1.041,51.974,i)
 }
 for(let i=0;i<8;i++){
   const x=-34.46+i*12.084
   if(i!==2&&i!==5)lager(r,x,61.181,i)
   if(i===2||i===5){
     for(let j=0;j<3;j++)platten(r,x+.53*(j%2),58.83+j*3.191,4.962,3+j*3,i+j)
   }
   if(i!==4)lager(r,x,71.339,i+1)
 }
 stapler(r,13.538,72.017)
 for(const [i,x] of [-89.996,-79.394,-68.792,-58.19].entries()){
   if(i!==2)lager(r,x,59.851,i+2)
   lager(r,x,72.413,i+3)
   if(i!==2)rohrstapel(r,x,64.072,3+i%2,zink)
 }
 stapler(r,-68.473,64.36)
 rolltor(r,-68.702,56.722,1)
 for(const x of [-32,0,33]){
   for(const d of [38.314,54.763]){
     const c=d<40?petrol:bordeaux
     box(x,3.88,d,5.143,.839,.177,c)
     for(const s of paar)box(x+2.198*s,4.712,d,.05,1.096,.051,metall)
     sign(d<40?'MONTAGE':'VERSAND',x,3.88,d-.131,4.361,.57,creme,c)
     sign(d<40?'FERTIGUNG':'VERPACKUNG',x,3.88,d+.131,4.361,.57,creme,c,pi)
   }
 }
}
export function biglaraum(r){
 konstruktion(r)
 empfang(r)
 metallwerk(r)
 holzwerk(r)
 versand(r)
 const {box}=r
 // Werkgänge über die Plattenstösse hinweg. Der Mittelgang zum Versand
 // setzt sich im hinteren, schmaleren Hallenschiff fort.
 for(const s of paar){
   box(-2.63+s*1.284,.008,27.827,.092,.016,17.804,senf)
   box(-10.81,.008,35.383+s*1.327,112.816,.016,.104,senf)
   box(8.189,.008,47.522+s*1.327,93.592,.016,.104,senf)
   box(-19.55,.008,67.98+s*.84,145.409,.016,.101,senf)
   for(let i=0;i<11;i++)box(-62.104+i*10,.006,21.312+s*1.375,9.251,.012,.083,creme)
 }
}

// Das Musteratelier im Innenbau ist ein frei platzierter Blick auf die
// Büro- und Schulmöbel. Vorbild für die Tische ist der Typ CAMPUS.
function musterwand(r){
 const {box,block,sign}=r
 box(8.238,1.171,12.05,.403,2.342,6.92,schwarz)
 block(8.171,12.05,.548,6.92)
 sign('bigla     /     FARBEN',7.985,2.041,12.05,3.024,.306,creme,schwarz,-q)
 for(let i=0;i<14;i++){
   const d=9.15+i*.446
   for(let j=0;j<3;j++){
     const c=j===0?holz[i%6]:j===1?muster[(i+3)%8]:[creme,lack,grau,zink,metall,schwarz,senf][i%7]
     box(8.006,1.564-j*.441,d,.072,.395,.397,c,j?0:19)
   }
 }
 for(let i=0;i<7;i++){
   const d=9.368+i*.892
   box(7.963,.284,d,.125,.396,.856,grau)
   box(7.881,.364,d,.056,.042,.441,metall)
 }
}
function besprechung(r){
 const {box,block,cyl}=r
 box(3.076,.009,12.095,5.262,.018,3.281,0x315955,64)
 pult(r,3.076,12.095,4.146,1.212,esche,schwarz)
 block(3.076,12.095,4.219,2.659)
 for(const s of paar)for(let i=0;i<4;i++){
   const x=1.572+i*1.005
   sitz(r,x,12.095+s*1.012,s,muster[i+2+s*2],schwarz)
 }
 for(let j=-1;j<=1;j++)leuchte(r,3.076+j*1.278,12.095,2.398)
 for(let j=0;j<6;j++)box(2.094,.759+j*.012,12.063,.716,.012,.455,holz[j],19,j*.287)
 for(let i=0;i<8;i++)box(2.782+.172*i,.763,12.27,.16,.025,.235,muster[i])
 cyl(3.486,.928,11.784,.148,.353,.148,petrol)
 for(let i=0;i<5;i++)r.wire(3.486,.947,11.784,3.431+i*.027,1.167+(i%2)*.043,11.789,.015,muster[i])
 prospekte(r,4.406,.753,12.061)
}
function planplatz(r,x,d,f){
 const {box,block}=r
 block(x,d+.312,2.334,1.428)
 pult(r,x,d,2.277,.879,creme,f)
 sitz(r,x-.414,d+.693,1,f)
 korpus(r,x+.827,d+.021,f)
 box(x-.412,.831,d-.231,.177,.167,.119,zink)
 box(x-.412,1.131,d-.231,.86,.483,.087,schwarz)
 box(x-.412,1.132,d-.18,.819,.442,.021,0x6694a1)
 // Ausgelegte Zeichnung und eine farbige Massskizze am Bildschirm.
 for(let i=0;i<3;i++)box(x-.524,1.071+i*.071,d-.154,.471-.096*i,.034,.031,lack)
 box(x-.412,.772,d+.198,.614,.043,.199,schwarz)
 box(x+.355,.759,d+.014,.498,.015,.612,creme,0,.036)
 for(const s of paar){
   box(x+.355,.77,d-.114+s*.103,.227,.011,.012,f)
   box(x+.355+s*.111,.77,d-.114,.012,.011,.207,f)
 }
}
export function biglaEtage(r){
 const {box,block,sign}=r
 for(const x of [-5.616,0,5.616])feld(r,x,6.232,pi,5.261,1.293,1.583,4)
 for(const x of [-1.877,4.625])feld(r,x,17.931,0,5.126,1.293,1.583,4)
 feld(r,-8.371,9.132,q,5.058,1.293,1.583,4)
 for(const x of [-5.674,-.072,5.445])for(const d of [8.706,15.72]){
   if(d>12&&x<-5)continue
   lichtband(r,x,d,2.334,3.116)
 }
 // Die Rückwand des Stiegenhauses dient als Tafel für Oberflächen.
 box(-4.858,1.275,15.127,.052,1.441,3.751,petrol)
 sign('MATERIAL',-4.788,1.761,15.127,2.561,.257,creme,petrol,q)
 for(let i=0;i<9;i++){
   const v=13.686+i*.359
   box(-4.793,1.144,v,.087,.82,.323,holz[i%6],19)
   box(-4.749,1.423,v,.031,.141,.134,creme)
 }
 musterwand(r)
 besprechung(r)
 planplatz(r,-5.967,7.406,petrol)
 planplatz(r,-3.215,7.406,rot)
 for(let i=0;i<3;i++){
   const x=.566+i*2.705
   pult(r,x,7.584,1.399,.662,holz[2*i],muster[i],.661+i*.041)
   sitz(r,x,8.259,1,muster[i])
   block(x,7.903,1.433,1.363)
 }
 for(const x of [-3.28,1.027,5.146]){
   const i=x<0?0:x<2?1:2
   box(x,.403,16.745,2.854,.806,.884,muster[i])
   block(x,16.745,2.869,.932)
   for(let j=0;j<4;j++){
     const a=x+(j-1.5)*.69
     box(a,.419,16.293,.677,.712,.032,lack)
     box(a,.688,16.265,.35,.039,.044,muster[i])
   }
   box(x,.835,16.745,2.862,.059,.912,holz[i],19)
   for(let j=0;j<7;j++){
     const a=x+(j-3)*.351
     box(a,1.121,16.812,.319,.507,.227,i===2?holz[j%6]:muster[(j+i*4)%8],i===2?19:0)
     box(a,.989,16.69,.134,.062,.022,creme)
   }
   sign(['STOFF','STAHL','HOLZ'][i],x,.426,16.226,.93,.176,creme,muster[i])
 }
 pflanze(r,7.214,7.36)
 pflanze(r,-7.67,11.126)
}
