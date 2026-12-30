import {chute} from './rutsche.js'
// Spielplatz neben der Ribimatte. Bodeninseln nach SWISSIMAGE 2024,
// Holzbau und Spielgeräte nach den Fotos der Eröffnung 2022 und
// Bärner Mamis. Dimensionen, Seilführung und Farben sind angenähert.
import {site} from './platzmodell.js'
import {steel,slate,charcoal,light,black} from '../druckbogen.js'
const oak=0xb88b57,wood=0xc79f6e,timber=0x90633e,rope=0xe0d7b3,metal=0xbec9c9
const pi=Math.PI

function swings(model,x,z,a,seats){
 const {pt,xy,rod,k,box,rise}=site(model,x,z,a)
 const h=2.643,w=seats*1.159
 for(const u of [-w,w]){
   for(const v of [-1.046,1.046]){
     rod([u,rise(u,v)-.15,v],[u,h+.176,-.061*Math.sign(v)],.149,oak)
     model.ground.post(...xy(u,v),.091)
   }
   rod([u,1.157,-.646],[u,1.157,.646],.078,timber)
 }
 rod([-w-.187,h,0],[w+.187,h,0],.182,wood)
 for(let i=0;i<seats;i++){
   const m=(i-(seats-1)/2)*2.26
   for(const s of [-1,1]){
     for(const j of [-1,1])rod([m+s*.451,h,0],[m+s*.312,.543,.137*j],.019,steel)
     k.cyl(...pt(m+s*.451,h,0),.211,.105,.211,slate,0,0,a,pi/2)
   }
   box(m,.537,0,.734,.077,.326,charcoal)
   model.ground.post(...xy(m,0),.283)
 }
}

function littleFort(model){
 const a=-.331,{k,pt,xy,box,rod,block,rise}=site(model,-244.09,-357.21,a)
 for(const m of [-2.04,2.04]){
   for(const u of [-.836,.836])for(const v of [-.863,.863]){
     rod([m+u,rise(m+u,v)-.216,v],[m+u,2.964,v],.123,timber)
     model.ground.post(...xy(m+u,v),.083)
   }
   box(m,1.313,0,1.88,.157,1.902,wood,19)
   for(const s of [-1,1]){
     box(m,2.946,s*.631,2.346,.131,1.509,0xb67c36,19,s*.489)
     box(m,3.039,s*.656,2.42,.084,1.553,0xe9bb49,0,s*.489)
     for(const h of [1.556,2.196])box(m,h,.855*s,1.766,.095,.078,timber)
     for(let i=0;i<8;i++)box(m-.74+i*.209,1.876,.862*s,.161,.647,.047,0x466651)
   }
 }
 for(const s of [-1,1]){
   rod([-1.212,2.288,s*.608],[1.212,2.288,s*.608],.076,oak)
   for(let j=-5;j<=5;j++)rod([j*.226,2.284,s*.608],[j*.222,1.352,s*.518],.026,0x41664d)
 }
 for(let i=-5;i<=5;i++)box(i*.215,1.297,0,.204,.122,1.111,oak,19)
 for(let j=0;j<12;j++){
   const t=(j+.5)/12,u=-2.958-2.251*t,h=1.37-1.354*t*t
   const angle=Math.atan(1.202*t)
   k.box(...pt(u,h,0),.211/Math.cos(angle),.102,1.486,wood,19,0,a,angle)
   if(j%2)k.ell(...pt(u,h+.087,.386*Math.cos(j*1.58)),.222,.125,.157,
     [0x9a4032,0x366493,0xe8bf44][j%3],0,0,a)
 }
 for(const side of [-1,1])rod([2.96,1.343,.46*side],[5.254,.227,.46*side],.131,metal)
 k.box(...pt(4.069,.716,0),2.61,.112,.919,metal,0,0,a,-.451)
 block(-3.99,0,2.427,1.42);block(4.048,0,2.28,.911)
}

