// Krone, Bahnhofstrasse 14. Gaststube, Bankett und Zimmer nach den
// Aufnahmen des Hauses. Die Anordnung folgt dem spielbaren Dachprofil.
// https://www.krone-huttwil.ch/zimmer/
import {zimmertiefe} from './schlafgalerien.js'
const nuss=0x604031,eiche=0xa67047,hell=0xd1a978,rahm=0xfff1d5,porzellan=0xfffcf3
const tann=0x375349,salbei=0x899d86,zinn=0xbfb9a9,messing=0xcc9e54,leder=0x913d37
const schiefer=0x33332f,licht=0xfff7da,fenster=0xc9e1df,pi=Math.PI,q=pi/2,seiten=[-1,1]

function reif({cyl,halo,wire},x,y,d,w,h){
 cyl(x,h-.05,d,.15,.098,.15,schiefer)
 for(const a of [0,2.094,4.188])wire(x,h-.06,d,x+.44*w*Math.cos(a),y,d+.44*w*Math.sin(a),.009,schiefer)
 halo(x,y+.014,d,w,w,.42,schiefer,0,0,q)
 halo(x,y-.012,d,w-.023,w-.023,.246,licht,12,0,q)
}

function glas({box},x,d,h,w,seite=1){
 box(x,1.41,d,w+.16,1.736,.08,nuss,19)
 box(x,1.415,d+seite*.048,w,1.59,.036,fenster,12)
 box(x,1.16,d+seite*.07,w,.997,.02,0xabbaac)
 for(const j of [-1,0,1])box(x+j*w/2,1.41,d+seite*.099,.046,1.665,.083,rahm)
 for(const y of [.602,1.291,1.885,2.212])box(x,y,d+seite*.11,w+.075,.052,.062,rahm)
 box(x,.548,d+seite*.136,w+.33,.068,.348,hell,19)
 for(const s of seiten)for(let i=0;i<4;i++)
   box(x+s*(w*.5-.078+i*.055),h*.5+.179,d+seite*(i%2?.198:.169),.073,h-.488,.047,i%2?0xd5b991:0xf4ddbc)
}

function stuhl(r,x,d,s,f){
 const {box,wire}=r
 for(const a of seiten)for(const b of seiten)
   wire(x+.199*a,.018,d+.204*b,x+.167*a,.444,d+.162*b,.04,nuss,'box',19)
 box(x,.451,d,.445,.072,.432,nuss,19)
 box(x,.495,d,.436,.044,.417,f)
 for(const a of seiten)wire(x+.18*a,.387,d+.172*s,x+.18*a,.917,d+.235*s,.039,nuss,'box',19)
 box(x,.869,d+.236*s,.458,.134,.04,nuss,19)
 for(const a of [-1,0,1])box(x+.082*a,.673,d+.211*s,.031,.281,.029,nuss)
}

function tisch(r,x,d,n,farbe,fest=false){
 const {box,cyl,ell,block}=r,w=n*.757
 block(x,d,w+.016,1.061)
 for(const a of seiten)block(x,d+a*.691,w-.312,.411)
 for(const a of seiten)for(const b of seiten)
   box(x+a*(w*.5-.099),.36,d+b*.341,.075,.72,.075,nuss,19)
 box(x,.727,d,w,.074,.961,eiche,19)
 if(fest)box(x,.73,d,w+.043,.101,.984,rahm)
 const y=fest?.788:.771
 for(let i=0;i<n;i++){
   const u=x+(i-.5*n+.5)*.757
   for(const s of seiten){
     const z=d+s*.287
     stuhl(r,u,d+.691*s,s,farbe)
     cyl(u,y,z,.265,.026,.265,porzellan)
     cyl(u,y+.012,z,.202,.011,.202,0xe7dfca)
     box(u,y+.026,z,.078,.032,.158,farbe,0,-.11)
     for(const a of seiten)box(u+.179*a,y,z,.017,.016,.214,zinn)
     cyl(u-.207*s,y+.055,d+s*.145,.01,.1,.01,zinn)
     ell(u-.207*s,y+.112,d+s*.145,.063,.084,.063,0xaac4c3,8)
   }
 }
 cyl(x,y+.076,d,.095,.165,.095,tann)
 for(let j=-1;j<=1;j++){
   r.wire(x,y+.098,d,x+j*.048,y+.257-Math.abs(j)*.043,d,.009,tann)
   ell(x+j*.048,y+.263-Math.abs(j)*.043,d,.062,.063,.061,j?messing:leder)
 }
 reif(r,x,2.122,d,n>2?1.19:.876,r.h)
}

