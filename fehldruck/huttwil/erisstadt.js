import {stoff} from './wind.js'
// Innere Eriswilstrasse vom Städtli bis zum Schnittholzlager.
// Gebäuderinge und Hauseingänge ©swisstopo, Trottoirs aus der AV.
// Strassenansichten Juni 2023. Masse, Einrichtung und verdeckte Partien
// der Fassaden sind angenähert. Keine Bildtexturen aus Street View.
import {surface} from './werkhallen.js'
import {setNumber} from './numberplates.js'
import {wohnglas} from './windowstyles.js'
import {site} from './platzmodell.js'

const cream=0xeee7d3,stone=0xaaa595,grey=0x8f928a,iron=0x333938,
 timber=0x603e31,oak=0x926342,brass=0xdcb372,leaf=0x426331,
 green=0x305444,red=0x934737,glass=0x435662

export const views=[
 {address:'Eriswilstrasse 18',name:'Yorkshire Pub',wall:[497.69,-58.31,486.10,-61.81],
  view:[494.7,-70.52,.249],photo:true,pano:[47.1128784,7.8535708,190]},
 {address:'Eriswilstrasse 22',name:'Schaufenster',wall:[540.19,-33.86,535.87,-36.96],
  view:[543.7,-43.24,.153],photo:true,pano:[47.1126265,7.8542579,207]}
]
export const places=[
 {name:'Speicher',label:'Bögen',target:'Eriswilstrasse 6',x:342.45,z:-109.32,yaw:-2.531,pitch:.306},
 {name:'Yorkshire Pub',label:'Pub',target:'Eriswilstrasse 18',x:494.7,z:-70.52,yaw:-2.88,pitch:.249}
]
export function paint({text}){
 // Ergänzung zur 30 auf der Einfahrt Richtung Städtli.
 text('ZONE',[371.86,-100.635],[370.01,-101.13],1.107)
}
export const kerbs=[
 [353.3,-99.93,367.3,-96.66],[386.4,-92.12,392.7,-90.56],
 [414.63,-85.031,420.81,-83.484],[425.45,-82.45,430.6,-81.18],[441.52,-78.43,454.25,-75.26],
 [472.24,-70.813,478.31,-69.224],[498.1,-62.81,503.91,-60.48]
]

const tones={
 1441680:0xddd7c4,1441710:0xc3b8a4,3071686:0xe3c783,1441712:0xe1d6bc,3071688:0xc5bb89,
 1441713:0xe6c16f,9017329:0xcfdbb7,1441711:0xe3dfcf,1441714:0xd9c6a1,
 1441715:0xe9e1ce,1441717:0xded9c8,502116849:0x85593e
}
export function hue(id){return tones[id]}

// Ortsfeste Baufluchten. Bei Stufen gehört die Trittfläche zum selben
// Profil wie die sichtbare Stirnseite. Sämtliche Höhen in Spielmetern.
const old=[353.52,-97.18,-.968735,-.248099],block=[385.77,-87.12,-.971279,-.237944],
 yellow=[421.86,-93.58,.967791,.251753],villa=[440.82,-74.68,-.964168,-.265291],
 small=[471.74,-66.18,-.963452,-.267879],pub=[497.69,-58.31,-.957302,-.28909],
 sun=[519.14,-47.71,-.855085,-.518487],corner=[540.19,-33.86,-.812436,-.58305]
