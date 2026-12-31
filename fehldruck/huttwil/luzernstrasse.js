import {stoff} from './wind.js'
// Luzernstrasse vom Städtli bis zur Bahnquerung. Die Fassadenachsen sind
// auf die Aussenringe von swissBUILDINGS3D gelegt. Bodenniveaus in Metern
// über dem Nullpunkt des Spiels. Auslagen und Geschosshöhen angenähert
// nach Strassenansichten vom August/November 2022 und Mai/Juni 2023.
import {site} from './platzmodell.js'
import {paneMode} from './windowstyles.js'
import {display} from './displays.js'

const ivory=0xefe8d6,iron=0x303434,stone=0xb4ad9e,brown=0x694632,wine=0x903735,
 steel=0x858983,brass=0xb69665,green=0x245343,sage=0x73815c,blue=0x1d4f92,
 red=0xb52f31,dark=0x29383f,grass=0x547235,leaves=0x719343,pi=Math.PI

// Nr., EGID, Originalkante (von links gesehen), untere Schwelle, Putz.
const rows=[
 [1,1441720,294.76,-131.69,303.48,-131.03,7.19,0xf0e6d0],
 [2,1441709,289.99,-113.77,277.98,-118.14,8.46,0xe7dfc9],
 [3,1441724,303.48,-131.03,310.91,-130.46,7.19,0xf4ebd3],
 [5,1441721,310.91,-130.46,318.47,-129.88,7.18,0xe7d5ba],
 [7,1441722,318.63,-129.87,326.31,-130.51,7.19,0xf1e9dc],
 [9,1441723,330.95,-129.77,343.08,-131.78,6.76,0xe6e8e2],
 [10,1441730,357.73,-120.44,349.81,-118.61,7.65,0xe4dcca],
 [11,9017410,347.55,-133.05,375.62,-141.08,6.38,0xbdb08c],
 [12,1441731,366.02,-122.59,361.61,-121.63,6.53,0xe1d4bf],
 [14,1441739,370.55,-123.57,366.02,-122.59,6.54,0xefe0c7],
 [15,1441725,383.6,-144.79,396.38,-148.45,6.27,0xc6785c],
 [16,1441732,393.31,-131.7,381.06,-127.86,6.24,0xe2d8c3],
 [17,1441726,407.71,-150.38,420.04,-151.43,6.1,0xd7cb9d],
 ['17a',502116853,398.88,-149.17,405.67,-150.12,6.15,0xd5c8a6],
 ['18a',1441733,406.94,-134.13,395.12,-132.45,6.1,0xcac4b1],
 [21,1441736,449.54,-152.14,460.73,-151.27,5.51,0xe3a695],
 [23,1441727,464.55,-150.87,480.52,-148.48,5.25,0xe3bf55],
 [25,9017420,484.33,-147.17,512.72,-140.66,5.13,0xaeb7b9],
 [27,1441126,577.07,-136.26,585.62,-138.68,6.21,0xe0c7ac],
 [29,1441127,599.62,-139.41,611.28,-139.35,6.81,0xeee9de],
 [31,1441128,625.29,-137.45,639.54,-138.62,7.26,0xb8a38a],
 [35,1441129,681.63,-146.41,692.29,-148.3,8.99,0xe3d2ab],
 [36,1441133,692.53,-133.76,681.9,-131.53,9.24,0xe3ded0],
 [37,1441132,696.15,-148.99,713.41,-152.05,9.91,0xe1d1b5]
]
const fronts=new Map(),byId=new Map()
for(const [nr,id,x,z,X,Z,y,paint] of rows){
 const len=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
 const c=Math.cos(a),s=Math.sin(a)
 const pos=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 const row={nr,id,x,z,y,a,c,s,pos,paint,len,wall:[x,z,X,Z]}
 fronts.set(nr,row)
 byId.set(id,row)
}
export const luzernTon=id=>byId.get(id)?.paint

// Auf Rückseiten, Eckwänden und den Loggien bleiben die Quartierdetails.
export function luzernHaus(model,id,faces){
 const l=byId.get(id)
 if(!l)return
 for(const f of faces){
   const u=(f.midX-l.x)*l.c-(f.midZ-l.z)*l.s
   const v=(f.midX-l.x)*l.s+(f.midZ-l.z)*l.c
   const along=f.dx*l.c-f.dz*l.s
   if(along>.94&&Math.abs(v)<.76&&u>=-.1&&u<l.len+.1||
     id===1441127&&Math.abs(f.x-611.28)<.04&&f.len>10||
     id===1441128&&Math.abs(f.x-639.54)<.04&&along>.97||
     id===1441736&&Math.abs(f.x-461.11)<.04&&along>.97||
     id===9017420&&Math.abs(f.x-480.53)<.04&&along>.97){
     f.luzern=true
     f.pitch=0
   }
 }
}