function wand(r,x,d,w,t,f){
 r.box(x,r.h*.5,d,w,r.h,t,f)
 r.block(x,d,w,t)
}
function buffet(r){
 const {box,cyl,block,sign}=r
 block(2.164,5.761,1.611,5.17)
 box(1.778,.503,5.762,.751,1.006,5.14,tann)
 for(let j=0;j<31;j++)box(1.394,.502,3.301+.164*j,.065,.932,.123,eiche,19)
 box(1.766,1.021,5.761,.9,.083,5.193,hell,19)
 box(1.331,.21,5.761,.051,.038,5.151,messing)
 box(2.824,1.276,5.753,.228,2.55,5.081,nuss,19)
 for(const y of [.91,1.41,1.92]){
   box(2.612,y,5.753,.471,.05,5.085,eiche,19)
   for(let i=0;i<19;i++){
     const z=3.552+i*.243,h=.17+.032*(i%4)
     const f=[tann,0x6e301e,0x4f615e,0xbb8a43][i%4]
     cyl(2.51,y+.023+h*.5,z,.112,h,.112,f)
     cyl(2.51,y+.061+h,z,.043,.119,.043,f)
     cyl(2.51,y+.097,z,.115,.087,.115,rahm)
   }
 }
 box(1.871,1.322,4.369,.533,.494,.89,schiefer)
 box(1.588,1.389,4.369,.119,.259,.925,zinn)
 for(const z of [4.124,4.36,4.645]){
   cyl(1.536,1.208,z,.043,.109,.043,schiefer)
   cyl(1.521,1.125,z,.1,.092,.1,porzellan)
   r.ell(1.51,1.388,z,.059,.065,.065,0x90d29c,12)
 }
 sign('KRONE',1.343,.721,6.373,1.234,.259,rahm,tann,-q)
 box(1.795,1.096,7.33,.48,.069,.629,0x49342c)
 for(let j=0;j<3;j++)cyl(1.691,1.141+j*.04,7.24,.21,.039,.21,porzellan)
}

export function krone(r){
 const {box,sign,h}=r
 wandschmuck(r)
 for(let i=0;i<11;i++)box(1.444,h-.057,.851+1.524*i,13.36,.116,.154,nuss,19)
 for(const x of [-4.021,-1.918,1.819,4.167,6.468])glas(r,x,.32,h,1.342)
 for(const x of [-4.014,-1.89,.324,6.804])glas(r,x,16.966,h,1.338,-1)
 for(const x of [-5.217,8.103]){
   box(x,.51,8.6,.078,1.02,16.59,tann)
   for(let j=0;j<40;j++)box(x+(x<0?.044:-.044),.476,.549+.409*j,.048,.842,.366,0x536959,19)
   box(x,1.035,8.626,.196,.053,16.677,hell)
 }
 for(const d of [2.048,5.926,9.689])tisch(r,-3.13,d,3,tann)
 buffet(r)
 // Faltbare Trennwand und gedeckter Bankettbereich.
 for(const d of [1.577,6.19]){
   wand(r,3.387,d,.139,2.216,nuss)
   for(let j=0;j<6;j++)box(3.387,h*.5,d+(j-2.5)*.354,.203,h-.15,.32,hell,19)
 }
 box(3.388,h-.161,5.808,.194,.328,10.856,nuss)
 for(const d of [2.494,5.701,8.803])tisch(r,5.833,d,3,leder,true)
 sign('BANKETT',3.262,2.409,4.17,1.326,.189,rahm,tann,-q)
 wand(r,-3.116,11.943,4.222,.12,nuss)
 wand(r,1.278,11.943,1.497,.12,nuss)
 box(-.244,2.399,11.942,1.594,.482,.176,nuss)
 sign('Krone-Stübli',-.244,2.36,11.823,1.357,.221,rahm,tann)
 tisch(r,-1.725,14.408,5,0x668571,true)
 for(const d of [12.887,14.396,15.893]){
   r.block(7.56,d,1.014,1.5)
   box(7.551,.441,d,.987,.879,1.501,nuss,19)
   box(7.544,.906,d,1.048,.068,1.501,zinn)
   box(7.765,1.917,d,.556,.667,1.497,0xcedecc)
   for(const j of [-1,0,1])box(7.448,1.827,d+j*.47,.054,.181,.034,messing)
   for(let i=0;i<6;i++)r.cyl(7.338,.96+i*.037,d,.249,.037,.249,porzellan)
 }
 r.block(1.028,10.401,1.719,.789)
 box(1.028,.478,10.401,1.677,.961,.768,tann)
 box(1.028,1.003,10.401,1.738,.098,.807,eiche,19)
 sign('RÉCEPTION',1.028,.674,9.98,1.256,.189,rahm,tann)
 box(.663,1.07,10.328,.476,.033,.337,rahm,0,-.18)
 r.cyl(1.57,1.089,10.204,.165,.064,.165,schiefer)
 r.ell(1.57,1.135,10.204,.145,.12,.145,messing)
 for(const x of [.25,6.132])reif(r,x,2.21,12.797,.87,h)
}