function rect([x,z,dx,dz],l,r,b,t){
 const p=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
 return [...p(l,b),...p(r,b),...p(r,t),...p(l,t)]
}
export function steps(add){
 function slab(a,l,r,b,t,h){add(rect(a,l,r,b,t),'stone',()=>h)}
 function stair(a,l,r,b,d,n,y,dh){
   for(let i=0;i<n;i++)slab(a,l,r,b+d*i,b+d*(i+1),y-i*dh)
 }
 slab(old,11.41,17.52,0,.69,8.46)
 slab(old,17.52,22.87,0,.902,8.26)
 slab(old,22.87,24.32,0,.47,8.26)
 slab(old,24.32,27.86,0,.902,8.26)
 stair(old,15.96,17.43,.69,.249,1,8.30,.14)
 stair(old,22.87,24.32,.47,.238,2,8.13,.145)
 slab(block,4.45,8.41,0,.92,10.743)
 stair(block,4.75,8.11,.92,.287,5,10.594,.149)
 for(let i=0;i<18;i++)slab(block,-22.13+.323*i,-21.807+.323*i,.179,2.026,11.029+.164*i)
 slab(block,-16.316,-14.592,-1.481,2.026,14.048)
 add(rect(block,-16.316,-14.592,-2.939,-1.481),'stone',(x,z)=>{
   const v=(z-block[1])*block[2]-(x-block[0])*block[3]
   return 14.048+.233*(v+1.481)
 })
 slab(yellow,.09,10.87,0,1.717,11.695)
 stair(yellow,2.54,4.06,1.717,.25,2,11.538,.155)
 stair(yellow,5.52,7.11,1.717,.26,2,11.554,.139)
 slab(villa,4.28,6.76,0,.67,12.311)
 stair(villa,4.06,6.98,.67,.319,2,12.143,.166)
 slab(small,8.12,10.11,0,.67,13.147)
 stair(small,8.03,10.22,.67,.278,1,12.988,.158)
 // Terrasse mit zwei getrennten Zugängen und hoher Stützmauer.
 slab(pub,-2.59,12.09,0,1.73,14.635)
 slab(pub,-2.59,3.74,1.73,2.335,14.635)
 slab(pub,5.37,6.74,1.73,2.533,14.635)
 slab(pub,8.24,12.09,1.73,2.725,14.635)
 stair(pub,3.74,5.37,1.73,.262,4,14.48,.154)
 stair(pub,6.74,8.24,1.73,.247,5,14.481,.155)
 slab(sun,-.14,9.6,0,.909,15.72)
 slab(sun,0,5.93,.909,2.219,15.72)
 stair(sun,5.93,7.72,.909,.262,6,15.552,.171)
 slab(corner,-1.38,5.44,0,1.576,16.145)
 stair(corner,-1.38,1.56,1.576,.301,2,15.988,.157)
 stair(corner,2.38,5.44,1.576,.268,3,15.998,.144)
 slab(corner,5.44,16.12,0,1.226,16.15)
 stair(corner,9.59,11.44,1.226,.27,5,16.007,.144)
 stair(corner,14.67,16.12,1.226,.236,6,16.007,.144)
}
export function areas(){
 const list=[]
 function put(surface,...r){list.push({surface,type:surface==='garden'?'garden':'yard',rings:[r]})}
 put('drive',342.92,-100.879,368.98,-94.54,368.666,-93.244,353.221,-97.279,342.716,-99.947)
 put('slabs',...rect(block,-.18,12.99,.01,2.385))
 put('drive',...rect(block,-7.14,-.18,.08,2.39))
 put('slabs',...rect(block,-23.923,-14.573,.12,2.344))
 put('drive',...rect(block,-34.719,-28.051,.121,2.242))
 put('garden',...rect(block,-28.017,-24.247,.191,2.187))
 put('slabs',401.85,-96.554,407.207,-95.299,407.34,-95.852,409.012,-95.462,409.22,-96.366,413.16,-95.465,412.64,-92.84,401.5,-95.34)
 put('slabs',...rect(yellow,.04,11.28,0,2.828))
 put('slabs',...rect(villa,.1,9.72,.01,1.741))
 put('drive',...rect(villa,9.72,15.79,.01,1.543))
 put('drive',450.25,-71.25,454.89,-70.12,454.37,-63.968,453.86,-64.083,448.757,-65.371)
 put('drive',440.88,-74.14,451.25,-71.36,451.97,-74.01,441.18,-76.671)
 put('apron',...rect(small,-.01,13.08,0,2.455))
 put('garden',...rect(small,-9.44,-2.84,.56,2.35))
 put('slabs',...rect(pub,-2.77,12.18,0,2.304))
 put('drive',...rect(pub,-6.99,-2.79,-4.18,1.78))
 put('garden',...rect(sun,7.78,12.39,.006,2.007))
 put('slabs',...rect(sun,5.93,7.78,0,2.50))
 put('garden',...rect(corner,16.14,20.27,-.42,2.35))
 put('slabs',...rect(corner,-1.47,16.09,0,2.38))
 put('garden',...rect(corner,-5.26,-1.49,-3.35,1.664))
 return list
}
function line(s,l,y,v,r,Y,V,size,col){
 s.k.wire(...s.p(l,y,v),...s.p(r,Y,V),size,col,'box')
}
function sign(s,text,u,y,v,w,h,col,bg){
 s.box(u,y,v,w+.06,h+.045,.092,bg)
 s.k.sign(text,...s.p(u,y,v+.051),w,h,-Math.atan2(s.f.dz,s.f.dx),col,bg)
}
function plaque(s,u,y,w,d=.175){
 const {k,f,p,box}=s
 const poster=(uv,u,y,v,w,h)=>k.poster(uv,...p(u,y,v),w,h,-Math.atan2(f.dz,f.dx))
 setNumber({...s,poster,free:()=>true},s.id,u,y,w,true,d)
}
function door(s,u,y,w,col,number=true){
 const H=Math.min(s.f.clear(u,w/2+.11)-y-.17,2.332)
 if(H<1.85)return
 const {box}=s
 box(u,y+H/2,.067,w+.196,H+.169,.152,iron)
 box(u,y+H/2,.157,w,H,.083,col,19)
 for(const t of [-1,1]){
   box(u+t*w*.207,y+H*.676,.202,w*.325,H*.431,.041,glass,3)
   box(u+t*w*.207,y+H*.25,.206,w*.313,H*.277,.048,col)
 }
 box(u+w*.33,y+.994,.263,.046,.296,.113,brass)
 box(u,y-.081,.158,w+.178,.167,.36,stone,37)
 if(number)plaque(s,u,y,w)
}
function window(s,u,y,w,h,shutter,cols=2,frame=cream,balcony=false){
 const margin=shutter>0?w*.366:.094
 const H=Math.min(s.f.clear(u,w/2+margin+.058)-.18-y,h)
 if(H<.31)return
 const {box}=s
 box(u,y+H/2,.061,w+.153,H+.132,.125,frame)
 const mode=wohnglas(s.id+301*u+23*y,balcony?3:1,cols>1)
 for(let j=0;j<cols;j++){
   const v=u-w/2+(j+.5)*w/cols
   box(v,y+H/2,.126,w/cols-.059,H,.037,glass,mode)
 }
 box(u,y+H*(balcony?.294:.725),.154,w+.035,.049,.057,frame)
 box(u,y-.078,.125,w+.291,.107,.281,stone,37)
 if(shutter)for(const d of [-1,1]){
   const W=shutter>0?w*.326:w*.493
   const a=shutter>0?u+d*(w/2+.111+W/2):u+d*W/2
   box(a,y+H/2,.177,W,H+.054,.086,Math.abs(shutter),19)
   for(let i=1;i<7;i++)box(a,y+H*i/7,.219,W-.062,.027,.027,iron)
   for(const b of [.14,.86])box(a-W*.318*d,y+H*b,.243,.115,.04,.056,iron)
 }
}
function rail(s,l,r,y,v,col=iron,h=.88){
 const n=Math.ceil((r-l)/.181)
 for(let j=0;j<=n;j++)s.box(l+j*(r-l)/n,y+h/2,v,.029,h,.036,col)
 for(const a of [.113,h])s.box((l+r)/2,y+a,v,r-l+.042,.052,.052,col)
}
function boxFlowers(s,u,y,v,w){
 s.box(u,y,v,w,.183,.273,0x705041)
 s.box(u,y+.116,v,w-.051,.12,.261,leaf)
 for(let j=0;j<5;j++)s.box(u+w*(j/6-.333),y+.188+.025*(j%3),v+.063,.128,.101,.138,[0xcc5548,cream,0xc97c95][j%3])
}
function lantern(s,u,y,v=.274){
 s.box(u,y-.109,v/2,.072,.069,v,iron)
 s.box(u,y,v,.172,.222,.162,0xf8dfa8)
 for(const a of [-1,1])s.box(u,y+a*.13,v,.211,.051,.213,iron)
 s.box(u,y+.193,v,.063,.084,.061,iron)
}
function roller(s,u,y,w,h,col,glazed=true){
 const top=Math.min(s.f.clear(u,w/2+.049)-.14-y,h)
 if(top<1.78)return
 s.box(u,y+top/2,.051,w+.202,top+.192,.149,iron)
 s.box(u,y+top/2,.142,w,top,.072,col,6)
 for(let j=1;j<8;j++)s.box(u,y+j*top/8,.183,w,.027,.022,grey)
 if(glazed)for(const x of [-.321,0,.321])s.box(u+w*x,y+top*.689,.198,w*.272,.268,.053,glass,3)
}