// Die Stützmauer des Nähcenters, der Vorbau mit vier Trögen und
// die beiden Stufen vor der Papeterie werden auch beim Gehen gespürt.
const decks=[
 [1,.01,8.77,2.21,7.17,0],[3,.01,7.41,2.21,7.17,0],
 [5,1,2.55,.59,7.13,0],[7,2.68,5.15,.69,7.17,1],
 [9,.05,12.24,1.84,6.73,0],[10,.02,12.61,2.55,7.61,0],
 [2,.02,12.75,2.22,8.4,0],[2,-.99,.02,2.22,8.26,6],
 [12,.01,4.49,2.35,6.49,1],[14,.03,4.61,2.35,6.49,1],
 [16,.02,12.8,1.72,6.2,0],[29,4.41,11.55,1.18,6.8,0],
 [31,14.45,20,2.18,7.6,0],[35,.02,4.9,1.52,8.95,1],
 [36,2.06,6.1,.73,9.22,1],[37,6.33,9.9,1.35,9.87,3]
]
export function luzernStufen(add){
 for(const [nr,left,right,depth,y,count] of decks){
   const {pos}=fronts.get(nr)
   for(let i=0;i<=count;i++){
     const v=i?depth+(i-1)*.295:.015,d=depth+i*.295
     add([...pos(left,v),...pos(right,v),...pos(right,d),...pos(left,d)],'stone',()=>y-i*.141)
   }
 }
}
export function luzernVorplatz(){
 const zones=[]
 function area(surface,...points){
   zones.push({type:surface==='garden'?'garden':'yard',surface,rings:[points]})
 }
 area('garden',294,-118.96,311.3,-117.36,317.2,-114.05,315.6,-110.47,294.7,-115.56)
 area('slabs',294.7,-131.77,310.8,-130.57,310.91,-128.27,295.2,-129.54)
 area('apron',326.46,-130.68,330.93,-131.26,331.4,-127.83,326.6,-127.29)
 area('drive',371,-123.92,380.39,-126.76,383.17,-114.3,375,-112.98)
 area('slabs',383.45,-144.8,396.44,-148.49,397.62,-144.59,384.68,-140.84)
 area('apron',396.48,-148.54,407.8,-150.34,408.21,-146.31,397.71,-144.52)
 area('garden',422.14,-154.96,431.47,-155.66,431.06,-151.31,422.97,-150.56)
 area('garden',576.95,-136.42,585.61,-138.9,586.57,-135.58,577.51,-133.86)
 area('drive',586.77,-135.5,598.05,-136.02,598.46,-147.62,588.45,-149.1)
 area('garden',619.21,-143.54,624.82,-144.78,625.56,-136.84,620.01,-136.65)
 area('gravel',657.37,-140.94,673.33,-145.85,673.42,-162.28,658.32,-158.7)
 area('garden',693.93,-133.5,703.01,-135.31,702.72,-128.27,701.05,-127.34,696.75,-128.29)
 return zones
}

// Sichtachsen zu den jeweils tatsächlich gesichteten Panoramen. Die
// Aufschrift der Gerberei und der Bar entspricht dem Aufnahmejahr.
export const luzernViews=[
 [1,'Crazy Sound · 1/3',[47.1133391,7.8511256,0],[309.3,-120.9,.22],[294.76,-131.69,310.91,-130.46]],
 [2,'Nähcenter',[47.1133391,7.8511256,245],[293.3,-124,.205]],
 [5,'Doppelschaufenster',[47.1133391,7.8511256,33],[309.4,-119.8,.25]],
 [7,'Erkerhaus',[47.1133387,7.851383,8],[320.4,-119.9,.23]],
 [9,'Sägesser & Flückiger',[47.1133656,7.8515875,346],[332.1,-120.75,.178]],
 [11,'Schuhmacherei',[47.1134101,7.8518419,331],[356.84,-126.2,.159],[347.55,-133.05,353.42,-134.73]],
 [14,'Papeterie Kohler',[47.1134327,7.8519693,173],[367,-130.8,.132]],
 [15,'Terrassenhaus',[47.1134786,7.8522186,355],[384.59,-136.32,.194]],
 [16,'bike STOP feilenhauer',[47.1134786,7.8522186,185],[390,-139,.146]],
 [23,'Fuhrimann',[47.113505,7.8533713,10],[477.8,-139.8,.144]],
 [25,'Elektro Gander',[47.1134853,7.8537437,345],[501,-136.6,.06]],
 [29,'Thai Garden',[47.1134392,7.8551587,351],[612.11,-130.05,.19]],
 [31,'Gerberei Graber',[47.1134462,7.8554191,27],[634.77,-130.12,.153],[635.12,-138.25,645.37,-139.81]],
 [35,'Schlosserei Greub',[47.1135137,7.8560654,33],[688.8,-137.74,.193]]
].map(([nr,name,pano,view,wall])=>{
 const f=fronts.get(nr)
 return {id:f.id,address:'Luzernstrasse '+nr,name,photo:true,wall:wall??f.wall,pano,view}
})