// Die sieben Zimmer im ersten Stock haben eigene Täferfarben, Tapeten
// und Mobiliar. Die Ausrichtung der Betten wechselt längs des Gangs.
function bett(r,x,y,d,s,breite,f,bezug){
 const {box,ell}=r
 for(const i of seiten)for(const a of seiten)
   box(x+i*.857,y+.15,d+a*(breite*.5-.079),.076,.30,.079,nuss,19)
 box(x,y+.332,d,2.052,.177,breite+.056,hell,19)
 box(x-s*.977,y+.623,d,.131,.768,breite+.128,f,19)
 const n=breite>1.5?2:1,w=breite/n
 for(let i=0;i<n;i++){
   const z=d+(i+.5-.5*n)*w
   box(x,y+.458,z,1.982,.154,w-.014,porzellan)
   box(x+s*.225,y+.565,z,1.504,.151,w-.019,0xf6efdd)
   box(x+.661*s,y+.656,z,.391,.039,w-.014,bezug)
   for(const a of seiten)box(x+.661*s,y+.621,z+a*w*.501,.385,.108,.025,bezug)
   ell(x-.664*s,y+.644,z,.54,.249,Math.min(.674,w-.06),porzellan)
   box(x-.492*s,y+.725,z,.175,.314,.436,bezug,0,0,.066,-s*.197)
 }
}
function zimmer(r,name,seite,v,t,ton,motiv,einzel=false){
 const {box,block,h,sign}=r
 const a=seite===1?2.609:.578,b=seite===1?8.08:-5.22,s=-seite
 const d=(v+t)*.5-.358,breite=einzel?1.36:1.799,mitte=(a+b)*.5
 if(v>.4)wand(r,mitte,v,Math.abs(b-a),.112,rahm)
 for(const [i,j] of [[v,d+.14],[d+1.31,t]]){
   if(j-i>.06)wand(r,a,(j+i)/2,.115,j-i,ton)
 }
 box(a,h-.147,d+.725,.15,.294,1.21,ton)
 sign(name,a+s*.097,1.574,d-.531,1.113,.178,rahm,nuss,s*q)
 box(b+.044*s,h/2,(v+t)/2,.079,h,t-v-.11,ton,65+motiv)
 box(b+.094*s,.506,(v+t)/2,.055,1.016,t-v-.11,ton,19)
 for(const y of [.111,1.045,h-.071])box(b+.122*s,y,(v+t)/2,.096,.079,t-v-.11,hell)
 bett(r,b+1.218*s,0,d,s,breite,eiche,ton)
 block(b+1.218*s,d,2.149,breite+.088)
 for(const j of seiten){
   const z=d+j*(breite*.5+.325)
   block(b+.37*s,z,.635,.486)
   box(b+.376*s,.276,z,.584,.552,.486,nuss,19)
   box(b+.377*s,.568,z,.603,.031,.493,hell)
   r.cyl(b+.422*s,.762,z,.027,.379,.027,messing)
   r.cyl(b+.422*s,.94,z,.294,.255,.294,licht,12)
 }
 box(mitte+s*.414,.011,d,1.121,.014,breite+.582,ton,64)
 reif(r,mitte+s*.408,2.118,d,.778,h)
 if(t<5)glas(r,mitte,.326,h,1.64)
 else if(t>16)glas(r,mitte,16.914,h,1.883,-1)
 else{
   const x=mitte+s*.107
   box(x,1.453,v+.069,1.536,.842,.107,nuss)
   box(x,1.453,v+.135,1.443,.739,.038,0xc7dfd9)
   for(let j=0;j<7;j++)r.ell(x-.611+j*.197,1.249+.046*Math.sin(j*4),v+.163,.295,.27+.131*Math.sin(j),.019,j%2?salbei:tann)
   box(x,1.132,v+.19,1.441,.086,.049,hell)
 }
 if(name==='Goldene Träume'){
   holzschnitt(r,-3.66,1.425,11.795,pi,.914)
   box(-1.122,1.41,11.779,1.182,.867,.075,messing)
   box(-1.122,1.41,11.831,1.117,.808,.049,0x97b3ac)

   block(-.854,12.716,1.928,.864)
   r.ell(-.854,.441,12.716,1.915,.689,.898,porzellan)
   r.ell(-.854,.649,12.716,1.702,.342,.72,0x99bdc2)
   r.wire(-1.824,.193,12.42,-1.824,.922,12.42,.048,messing)
   r.wire(-1.824,.922,12.42,-1.486,.922,12.42,.048,messing)
 }else{
   const x=a+seite*.645
   block(x,v+.519,.794,.823)
   box(x,.332,v+.519,.727,.499,.771,ton)
   box(x,.728,v+.166,.736,.704,.194,ton)
   for(const j of seiten)box(x+.339*j,.492,v+.504,.077,.42,.793,nuss,19)
 }
}