// Vorgezogene Quergiebel mit eigenem Ortgang und First. Das hintere Ende
// der Schrägen verschwindet im Hauptdach, vorne bleibt ein freier Überstand.
function gable(s,u,eave,r,d,v,col,trim,rise=r){
 const yaw=-Math.atan2(s.f.dz,s.f.dx),pitch=Math.atan2(rise,r)
 // Der Ziergiebel steht vor der Laube. Die Füllung endet auf dem
 // Querbalken und darf nicht als Raute das obere Geländer verdecken.
 const n=Math.ceil(rise/.093),step=rise/n
 for(let j=0;j<n;j++){
   const w=2*r*(1-(j+.37)/n)
   s.box(u,eave+(j+.5)*step,v-d/2,w,step+.001,d,col,19)
 }
 const q=Math.hypot(r,rise)
 for(const a of [-1,1]){
   const x=u+a*(r+.077)/2,y=eave+(rise-.077*rise/r)/2+.038
   s.k.box(...s.p(x,y,v-d/2+.16),q+.344,.167,d+.432,0x87513c,31,0,yaw,-a*pitch)
   s.k.box(...s.p(x,y-.011,v+.39),q+.36,.194,.115,trim,19,0,yaw,-a*pitch)
 }
 s.box(u,eave+rise+.092,v-d/2+.16,.216,.166,d+.497,0x7b4334)
}
function lattice(s,u,y,v,w,h,col){
 // Ausgesägte Rauten und helle Zierbretter mit dunklen Schattenfugen.
 const n=Math.round(w/.206),pitch=w/n
 s.box(u,y,v,w,h,.085,col,19)
 for(let j=0;j<n;j++){
   const x=u-w/2+(j+.5)*pitch
   s.box(x,y,v+.043,.033,h*.508,.026,timber)
   for(const a of [-1,1])s.k.box(...s.p(x,y+a*h*.234,v+.049),.071,.071,.034,timber,0,0,-Math.atan2(s.f.dz,s.f.dx),Math.PI/4)
 }
 for(const a of [-1,1])s.box(u,y+a*h/2,v,w+.05,.069,.119,timber)
}
function yorkshire(wall){
 const s=wall(14),{box}=s,u=6.053,y=14.635
 const dark=0x52332c,gold=0xd8b57d
 // Die beiden Schriften sitzen zwischen dem Kämpfer der hohen
 // Gaststubenfenster und dem Stockwerkgesims.
 box(u,y+.25,.057,12.094,.582,.163,0xb6a990,37)
 for(const a of [17.51,18.368,20.62]){
   box(u,a,.119,12.214,.124,.266,timber,19)
   box(u,a+.101,.113,12.17,.063,.215,oak)
 }
 for(const a of [-1,1]){
   const m=u+a*3.894
   box(m,16.254,.117,3.807,2.133,.216,dark,19)
   for(let i=-2;i<=2;i++){
     box(m+i*.737,16.071,.224,.662,1.526,.047,0x394e51,3)
     box(m+i*.737,17.082,.224,.67,.352,.047,0x57737a,3)
     box(m+i*.737,16.105,.246,.031,1.55,.048,oak)
   }
   for(const t of [-1,1]){
     lantern(s,m+t*1.18,17.43,.416)
     boxFlowers(s,m+t*1.167,15.329,.381,1.205)
   }
   const label=a<0?'YORKSHIRE':'PUB'
   sign(s,label,m,17.967,.129,a<0?3.55:1.53,.487,0x79392f,0xdbc7a3)
   window(s,m,18.743,1.862,1.535,0x4b352f,4,timber)
   for(const b of [1.774,5.893])box(u+a*b,17.633,.121,.207,6.018,.25,timber,19)
   lantern(s,u+a*1.086,16.534)
   box(u+a*1.39,16.134,1.299,.142,3.05,.136,timber,19)
   box(u+a*1.39,15.04,1.299,.227,.913,.215,0x605952)
   line(s,u+a*1.392,16.972,1.305,u+a*.811,17.52,1.305,.113,gold)
 }
 door(s,u,14.789,1.19,dark)
 sign(s,'OPEN',u+1.102,15.993,.18,.438,.182,cream,iron)
 box(u,14.716,.368,2.115,.163,.768,stone,37)
 // Zwei getrennte Holzlauben. Die obere sitzt VOR der tiefen Traufe.
 window(s,u,17.851,1.192,2.12,null,2,timber,true)
 for(const h of [17.663,20.51]){
   const upper=h>20,v=upper?1.819:1.454
   box(u,h-.081,v/2,3.198,.19,v+.141,timber,19)
   box(u,h-.119,v+.088,3.263,.097,.052,gold)
   for(const j of [-1.5,-.5,.5,1.5]){
     const H=upper?1.35:2.73
     box(u+j*.993,h+H/2,v,.119,H,.123,timber,19)
     for(const a of [.176,.911])box(u+j*.993,h+a,v,.167,.113,.161,gold)
   }
   for(const j of [-1,0,1])lattice(s,u+j*.993,h+.504,v,.886,.674,gold)
   box(u,h+.907,v,3.19,.089,.174,dark)
   for(const a of [-1,1])for(const q of [.149,.886])box(u+a*1.488,h+q,v/2,.095,.097,v,timber)
 }
 gable(s,u,21.946,1.584,5.41,1.935,timber,gold,2.425)
 box(u,21.309,1.111,2.882,1.482,.276,dark,19)
 box(u,21.447,1.281,1.12,1.128,.089,glass,3)
 box(u,21.449,1.347,.063,1.152,.059,oak)
 box(u,21.938,1.965,3.053,.129,.117,gold)
 for(const a of [-1,1])line(s,u,24.11,2.033,u+a*1.267,22.175,2.033,.089,gold)
 box(u,22.345,2.033,2.268,.071,.119,gold)
 box(u,23.358,2.031,.083,1.811,.117,gold)
 for(let j=-4;j<=4;j++)s.box(u+j*.23,22.464,2.047,.113,.112,.11,gold)
 // Ausleger des Wirtshauses unter dem ersten Laubenboden.
 box(u-.412,17.412,1.697,.081,.118,.686,iron)
 box(u-.412,17.109,1.856,.108,.667,.573,iron)
 box(u-.412,17.107,1.856,.112,.478,.692,iron)
 box(u-.412,17.117,2.203,.108,.121,.017,brass)
 const side=wall(12)
 side.panes(1.216,2.134,15.218,1.957,3,glass)
 side.box(1.216,17.245,.155,2.537,.153,.281,timber,19)
 rail(side,.05,2.391,17.795,.09,timber)
 const long=wall(11)
 for(let i=0;i<4;i++)long.panes(1.092+1.961*i,1.718,15.224,1.944,3)
 for(const v of [.231,7.942])long.box(v,18.334,.017,.142,1.669,.136,timber)
 for(let j=0;j<8;j++)long.box(.242+j*1.098,19.109,-1.172,.085,.135,2.55,oak)
 long.box(4.091,19.023,.033,8.087,.142,.143,timber)
 rail(long,.155,7.985,17.789,.043,timber)
 // Zwischen bistroartigen Tischen und der Tür bleibt ein Durchgang.
 for(const [l,r,v] of [[-2.53,3.67,2.343],[5.45,6.67,2.528],[8.31,12.01,2.731]])rail(s,l,r,y,v,iron,.75)
 for(const [l,r,n] of [[3.757,5.356,4],[6.781,8.204,5]]){
   const V=1.72+n*(n===4?.262:.247)
   for(const a of [l,r]){
     box(a,y+.4,1.716,.049,.802,.052,iron)
     box(a,y+.395-.154*n,V,.049,.792,.052,iron)
     line(s,a,y+.789,1.716,a,y+.789-.154*n,V,.066,iron)
   }
 }
 for(const [m,v] of [[-1.201,1.39],[2.135,1.315],[9.946,1.515]]){
   box(m,y+.75,v,.881,.067,.631,0xcab997)
   box(m,y+.351,v,.089,.706,.091,iron)
   box(m,y+.039,v,.49,.075,.393,iron)
   for(const a of [-1,1]){
     const x=m+a*.677
     box(x,y+.439,v,.419,.06,.457,oak)
     box(x+a*.198,y+.686,v,.063,.466,.41,oak)
     for(const b of [-1,1])line(s,x+b*.195,y,v-.143,x-b*.195,y+.476,v+.143,.05,iron)
   }
   s.ground.block(rect(pub,m-.901,m+.901,v-.23,v+.23))
 }
 box(8.781,y+1.372,1.744,.054,2.753,.054,iron)
 for(let j=0;j<6;j++)box(8.781,y+1.147+.274*j,1.744,.328-j*.036,.291,.315-j*.031,0x293d53)
}