function facade(model,f){
 const {id,x,z,a,len,y}=f,k=model.kit
 const c=Math.cos(a),d=Math.sin(a)
 const pos=(u,v)=>[x+c*u+d*v,z-d*u+c*v]
 const {box,rod,pt:p,block}=site({...model,height:()=>y},x,z,a)
 const at=(u,v)=>model.height(...pos(u,v))-y
 const poster=(stamp,u,h,v,w,t)=>k.poster(stamp,...p(u,h,v),w,t,a)
 const label=(title,u,h,v,w,t,fg=iron,bg=ivory)=>{
   box(u,h,v-.036,w+.027,t+.025,.068,bg)
   k.sign(title,...p(u,h,v+.004),w,t,a,fg,bg)
 }
 function planter(u,h,v,w,col=stone,flowers=true){
   box(u,h+.14,v,w,.28,.36,col)
   box(u,h+.265,v,w+.05,.062,.394,col)
   box(u,h+.296,v,w-.06,.04,.3,brown)
   for(let i=0,n=Math.ceil(w/.265);i<n;i++){
     const b=u+w*((i+.5)/n-.5),t=flowers?.28:.53+.34*Math.abs(Math.cos(b*11))
     k.ell(...p(b,h+.26+t*.45,v),.36,t,.37,i%3?grass:leaves,32)
     if(flowers)k.ell(...p(b+.025,h+.537+.057*Math.sin(11*b),v+.11),.166,.149,.16,i%4?red:0xe97870)
   }
 }
 function rail(l,r,h,v,colour=iron,pitch=.19,t=.84){
   const n=Math.ceil((r-l)/pitch)
   for(let i=0;i<=n;i++)box(l+i*(r-l)/n,h+t*.5,v,.026,t,.029,colour)
   for(const b of [.08,t])box((l+r)/2,h+b,v,r-l+.03,.039,.048,colour)
 }
 function deck(u,h,w,d,colour=stone,bar=iron){
   box(u,h-.114,d*.5-.018,w,.228,d+.055,colour)
   rail(u-w*.48,u+w*.48,h,d-.055,bar)
   for(const side of [-1,1]){
     const l=u+side*w*.48
     rod([l,h+.84,0],[l,h+.84,d-.055],.043,bar)
     rod([l,h+.08,0],[l,h+.08,d-.055],.035,bar)
     rod([l,h-.63,0],[l,h-.226,d*.86],.101,colour)
   }
 }
 function window(u,b,w=1.22,h=1.66,trim=ivory,shutter=0,profile=0){
   box(u,b+h*.5,.074,w+.18,h+.19,.172,trim)
   box(u,b+h*.5,.167,w+.058,h+.06,.045,iron)
   box(u,b+h*.5,.199,w,h,.052,dark,paneMode(id*31+Math.round(u*391+b*19),profile))
   box(u,b-.086,.177,w+.295,.116,.328,trim)
   if(shutter)for(const side of [-1,1]){
     const t=Math.min(.49,w*.405)
     box(u+side*(w*.5+.122+.5*t),b+h*.5,.144,t,h+.086,.092,shutter,35)
   }
 }
 function shop(u,w,kind,col=steel,b=.38,h=2.51,seed=0){
   const mid=(h+b)/2
   box(u,mid,.023,w,h-b,.087,dark)
   box(u,b*.5-.123,.14,w,b+.246,.311,col)
   for(const side of [-1,1])box(u+side*(w/2-.033),mid,.202,.067,h-b,.415,col)
   for(const t of [b,h])box(u,t,.202,w,.073,.415,col)
   if(kind)display({k,id,box,poster},kind,u,w-.125,b+.038,h-.037,seed+id,col)
   else box(u,mid,.137,w-.134,h-b-.085,.078,seed||0x344649,34)
   box(u,mid,.378,w-.105,h-b-.05,.021,0x9ecedf,8)
 }
 function door(u,w=1.16,col=brown,h=2.4,level=0,solid=false){
   const b=Math.max(level,at(u,.46)+.01)
   box(u,b-.113,.216,w+.19,.244,.506,stone)
   box(u,(b+h)/2,.085,w+.16,h-b+.125,.192,col)
   for(const side of [-1,1])box(u+side*(w/2+.038),(b+h)/2,.184,.103,h-b,.115,col)
   box(u,(h+b)/2+.122,.195,w-.123,h-b-.388,.076,solid?col:dark,solid?19:34)
   box(u+w*.32,b+1,.272,.047,.438,.082,steel)
 }
 function shade(u,w,h,d,col,stripe){
   const count=stripe?Math.round(w/.154):1
   const a=.224
   for(let i=0;i<count;i++){
     const l=u+w*((i+.5)/count-.5),paint=i%2?ivory:col
     box(l,h-d*.5*Math.tan(a),d*.5+.055,w/count+.003,.058,d/Math.cos(a),paint,0,a)
     box(l,h-.075-d*Math.tan(a),d+.055,w/count+.004,.152,.046,paint)
   }
   for(const side of [-1,1]){
     const l=u+side*(w*.5-.119)
     rod([l,h-.637,.1],[l,h-d*Math.tan(a),d],.032,steel)
   }
 }
 return {k,id,p,box,rod,at,pos,block,poster,label,planter,rail,deck,window,door,shop,shade,len,a}
}

function zeile(nr,s){
 const {len,box,window,door,shop,shade,deck,label,rod,rail}=s
 const paint=nr===5?0xac4854:nr===7?0x98a692:0x336756
 const trim=nr===7?ivory:0xd1b590
 const cols=nr===1?[3.26,6.19]:[1.26,len*.5,len-1.26]
 // Segmentierte Gesimse und die Giebeldreiecke über der Mittelachse.
 box(len/2,3.36,.082,len,.188,.228,trim)
 // Mehrteiliges Gesims unter der gemessenen Dachkante.
 for(const [h,d] of [[10.94,.228],[11.113,.418],[11.287,.603]])
   box(len/2,h,d*.49,len,.179,d+.041,ivory)
 box(len/2,11.436,.328,len,.145,.751,brown,19)
 for(let i=0;i<6;i++)box((i+.5)*len/6,10.816,.149,.181,.251,.334,trim)
 if(nr===3||nr===7)rod([.091,-.128,.154],[.091,11.217,.154],.086,steel)
 for(const u of cols){
   const balcony=nr===3&&u===cols[2]||nr===5&&u===cols[0]||nr===7&&u===cols[1]
   for(let j=0;j<2;j++){
     const b=!j&&balcony?3.65:4.19+j*3.17,h=!j&&balcony?2.31:1.77
     window(u,b,1.19,h,trim)
     const blind=((Math.floor(u*2)+nr+j*3)%7)*.25+.11
     box(u,b+h-blind*.5,.257,1.198,blind,.046,paint,35)
     box(u,b+h+.177,.145,1.62,.124,.339,trim)
   }
   if(nr!==1&&u===cols[1])for(const side of [-1,1])rod([u+side*.8,6.17,.193],[u,6.49,.193],.083,trim)
   if(balcony){
     deck(u,3.59,2.29,.934,stone,iron)
     for(let j=-2;j<=2;j++)s.k.halo(...s.p(u+j*.395,4.028,.899),.35,.534,.27,iron,0,0,s.a)
   }
 }
 if(nr===1){
   door(2.55,1.11,0xc2b8a7,2.68,0,true)
   door(6.12,1.42,ivory,2.71)
   shop(7.76,1.71,null,ivory,.21,2.76)
   shade(6.87,3.68,3.17,.68,ivory)
 }else if(nr===3){
   shop(2.48,4.98,null,ivory,.29,2.77)
   label('CRAZY',2.38,1.94,.413,1.44,.423,0xe6813d,iron)
   label('SOUND BAR',2.38,1.605,.413,1.16,.217,0xe6813d,iron)
   shade(2.48,5.02,3.17,.68,ivory)
   door(6.24,1.08,ivory,2.78)
   box(6.28,1.26,.259,.848,1.98,.023,steel,35)
 }else if(nr===5){
   door(1.36,1.03,brown,2.76)
   door(4.93,1.01,0x774339,2.47)
   for(const u of [3.24,6.43])shop(u,1.8,'gifts',ivory,.51,2.49)
   shade(4.92,5.05,2.99,.861,0x655e4b,true)
   for(let i=0;i<4;i++)box(.31,1.17+i*.15,.196,.44,.131,.227,steel)
 }else{
   for(const u of [1.64,5.74])shop(u,1.87,null,stone,.46,2.61)
   door(3.65,1.095,iron,2.64)
   shade(1.65,1.97,2.79,.448,0xe1a17e,true)
   for(const u of [2.79,4.51])box(u,1.66,.132,.483,.93,.203,iron)
   box(7.14,6.75,.292,1.15,6.72,.62,ivory)
   for(const b of [4.17,7.31])box(7.15,b+.903,.634,.86,1.76,.068,dark,paneMode(140*b))
 }
}