function ersterStock(r){
 const links=[.318,4.101,7.889,11.682,16.939],rechts=[.318,3.711,7.055,10.147]
 const west=[['Rosenbeet',0xc88884,0],['Grüne Oase',0x709177,1],['Blauer Traum',0x62839c,2],['Goldene Träume',0xbf9247,0]]
 const ost=[['Vogelnest',0x8fa498,2],['Alte Zeiten',0xb27355,1],['Blättertanz',0x95914c,0]]
 for(const [s,reihe,masse] of [[-1,west,links],[1,ost,rechts]])
   for(const [i,[name,f,m]] of reihe.entries())zimmer(r,name,s,masse[i],masse[i+1],f,m,s===-1&&i<2)
 wand(r,5.345,10.201,5.456,.096,rahm)
 glas(r,1.592,.329,r.h,1.363)
 glas(r,6.577,16.926,r.h,1.583,-1)
 for(const d of [2.319,5.64,9.953,14.209])reif(r,1.341,2.108,d,.69,r.h)
 for(const d of [12.372,14.606,16.159]){
   r.block(7.61,d,.87,1.231)
   r.box(7.61,.491,d,.87,.982,1.231,tann)
   r.box(7.586,1.007,d,.904,.065,1.269,hell)
   for(let j=0;j<3;j++)r.box(7.5,1.09+j*.098,d,.491,.093,.61,j%2?salbei:rahm)
 }
 r.sign('KRONE   /   ZIMMER',1.321,1.64,16.851,1.237,.257,rahm,tann)
}