function woodGate(s,u,y,w,h,col){
 s.box(u,y+h/2,.073,w+.128,h+.077,.143,iron)
 s.box(u,y+h/2,.155,w,h,.083,col,19)
 s.box(u,y+h/2,.206,.056,h,.045,timber)
 for(const a of [-1,1]){
   for(let i=0;i<7;i++){
     const H=y+.145+(h-w*.197-.19)*i/6
     line(s,u+.032*a,H,.207,u+w*.47*a,H+w*.195,.207,.033,timber)
   }
   for(const t of [.219,.767])s.box(u+w*.408*a,y+t*h,.227,w*.192,.044,.041,iron)
 }
}
function arch(s,u,y,w,h,gate){
 if(gate)woodGate(s,u,y,w,h,0x7d624c)
 else{
   s.box(u,y+h/2,.069,w,h,.131,0x35403d)
   for(let j=-2;j<=2;j++)s.box(u+j*w*.149,y+h/2,.167,.032,h,.052,iron)
   for(const t of [.2,.54,.88])s.box(u,y+t*h,.179,w,.037,.046,iron)
 }
 for(const a of [-1,1])s.box(u+a*(w/2+.105),y+h/2,.098,.209,h+.161,.216,stone,37)
 const r=w/2+.104
 for(let j=0;j<11;j++){
   const angle=Math.PI*(j+.5)/11,d=.294*Math.sin(angle)+.089
   s.box(u+r*Math.cos(angle),y+h+d/2,.106,2*r*Math.sin(angle)*.157,d,.143,gate?0x735641:iron)
   line(s,u+r*Math.cos(j*Math.PI/11),y+h+.11+.286*Math.sin(j*Math.PI/11),.167,
    u+r*Math.cos((j+1)*Math.PI/11),y+h+.11+.286*Math.sin((j+1)*Math.PI/11),.167,.208,stone)
 }
 s.box(u,y+h+.409,.169,.247,.302,.229,0xc3b9a2,37)
}
function speicher(wall){
 const s=wall(12),g=wall(11)
 // Unter dem tiefen Nebengiebel sitzen zwei helle Tore mit Fischgrat.
 s.box(5.536,10.011,.022,10.956,3.293,.091,0xd4bc98,19)
 for(let j=0;j<45;j++){
   const u=.15+j*.242,h=s.f.clear(u,.092)-.073
   if(h>11.1)s.box(u,(h+11.1)/2,.077,.216,h-11.1,.083,j%4?0xd5bc96:0xc9ac83,19)
 }
 woodGate(s,2.65,8.616,4.078,2.619,0xc59865)
 woodGate(s,8.411,8.438,4.123,2.786,0xc59865)
 door(s,5.533,8.555,1.051,oak,false)
 roller(g,12.461,8.894,5.012,2.863,cream)
 door(g,7.576,9.117,1.402,timber)
 g.box(6.517,10.147,.21,.483,.381,.315,iron)
 for(let j=1;j<=3;j++)window(g,1.16+(j-1)*1.874,10.387,1.372,.885,0,2,grey)
 // Steinfassungen, geschmiedete Gitter und Ladeluke des Speichers.
 const l=11.124
 for(const [u,w,h,b] of [[2.228,2.981,2.218,8.46],[6.112,1.318,2.004,8.26],[12.147,1.404,2.041,8.26]])arch(s,l+u,b,w,h,true)
 for(const u of [8.382,10.132,15.132])arch(s,l+u,8.868,.701,1.248,false)
 for(const u of [1.66,4.438,11.421,14.785])window(s,l+u,12.33,1.344,1.865,u<5?-0x71513a:0x73543c)
 woodGate(s,l+7.929,11.904,1.711,2.48,timber)
 s.box(l+7.929,11.819,.153,2.121,.174,.355,stone,37)
 for(let i=0;i<6;i++)window(s,l+1.478+2.738*i,15.658,1.057,1.474,0,2,0xd1c7b0)
 s.box(19.372,17.753,.185,16.678,.154,.452,0x776347,19)
 for(const u of [11.225,27.488])s.box(u,13.07,.229,.103,9.99,.126,grey,6)
 const west=wall(13)
 window(west,3.364,12.176,1.406,2.13,0x745440,2,cream,true)
 west.box(3.364,12.007,.521,2.529,.182,1.118,stone,37)
 rail(west,2.145,4.59,12.11,1.056)
 for(const u of [3.356,6.48,9.219])window(west,u,15.731,1.129,1.552,0)
}