// Gekrümmte Edelstahlröhre. Innen- und Aussenhaut, Einfassungen an
// beiden offenen Enden und am Auslauf gehören zur selben Geometrie.
function slide(model,site){
 const {THREE:T}=model,{pt,rise,rod,block}=site
 const bottom=rise(-5.42,.33)+.729
 const path=new T.CatmullRomCurve3([[-.818,3.882,0],[-1.655,3.729,0],[-2.49,3.243,.418],
   [-2.81,2.466,1.201],[-3.489,1.799,1.257],[-4.243,1.202,.731],[-5.412,bottom,.33],
   [-6.45,rise(-6.45,.274)+.624,.274]].map(p=>new T.Vector3(...pt(...p))))
 chute(model,path,metal,'Ribimatte · Röhrenrutsche',36,24)
 for(const [u,v,h] of [[-2.81,1.19,2.032],[-4.25,.728,.849],[-5.78,.32,bottom-.446]])
   rod([u,rise(u,v)-.241,v],[u,h,v],.134,steel)
 block(-3.254,1.14,1.712,1.051);block(-5.16,.519,2.661,1.128)
}

function tower(model){
 const a=.24,s=site(model,-160.45,-340.318,a),{box,k,pt,xy,rise,rod,block}=s
 for(const u of [-.893,.893])for(const v of [-.914,.914]){
   rod([u,rise(u,v)-.236,v],[u,5.387,v],.18,timber)
   model.ground.post(...xy(u,v),.132)
 }
 for(const h of [2.022,3.359])box(0,h,0,1.978,.169,2.036,oak,19)
 for(const side of [-1,1]){
   box(0,5.503,side*.635,2.489,.143,1.553,timber,19,side*.493)
   box(0,5.604,side*.658,2.583,.09,1.632,0x877568,0,side*.493)
   for(let j=-5;j<=5;j++){
     const c=[wood,0xd0af82,oak,0xbf986c][(j+5)%4],m=j*.158
     const cut=side<0&&Math.abs(j)<4
     const low=cut?4.434:side>0&&Math.abs(j)<3?3.421:2.105
     const top=5.748-.52*Math.abs(m)
     box(.936*side,(top+low)/2,m,.105,top-low,.147,c,19)
     if(cut)box(-.936,2.74,m,.108,1.309,.147,c,19)
     if(Math.abs(j)<2&&side===1){
       box(m,2.889,.939,.147,1.628,.103,c,19)
       box(m,4.949,.939,.147,.579,.103,c,19)
     }else box(m,3.652,.939*side,.147,3.158,.103,c,19)
   }
   rod([1.014,3.476,side*.461],[3.761,rise(3.761,side*.461)-.081,side*.461],.137,wood)
 }
 for(let i=0;i<11;i++){
   const t=i/11,u=1.057+2.716*t,h=3.314+(rise(3.761,0)-3.314)*t
   rod([u,h,-.474],[u,h,.474],.082,oak)
 }
 block(2.849,0,1.874,.907)
 slide(model,s)
}

function climbingArch(model){
 const {k,pt,box,rod,rise,block}=site(model,-165.11,-332.66,.45)
 for(let j=0;j<17;j++){
   const a=(j+.5)*pi/17
   const u=1.167*Math.cos(a),h=.091+1.167*Math.sin(a)
   k.box(...pt(u,h,0),.209,.119,1.782,j%3?wood:oak,19,0,.45,a-pi/2)
   if(j%3===2)for(const v of [-.526,.29])k.ell(...pt(u*1.072,h*1.069,v),.186,.163,.161,charcoal)
 }
 for(const u of [-1.892,1.886,-3.541,3.469]){
   rod([u,rise(u,0)-.21,0],[u,1.53+.417*Math.sin(u),0],.171,oak)
   box(u,.527,.002,.137,1.139,.159,oak,19)
 }
 for(const s of [-1,1]){
   rod([s*1.176,.233,0],[s*3.49,.367,0],.127,timber)
   rod([s*1.891,1.377,0],[s*3.456,1.027,0],.036,rope)
   block(s*2.321,0,2.364,.198)
 }
 block(0,0,2.31,1.688)
}