function familienzimmer(r,g,i,v,t){
 const {box,wire,h,block,sign}=r
 const {l,r:b,hub:y,h:oben,antritt,austritt,n,breite:w}=g
 const ton=[0xbf7540,0xb39a4c,0xb06c67,0x507462][i]
 const mitte=(l+b)/2,d=(v+t)/2
 // Die Platte setzt sich seitlich des Treppenauges und am Austritt fort.
 box((l+austritt)/2,y-.086,d,austritt-l,.172,t-v,hell,63)
 box((austritt+b)/2,y-.086,(v+w+t)*.5,b-austritt,.172,t-v-w,hell,63)
 box((antritt+b)/2,y-.086,v+w*.5,b-antritt,.172,w,hell,63)
 box(mitte,y+oben+.046,d,b-l,.092,t-v,hell,19)
 for(const x of [l-.05,b+.05])box(x,(h+y+oben)*.5,d,.1,y+oben-h+.046,t-v,rahm)
 if(i===0)box(mitte,(h+y+oben)*.5,v-.05,b-l,y+oben-h+.041,.101,ton)
 box(mitte,(h+y+oben)*.5,t,b-l,y+oben-h+.04,.088,ton)
 box(b-.059,y+1.387,d,.106,1.065,1.536,nuss,19)
 box(b-.125,y+1.387,d,.046,.946,1.433,fenster,12)
 for(const u of [0,.569,-.569])box(b-.159,y+1.387,d+u,.068,.946,.037,rahm)
 box(b-.16,y+1.328,d,.074,.033,1.448,rahm)
 for(const x of [l+.069,b-.069]){
   box(x,y+oben-.089,d,.138,.171,t-v,nuss,19)
   for(const z of [v+.122,t-.122])wire(x,y+1.645,z,x+(mitte-x)*.31,y+oben-.045,z,.088,eiche,'box',19)
 }
 bett(r,2.046,y,v+1.928,-1,1.536,eiche,ton)
 const stufe=y/n,tritt=(antritt-austritt)/n
 for(let j=0;j<n;j++){
   const x=antritt-tritt*(j+.5)
   box(x,(j+1)*stufe-.029,v+w*.5,tritt+.018,.058,w-.073,hell,19)
   box(x+tritt*.5-.024,(j+1)*stufe-.005,v+w*.5,.039,.017,w-.081,nuss)
   if(j%2===0)box(x,(j+1)*stufe+.394,v+w-.041,.03,.889,.038,schiefer)
 }
 for(const z of [v+.051,v+w-.041]){
   wire(antritt,.018,z,austritt,y-.039,z,.091,nuss,'box',19)
   wire(antritt,.979,z,austritt,y+.948,z,.047,nuss,'box')
 }
 box(austritt,y+.446,v+w-.041,.052,.973,.063,nuss)
 for(let j=0;j<9;j++)box(austritt+.374*j,y+.43,v+w+.024,.029,.864,.029,nuss,19)
 box((austritt+antritt)/2,y+.861,v+w+.024,antritt-austritt+.051,.052,.046,eiche)
 // Im unteren Zimmer bleibt ein seitlicher Austritt frei.
 if(i>0)wand(r,.67,v,6.159,.094,rahm)
 box(-2.369,h/2,d,.074,h,t-v,ton,19)
 box(-1.884,h-.088,d,1.026,.167,t-v,eiche,19)
 for(const z of [v+.14,t-.14])wire(-2.288,1.649,z,-1.663,h-.078,z,.119,nuss,'box',19)
 bett(r,-1.176,0,v+1.864,1,1.581,nuss,ton)
 block(-1.213,v+1.864,2.222,1.663)
 box(1.391,.013,v+1.923,2.154,.021,1.207,ton,64)
 holzschnitt(r,.714,1.257,t-.076,0,.747)
 for(const z of [v+.136,t-.131]){
   box(-1.407,h-.11,z,1.937,.195,.188,nuss,19)
   box(-2.189,1.213,z,.134,2.298,.188,nuss,19)
 }
 box(3.661,2.114,d,.129,.358,t-v,ton)
 sign(g.zimmer[i],3.75,2.117,d,1.486,.186,rahm,tann,q)
 box(3.687,1.015,v+.071,.13,2.029,.118,eiche)
 block(3.687,v+.071,.13,.118)
 reif(r,1.304,2.07,v+1.861,.508,h)
 reif(r,.377,y+1.997,d,.538,y+oben)
}