function siedlung(wall){
 const s=wall(23),mustard=0xc28a40
 for(const a of [-1,1]){
   const u=6.413+a*3.074
   window(s,u,11.274,3.817,1.934,null,4,cream)
   for(const y of [14.401,17.315,20.163]){
     window(s,u,y,2.071,1.291,null,2)
     s.box(u,y-.087,.189,2.31,.104,.302,mustard)
   }
   s.box(6.41+a*1.284,12.058,.983,.065,2.635,.074,mustard,6)
 }
 door(s,6.407,10.743,1.761,cream)
 s.box(6.403,13.357,.586,3.65,.142,1.398,mustard,6)
 s.box(6.403,13.235,1.264,3.65,.124,.085,cream)
 for(const a of [1.83,10.962]){
   s.box(a,10.401,1.674,3.521,1.006,.748,stone,37)
   s.box(a,10.938,1.674,3.372,.159,.621,leaf)
   for(let j=-2;j<=2;j++)s.box(a+j*.61,11.055,1.65,.438,.239+.088*(j%2),.401,j%2?0x658344:0x476037)
   s.ground.block(rect(block,a-1.76,a+1.76,1.3,2.048))
 }
 // Einfahrt und Sichtbetonwand teilen die gleiche Abdeckung. Die oberen
 // Handläufe liegen ebenerdig mit den rückwärtigen Hofeinfahrten.
 s.box(-11.958,11.919,-.614,23.898,4.049,1.555,0xa49f94,37)
 s.box(-11.958,13.968,-.568,23.936,.148,1.751,stone,37)
 for(let i=0;i<12;i++)s.box(-.053-i*2.139,12.094,.175,.028,3.798,.037,grey)
 s.box(-2.428,11.506,.193,4.421,2.974,.243,0x323536)
 s.box(-2.428,11.287,.347,4.126,2.544,.139,0x525453,6)
 for(let j=1;j<11;j++)s.box(-2.428,10.036+j*.235,.427,4.119,.029,.038,iron)
 for(let j=0;j<=9;j++)s.box(-.15-1.586*j,14.513,.083,.049,1.031,.053,mustard)
 for(let j=0;j<6;j++)s.box(-7.287,14.109+.167*j,.085,14.327,.029,.032,mustard)
 s.box(-9.641,14.443,-1.041,9.469,1.089,.715,0x435e2c)
 for(const m of [-22.111,-19.269,-16.354]){
   const h=11.021+(m+22.111)*.508
   s.box(m,h+.399,2.023,.064,.998,.071,grey)
 }
 for(let i=0;i<6;i++)line(s,-22.111,11.184+i*.15,2.023,-16.354,14.108+i*.15,2.023,i<5?.023:.071,grey)
 line(s,-16.354,14.858,2.023,-14.615,14.858,2.023,.071,grey)
 s.box(-20.251,14.478,-.614,6.197,.958,.655,leaf,32)
 for(const u of [-16.414,-14.547]){
   s.box(u,14.481,-1.399,.062,.978,.068,grey)
   line(s,u,14.966,-1.397,u,14.966,.147,.061,grey)
 }
 s.ground.block(rect(block,-23.87,-16.457,-1.412,.165))
 s.ground.block(rect(block,-14.468,-.024,-1.412,.165))
 const courtyard=wall(16)
 courtyard.door(8.328,1.315,oak)
 for(const a of [1.859,5.219,11.323,14.672]){
   window(courtyard,a,14.931,1.672,1.422,0)
   window(courtyard,a,17.713,1.895,1.603,null,3)
 }
 const g=wall(15)
 for(const y of [14.183,16.953]){
   window(g,3.197,y,2.739,2.101,0,3,cream,true)
   window(g,8.41,y+.295,1.535,1.257,null)
   g.box(3.197,y-.118,.596,5.473,.205,1.283,stone,37)
   rail(g,.546,5.837,y,1.19,green)
   for(const x of [.564,5.823]){
     g.box(x,y+1.296,1.184,.102,2.668,.117,cream)
     g.box(x,y+.845,.583,.045,.049,1.214,green)
   }
   for(let j=0;j<14;j++)g.k.box(...g.p(.7+j*.384,y+2.366,.711),.388,.091,1.535,j%2?cream:0xc8ae80,0,.28,-Math.atan2(g.f.dz,g.f.dx))
 }
 window(g,7.219,20.405,1.669,1.339,null)
}
function narrow(s){
 roller(s,1.982,10.624,3.357,2.266,cream)
 door(s,4.627,10.727,1.046,oak)
 s.box(4.791,13.182,.533,2.21,.143,1.18,grey,6)
 for(let j=0;j<13;j++)s.box(2.86,13.246+j*.183,.025,5.716,.029,.047,0xc9a967)
 window(s,1.859,13.723,2.063,1.559,0,2,grey)
 window(s,4.711,13.723,1.097,1.559,0,1,grey)
 s.box(5.571,13.105,.153,.107,5.029,.139,grey)
}
function join(wall){
 const left=wall(0),s=wall(2)
 door(left,.811,10.936,1.085,timber,false)
 door(s,1.049,11.04,1.095,cream)
 window(s,2.923,11.473,1.016,1.553,-green)
 s.box(2.067,13.382,.533,4.081,.193,1.221,0x9d9789)
 for(const u of [.11,3.972])s.box(u,12.108,1.031,.105,2.488,.135,grey)
 for(const w of [s,left]){
   const depth=w===s?1.011:.531,mid=w.len/2
   w.box(mid,15.831,depth/2,w.len,4.828,depth,0xdfd6bf,19)
   for(let j=0;j<25;j++)w.box(mid,13.517+j*.195,depth,w.len,.021,.039,0xbfb194)
   // Läden und Fenster liegen vor der auskragenden Holzfront.
   const ext={...w,box:(u,y,v,...args)=>w.box(u,y,v+depth,...args)}
   for(const y of [13.907,16.395]){
     if(w===s)window(ext,2.066,y,1.921,1.431,green,3)
     else window(ext,.842,y,.824,1.431,null,1)
   }
 }
}
function laube(s){
 const y=11.695,H=14.175
 roller(s,1.436,y,2.027,1.959,0x686968,false)
 boxFlowers(s,1.476,y+.317,.366,1.669)
 door(s,3.208,y,1.056,cream,false)
 window(s,4.798,y+.706,1.034,1.358,null,1,timber)
 door(s,6.268,y,.996,timber)
 window(s,8.397,y+.665,1.261,1.331,null,2,timber)
 window(s,1.861,H+.603,1.841,1.365,null)
 for(const u of [4.331,5.596,7.316])window(s,u,H+.134,1.026,2.044,null,2,cream,true)
 window(s,9.413,H+.614,1.386,1.351,null)
 s.box(4.794,H-.105,.598,3.635,.207,1.317,cream,19)
 for(let j=0;j<3;j++)lattice(s,3.659+j*1.14,H+.508,1.222,1.092,.835,cream)
 // Weiss gestrichene Aussentreppe der Laube, Stufen und schräge Wangen.
 for(let j=0;j<14;j++){
   const u=6.702+.284*j,h=H-(j+1)*.177
   s.box(u,h-.062,.734,.303,.124,1.042,0x918774)
   s.box(u,h+.436,1.23,.268,.967,.103,cream)
   s.box(u,h+.657,1.291,.056,.138,.013,timber)
 }
 for(const t of [-.102,.949])line(s,6.527,H+t,1.242,10.612,y+t,1.242,.133,cream)
 for(const u of [3.062,4.167,5.316,6.525])s.box(u,H+1.251,1.221,.106,2.539,.106,cream)
 s.ground.block(rect(yellow,7.268,10.612,.301,1.208))
 rail(s,.172,2.362,y,1.627,grey,.793)
 rail(s,7.512,10.728,y,1.634,grey,.792)
 for(const [u,col] of [[.959,0xc67638],[8.427,grey],[9.548,0xc1b8a7]]){
   s.box(u,y+.564,1.664,.637,.576,.11,col)
   s.box(u,y+.392,1.724,.631,.052,.017,cream)
 }
}
function landhaus(wall){
 const s=wall(12),u=5.479
 s.box(5.038,12.146,.042,9.743,.921,.114,0xb3b1a5,37)
 door(s,u,12.311,1.315,oak)
 for(const a of [-1,1]){
   const x=u+3.156*a
   window(s,x,12.913,1.506,2.164,green,2,cream,true)
   window(s,x,16.095,1.546,1.993,-green)
   lantern(s,u+a*1.294,14.095)
   const m=u+a*1.681,y=s.base(m,1.197)
   s.k.cyl(...s.p(m,y+.269,1.197),.412,.604,.412,cream)
   s.k.ell(...s.p(m,y+.763,1.197),.581,.572,.591,leaf,32)
   boxFlowers(s,u+a*.652,16.219,1.253,1.008)
   s.box(u+a*1.307,16.143,.664,.045,.067,1.133,iron)
 }
 window(s,u,15.561,1.783,2.677,green,2,cream,true)
 s.box(u,15.438,.599,2.829,.197,1.293,stone,37)
 rail(s,4.16,6.787,15.539,1.198,iron,.908)
 for(const [w,left,right] of [[s,9.842,15.506],[wall(10),.063,9.883],[wall(8),.054,5.184]]){
   const top=w===s?15.165:15.875
   rail(w,left,right,top,.094,grey)
   w.box((left+right)/2,top-.069,.085,right-left,.168,.262,stone)
   if(w===s)roller(s,12.665,11.727,4.834,2.383,green,false)
   else if(right>9)for(const m of [2.535,7.398])roller(w,m,12.359,4.369,2.507,green,false)
   else roller(w,2.641,12.599,4.519,2.538,cream)
 }
}
function wohnhaus(s){
 const u=8.898
 s.box(6.516,13.471,.048,13.099,1.669,.118,0xb3afa3,37)
 for(const m of [1.897,4.644,7.219]){
   window(s,m,13.499,.901,.374,0,2,iron)
   window(s,m,14.428,1.295,2.17,0x996745)
   boxFlowers(s,m,14.452,.325,1.234)
 }
 for(const m of [1.934,7.238])window(s,m,17.996,1.359,1.795,0x976949)
 window(s,4.198,18.198,1.047,1.212,0)
 window(s,5.494,18.573,.653,.812,0,1)
 door(s,u,13.147,1.145,timber)
 s.k.box(...s.p(u,15.896,.509),2.227,.145,1.347,0x785444,31,.252,-Math.atan2(s.f.dz,s.f.dx))
 for(const a of [-1,1])line(s,u+a*.863,15.334,.106,u+a*.863,15.71,.943,.096,timber)
 s.box(10.667,14.874,.119,.698,.814,.17,0x294976)
 s.box(10.667,14.874,.205,.576,.716,.027,cream)
 s.box(10.667,14.236,.188,.46,.324,.326,grey)
 // Schmale Hausseite mit abgesetztem Fallrohr und Topfpflanzen.
 s.box(12.812,16.98,.172,.114,8.442,.125,grey)
 for(const m of [11.589,12.355]){
   const h=s.base(m,.531)
   s.k.cyl(...s.p(m,h+.224,.5),.389,.49,.389,0x975539)
   s.k.ell(...s.p(m,h+.641,.5),.431,.486,.465,leaf,32)
 }
}