function amAbzweig(model,nr,s,velo){
 const {k,p,box,window,door,shop,shade,deck,label,rod,rail,at,block,planter,pos}=s
 switch(nr){
 case 2:
   // Nähcenter am Hang. Putz auf dem hohen Sockel, Geländer bis zur seitlichen Treppe.
   for(const u of [1.91,5.49,9.35,11.69])shop(u,u<7?3.24:1.79,'fashion',steel,.31,2.56)
   door(7.72,1.06,steel)
   box(6.31,2.97,.787,12.81,.24,1.72,steel)
   label('BERNINA',10.51,3.31,1.579,2.89,.601,red)
   rail(.04,12.63,-.03,2.15,steel)
   block(6.32,2.15,12.59,.054)
   for(const u of [2.04,6.6,10.82])for(const h of [3.84,6.57]){
     window(u,h,2.39,1.26,stone,0,3)
     if(u<3||u>8)box(u,h+.857,.24,2.33,.805,.065,0x89333a,35)
   }
   break
 case 9:
   for(const u of [3.2,9.17]){
     shop(u,4.39,'furniture',brass,.42,2.52)
     shade(u,5.91,3.091,1.27,0x59785f,true)
   }
   door(6.17,1.42,brass)
   for(const u of [2.28,6.17,10.04]){
     window(u,u===6.17?3.32:3.87,u===6.17?1.27:1.68,u===6.17?1.92:1.37,ivory,0x247649)
     window(u,5.94,1.68,.883,ivory,0x247649)
   }
   deck(6.17,3.29,2.74,.78,stone)
   for(const u of [5.21,7.14])planter(u,3.31,.53,.69)
   box(14.3,2.41,-.315,4.08,.16,1.98,steel)
   for(const u of [12.54,16.07])rod([u,2.29,.63],[u,2.3,-2.61],.091,steel)
   break
 case 10:
   for(const u of [1.63,3.72]){
     window(u,.49,1.98,1.92,stone)
     box(u,1.67,.264,2.03,1.482,.054,ivory,35)
   }
   for(const u of [1.41,4.03,6.68])window(u,u===4.03?3.14:3.72,1.14,u===4.03?2.07:1.49,stone,wine)
   deck(4.03,3.17,2.89,1.19,ivory,steel)
   box(4.03,3.54,1.19,2.91,.793,.123,ivory)
   for(const u of [2.66,5.39])box(u,4.11,.63,.087,1.75,1.14,0x97b6c2,8)
   planter(4.03,3.77,1.04,1.31)
   shop(7.31,1.43,null,brown,.65,2.48)
   box(8.86,2.73,.588,4.411,.23,1.91,0x473b39)
   for(let i=0;i<4;i++){
     const u=1.02+i*1.634
     for(const a of [-.466,.466])box(u+a,.05,2.13,.26,.23,.297,stone)
     planter(u,.156,2.13,1.474,stone,false)
   }
   rail(6.91,12.51,0,2.454,iron)
   block(6.45,2.264,12.21,.35)
   break
 case 11:
   box(14.6,3.06,.089,29.22,.128,.209,stone)
   for(let i=0;i<11;i++){
     const u=1.26+i*2.64
     window(u,4.08,1.21,1.879,0x95846c)
     if(i===1||i===5||i===9)door(u,1.11,i===1?brown:steel,2.51)
     else shop(u,1.46,i<2?'shoes':i<5?'office':i<9?'gallery':'studio',stone,.53,2.58,i)
   }
   label('Schuhmacherei',3.89,2.76,.366,2.39,.344,0xebc885,iron)
   label('alzheimer',11.79,1.55,.42,1.162,.275,red)
   box(5.31,.381,.944,2.18,.154,.588,0x9d7748,19)
   for(const u of [4.56,6.06])box(u,.098,.944,.31,.474,.39,brown,19)
   block(5.31,.944,2.18,.588)
   break
 case 12:
   shop(1.469,2.44,null,0x62333b,.374,2.34)
   box(1.48,1.39,.42,.063,2.1,.093,0x62333b)
   box(1.48,1.19,.42,2.4,.068,.073,0x62333b)
   door(3.47,1.071,0x8e5133,2.44,0,true)
   window(1.75,3.47,2.072,1.44,stone,wine)
   shade(2.14,4.16,2.646,.54,0x735453,true)
   break
 case 14:
   shop(2.834,2.67,'books',stone,.34,2.451)
   label('Papeterie   Kohler   Bücher',2.823,2.044,.451,2.552,.44,ivory,0x30433f)
   label('KOHLER',.814,2.179,.118,1.063,.318,ivory,green)
   shade(2.87,2.89,2.642,.54,0x735453,true)
   window(2.44,3.464,2.09,1.446,stone,wine)
   for(let i=0;i<6;i++)box(-.223,.071+i*.159,2.71,.16,.163,.161,i%2?iron:0xf8af2c)
   break
 case 15:
   shop(3.41,4.026,null,ivory,.363,2.69)
   shop(9.84,4.066,null,ivory,.363,2.69)
   door(6.58,1.551,ivory,2.79)
   shade(6.6,12.97,3.03,.482,0xe4dac8)
   deck(6.6,3.22,14.31,1.456,0xca805f,steel)
   box(6.6,3.43,1.43,14.31,.47,.162,0xcd8066)
   for(const u of [2.89,6.69,10.37])window(u,u===6.69?3.33:3.74,1.574,u===6.69?2.08:1.67,stone,brown)
   for(const u of [4.716,8.6])window(u,6.37,1.481,1.271,stone,brown)
   planter(12.76,at(12.76,1.13),1.13,1.45,0xefbd29)
   block(12.76,1.13,1.45,.363)
   break
 case 16:
   for(const [u,w] of [[2.87,5.178],[9.84,5.246]]){
     shop(u,w,null,stone,.356,2.347)
     box(u,2.078,.408,w,.165,.032,red)
     // Die Veloauslage liegt hinter dem vordersten Glas.
     for(const x of [u-1.265,u+1.163]){
       for(const du of [-.57,.57])k.halo(...p(x+du,.862,.283),.683,.683,.542,iron,0,0,s.a)
       const frame=x>u?0x72a7bc:0xcca63a
       for(const [a,h,b,H] of [[-.57,.862,-.23,1.29],[-.23,1.29,-.086,.84],
         [-.57,.862,-.086,.84],[-.086,.84,.391,1.255],[.391,1.255,-.23,1.29],[.391,1.255,.57,.862]])
         rod([x+a,h,.321],[x+b,H,.321],.061,frame)
       box(x-.23,1.35,.281,.247,.061,.073,iron)
       rod([x+.39,1.26,.285],[x+.294,1.473,.285],.029,steel)
       box(x+.25,1.467,.275,.182,.037,.133,iron)
       k.cyl(...p(x-.086,.83,.319),.191,.033,.191,iron,0,pi/2,s.a)
     }
   }
   // Schwarze Reklamefahne auf dem Fusskreuz am östlichen Rand.
   const b=at(.338,1.294)
   box(.338,b+.029,1.294,.754,.052,.093,steel)
   box(.338,b+.031,1.294,.091,.054,.694,steel)
   rod([.338,b,1.294],[.338,b+3.14,1.294],.044,steel)
   box(.338,b+2.11,1.511,.039,2.043,.482,iron,stoff(1.0215))
   for(const side of [-1,1])
     k.sign('feilenhauer',...p(.338+.023*side,b+2.12,1.507),1.871,.332,s.a+side*pi/2,ivory,iron,pi/2,0,74,stoff(1.0115,true))
   block(.338,1.294,.165,.439)
   label('bike STOP  feilenhauer',10.34,2.07,.458,3.172,.302,ivory,red)
   door(6.335,1.3,steel,2.365)
   for(const u of [2.15,5.47,10.58])window(u,3.79,u===5.47?2.09:1.38,1.458,ivory,0,3)
   for(const u of [3.08,5.45]){
     for(const v of [.676,1.481])rod([u,-.037,v],[u,1.087,1.09],.043,iron)
     block(u,1.08,.064,.801)
   }
   rod([3.08,1.086,1.09],[5.45,1.086,1.09],.036,iron)
   planter(12.081,at(12.081,1.23),1.23,1.09,0xae5443)
   block(12.081,1.23,1.092,.36)
   for(const [u,col] of [[-1.16,red],[-1.97,green]])velo(model,...pos(u,1.61),s.a+1.24,col,0)
   break
 case '17a':
   for(const u of [1.78,5.03]){
     box(u,.934,.02,2.814,1.94,.093,brown,19)
     label('P',u,1.529,.084,.28,.239,ivory,iron)
   }
   break
 case 17:
   for(const u of [2.04,5.647,9.61]){
     window(u,.832,u>4?2.122:1.28,1.58,stone,sage)
     window(u,3.747,u>4&&u<7?1.87:.918,1.437,stone,sage)
   }
   box(11.87,1.09,.153,.537,.387,.38,0xefa62e)
   box(11.87,1.165,.358,.426,.054,.049,brown)
   break
 case '18a':
   for(const u of [2.765,6.08])window(u,1,1.43,1.48,stone,wine)
   door(9.52,1.18,ivory,2.461,0,true)
   door(10.86,1.18,ivory,2.461,0,true)
   for(const u of [9.52,10.86])box(u,1.656,.264,.276,.276,.055,iron,0,0,pi/4)
   for(const u of [2.556,5.445,8.935])window(u,3.441,1.23,1.463,stone,wine)
   break
 }
}