function dachstock(r){
 const {box,block,sign,galerien:g}=r
 const tiefe=zimmertiefe(g)
 for(const i of g.zimmer.keys())familienzimmer(r,g,i,g.v+i*tiefe,g.v+(i+1)*tiefe)
 wand(r,-.991,g.t,2.836,.086,rahm)
 // Der seitliche Durchgang führt an der Treppe vorbei zur Kaffeeecke.
 const x=-1.966
 block(x,14.337,.81,2.694)
 box(x,.371,14.337,.81,.652,2.694,tann)
 box(x-.292,.723,14.337,.291,.861,2.693,tann)
 for(const z of [13.514,14.313,15.112])box(x+.062,.712,z,.686,.137,.777,salbei)
 block(-.412,14.472,.81,1.65)
 box(-.412,.51,14.472,.819,.102,1.66,hell,19)
 box(-.412,.271,14.472,.133,.53,.226,nuss)
 for(let j=0;j<3;j++)box(-.37,.598+.073*j,14.327,.391,.071,.471,[leder,tann,messing][j],0,j*.132)
 box(.173,1.296,16.832,2.88,1.608,.105,nuss)
 box(.173,1.296,16.765,2.741,1.476,.051,porzellan)
 block(1.671,15.327,.448,1.913)
 box(1.671,.474,15.327,.447,.948,1.913,nuss,19)
 box(1.651,.997,15.327,.498,.097,1.968,hell)
 box(1.633,1.267,15.718,.391,.44,.585,schiefer)
 for(let j=0;j<4;j++)r.cyl(1.592,1.098,14.571+j*.17,.112,.106,.112,porzellan)
 sign('Kaffeeecke',1.906,1.657,15.335,1.29,.224,rahm,tann,-q)
 reif(r,.084,2.008,14.811,.809,r.h)
}
export function kronenzimmer(r){
 if(r.nr===1)ersterStock(r)
 else dachstock(r)
}

// Kleines gerahmtes Relief mit dem Kirchturm zwischen den Hügeln.
// Je nach Wand werden die Teile um dieselbe senkrechte Achse gedreht.
function holzschnitt(r,x,y,d,a,b=1){
 const s=Math.sin(a),c=Math.cos(a)
 const teil=(u,v,z,w,h,t,f,m=0)=>{
   r.box(x+b*(u*c+z*s),y+b*v,d+b*(u*s-z*c),b*w,b*h,b*t,f,m,a)
 }
 teil(0,0,0,1.616,.948,.081,nuss,19)
 teil(0,0,.041,1.561,.892,.027,hell)
 teil(0,0,.061,1.49,.82,.026,rahm)
 teil(0,0,.081,1.354,.677,.018,0xa4c6c2)
 for(let i=0;i<21;i++){
   const p=(i-10)*.062,h=.245+.111*Math.sin(.32*i+.093*d)
   teil(p,-.322+h/2,.102,.063,h,.017,0x758678)
 }
 for(let i=0;i<7;i++){
   const p=(i-3)*.184,h=.067+.073*(i%3)
   teil(p,-.301+h/2,.127,.166,h,.018,rahm)
   teil(p,-.275+h,.136,.185,.051,.019,0x995848)
 }
 teil(.18,.012,.157,.107,.394,.016,rahm)
 for(let j=0;j<4;j++)teil(.18,.196+j*.033,.169,.168-j*.039,.036,.015,schiefer)
}
function wandschmuck(r){
 const {box,wire,sign,ell}=r
 for(const s of seiten){
   const x=s===1?8.039:-5.158
   for(const d of [2.681,6.123,9.542])holzschnitt(r,x,1.683,d,-s*q,.924)
   for(const d of [1.224,4.465,7.904,11.397]){
     box(x,1.787,d,.138,.566,.089,messing)
     r.cyl(x-.081*s,1.813,d,.121,.372,.121,licht,12)
   }
 }
 // Messingkrone mit drei Spitzen am Zugang zum Stübli.
 box(-3.057,1.497,11.846,2.394,1.989,.09,eiche,19)
 box(-3.057,1.497,11.771,2.298,1.887,.074,tann)
 sign('KRONE',-3.057,1.337,11.691,1.652,.346,rahm,tann)
 sign('H U T T W I L',-3.057,1.011,11.693,1.312,.121,messing,tann)
 for(const s of seiten){
   wire(-3.057,2.199,11.676,-3.057+s*.221,1.849,11.676,.042,messing)
   wire(-3.057+s*.221,1.849,11.676,-3.057+s*.51,2.102,11.676,.042,messing)
   wire(-3.057+s*.51,2.102,11.676,-3.057+s*.394,1.726,11.676,.042,messing)
   ell(-3.057+s*.51,2.12,11.676,.084,.084,.084,messing)
 }
 ell(-3.057,2.206,11.676,.089,.089,.089,messing)
 box(-3.057,1.712,11.676,.821,.058,.048,messing)
}