// Rundfenster mit zurückgesetzter Scheibe und gemauertem Ring.
function bullseye(s,u,y,v){
 const yaw=-Math.atan2(s.f.dz,s.f.dx)
 for(const [d,col,t] of [[.534,cream,0],[.402,glass,.045]]){
   s.k.cyl(...s.p(u,y,v+t),d,.092,d,col,0,Math.PI/2,yaw)
 }
 s.box(u,y,v+.095,.385,.023,.034,cream)
 s.box(u,y,v+.095,.025,.385,.033,cream)
}
function wintergarten(wall){
 const s=wall(10),{box}=s,col=0x923f30
 // Geschlossener Glasvorbau und zurückgesetzte verglaste Eingangstür.
 box(2.839,16.138,.521,5.34,.869,1.058,cream,19)
 box(2.839,17.26,1.023,5.34,1.672,.136,glass,3)
 for(let j=0;j<=12;j++)box(.186+j*.442,17.237,1.11,.053,1.795,.064,cream)
 for(const t of [16.439,16.946,17.554,18.084])box(2.839,t,1.115,5.366,.052,.074,cream)
 for(const a of [.222,5.461]){
   box(a,17.304,.529,.119,1.662,1.031,glass,3)
   box(a,16.931,1.098,.119,2.485,.123,oak)
   for(const t of [16.473,17.182,18.061])box(a,t,.51,.143,.069,1.029,cream)
 }
 s.ground.block(rect(sun,.12,5.538,.008,1.084))
 door(s,6.961,15.72,1.316,oak)
 window(s,8.678,16.477,.866,1.387,col)
 // Das Ziegeldach über dem Wintergarten läuft unter dem vorgezogenen
 // Giebel weiter und nimmt die flachere, ältere Traufkante auf.
 const yaw=-Math.atan2(s.f.dz,s.f.dx)
 s.k.box(...s.p(4.768,18.702,.958),9.927,.176,2.133,0x844534,31,.241,yaw)
 box(4.768,18.435,1.975,9.973,.139,.17,timber,19)
 box(4.768,18.518,2.067,10.017,.085,.103,0x45504e,6)
 for(const t of [.19,5.473])line(s,t,17.914,1.115,t,18.392,1.83,.086,timber)
 // Der Dachaufbau sitzt vor der ununterbrochenen TLM-Dachfläche.
 // Fensterhöhen beziehen sich hier auf den neu gezeichneten Quergiebel.
 const m=4.774,r=2.96,v=1.489,H=21.496
 box(m,19.962,v-1.279,2*r,3.121,2.558,0xe8decb)
 gable(s,m,H,r,5.746,v-.008,0xe8decb,timber)
 const high={...s,box:(u,h,t,...args)=>s.box(u,h,v+t,...args),
  f:{...s.f,clear:(u,w)=>H+r-Math.abs(u-m)-w-.12}}
 for(const a of [-1,1]){
   bullseye(s,m+2.437*a,20.164,v+.042)
   window(high,m+a*1.075,19.288,1.075,1.684,col)
   window(high,m+a*.377,22.503,.527,.701,null,1)
   box(m+a*.881,22.832,v+.104,.296,.782,.137,col)
 }
 const west=wall(11)
 window(west,2.376,16.322,1.41,1.615,col)
 window(west,2.376,18.457,1.372,1.125,col)
 for(const m of [4.992,6.211])bullseye(west,m,18.688,.06)
 door(west,6.348,15.862,1.218,timber,false)
}
function eckhaus(wall){
 const s=wall(10),shutter=0x7b8873
 s.box(8.098,16.387,.037,16.095,.807,.112,0xb1b0a0,37)
 for(const y of [19.121,21.902])s.box(8.076,y,.103,16.176,.117,.226,0xcfcab4)
 for(const u of [5.57,15.943])s.box(u,19.196,.091,.276,6.448,.195,cream,37)
 // Kleine Auslage am Anbau. Auf der Aufnahme ist keine Geschäftsaufschrift lesbar.
 const U=2.021
 s.box(U,17.568,.12,3.244,2.338,.205,cream)
 s.box(U,17.543,.241,3.067,2.073,.077,0x345257,3)
 for(let j=0;j<8;j++){
   const h=.238+.062*((3*j)%5)
   s.box(.814+.341*j,16.534+h/2,.299,.268,h,.059,[0x6c8f83,0xc7bc89,0xaa7357,0xd5d1b5][j%4])
 }
 s.box(U,18.376,.311,3.113,.583,.124,0xdfdfd1,6)
 for(let j=0;j<6;j++)s.box(U,18.168+j*.074,.374,3.119,.021,.015,stone)
 door(s,4.437,16.145,1.294,timber,false)
 s.box(4.351,17.629,.229,.384,.426,.017,cream)
 window(s,1.443,19.87,1.147,1.533,-shutter)
 window(s,3.883,19.87,1.139,1.533,shutter)
 door(s,10.411,16.151,1.227,oak)
 for(const u of [7.124,10.411,13.803]){
   if(u!==10.411)window(s,u,16.971,1.411,1.654,u<9?-shutter:shutter)
   window(s,u,19.794,1.372,1.732,shutter)
   // Gebrochene Verdachungen, Schlussstein und Konsolen über den Läden.
   for(const a of [-1,1]){
     line(s,u+a*.842,21.702,.154,u,22.084,.154,.107,cream)
     s.box(u+a*.514,19.593,.149,.148,.171,.165,cream)
   }
   s.box(u,21.821,.114,.319,.231,.175,cream)
   s.box(u,21.679,.159,1.729,.082,.193,cream)
 }
 s.box(10.411,18.549,.197,.366,.294,.213,cream)
 s.box(15.977,19.504,.219,.125,7.316,.129,grey,6)
 const west=wall(11)
 for(const u of [2.317,5.531]){
   window(west,u,17.043,1.354,1.568,shutter)
   window(west,u,19.813,1.337,1.693,shutter)
   window(west,u,22.82,1.089,1.425,shutter)
 }
}