function elektro(model,nr,s){
 const {k,p,box,window,door,shop,deck,label,rod,rail,at,block,planter}=s
 if(nr===21){
   // Rosa Villa mit vorspringendem Mittelteil und der anschliessenden Dachterrasse.
   for(const [u,v,w] of [[1.67,0,3.46],[5.71,.37,4.27],[9.62,0,3.16]]){
     for(const side of [-1,1])box(u+side*(w/2-.1),3.37,v+.079,.215,6.88,.227,ivory)
     box(u,3.387,v+.136,w,.169,.294,ivory)
     for(const h of [.89,4.266]){
       // Die Fensternische der mittleren Achse liegt 37 cm weiter vorn.
       const local=facade(model,{...fronts.get(nr),x:s.pos(0,v)[0],z:s.pos(0,v)[1]})
       local.window(u,h,w>4?2.033:1.346,1.688,ivory)
       box(u,h+1.891,v+.205,w*.64,.146,.312,ivory)
       if(w>4)for(const d of [-1,1])rod([u+d*1.235,h+1.95,v+.193],[u,h+2.224,v+.193],.122,ivory)
     }
   }
   box(13.447,1.21,-.231,2.798,2.41,.152,ivory)
   for(let j=0;j<11;j++)box(13.44,.08+j*.207,-.149,2.77,.021,.041,steel)
   box(13.378,4.462,-.179,3.571,.247,.682,stone)
   for(let i=0;i<22;i++)box(11.729+i*.157,5.165,.073,.137,1.257,.113,0x977555,19)
   box(13.382,5.791,.08,3.517,.082,.151,brown)
   return
 }
 if(nr===23){
   for(const [u,w] of [[1.862,3.23],[5.137,3.096]])shop(u,w,null,ivory,.169,2.454,0xb8c9c3)
   for(let i=0;i<7;i++)for(let j=0;j<11;j++)
     box(6.896+i*.183,.2+j*.208,.119,.171,.19,.211,(i+j)%2?0x91abb3:0xb7c9c3,34)
   door(8.791,1.07,steel)
   door(10.015,1.035,iron)
   shop(13.092,5.025,'office',steel,.402,2.489)
   box(13.072,2.243,.394,4.938,.708,.049,ivory)
   label('Fuhrimann',13.061,2.374,.433,2.74,.341,blue)
   label('Heizung   Sanitär   Energie',13.061,2.025,.433,2.964,.147,red)
   for(const u of [6.167,10.05,13.943])window(u,3.853,u===10.05?.96:1.817,1.462,steel,0,3)
   box(8.074,2.863,.146,16.18,.471,.657,ivory)
   for(const d of [0,pi]){
     const x=11.413+.205*Math.cos(d)
     k.sign('Fuhrimann',...p(x,.794,1.443),.695,.273,s.a+pi/2+d,blue,ivory)
   }
   for(const v of [1.06,1.826])for(const side of [-1,1])rod([11.413+side*.353,at(11.413,v),v],[11.413,1.127,v],.047,iron)
   box(11.413,.642,1.443,.384,.92,.769,iron)
   block(11.413,1.443,.55,.77)
   return
 }
 // Elektro Gander. Blaue Dachblende, Einschnitte der Eingangstüren,
 // durchgehendes Werbefeld ohne Figuren, seitlicher geschlossener Teil.
 const wing=facade(model,{...fronts.get(nr),x:480.53,z:-148.48,a:-.15978})
 wing.shop(1.95,3.786,null,ivory,.399,2.367,0x9ca69c)
 wing.box(1.962,2.765,.169,4.01,.46,.55,blue)
 box(14.5,2.715,.156,29.223,.426,.729,blue)
 for(const u of [1.798,4.991,11.111,13.755])shop(u,u<4?2.763:2.336,'tech',stone,.29,2.364)
 label('ELEKTRO GANDER AG',1.81,2.211,.451,2.49,.252,blue)
 label('KUNDENCENTER',4.988,2.213,.451,2.11,.253,blue)
 box(6.878,1.774,.562,.831,3.829,.6,ivory)
 door(8.502,1.83,0xb5b6ac,2.42,0,true)
 for(const u of [15.944,17.238])door(u,1.17,steel,2.411)
 box(23.394,1.271,.106,10.794,2.346,.22,ivory)
 label('ELEKTRO GANDER AG',21.444,2.049,.244,6.12,.44,blue)
 label('24-STUNDEN-SERVICE',25.076,.511,.244,6.28,.302,blue)
 for(let i=0;i<4;i++){
   const u=19.46+i*1.642
   box(u,1.053,.237,.838,1.352,.083,steel)
   box(u,1.05,.285,.796,1.312,.038,ivory)
   if(i%2)k.cyl(...p(u,.954,.336),.594,.062,.594,dark,0,pi/2,s.a)
   else for(const d of [-1,1])box(u,1.092+d*.292,.326,.681,.048,.069,steel)
 }
}