function ropeBridge(model){
 const {pt,k,box,rod,rise,block}=site(model,-166.65,-349.01,-.27)
 for(const s of [-1,1])for(const t of [-1,1]){
   const u=s*3.116,v=t*.682
   rod([u,rise(u,v)-.256,v],[u+s*.083,2.046,v],.177,wood)
 }
 for(let i=0;i<=18;i++){
   const u=(i-9)*.338,f=.317+.203*(u/3.041)**2
   box(u,f,0,.333,.085,.904,charcoal)
   if(i%3===0)for(const s of [-1,1]){
     rod([u,f,.411*s],[u,1.371,.674*s],.024,rope)
     k.cyl(...pt(u,f+.042,0),.074,.94,.074,black,0,pi/2,-.27)
   }
 }
 for(const s of [-1,1])rod([-3.12,1.369,.68*s],[3.12,1.369,.68*s],.037,rope)
 block(0,0,6.489,1.321)
}

function waterPlay(model){
 const a=.493,{k,pt,box,rod,rise,block}=site(model,-201.43,-350.71,a)
 // Archimedische Schraube am eingefassten Kiesbett.
 for(const t of [-1,1]){
   box(-1.193,.107,t*.366,3.35,.287,.208,0x9e998c,37)
   box(1.43,.732,t*.49,1.685,.157,.166,oak,19)
   for(const u of [.826,2.073])rod([u,rise(u,t*.48)-.176,t*.49],[u,1.023,t*.49],.15,timber)
 }
 box(-1.193,.149,0,3.38,.073,.532,0x658f91,45)
 rod([-2.374,.256,0],[1.059,1.119,0],.176,steel)
 for(let j=0;j<10;j++){
   const t=j/10
   k.cyl(...pt(-2.163+3.233*t,.307+.813*t,0),.384,.063,.384,metal,0,0,a,1.826)
 }
 k.halo(...pt(1.313,1.141,0),.718,.719,.571,steel,0,0,a,pi/2)
 rod([1.229,1.123,0],[1.293,1.424,.094],.045,metal)
 for(const t of [-1,1])for(let i=0;i<7;i++){
   const u=-2.852+.84*i,v=t*(1.442+.448*Math.sin(i*1.1))
   k.ell(...pt(u,rise(u,v)+.107,v),.859,.495+.21*Math.sin(i),.721,i%2?0x99968b:0xbcb7a2,37)
 }
 block(-.11,0,4.71,1.18)
}

export function playground(model){
 swings(model,-259.058,-362.131,-.099,1)
 swings(model,-179.617,-352.623,-.217,2)
 littleFort(model)
 tower(model)
 ropeBridge(model)
 climbingArch(model)
 waterPlay(model)
 const {pt,k,box,block,rod}=site(model,-186.528,-342.58,-.417)
 k.cyl(...pt(0,.134,0),2.012,.167,2.012,oak,19)
 k.cyl(...pt(0,.611,0),.169,1.133,.169,metal)
 for(const a of [0,pi/2,pi,pi*1.5]){
   const u=.808*Math.cos(a),v=.808*Math.sin(a)
   rod([u,.147,v],[u,.896,v],.057,steel)
   rod([u,.896,v],[0,1.025,0],.061,metal)
 }
 box(0,1.14,0,.139,.093,.126,0xc05134)
 block(0,0,1.76,1.76)
 // Seilbahn mit zwei gespreizten Stützenpaaren und frei hängendem Teller.
 const ropeway=site(model,-193,-336.21,-.21)
 for(const [u,h] of [[0,3.383],[18.053,2.979]]){
   for(const t of [-1,1]){
     ropeway.rod([u,ropeway.rise(u,t)-.213,t],[u,h,.025*t],.173,wood)
     model.ground.post(...ropeway.xy(u,t),.106)
   }
 }
 ropeway.rod([0,3.216,0],[18.053,2.835,0],.032,steel)
 ropeway.rod([11.64,2.971,0],[11.64,.742,0],.05,charcoal)
 k.cyl(...ropeway.pt(11.64,.717,0),.411,.095,.411,black)
 model.ground.post(...ropeway.xy(11.64,0),.217)
}