function mill(wall,faces){
 // Die durchgehende Bretterschalung auf der Böschungsseite hat keine
 // Fenster und keine Tore. Ladeöffnungen befinden sich auf der Hofseite.
 const s=wall(0),{len,box}=s
 const n=Math.ceil(len/.243),b=len/n
 const boards=[0x71442d,0x935c36,0x814827,0x996339,0x7c5036,0x835134,0x764732]
 for(let i=0;i<n;i++){
   const u=b*(i+.5),top=s.f.clear(u,b*.45),y=s.base(u)
   if(!Number.isFinite(top)||top<=y+.72)continue
   box(u,y+.295,.087,b+.001,1.11,.204,0xa59e8e,37)
   box(u,(top+y+.725)/2,.119,b-.015,top-y-.725,.142,boards[(i*13+Math.floor(i/3))%7],19)
 }
 for(const u of [1.66,17.87,33.25,49.28,65.07]){
   const y=s.base(u),top=s.f.clear(u,.15)
   if(top>y)box(u,(top+y)/2,.297,.122,top-y+.387,.151,grey,6)
 }
 for(let i=1;i<faces.length;i++){
   const w=wall(i),n=Math.ceil(w.len/5.67),pitch=w.len/n
   for(let j=0;j<n;j++){
     const u=pitch*(j+.5),h=w.f.clear(u,pitch/2-.093),y=w.base(u)
     if(!Number.isFinite(h)||h<=y+.381)continue
     w.box(u-pitch*.477,(h+y)/2,.053,.156,h-y,.179,timber,19)
     if(i===4){
       if(j%4===1)roller(w,u,y+.131,pitch-.68,3.926,0x66554a)
       else w.panes(u,pitch-.451,h-1.726,1.327,4)
     }
   }
 }
}

export function house(model,id,faces,roofs){
 if(!tones[id])return false
 function wall(i){
   const f=faces[i]
   f.pitch=0
   return {...surface(model,id,f),id,model}
 }
 switch(id){
   case 1441680:hanghaus(wall);break
   case 1441710:speicher(wall);break
   case 3071686:narrow(wall(0));break
   case 1441712:join(wall);break
   case 3071688:siedlung(wall);break
   case 1441713:laube(wall(0));break
   case 9017329:landhaus(wall);break
   case 1441711:wohnhaus(wall(6));break
   case 1441714:yorkshire(wall);break
   case 1441715:wintergarten(wall);break
   case 1441717:eckhaus(wall);break
   case 502116849:mill(wall,faces);break
 }
 return true
}