function restaurant(model,s){
 const {k,p,box,window,door,shop,label,rod,rail,at,block,planter,a}=s
 window(2.255,.776,.862,1.305,stone)
 door(6.29,1.034,steel,2.237)
 shop(4.899,1.431,'cafe',steel,.156,2.21)
 shop(8.984,4.049,'cafe',steel,.24,2.184)
 for(const [u,c] of [[8.49,red],[8.95,ivory],[9.59,blue],[10.23,ivory],[10.69,red]])
   box(u,1.194,.343,c===blue?.806:.442,1.846,.039,c,32)
 box(5.917,2.42,.586,11.963,.296,1.823,0x73a98f)
 for(let i=0;i<5;i++)box(5.915,2.331+i*.042,1.51,11.911,.042,.047,[red,ivory,blue,ivory,red][i])
 for(const u of [.32,7.75,11.535]){
   const b=at(u,1.174)
   box(u,(b+2.22)/2,1.174,.114,2.32-b,.116,steel)
   block(u,1.174,.114,.116)
 }
 label('THAI   GARDEN',4.17,2.964,.36,3.384,.468,green)
 for(const u of [1.576,5.762])window(u,3.454,1.182,1.388,ivory,green)
 // Am Anbau liegt lediglich ein kleines, hoch gesetztes Fenster.
 const side=facade(model,{...fronts.get(29),x:611.28,z:-139.35,a:Math.atan2(10.81,4.75)})
 side.window(7.114,1.128,1.346,.673,steel)
 side.box(5.853,-.476,.044,11.69,.866,.113,steel)
 // Tür auf der Stirnseite hinter der hölzernen Laube.
 window(4.352,5.441,1.013,1.662,brown)
 // Geländer und Laube getrennt auf das niedrigere seitliche Dach setzen.
 rail(8.87,11.53,2.591,.06,steel,.149,.896)
 box(4.515,5.307,.657,6.024,.198,1.412,brown,19)
 for(let i=0;i<32;i++)box(1.63+i*.188,5.875,1.298,.118,.974,.094,i%4?brown:0x9d7350,19)
 box(4.51,6.365,1.295,6.07,.109,.118,brown)
 for(const u of [1.73,4.08,7.17])rod([u,4.522,.019],[u,5.24,1.247],.127,brown)
 for(const [u,w,v] of [[1.132,1.756,1.56],[2.991,1.751,1.506],[10.67,1.307,1.535]]){
   planter(u,at(u,v),v,w,steel)
   block(u,v,w,.36)
 }
 for(const [u,thai] of [[8.976,true],[10.782,false]]){
   rod([u,2.52,.141],[u,5.621,.141],.05,steel)
   box(u+.588,5.102,.151,1.142,.858,.043,red,32)
   if(thai){
     box(u+.588,5.102,.15,1.15,.596,.053,ivory)
     box(u+.588,5.102,.15,1.152,.305,.076,blue)
   }else{
     box(u+.588,5.102,.156,.547,.155,.058,ivory)
     box(u+.588,5.102,.156,.155,.55,.061,ivory)
   }
 }
 rod([.051,3.826,.038],[.051,3.826,1.761],.066,iron)
 k.cyl(...p(.051,3.381,1.128),.879,.117,.879,green,0,pi/2,a+pi/2)
 for(const d of [-1,1])k.sign('Thai Garden',...p(.051+d*.065,3.377,1.128),.755,.204,a+d*pi/2,ivory,green)
}