// Kleine Mauern am oberen Trottoir. Die beiden Treppen am Eckhaus sowie
// die Durchgänge links und rechts der Terrasse bleiben offen.
function garden(model,a,l,r,v,top,hedge=false){
 const [x,z,dx,dz]=a,yaw=-Math.atan2(dz,dx),s=site(model,x,z,yaw)
 const base=model.height(x,z),depth=.634,w=r-l,n=Math.ceil(w/.691)
 const p=(u,y,t)=>s.pt(u,y-base,t)
 for(let i=0;i<n;i++){
   const u=l+(i+.5)*w/n,low=base+s.rise(u,v+depth/2+.161)-.227
   if(top<=low)continue
   s.k.box(...p(u,(low+top)/2,v),w/n+.005,top-low,depth,0x938e7c,37,0,yaw)
   s.k.box(...p(u,top+.049,v),w/n+.012,.099,depth+.052,0xafab99,37,0,yaw)
   const H=hedge?1.004+.053*Math.sin(i*3.52):.221+.225*Math.sin(1.114*i)**2
   if(hedge)s.k.box(...p(u,top+H/2+.111,v),w/n+.057,H,.598,leaf,32,0,yaw)
   s.k.ell(...p(u,top+.098+H*.769,v),.885,H*.79,.789,[0x557337,0x355523,0x506833,0x415c30][i%4],32,0,yaw)
   if(!hedge)for(let j=0;j<3;j++){
     s.k.ell(...p(u-.207+j*.176,top+.105+H+Math.sin(i-j)*.059,v+.221),.122,.123,.117,[0x945b81,0xb87395,cream][(i+j)%3])
   }
 }
 s.block((l+r)/2,v,w,depth)
}

function swissFlag(model){
 const [x,z]=rect(corner,-3.144,-2.04,-.599,.202)
 const s=site(model,x,z,2.681)
 s.k.cyl(...s.pt(0,3.226,0),.068,6.711,.068,grey,6)
 s.k.ell(...s.pt(0,6.618,0),.128,.171,.128,brass)
 s.box(.593,5.873,.003,1.117,1.098,.042,0xb32f29,stoff(.5585,false,false,true))
 for(const v of [-.023,.028]){
   s.box(.593,5.873,v,.713,.201,.014,cream,stoff(.5585,false,false,true))
   s.box(.593,5.873,v,.192,.716,.016,cream,stoff(.5585,false,false,true))
 }
 model.ground.post(x,z,.069)
}

// Der benachbarte Friedhofweg zeichnet die Bretterstapel samt Kollision.
// Nur an den vorhandenen Stapeln Stirnholz, Gurte und Chargenzettel ergänzen.
function holzlager(model){
 const a=-.846,row=site(model,590.14,-4.66,a)
 const stock=[2,5.78,9.1,12.97,16.14,21.31,25,29.32,33.24,36.42,40.96,43.75,48.86,52.81,57.52,60.78,64.12,68.8,72.1]
 for(const [j,u] of stock.entries()){
   const xy=row.xy(u,-1.32),w=j%4?1.82:2.25,d=5.15+.22*(j%4),i=j+27
   if(!model.ground.occupied(...xy,.016))continue
   const {box,rise}=site(model,...xy,a)
   const b=.157+Math.max(.02,...[-1,1].flatMap(v=>[-1,1].map(t=>rise(t*w/2,v*d/2))))
   const h=1.31+(i*23%17)*.186,n=Math.round(h/.245)
   for(let k=0;k<n;k++){
     const t=d/2+((k*31+i*3)%19%5-2)*.055-((k*31+i*3)%19)*.011
     const y=b+h*(k+.5)/n
     box(((k+i)%5-2)*.066,y,t,.032,h/n-.038,.027,0x482f22)
     if(k%4===1)box(-w*.261,y,t,w*.234,h/n-.024,.046,0xc89254,19)
   }
   for(const t of [-1,1])box(w*.352*t,b+h/2,d/2+.031,.033,h,.038,0x48463d)
   box(w*.151,b+h*.782,d/2+.094,.205,.143,.027,cream)
 }
}

export function life(model,helpers){
 garden(model,sun,7.919,9.817,1.881,15.413)
 garden(model,sun,9.817,12.542,1.622,15.289,true)
 garden(model,corner,5.612,9.297,2.163,16.013)
 garden(model,corner,11.661,14.501,2.143,16.024)
 garden(model,corner,16.241,20.392,1.987,16.035,true)
 garden(model,corner,-5.456,-1.641,1.148,16.108)
 garden(model,small,-8.903,-3.746,1.796,13.629,true)
 swissFlag(model)
 holzlager(model)
}

// Der Vorplatz der Tiefgarage und der Fuss der seitlichen Freitreppe
// verschwinden sonst im geglätteten Hang der Höhendaten.
export function grade(edits,height){
 const [x,z,dx,dz]=block
 for(let a=399;a<=421;a++)for(let b=-86;b<=-77;b++){
   const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz
   if(u< -35||u> -14.6||v< -1.34||v>2.31)continue
   let target=10.074-.033*u-.018*v
   if(u> -23.45&&u< -16.326&&v<1.81)target=Math.max(target,10.837+.493*(u+22.122))
   const weight=Math.min(1,(2.37-v)*1.261,(v+1.34)*1.31)
   edits.set(a*8192+b,{a,b,target:Math.min(height(a,b),target),weight})
 }
}
function hanghaus(wall){
 const s=wall(8),{box}=s,maroon=0x6c3941
 // Gegenüber 7 und 9a ist die Front bis auf das Treppenhaus blind.
 box(6.091,13.229,.036,12.155,4.789,.134,0xbda888,37)
 box(6.091,15.648,.099,12.175,.099,.229,0x9f7161)
 for(let i=0;i<4;i++){
   const y=14.317+i*2.74
   window(s,6.359,y,.729,.838,null,1,0xbab4a5)
   if(i===1||i===2)for(let k=0;k<7;k++)box(6.359,y+.094+.101*k,.185,.723,.042,.053,grey)
   box(5.367,y+.681,.143,.123,.145,.117,iron)
 }
 box(5.212,12.324,.142,4.228,2.376,.106,0x292731)
 box(5.212,11.338,.213,4.224,.266,.075,maroon)
 for(let i=0;i<25;i++)box(3.137+i*.172,12.32,.222,.035,2.344,.069,maroon)
 box(5.213,12.017,.229,4.231,.061,.074,maroon)
 for(let i=0;i<7;i++)s.k.box(...s.p(3.051+.716*i,14.041,.731),.695,.077,1.583,0x829197,6,.439,-Math.atan2(s.f.dz,s.f.dx))
 box(5.206,13.697,1.464,5.067,.068,.113,iron)
 // Kleine Grüninsel mit Kugelbaum zwischen Gittertor und Freitreppe.
 box(10.199,11.58,1.234,3.841,1.311,2.284,0x827d70,37)
 box(10.201,12.246,1.19,3.68,.123,2.119,0x69863b,32)
 s.k.cyl(...s.p(10.266,13.144,1.27),.137,1.992,.134,timber)
 s.k.ell(...s.p(10.25,14.621,1.271),2.334,1.836,2.298,leaf,32)
 s.k.ell(...s.p(10.032,14.996,1.44),1.986,1.468,1.986,0x5c7431,32)
 s.ground.block([...s.at(8.317,.058),...s.at(12.113,.058),...s.at(12.113,2.309),...s.at(8.317,2.309)])
}