function gerberei(model,s){
 const {box,window,door,shop,label,at,block,k,p}=s
 for(const u of [2.261,4.927,7.63,10.14,12.63]){
   window(u,3.836,u===12.63?2.133:1.153,1.535,stone,u===12.63?0:wine)
   if(u===7.63)door(u,1.097,ivory,2.483)
   else if(u===12.63)shop(u,2.773,null,stone,.755,2.383,0x66766e)
   else window(u,.725,1.147,1.482,stone,wine)
 }
 box(7.11,3.129,.044,14.202,.116,.175,brown,19)
 label('Gerberei',12.658,3.397,.189,2.1,.41,0x663c2d)
 label('Fritz Graber',12.658,3.076,.186,2.097,.199,0x663c2d)
 // Der Ladeneingang springt hinter die längere Hauptwand zurück.
 const back=facade(model,{...fronts.get(31),x:639.54,z:-139.05,a:.12964,y:7.614})
 back.door(1.276,1.07,brown,2.356)
 back.window(4.328,.874,1.364,1.263,stone)
 for(const u of [1.23,4.274])back.window(u,3.275,1.537,1.554,stone,wine)
 back.shade(2.876,5.499,2.846,1.516,0x756047)
 // Rollständer und verschieden lange Dekofelle auf dem Vorplatz.
 for(const u of [17.185,19.037]){
   box(u,1.229,1.097,.056,1.858,.055,iron)
   box(u,.389,1.097,.081,.072,.705,iron)
   for(const v of [.811,1.377])k.cyl(...p(u,.329,v),.133,.092,.133,iron,0,pi/2,s.a+pi/2)
 }
 box(18.111,2.129,1.097,1.944,.048,.059,iron)
 for(const [i,col] of [0x784e39,0x493e34,ivory].entries()){
   const u=17.503+i*.607
   k.ell(...p(u,1.514,1.158),.684,1.334-i*.088,.238,col,32)
   for(const side of [-1,1])k.ell(...p(u+side*.213,1.142,1.134),.22,.628-i*.064,.214,col,32)
   if(i===0)k.ell(...p(u-.095,1.697,1.247),.35,.389,.084,ivory,32)
 }
 block(18.111,1.097,1.933,.712)
 // Kleiner Läufer im Schaufenster zwischen den beiden Hausteilen.
 for(let i=0;i<8;i++)box(11.609+i*.286,1.627,.245,.276,1.337,.035,[0x886852,0xb9a27d,ivory,0x59412e][i%4],32)
}

function werkstatt(s){
 const {k,p,box,window,door,label,rod,rail,at,block,planter}=s
 door(2.131,1.611,steel,2.817)
 for(const u of [3.928,6.941,9.061]){
   window(u,.929,1.015,1.69,ivory)
   rail(u-.416,u+.416,.872,.298,iron,.182,1.327)
   planter(u,.619,.39,1.017,0x775841)
 }
 for(const h of [4.331,7.523])for(const u of [1.697,4.127,6.662,9.114]){
   window(u,h,1.19,1.713,ivory,green)
   planter(u,h-.313,.384,.996,brown)
 }
 label('H. GREUB',5.453,1.972,.165,1.035,.278)
 label('SCHLOSSEREI',5.453,1.745,.163,1.035,.12)
 label('DEUTZ   FAHR',.714,2.714,.17,1.267,.491,red)
 for(let i=0;i<3;i++)box(.668+i*.318,1.143,.18,.302,.252,.28,steel)
 for(const u of [5.996,7.114,8.226,9.33,10.41]){
   const h=at(u,1.284)
   for(let j=0;j<3;j++){
     const d=j*(2*pi/3)
     rod([u+.341*Math.cos(d),h-.075,1.284+.341*Math.sin(d)],
       [u+.341*Math.cos(d),h+.928,1.284+.341*Math.sin(d)],.018,iron)
   }
   for(const y of [.187,.582,.902])k.halo(...p(u,h+y,1.284),.71,.71,.224,iron,0,pi/2)
 }
 block(8.2,1.284,5.149,.723)

 // Schmaler, in swissBUILDINGS3D ausgelassener Ausstellungsanbau.
 // Die Dachneigung fällt zur Hauswand der Nr. 37.
 box(12.74,1.248,-1.66,3.923,2.916,3.348,0xc8bca4,37)
 box(12.74,3.175,-1.649,4.173,.178,4.035,0x786450,19,0,-.235)
 for(let i=0;i<32;i++){
   const u=10.842+i*.122,h=.855-i*.0267
   box(u,2.678+h/2,.082,.117,h+.09,.198,0xc7b997,19)
 }
 box(12.704,1.592,.137,3.343,1.873,.282,dark)
 for(const y of [.713,1.482,2.49])box(12.69,y,.292,3.234,.082,.29,stone)
 for(let i=0;i<4;i++){
   const u=11.438+i*.601
   box(u,.894,.325,.453,.289,.143,i%2?0x245741:steel)
   k.halo(...p(u,1.091,.341),.217,.185,.314,iron,0,0,s.a)
   k.cyl(...p(u,1.687,.326),.24,.331,.175,i%2?green:0x377987)
 }
 box(12.704,1.594,.449,3.361,1.792,.027,0xa0c9d5,8)
 block(12.821,-1.64,3.631,3.86)
}

function weiter(model,nr,s){
 const {k,p,box,window,door,shop,label,rod,rail,at,block,planter}=s
 if(nr===27){
   box(4.29,.232,.036,8.593,.567,.181,blue)
   for(const u of [1.465,5.773])window(u,1,1.234,1.626,ivory,brown)
   door(7.832,1.047,blue,2.281,0,true)
   for(let i=0;i<13;i++)box(.47+i*.65,3.33,.123,.127,.184,.344,brown)
   for(const u of [1.086,3.862,6.304]){
     const v=1.156,y=at(u,v)
     planter(u,y,v,1.124,stone,false)
     block(u,v,1.14,.365)
   }
   // Gitterzaun der niedrigen Vorgarteneinfassung. Zugang bei der blauen Tür.
   for(const [l,r] of [[.15,6.831],[8.92,10.104]]){
     const h=u=>at(u,2.353)
     const n=Math.ceil((r-l)/.275)
     for(let j=0;j<=n;j++){
       const x=l+(r-l)*j/n
       for(const side of [-1,1]){
         const t=Math.min(r,Math.max(l,x+side*.604))
         if(t!==x)rod([x,h(x),2.35],[t,h(t)+.821,2.35],.014,steel)
       }
       if(j%6===0||j===n)rod([x,h(x)-.034,2.35],[x,h(x)+.937,2.35],.044,steel)
     }
     rod([l,h(l)+.831,2.35],[r,h(r)+.831,2.35],.046,steel)
     block((l+r)/2,2.35,r-l,.056)
   }
   return
 }
 if(nr===36){
   door(5.219,1.07,brown,2.29)
   window(5.219,3.732,1.326,1.46,stone,green)
   box(5.975,2.111,.243,.132,.286,.376,iron)
   box(5.975,2.069,.36,.121,.156,.214,0xffefab,12)
   return
 }
 for(const u of [1.358,3.942,6.707,9.332,12.109,14.825]){
   window(u,3.591,1.373,1.578,stone,green)
   if(u===9.332)door(u,1.366,steel,2.421)
   else window(u,.493,1.574,1.426,stone)
 }
 box(9.177,2.827,.871,3.179,.173,1.879,brown,19,.163)
 for(const u of [7.737,10.603]){
   rod([u,at(u,1.495),1.495],[u,2.711,1.495],.105,brown)
   block(u,1.495,.11,.111)
 }
}

function vorgarten(model){
 const {box,pt,k,rise,rod,block}=site(model,294.2,-117.91,-.14)
 // Schmaler Staudenstreifen mit Jungbaum und vier Pfählen neben dem Nähcenter.
 for(let i=0;i<31;i++){
   const u=.324+i*.572,v=1.255+.888*Math.sin(13.11*i),h=rise(u,v)
   k.ell(...pt(u,h+.183,v),.925,.44+.303*Math.sin(3.27*i),.844,i%3?leaves:grass,32)
   if(i%2)k.ell(...pt(u,h+.407,v),.241,.224,.279,i%3?0xd09d41:ivory,32)
 }
 const u=8.164,v=1.12,h=rise(u,v)
 for(const j of [-.345,.345])for(const d of [-.345,.345]){
   rod([u+j,rise(u+j,v+d)-.107,v+d],[u+j,h+2.328,v+d],.071,brown)
   box(u+j,h+2.313,v,.074,.068,.758,brown,19)
 }
 k.cyl(...pt(u,h+1.763,v),.169,3.656,.174,brown,19)
 for(let i=0;i<4;i++)k.ell(...pt(u+.649*Math.cos(1.57*i),h+3.752+i*.269,v+.543*Math.sin(1.57*i)),1.616,2.014,1.753,i%2?grass:leaves,32)
 block(u,v,.697,.697)
 const hedge=site(model,693.955,-132.96,.174)
 for(let i=0;i<6;i++)hedge.k.ell(...hedge.pt(.467*i,hedge.rise(.467*i,1.073)+.588,1.073),.764,1.462-.375*Math.cos(i*2),.802,i%3?grass:0x734532,32)
}

// Die Plaketten sitzen jeweils an einem freien Pfeiler.
const plaques={1:[5.089],2:[7.032,1.891,.459],3:[7.114],5:[.516],7:[4.479,2.407],
 9:[.53],10:[.237],11:[15.456],12:[4.185],14:[.366],15:[.68],
 16:[5.58,1.667,.437],17:[11.876], '18a':[8.635],21:[.491],23:[8.074,1.711,.269],
 25:[14.862],27:[7.128],29:[3.627,2.312,.421],31:[8.656],35:[.482],36:[4.38],37:[8.396]}

export function luzernstrasse(model,{velo}){
 for(const f of byId.values()){
   const s=facade(model,f)
   const marker=plaques[f.nr]
   if(marker){
     const [u,h=1.83,v=.135]=marker
     s.label(String(f.nr),u,h,v,.228,.171,ivory,0x2b4053)
   }
   if([1,3,5,7].includes(f.nr))zeile(f.nr,s)
   else if([21,23,25].includes(f.nr))elektro(model,f.nr,s)
   else if(f.nr===29)restaurant(model,s)
   else if(f.nr===31)gerberei(model,s)
   else if(f.nr===35)werkstatt(s)
   else if([27,36,37].includes(f.nr))weiter(model,f.nr,s)
   else amAbzweig(model,f.nr,s,velo)
 }
 vorgarten(model)
}
