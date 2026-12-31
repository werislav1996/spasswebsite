// Huttwil. Ortsbilder liefern Motive und Sortiment, die Raumaufteilung
// und die Preise auf den Schildern sind fürs Spiel gestaltet.
// Migros 2017 – https://unter-emmentaler.ch/news-details/neue-topmoderne-migros-wiedereroeffnet.html
// OTTO’S 2023 – https://anzeigeroberaargau.ch/images/ausgaben/2023/KW39.pdf#page=14
// https://www.ottos.ch/de/ottos-huttwil/pos/0073
const schwarz=0x242427,weiss=0xfff9e9,alu=0xa9afb0,grau=0x727479,stahl=0x45464a,
 milch=0xf0e6cb,glas=0x9bc9d8,licht=0xffefbf,holz=0xc69359,dunkel=0x804828,
 rot=0xba1d2c,orange=0xea641c,gruen=0x4f713a,blau=0x37698b,gelb=0xfbc527,
 rose=0xd5958c,meer=0x338889,sky=0x93b9d3,kohle=0x333038,pi=Math.PI
const beide=[-1,1]

// Die lokale Vorderkante zeigt nach -v. Beschriftung, Ware und
// Kollisionskörper drehen sich gemeinsam mit dem Gestell.
function stand(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u-s*v,Z=(u,v)=>d+s*u+c*v
 const teil=f=>(u,y,v,w,h,t,farbe,m=0,b=0,rx=0,rz=0)=>
   r[f](X(u,v),y,Z(u,v),w,h,t,farbe,m,a+b,rx,rz)
 const sign=(text,u,y,v,w,h,fg,bg,b=0)=>r.sign(text,X(u,v),y,Z(u,v),w,h,fg,bg,a+b)
 const block=(w,t)=>r.block(x,d,w,t,a)
 const wire=(u,y,v,U,Y,V,b,f)=>r.wire(X(u,v),y,Z(u,v),X(U,V),Y,Z(U,V),b,f)
 return {box:teil('box'),cyl:teil('cyl'),ell:teil('ell'),halo:teil('halo'),sign,block,wire,h:r.h}
}

function schild(r,text,x,d,b,bg,fg,y,h,a=0){
 const f=stand(r,x,d,a)
 f.box(0,y,0,b+.053,h+.062,.091,bg)
 for(const s of beide){
   f.wire(b*.39*s,y,0,b*.39*s,r.h,0,.021,stahl)
   f.sign(text,0,y,-s*.052,b,h,fg,bg,s<0?pi:0)
 }
}

function lampe(f,x,y,d){
 f.cyl(x,y,d,.19,.147,.19,stahl)
 f.cyl(x,y-.08,d,.161,.021,.161,licht,12)
}
function lichtleisten(r,markt){
 const {l,r:rechts,h,t,v}=r
 // An der rechten Seitenwand von OTTO’S läuft hier die Treppe
 // durch die Decke. Weder Lichtbänder noch Träger queren den Aufgang.
 const loch=r.stiege??r.stock?.[0]?.stiege
 const n=Math.floor((rechts-l)/(markt?3.65:3.1)),anfang=markt?Math.max(v,10):.6
 for(let i=0;i<n;i++){
   const x=l+(i+.5)*(rechts-l)/n
   const ende=loch&&x+.134>loch.l?loch.v:t
   for(let d=anfang;d<ende-2;d+=5.4){
     const len=Math.min(ende-d-.12,4.92)
     r.box(x,h-.169,d+len/2,.267,.123,len,grau)
     for(const s of beide)r.box(x+s*.055,h-.24,d+len/2,.088,.032,len-.07,markt?0xfff4c9:weiss,12)
   }
 }
 for(let d=anfang+1;d<t-.3;d+=3.45){
   const rand=loch&&d+.084>loch.v?loch.l:rechts
   r.box((rand+l)/2,h-.048,d,rand-l,.095,.167,markt?dunkel:alu)
 }
}

// Das Aktionsbanner auf einer runden Fussplatte und die dunklen
// Deckensegel entsprechen dem Bild vom Eingang an der Bernstrasse.
function aktion(r,x,d){
 const f=stand(r,x,d,-.22)
 f.cyl(0,.022,0,.58,.043,.58,alu)
 f.cyl(0,1.05,.079,.038,2.078,.038,alu)
 for(const s of beide)f.wire(0,2.08,.079,s*.313,1.959,.001,.019,alu)
 f.box(0,1.137,0,.674,1.641,.026,weiss)
 f.box(0,1.225,-.018,.585,.865,.018,orange)
 f.sign('HEUTE',0,1.823,-.023,.393,.116,schwarz,weiss)
 f.sign('10%',0,1.401,-.034,.521,.362,weiss,orange)
 f.sign('RABATT',0,1.099,-.034,.513,.167,weiss,orange)
 f.sign('MIGROS',0,.524,-.024,.411,.092,orange,weiss)
 f.block(.704,.586)
}

function blumen(r,x,d){
 const f=stand(r,x,d,-pi/2)
 for(const u of [-1.207,1.207])for(const s of beide){
   f.cyl(u,.764,s*.361,.043,1.48,.043,schwarz)
   f.cyl(u,.062,s*.361,.126,.079,.126,grau,0,0,pi/2)
 }
 for(let j=0;j<3;j++){
   const y=.196+j*.556
   f.box(0,y,0,2.518,.059,.825,stahl)
   f.box(0,y+.032,-.399,2.513,.089,.033,schwarz)
   for(let k=0;k<8;k++){
     const x=-1.05+.299*k,v=(k%2?.106:-.094)
     f.cyl(x,y+.157,v,.238,.271,.238,[gruen,alu,dunkel,grau][(k+j)%4])
     f.cyl(x,y+.28,v,.26,.04,.26,alu)
     for(const s of beide)f.ell(x+.058*s,y+.344,v,.113,.239,.125,gruen,0,0,0,-s*.813)
     const c=[0xf6eeb3,0xf7e4db,rose,0xcc68a4][(k+j)%4]
     if(j<2)f.ell(x,y+.416,v,.183,.121,.154,c)
     else{
       f.wire(x,y+.31,v,x+.041,y+.639,v,.019,gruen)
       for(const s of beide){
         f.ell(x+.041+.044*s,y+.58+.046*s,v,.132,.138,.094,c)
         f.ell(x+.041+.044*s,y+.58+.046*s,v-.045,.048,.05,.045,gelb)
       }
     }
   }
 }
 f.block(2.519,.835)
}

function fruchtstand(r,x,d,a,art){
 const f=stand(r,x,d,a)
 f.box(0,.34,0,3.221,.658,1.411,schwarz)
 for(const s of beide)f.box(1.48*s,.414,0,.182,.819,1.455,stahl)
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const u=i-1,v=.631*j-.339,y=.65+j*.161
   const k=(i+3*j+art)%6
   const [c,b,g]=[[0xa8c53d,0x99bb33,.19],[0xe37f1f,0xeb8f24,.187],[0xd83724,0xba212c,.186],
     [0xf8cd31,0xf2b126,.179],[0x496837,0x669342,.197],[0xc13423,0xa22629,.203]][k]
   f.box(u,y,v,.974,.205,.615,0x284238)
   f.box(u,y+.083,v-.306,.965,.082,.031,0x345045)
   for(let n=0;n<3;n++)for(let m=0;m<5;m++){
     const z=v+.184*(n-1),xx=u+(m-2)*.183,h=y+.151+.017*((m+2*n)%3)
     f.ell(xx,h,z,g,g*.911,g,(n+m)%3?c:b)
   }
   f.sign(['2.90','3.20','4.80','1.95','2.75','3.70'][k],u,y+.037,v-.331,.295,.117,schwarz,weiss)
 }
 f.block(3.22,1.46)
}


// Durchlaufende Böden mit unterschiedlich grossen Warenblöcken.
// Beidseitig lesbare Beschriftung und versetzte Preisschienen.
const farben=[
 [orange,gelb,rot,0x7a4032,milch,0xc57e43,0xe8b552],
 [gruen,meer,sky,orange,0x9eac5e,0x4a7335,blau],
 [rot,0x7c4857,0x622838,0xd2a671,0xcc764c,gruen,milch],
 [blau,milch,0x868abe,sky,meer,0x91b1bd,weiss],
 [weiss,rose,0xcc7896,milch,0xdebf91,0x84546a,0xdbdbce],
 [0xdeb292,0x87684d,schwarz,0x607165,rose,sky,blau]
]
function regal(r,x,d,a,b,sorte,kopf,hoch=false){
 const f=stand(r,x,d,a),t=hoch?.748:1.159,h=hoch?2.126:1.725
 const n=Math.ceil(b/.437),w=(b-.14)/n
 const palette=farben[sorte]
 f.box(0,.123,0,b,.225,t-.089,stahl)
 for(const i of beide){
   f.box(i*(b/2-.03),h*.5,0,.06,h,t,alu)
   f.box(i*(b/2-.03),.611,0,.088,.793,t*.89,palette[0])
 }
 for(let j=0;j<4;j++){
   const y=.226+j*(h-.31)/4
   f.box(0,y,0,b-.034,.055,t,alu)
   for(let i=0;i<n;i++){
     const u=(i-(n-1)/2)*w,m=(i+2*j+sorte)%7
     const H=(h-.35)*(.167+.014*(m%4))
     f.box(u,y+H/2+.028,0,w-.012,H,t-.086,palette[m])
     if((i+j)%3===0){
       for(const side of beide)f.box(u,y+.201,side*(t/2-.033),w*.645,.086,.021,
         (sorte===4&&j%2)?rot:weiss)
     }
   }
   for(const side of beide){
     f.box(0,y-.013,side*t/2,b-.034,.073,.021,schwarz)
     for(let i=0;i<5;i++)f.box((i-2)*b*.18,y-.012,side*(t/2+.016),.176,.058,.014,
       (i+j+sorte)%5?weiss:gelb)
   }
 }
 for(let i=1;i<Math.ceil(b/2);i++){
   f.box((i/Math.ceil(b/2)-.5)*b,h/2,0,.052,h,t+.018,alu)
 }
 f.box(0,h,0,b,.053,t,stahl)
 if(kopf){
   f.box(0,h+.157,0,b,.272,t-.019,palette[0])
   for(const s of beide)f.sign(kopf,0,h+.154,s*t/2,Math.min(b-.48,kopf.length*.149),.206,
     sorte===4?schwarz:weiss,palette[0],s>0?pi:0)
 }
 if(!hoch){
   for(const s of beide){
     const a=s*pi/2
     f.sign(['AKTION','BIO','GENUSS','PLUS','PFLEGE','TREND'][sorte],s*(b*.5+.028),1.401,0,.927,.203,weiss,kohle,a)
     for(let i=-2;i<=2;i++)f.box(s*(b*.5+.028),.821,i*.171,.047,.686,.141,palette[i+2])
   }
 }
 f.block(b+(hoch?0:.105),t+.024)
}

function kuehlung(r,x,d,a,b,text,sorte){
 const f=stand(r,x,d,a),n=Math.round(b/1.157),w=b/n
 const farbe=[0x638543,0xb47d2b,0xa95241,0x4484a8,0xbb7060][sorte]
 f.box(0,1.255,.015,b,2.498,.923,stahl)
 f.box(0,1.104,-.453,b-.119,1.764,.064,milch)
 f.box(0,2.256,-.486,b,.461,.091,farbe)
 f.box(0,1.995,-.469,b,.04,.149,licht,12)
 f.sign(text,0,2.267,-.547,Math.min(b-.3,.205*text.length),.295,weiss,farbe)
 for(let j=0;j<4;j++){
   const y=.31+.411*j
   f.box(0,y,-.554,b-.052,.068,.203,alu)
   for(let i=0;i<n;i++){
     const u=(i+.5)*w-b/2
     const c=farben[sorte][(i*3+j)%7],h=.237+((j+2*i)%3)*.044
     for(const s of beide){
       f.box(u+.227*s*w,y+.035+h/2,-.552,w*.435,h,.148,s<0?c:farben[sorte][(i*2+j+3)%7])
       f.box(u+.227*s*w,y+h*.64,-.626,w*.291,.059,.011,weiss)
     }
     f.box(u,y,-.657,.207,.062,.019,(i+j)%4?weiss:gelb)
   }
 }
 for(let i=0;i<n;i++){
   const u=(i+.5)*w-b/2
   f.box(u,1.111,-.691,w-.049,1.774,.036,glas,8)
   f.box(u+w*.45,1.178,-.745,.031,.736,.066,schwarz)
   f.box(u-w*.5,1.1,-.683,.05,1.805,.12,stahl)
 }
 f.box(0,.149,-.589,b,.244,.299,grau,6)
 r.block(x+.149*Math.sin(a),d-.149*Math.cos(a),b,1.253,a)
}

// Kiosk, schwarzes Brett hinter Acryl und kleine Cafeteria.
function kiosk(r){
 const f=stand(r,-10.275,2.619,pi)
 f.box(0,1.436,.632,5.135,2.866,.319,dunkel,19)
 f.box(0,2.646,.408,5.07,.424,.183,kohle)
 f.sign('KIOSK  ·  CAFÉ',0,2.642,.303,2.743,.295,weiss,kohle)
 for(const y of [1.146,1.556,1.966]){
   f.box(-.911,y,.344,2.853,.042,.327,holz)
   for(let j=0;j<10;j++){
     const x=-2.119+j*.262
     f.box(x,y+.194,.332,.239,.342,.128,farben[Math.floor(4*y)%6][j%7],0,0,-.121)
     f.box(x,y+.316,.254,.182,.047,.023,weiss)
   }
 }
 f.box(0,.558,-.416,5.038,1.106,.774,holz,19)
 f.box(0,1.118,-.451,5.151,.077,.841,schwarz)
 f.sign('MIGROS',-.801,.641,-.831,1.273,.266,orange,weiss)
 f.box(1.529,1.523,-.184,.986,.722,.612,grau)
 for(const s of beide){
   f.box(1.527+s*.204,1.495,-.509,.381,.518,.121,kohle)
   f.box(1.527+s*.204,1.625,-.574,.282,.147,.021,sky,12)
   f.cyl(1.527+s*.204,1.263,-.669,.141,.181,.141,weiss)
   f.box(1.527+s*.204,1.162,-.618,.332,.031,.37,alu)
 }
 f.block(5.164,1.719)
 for(const x of [-11.861,-8.629])for(const z of [6.091,8.785]){
   r.cyl(x,.854,z,1.039,.069,1.039,weiss)
   r.cyl(x,.429,z,.103,.858,.103,stahl)
   r.cyl(x,.046,z,.694,.091,.694,schwarz)
   for(const i of beide){
     r.cyl(x+i*.809,.519,z,.513,.119,.513,orange)
     r.cyl(x+i*.809,.244,z,.078,.488,.078,schwarz)
     r.cyl(x+i*.809,.036,z,.41,.071,.41,stahl)
   }
   r.block(x,z,2.137,1.027)
 }
 const g=stand(r,-4.552,1.808,pi)
 g.box(0,1.487,0,2.865,1.63,.117,stahl)
 g.sign('HUTTWIL   /   VEREINE',0,2.138,-.075,2.195,.185,weiss,orange)
 for(let i=-4;i<=4;i++)for(let j=0;j<3;j++){
   const x=i*.292+.021*(j-1),y=1.011+j*.391
   g.box(x,y,-.073,.257,.344,.016,[weiss,milch,sky,0xb8c48e][(i+4+j)%4],0,0,0,.06*(i%2))
   for(let k=0;k<3;k++)g.box(x,y+.089-.062*k,-.086,.175-k*.022,.026,.012,k?grau:rot)
 }
 g.box(0,1.368,-.113,2.736,1.263,.018,glas,8)
 g.block(2.866,.228)
}

function kasse(r,x,d,i,farbe){
 const f=stand(r,x,d)
 f.box(0,.442,0,.985,.869,3.351,farbe)
 f.box(0,.902,0,1.084,.104,3.478,alu)
 f.box(0,.97,.57,.871,.036,2.099,schwarz)
 for(const s of beide)f.box(s*.47,1.013,0,.081,.1,3.351,stahl)
 for(let j=0;j<5;j++)f.cyl(0,.957,-.844-j*.162,.123,.846,.123,grau,0,0,0,pi/2)
 f.box(0,.983,-.498,.523,.036,.35,0x88c0ba)
 f.cyl(-.532,.828,-.209,.058,1.652,.058,alu)
 f.box(-.532,1.597,-.209,.527,.37,.087,kohle)
 f.box(-.532,1.597,-.258,.473,.319,.02,0x8ad3c2,12)
 f.sign('0.00',-.531,1.606,-.271,.316,.15,schwarz,0x8ad3c2)
 f.box(.109,1.142,-.272,.284,.271,.123,kohle,0,0,-.25)
 f.box(.109,1.183,-.345,.226,.126,.021,sky,12,0,-.25)
 f.box(.109,1.078,-.315,.196,.049,.021,0x66b989,0,0,-.25)
 f.sign('KASSE',0,.584,-1.693,.645,.158,weiss,farbe)
 schild(r,String(i),x,d,.692,farbe,weiss,2.721,.638)
 r.block(x-.126,d,1.343,3.484)
}

function kuehlinsel(r,x,d,b){
 const f=stand(r,x,d)
 f.box(0,.429,0,b,.847,1.676,grau)
 f.box(0,.831,0,b+.031,.15,1.71,stahl)
 for(let i=0;i<8;i++){
   const u=(i-3.5)*b*.125
   for(const s of beide){
     f.box(u,.919,s*.381,b*.117,.048,.677,farben[3][(i+s+7)%7])
     f.box(u,.961,s*.381,b*.121,.038,.747,glas,8)
   }
   f.box(u-b*.062,1.011,0,.035,.074,1.68,alu)
 }
 for(const s of beide)f.sign('TIEFKÜHL',0,.571,.851*s,1.644,.232,weiss,blau,s<0?0:pi)
 f.block(b+.037,1.718)
}


function ofen(r,x,d){
 const f=stand(r,x,d)
 f.box(0,1.384,0,7.211,2.754,.799,dunkel,19)
 for(let i=-2;i<=2;i++){
   f.box(i*1.36,1.295,-.417,1.27,1.698,.083,0x583723)
   for(let j=0;j<4;j++){
     const y=.492+j*.388
     f.box(i*1.36,y,-.684,1.266,.089,.486,holz,19)
     for(let k=-2;k<=2;k++){
       const u=i*1.36+k*.231
       if(j===3)f.halo(u,y+.165,-.664,.221,.182,.418,0xc77a33,0,0,.561)
       else{
         f.ell(u,y+.188,-.694,.21,.224+.064*(j%2),.432,(i+j)%2?0xd9913c:0xb06a28)
         f.box(u,y+.218,-.894,.121,.023,.023,milch,0,0,0,.344)
       }
     }
     f.box(i*1.36,y+.105,-.935,1.261,.214,.033,glas,8)
     f.box(i*1.36,y+.226,-.946,1.254,.037,.039,alu)
   }
 }
 f.sign('FRISCH GEBACKEN',0,2.413,-.426,4.484,.437,weiss,dunkel)
 r.block(x,d-.289,7.218,1.381)
}

function deckensegel(r){
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const x=i*6.015-9.52,d=3.82+j*4.268,H=r.h-.318
   r.box(x,H+.176,d,5.968,.28,4.134,kohle)
   for(let k=-9;k<=9;k++)r.box(x+k*.305,H,d,.124,.326,4.019,
     [0x803622,0xa3442a,0x8f4028][(k+9+i+j)%3],19)
   for(const s of beide)for(const v of beide)lampe(r,x+1.358*s,H-.132,d+v*1.247)
 }
 for(let i=0;i<12;i++)r.box(-2.759+.501*i,r.h-.155,.978,.293,.294,1.37,dunkel,19)
 for(const x of [-1.7,1.7])lampe(r,x,r.h-.28,1)
}

function fenster(r,x,d,b,rahmen){
 const f=stand(r,x,d,pi)
 f.box(0,1.651,0,b,2.574,.121,rahmen)
 const n=Math.ceil(b/1.83),w=(b-.139)/n
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*w
   f.box(x,1.67,-.074,w-.053,2.287,.053,sky)
   f.box(x,1.483,-.106,w-.067,1.895,.026,milch,12)
   f.box(x,1.541,-.135,w-.066,2.061,.021,glas,8)
   for(const s of beide)f.box(x+s*.208*w,1.443,-.151,.087,1.866,.017,weiss,12,0,0,.23)
   f.box(x,1.237,-.158,w,.049,.031,rahmen)
 }
 f.box(0,.504,-.089,b,.093,.28,alu)
 f.block(b,.387)
}

function beauty(r){
 const f=stand(r,-12.821,28.5,pi/2)
 f.box(0,1.312,.044,8.032,2.607,.517,0x67385a)
 f.sign('BEAUTY',0,2.363,-.223,2.741,.416,weiss,0x67385a)
 for(let i=-2;i<=2;i++){
   const x=i*1.535
   f.box(x,1.33,-.268,1.409,1.57,.079,rose)
   f.box(x,1.42,-.32,1.256,1.354,.044,sky)
   for(const s of beide)f.box(x+s*.645,1.42,-.328,.055,1.443,.052,weiss,12)
   f.box(x,.819,-.487,1.452,.075,.507,milch)
   for(let j=0;j<8;j++){
     const u=x+.161*(j-3.5),h=.167+.071*(j%3)
     f.cyl(u,.862+h/2,-.518,.132,h,.132,farben[4][(j+i+7)%7])
     f.cyl(u,.873+h,-.518,.115,.047,.115,kohle)
   }
 }
 r.block(-12.605,28.5,1.077,8.045)
}

export function migros(r){
 deckensegel(r)
 lichtleisten(r,true)
 kiosk(r)
 panorama(r,-13.426,7.353,pi/2,false)
 panorama(r,17.938,7.662,-pi/2,true)
 aktion(r,1.976,3.157)
 blumen(r,2.923,4.247)
 fenster(r,11.516,1.823,11.15,stahl)
 fruchtstand(r,-3.186,5.012,-.065,1)
 fruchtstand(r,-3.216,8.366,.031,0)
 fruchtstand(r,2.367,8.401,.031,4)
 for(const s of beide){
   const x=3.53*s
   r.box(x,1.658,11.645,5.161,3.304,1.117,0x605644)
   r.box(x,2.932,11.05,5.146,.749,.072,0xa18b47)
   r.sign(s<0?'AUS DER REGION':'MITTAGSPAUSE',x,2.934,10.991,3.386,.362,licht,s<0?gruen:0xa06432)
   kuehlung(r,x,11.412,0,5.245,s<0?'GEMÜSE':'FRISCHE',s<0?0:1)
   regal(r,x,12.688,pi,5.193,s<0?1:2,s<0?'KONSERVEN':'PASTA')
 }
 kuehlung(r,-12.862,16.245,pi/2,9.817,'SÄFTE & MINERAL',1)
 for(let i=0;i<3;i++)kasse(r,8.813+i*3.187,6.336,i+1,orange)
 kuehlinsel(r,9.143,11.348,3.921)
 kuehlinsel(r,14.633,11.348,3.921)
 schild(r,'TIEFKÜHL',11.821,11.35,3.465,blau,weiss,2.719,.479)
 for(let i=0;i<7;i++){
   const x=-9.607+i*3.979
   regal(r,x,18.631,pi/2,6.309,[1,0,3,4,2,1,0][i],null)
   schild(r,['GETRÄNKE','NÜSSE','REIS','KÖRPERPFLEGE','KAFFEE','ÖL & ESSIG','BISKUIT'][i],
     x,15.407,2.641,i===3?0x67385a:orange,weiss,2.579,.423)
 }
 beauty(r)
 for(let i=0;i<5;i++){
   const x=-8.082+i*5.459
   regal(r,x,28.563,pi/2,7.406,[4,2,0,1,3][i],['PFLEGE','SCHOGGI','MÜESLI','BIO','HAUSHALT'][i])
 }
 kuehlung(r,17.418,19.111,-pi/2,10.284,'FLEISCH',2)
 kuehlung(r,17.418,30.517,-pi/2,11.53,'FISCH',3)
 ofen(r,-8.899,38.492)
 kuehlung(r,.348,38.391,0,9.806,'MILCH & RAHM',3)
 kuehlung(r,11.407,38.391,0,10.644,'KÄSE',1)
 for(const [x,titel] of [[-8.351,'BROT'],[1.357,'MOLKEREI'],[10.79,'SPEZIALITÄTEN']]){
   schild(r,titel,x,34.719,4.837,x<0?dunkel:meer,weiss,2.954,.569)
 }
}


// Die beiden grossen Abteilungsbilder und die gestaffelten niedrigen
// Kleiderständer nehmen die Kinderabteilung vom Jubiläumsfoto auf.
const mode=[0xe797a0,0x9ecdda,0xefd07d,0xd491a7,0xf5eed9,0x678aa5,0xe7b6b4,0x658b7b]
function shirt(f,x,y,d,art,klein){
 const c=mode[art%8],b=klein?.318:.412,h=klein?.424:.577
 f.wire(x,y+.137,d,x,y+.042,d,.018,grau)
 f.box(x,y-h*.5,d,b,h,.053,c)
 f.ell(x,y-.035,d-.033,b*.421,.141,.031,milch)
 for(const s of beide)f.box(x+s*b*.589,y-h*.213,d,b*.29,h*.415,.057,c,0,0,0,s*.331)
 if(art%3===1)f.ell(x,y-.164,d-.036,.126,.127,.018,weiss)
 else for(let j=0;j<2;j++)f.box(x,y-.156-j*.068,d-.033,b,.023,.017,(art%2)?weiss:meer)
}

function modehaus(r,x,d,a,title,n,klein){
 const f=stand(r,x,d,a)
 const b=n*.692
 f.box(0,.113,0,b,.201,.746,weiss)
 f.box(0,1.289,.318,b,2.45,.081,milch)
 for(let i=0;i<=n;i++)f.box((i-.5*n)*.692,1.241,-.073,.043,2.473,.064,alu)
 for(const h of [.323,1.201,2.065]){
   f.box(0,h,-.101,b,.031,.681,grau)
   f.box(0,h,-.436,b,.061,.036,weiss)
 }
 for(let i=0;i<n;i++){
   const u=(i+.5-.5*n)*.692
   for(let j=0;j<2;j++){
     const y=1.054+j*.862
     f.wire(u,y+.1,.296,u,y+.1,-.445,.037,alu)
     for(let k=0;k<4;k++)f.box(u,y-.214,.181-.13*k,klein?.372:.46,klein?.442:.541,.084,mode[(k+i*2+j)%8])
     shirt(f,u,y,-.348,i+3*j,klein)
   }
 }
 const bg=klein?0x70a6a7:0x324c70
 f.box(0,2.573,-.014,b,.769,.632,bg)
 f.sign(title,0,2.578,-.351,Math.min(b-.398,title.length*.346),.389,weiss,bg)
 f.sign(title,0,2.578,.351,Math.min(b-.398,title.length*.346),.389,weiss,bg,pi)
 if(klein){
   for(const s of beide){
     f.ell(s*(b/2-.322),2.605,-.346,.291,.308,.031,weiss)
     for(let i=-1;i<=1;i+=2)f.ell(s*(b/2-.322)+.095*i,2.746,-.346,.105,.178,.027,weiss)
   }
 }
 f.block(b,.911)
}

function staender(r,x,d,a,art,klein=false){
 const f=stand(r,x,d,a)
 const h=klein?1.284:1.555
 for(const u of [-.745,.745]){
   f.box(u,.083,0,.087,.086,.853,grau)
   f.box(u,h/2,0,.048,h,.053,alu)
   for(const s of beide)f.cyl(u,.041,s*.349,.078,.045,.078,schwarz,0,0,0,pi/2)
 }
 f.box(0,h,0,1.662,.045,.05,alu)
 for(let i=-5;i<=5;i++){
   const x=i*.123,c=mode[(i+8+art)%8]
   f.wire(x,h,-.036,x,h-.193,-.223,.023,grau)
   f.wire(x,h,-.036,x,h-.193,.234,.023,grau)
   f.box(x,h-.521,0,.113,.715,.536,c,0,.121)
   f.box(x,h-.269,-.311,.106,.243,.182,c,0,.12,.3)
   if(i%3===0)f.box(x,h-.555,-.291,.089,.135,.017,weiss)
 }
 for(const s of beide){
   f.box(s*.672,h-.514,0,.067,.678,.521,mode[(art+3+s)%8])
   f.box(s*.713,h-.466,-.004,.019,.128,.128,weiss)
 }
 f.box(0,h+.128,0,.041,.262,.045,schwarz)
 f.sign(art%2?'9.90':'14.90',0,h+.284,-.076,.522,.247,rot,weiss)
 f.block(1.612,.879)
}

function wuehltisch(r,x,d,a,n,art){
 const f=stand(r,x,d,a),w=n*1.131
 f.box(0,.366,0,w,.664,.883,alu)
 for(const s of beide){
   f.box(0,.429,s*.45,w,.508,.021,rot)
   f.sign('OTTO’S',0,.449,.473*s,1.121,.287,weiss,rot,s<0?0:pi)
   f.box(0,.974,s*.456,w,.041,.052,alu)
   f.box(0,.841,s*.456,w,.025,.038,alu)
   for(let j=0;j<n*8;j++)f.box((j+.5-n*4)*.141,.816,s*.458,.022,.309,.028,alu)
 }
 for(let i=0;i<=n;i++)f.box((i-n*.5)*1.131,.834,0,.029,.309,.898,grau)
 for(let i=0;i<n;i++){
   const u=(i+.5-n*.5)*1.131
   for(let k=-2;k<=2;k++)for(let j=-1;j<=1;j++){
     const x=u+k*.21,y=.862+.017*((k+j+3)%3),c=farben[art][(i+k+j+7)%7]
     if(art===3){
       f.box(x,y,j*.266,.198,.374,.221,c,0,-.11)
       f.box(x,y+.221,j*.266,.073,.081,.067,rot)
       if(j!==0)f.box(x,y,j*.385,.151,.138,.031,weiss)
     }else f.box(x,y-.012,j*.265,.191,.287,.239,c,0,.157*(k%2),.06*j)
   }
 }
 f.box(0,1.181,0,.035,1.034,.035,alu)
 f.sign(art===3?'15.–':'5.95',0,1.571,-.04,.725,.341,rot,gelb)
 f.block(w+.041,.963)
}

function parfum(r,x,d){
 const f=stand(r,x,d)
 f.box(0,.567,0,4.351,1.091,1.083,kohle)
 for(let j=0;j<3;j++){
   const h=1.128+j*.323
   f.box(0,h,0,4.373,.035,1.115,glas,8)
   for(let i=-9;i<=9;i++){
     const x=i*.221,c=[rose,0xd9b766,0x61808e,0xbf86a0,0x604048][(i+10+j)%5]
     f.box(x,h+.157,.221,.182,.262,.197,c)
     const y=h+.106+.016*(i%2)
     if((i+j)%3===1)f.ell(x,y,-.231,.166,.156,.101,c)
     else f.box(x,y,-.231,.132,.178,.097,c)
     f.cyl(x,y+.116,-.231,.089,.071,.089,i%2?kohle:milch)
   }
 }
 for(let i=-2;i<=2;i++){
   const x=i*1.092
   f.box(x,1.601,0,.043,1.161,1.132,kohle)
   for(const s of beide)f.box(x,1.608,s*.552,.019,1.119,.013,licht,12)
 }
 f.box(0,2.171,0,4.412,.102,1.178,schwarz)
 for(const s of beide){
   f.box(0,1.598,s*.581,4.35,1.061,.018,glas,8)
   f.sign('PARFUM',0,.787,s*.557,2.182,.381,weiss,kohle,s<0?0:pi)
 }
 for(const s of beide){
   f.box(2.218*s,1.523,0,.077,1.283,1.124,kohle)
   f.sign('EAU',2.265*s,1.966,0,.698,.256,milch,kohle,s*pi/2)
   f.ell(2.279*s,1.274,0,.078,.517,.608,rose)
   f.box(2.291*s,1.595,0,.069,.142,.278,gelb)
 }
 f.block(4.598,1.182)
 schild(r,'PARFUM',x,d,2.979,kohle,weiss,2.776,.408)
}

function schuhe(r,x,d,a){
 const f=stand(r,x,d,a)
 f.box(0,1.325,.221,7.236,2.637,.198,0x516376)
 f.sign('SPORTSCHUHE',0,2.357,.109,3.292,.332,weiss,0x516376)
 for(let i=-4;i<=4;i++){
   const u=.782*i
   for(let j=0;j<5;j++){
     const y=.216+.371*j,c=[orange,meer,rot,milch,schwarz][(i+5+j)%5]
     f.box(u,y,0,.753,.056,.637,alu)
     f.box(u-.125,y+.17,.045,.471,.265,.437,c)
     f.box(u-.125,y+.319,.045,.475,.059,.439,weiss)
     f.box(u-.128,y+.167,-.18,.296,.103,.021,milch)
     f.ell(u+.197,y+.065,-.203,.344,.062,.153,weiss)
     f.ell(u+.197,y+.124,-.204,.342,.107,.142,c)
     f.box(u+.282,y+.176,-.195,.126,.072,.139,c)
   }
 }
 f.block(7.249,.702)
}

function sport(r,x,d){
 const f=stand(r,x,d)
 f.box(0,.106,0,3.48,.188,1.212,blau)
 for(let row=0;row<2;row++){
   const y=.19+row*.482
   for(let i=-5;i<=5;i++)for(const s of beide){
     const u=.296*i,c=(i+row)%2?milch:orange
     f.ell(u,y+.156,.284*s,.287,.287,.287,c)
     f.halo(u,y+.156,.284*s,.301,.301,.111,schwarz,0,.71,.13)
     f.halo(u,y+.156,.284*s,.296,.296,.118,stahl,0,1.797,.67)
   }
   f.box(0,y,0,3.412,.043,1.191,alu)
   for(const s of beide)f.wire(-1.672,y+.115,.521*s,1.672,y+.115,.521*s,.031,alu)
 }
 for(const i of [-1.671,1.671])f.box(i,.556,0,.085,1.1,1.209,blau)
 f.sign('SPORT',0,.584,-.617,1.133,.172,weiss,blau)
 f.block(3.494,1.226)
}

export function ottos(r){
 lichtleisten(r,false)
 for(const s of beide)fenster(r,s*4.733,.389,3.984,grau)
 r.sign('OTTO’S',0,3.096,.317,3.481,.621,weiss,rot,pi)
 r.sign('OTTO’S',0,3.263,23.686,3.172,.674,weiss,rot)
 musterwand(r,12.896,9.275,-pi/2,'WÄSCHE',rot)
 r.sign('KUNDENDIENST',9.661,2.447,.298,4.307,.527,rot,weiss,pi)
 r.sign('KINDERMODE',-12.931,2.677,7.033,3.397,.389,weiss,rot,pi/2)
 for(let i=0;i<2;i++)kasse(r,8.21+i*2.879,3.45,i+1,rot)
 wuehltisch(r,-3.195,3.692,-.073,2,3)
 wuehltisch(r,3.376,3.201,.125,2,0)
 schild(r,'AKTION',-3.195,3.692,2.102,rot,weiss,2.594,.592)
 schild(r,'OTTO’S',3.376,3.201,2.187,rot,weiss,2.594,.592)
 regal(r,-9.769,1.072,pi,5.414,2,'FOOD',true)
 regal(r,-9.765,4.195,0,4.776,0,'SÜSSES')
 modehaus(r,-9.894,9.587,0,'BABYS',6,true)
 modehaus(r,-4.85,9.587,0,'NEW BORN',6,true)
 staender(r,-9.804,6.949,.022,1,true)
 staender(r,-6.381,6.949,-.107,6,true)
 staender(r,-3.296,6.949,.044,5,true)
 parfum(r,3.997,7.448)
 regal(r,9.605,7.934,0,4.448,4,'PFLEGE')
 regal(r,7.211,11.271,pi,10.024,3,'HAUSHALT')
 modehaus(r,-6.626,10.768,pi,'MODE',8,false)
 staender(r,-9.653,13.468,0,1)
 staender(r,-6.299,13.468,-.145,4)
 staender(r,-3.206,13.468,.172,3)
 schuhe(r,-12.565,18.466,pi/2)
 sport(r,-7.586,17.063)
 sport(r,-7.586,20.794)
 schild(r,'SPORT',-7.586,17.052,2.984,blau,weiss,2.851,.633)
 modehaus(r,-2.772,23.171,0,'SPORTSWEAR',7,false)
 regal(r,-2.912,18.151,pi/2,5.142,5,'FREIZEIT')
 regal(r,2.615,17.659,-pi/2,7.171,0,'KAFFEE')
 regal(r,6.627,17.659,-pi/2,7.171,1,'GETRÄNKE')
 regal(r,4.542,23.248,0,7.601,2,'VORRAT',true)
}


// Der Möbelverkauf ist in Huttwil belegt, seine Lage im oberen
// Stockwerk des Warenhauses ist für die Spielfassung angenommen.
function beine(f,x,d,w,t,h,b,c){
 for(const a of beide)for(const s of beide)f.box(x+a*w/2,h/2,d+s*t/2,b,h,b,c)
}

function teppich(r,x,d,w,t,c){
 r.box(x,.009,d,w,.018,t,c)
 for(const s of beide){
   for(const h of [.08,.159]){
     r.box(x,.024,d+s*(t/2-h),w-h*2,.012,.041,milch)
     r.box(x+s*(w/2-h),.024,d,.041,.013,t-h*2,milch)
   }
   for(let i=-9;i<=9;i++)r.box(x+i*w*.049,.011,d+s*(t/2+.055),.053,.022,.111,c)
 }
}

function gruenzeug(f,x,y,d,h,c){
 f.cyl(x,y+h*.173,d,h*.401,h*.346,h*.401,c)
 f.cyl(x,y+h*.329,d,h*.421,h*.039,h*.421,c)
 for(let i=0;i<7;i++){
   const a=i*2.399
   f.ell(x+.122*h*Math.sin(a),y+h*(.59+.026*i),d-.122*h*Math.cos(a),
     .214*h,(.516-.017*i)*h,.081*h,[0x254e37,0x416b34,0x789041][i%3],0,a,-.385-.13*(i%4))
 }
}

function leinwand(f,x,y,d,b,h,rotton){
 f.box(x,y,d,b,h,.087,dunkel)
 f.box(x,y,d-.053,b-.063,h-.063,.027,milch)
 f.box(x,y,d-.076,b*.831,h*.825,.022,rotton?0xd69c72:sky)
 f.ell(x-b*.19,y+.183*h,d-.105,h*.199,h*.199,.022,0xffdb9d)
 f.ell(x+.097*b,y-.102*h,d-.131,b*.59,h*.232,.042,rotton?rot:gruen)
 f.ell(x-.127*b,y-.21*h,d-.155,b*.517,h*.206,.036,rotton?dunkel:blau)
 f.box(x,y-.331*h,d-.178,b*.833,h*.147,.023,rotton?0x5f3429:0x214442)
}

function couch(r,x,d,a,c,stoff,chaise){
 const f=stand(r,x,d,a)
 const b=3.433
 beine(f,0,0,b-.364,.743,.17,.091,stahl)
 f.box(0,.269,0,b,.249,1.069,c)
 f.box(0,.686,.466,b,.811,.266,c)
 for(const side of beide)f.box(side*1.592,.519,0,.258,.493,1.108,c)
 for(let i=-1;i<=1;i++){
   f.box(i*.966,.483,-.101,.949,.203,.879,c)
   f.box(i*.966,.847,.223,.949,.616,.276,c,0,0,.115)
   f.box(i*.966,.481,-.549,.887,.014,.017,stoff)
 }
 for(const s of beide)f.box(s*.974,.773,-.071,.485,.468,.164,stoff,0,s*.115,.244,s*.22)
 if(chaise){
   f.box(-.971,.268,-1.062,.959,.262,.987,c)
   f.box(-.971,.483,-1.068,.942,.194,1.012,c)
   beine(f,-.971,-1.062,.733,.841,.166,.081,stahl)
   r.block(x-.971*Math.cos(a)+1.063*Math.sin(a),d-.971*Math.sin(a)-1.063*Math.cos(a),.962,1.013,a)
 }
 f.sign(chaise?'849.–':'599.–',1.492,.581,-.565,.318,.228,rot,weiss)
 f.block(b,1.112)
}

function kaffeetisch(r,x,d,c){
 const f=stand(r,x,d)
 beine(f,0,0,1.211,.604,.411,.061,kohle)
 f.box(0,.444,0,1.456,.077,.814,c,19)
 f.box(0,.227,0,1.224,.036,.602,c,19)
 for(let i=0;i<3;i++)f.box(-.341,.504+.038*i,.072,.312,.036,.236,[meer,schwarz,rot][i%3],0,i*.125)
 gruenzeug(f,.398,.482,.041,.44,milch)
 f.block(1.457,.816)
}

function stehlampe(r,x,d,farbe){
 r.cyl(x,.05,d,.489,.098,.489,schwarz)
 r.cyl(x,.931,d,.041,1.84,.041,grau)
 r.cyl(x,1.771,d,.611,.414,.611,farbe)
 r.cyl(x,1.548,d,.596,.036,.596,licht,12)
 r.block(x,d,.594,.594)
}

function sessel(r,x,d,a,c){
 const f=stand(r,x,d,a)
 beine(f,0,0,.618,.514,.366,.059,dunkel)
 f.box(0,.406,0,.893,.198,.806,c)
 f.box(0,.72,.394,.879,.734,.202,c,0,0,.109)
 for(const s of beide)f.box(s*.416,.534,0,.135,.329,.787,c)
 f.box(0,.536,-.038,.674,.117,.643,c)
 f.box(0,.699,.119,.511,.316,.166,milch,0,0,.11,-.107)
 f.block(.962,.996)
}

function essplatz(r,x,d,i){
 const f=stand(r,x,d)
 const c=[holz,milch,dunkel][i],stuhl=[gruen,kohle,0x986746][i]
 beine(f,0,0,2.329,.937,.816,.092,i===1?holz:kohle)
 f.box(0,.843,0,2.65,.095,1.119,c,19)
 f.box(0,.899,0,.364,.018,1.12,stuhl)
 for(const j of [-1,0,1])for(const s of beide){
   const u=j*.808
   beine(f,u,.879*s,.412,.416,.496,.043,holz)
   f.box(u,.531,.879*s,.562,.076,.547,stuhl)
   f.box(u,.814,1.159*s,.552,.588,.08,stuhl,0,0,s*.096)
   f.cyl(u,.923,.321*s,.309,.031,.309,weiss)
   f.cyl(u,.947,.321*s,.188,.021,.188,milch)
   f.cyl(u+.229,1.024,.206*s,.087,.253,.087,glas,8)
 }
 for(const j of [-1,0,1]){
   const u=j*.74
   f.cyl(u,(2.38+r.h)/2,0,.021,r.h-2.38,.021,stahl)
   f.ell(u,2.25,0,.392,.391,.392,kohle)
   f.cyl(u,2.149,0,.349,.04,.349,licht,12)
 }
 f.sign(['499.–','299.–','649.–'][i],0,.806,-.587,.369,.191,rot,weiss)
 f.block(2.681,2.474)
}

function wohnwand(r,x,d,a,c){
 const f=stand(r,x,d,a)
 f.box(0,1.368,.213,5.389,2.723,.128,c)
 for(let i=-15;i<=15;i++)f.box(i*.166,1.45,.128,.094,2.312,.063,holz,19)
 f.box(0,.343,-.206,4.62,.583,.582,milch,19)
 for(let i=-2;i<=2;i++){
   f.box(.912*i,.358,-.532,.887,.511,.059,holz,19)
   f.box(.912*i,.427,-.583,.181,.028,.044,stahl)
 }
 f.box(0,1.413,.026,2.104,1.244,.115,kohle)
 f.box(0,1.416,-.046,1.996,1.134,.039,0x394550)
 f.box(0,.764,-.136,1.241,.135,.145,schwarz)
 gruenzeug(f,-1.65,.634,-.216,.731,grau)
 for(let j=0;j<4;j++)f.box(1.67,.672+.067*j,-.231,.538,.066,.335,[blau,rot,gruen,milch][j])
 f.sign('WOHNEN',0,2.362,-.002,2.369,.363,weiss,c)
 f.sign('OTTO’S   MÖBEL',0,2.169,.287,3.672,.447,weiss,rot,pi)
 for(let i=-6;i<=6;i++){
   const u=.366*i
   f.box(u,1.115,.334,.342,1.331,.083,farben[5][(i+7)%7])
   f.box(u,.716,.389,.193,.106,.037,weiss)
 }
 f.block(5.392,1.198)
}

function bett(r,x,d,i){
 const f=stand(r,x,d)
 const k=[blau,0xcf927b,0x638775][i],c=[0x3b404b,holz,0x92633f][i]
 beine(f,0,0,1.867,2.136,.204,.115,stahl)
 f.box(0,.344,0,2.124,.375,2.374,c,19)
 f.box(0,.761,1.229,2.124,1.285,.161,c,19)
 for(let j=-5;j<=5;j++)f.box(.183*j,.998,1.089,.168,.694,.129,c)
 f.box(0,.592,-.022,2.024,.253,2.265,milch)
 f.box(0,.758,-.301,2.031,.116,1.526,k)
 for(let j=0;j<17;j++)f.box(j*.119-.952,.819,-.299,.105,.035,1.513,k)
 for(const s of beide){
   f.box(.469*s,.787,.794,.852,.227,.54,weiss,0,0,.12)
   f.box(.473*s,.881,.469,.693,.34,.21,k,0,0,.237,s*.092)
   f.box(s*1.401,.292,.911,.582,.553,.592,holz,19)
   for(const y of [.164,.411]){
     f.box(s*1.401,y,.604,.555,.221,.045,milch)
     f.box(s*1.401,y,.567,.127,.028,.057,stahl)
   }
   f.cyl(s*1.401,.587,.858,.242,.041,.242,stahl)
   f.cyl(s*1.401,.793,.858,.039,.412,.039,stahl)
   f.cyl(s*1.401,1.047,.858,.344,.312,.344,licht,12)
 }
 f.box(0,.85,-.719,2.055,.042,.439,milch)
 f.sign(['599.–','399.–','749.–'][i],.734,.421,-1.197,.471,.266,rot,weiss)
 f.block(2.141,2.614)
 for(const s of beide)r.block(x+s*1.401,d+.896,.599,.667)
}

function kleiderschrank(r,x,d,a,b,c,n){
 const f=stand(r,x,d,a),w=(b-.106)/n
 f.box(0,1.186,.013,b,2.362,.624,c,19)
 for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*w
   f.box(u,1.214,-.333,w-.018,2.197,.053,i===n-2?sky:milch,19)
   if(i===n-2){
     f.box(u,1.215,-.368,w-.093,2.095,.017,0xc3d6d6)
     f.box(u-.017,1.333,-.387,.123,1.621,.022,weiss,0,0,0,.135)
   }
   f.box(u+(i%2?-1:1)*(w*.5-.089),1.221,-.389,.025,.464,.057,grau)
 }
 f.sign('OTTO’S',0,2.207,-.412,.652,.143,weiss,rot)
 f.block(b,.844)
}

function muster(r,x,d,a){
 const f=stand(r,x,d,a)
 f.box(0,1.264,.118,6.244,2.493,.23,grau)
 f.box(0,.168,-.201,6.251,.315,.5,schwarz)
 f.sign('TEPPICHE',0,2.267,-.056,2.396,.312,weiss,grau)
 for(let i=-9;i<=9;i++){
   const u=i*.315,c=farben[(i+10)%6][(i+12)%7],h=1.338+(i+9)%4*.097
   f.cyl(u,.34+h/2,-.225,.29,h,.29,c)
   for(const y of [.48,.53,1.46])f.cyl(u,y,-.225,.296,.029,.296,milch)
   f.cyl(u,.34+h,-.225,.121,.021,.121,dunkel)
   f.box(u,.261,-.463,.149,.131,.042,weiss)
 }
 f.block(6.253,.921)
}

function wohnzimmer(r,x,a){
 const c=a?0x465c61:0xb0744d,k=a?0xc29474:0x43616d
 const u=a?pi:0
 const v=a?1:-1
 teppich(r,x,8.974,5.962,4.216,a?0x927e65:0xaab6a8)
 couch(r,x,9.107-v*1.334,u,c,k,a)
 kaffeetisch(r,x-(a?.365:0),9.146+v*.279,a?milch:holz)
 stehlampe(r,x-2.126,9.064-v*1.376,a?milch:0xffcea0)
 sessel(r,x-2.23,9.034+v*.891,-v*.696,k)
 sessel(r,x+2.219,9.148+v*1.079,v*.815,k)
}

export function wohnen(r){
 lichtleisten(r,false)
 for(let i=0;i<4;i++)fenster(r,(i-1.5)*6.25,.381,5.783,alu)
 for(let i=0;i<3;i++)essplatz(r,(i-1)*8.163,3.14,i)
 wohnzimmer(r,4.178,true)
 wohnzimmer(r,-5.229,false)
 wohnwand(r,-5.139,5.972,pi,0x735340)
 wohnwand(r,4.059,12.333,0,0x3e5353)
 muster(r,-12.475,8.555,pi/2)
 muster(r,12.475,8.555,-pi/2)
 for(const [x,text] of [[-8.191,'ESSEN'],[.641,'OTTO’S'],[8.091,'MÖBEL']])
   schild(r,text,x,5.031,3.427,rot,weiss,2.941,.553)
 for(let i=0;i<3;i++){
   const x=-9.027+5.286*i
   teppich(r,x,20.492,3.862,3.953,i===1?0xc0a577:0x9d958f)
   bett(r,x,20.897,i)
   const f=stand(r,x,23.652)
   leinwand(f,0,1.846,0,2.418,1.342,i===1)
 }
 kleiderschrank(r,-12.46,17.031,pi/2,6.941,dunkel,10)
 kleiderschrank(r,7.999,20.624,-pi/2,5.732,holz,8)
 kleiderschrank(r,5.658,23.285,0,2.919,dunkel,4)
 for(let i=0;i<3;i++){
   const x=-8.901+5.373*i
   regal(r,x,15.631,0,3.632,5-i,['KISSEN','BETTWÄSCHE','FROTTÉE'][i])
 }
 schild(r,'SCHLAFEN',-3.892,18.414,5.184,0x455d69,weiss,2.967,.546)
 r.sign('OTTO’S   MÖBEL',-4.165,3.013,23.707,4.677,.659,weiss,rot)
}


// Flache Leuchtbilder an den Seitenwänden mit Reliefdruck für die
// grünen Hügel des Oberaargaus und bunte Früchte.
function panorama(r,x,d,a,obst){
 const f=stand(r,x,d,a)
 f.box(0,1.932,0,5.421,2.114,.086,kohle)
 f.box(0,1.924,-.052,5.325,2.008,.028,obst?0xf0c67c:0x9bb9be)
 f.box(0,2.874,-.091,5.246,.038,.069,licht,12)
 if(obst){
   for(let i=-3;i<=3;i++){
     const u=i*.638,y=i%2?1.602:1.503
     f.ell(u,y,-.111,.641,.773,.071,i%2?0xb42d36:orange)
     f.ell(u+.158,y+.426,-.099,.349,.211,.044,gruen,0,0,0,.387)
     f.ell(u-.136,y+.114,-.161,.091,.186,.019,0xffc36d,0,0,0,-.27)
   }
   f.sign('FRISCH FÜR DICH',0,2.451,-.118,3.06,.394,weiss,orange)
 }else{
   f.ell(1.883,2.441,-.103,.527,.527,.017,licht)
   for(let i=-2;i<=2;i++){
     f.ell(i*.873,1.667,-.102,1.691,.766,.063,0x708269)
     f.ell(i*.767+.114,1.467,-.151,1.985,.789,.071,gruen)
   }
   f.box(0,1.135,-.193,5.324,.351,.035,0x384e30)
   f.box(-.411,1.753,-.223,.244,1.089,.062,milch)
   f.box(-.411,2.267,-.222,.283,.133,.071,dunkel)
   f.cyl(-.411,2.016,-.267,.179,.036,.179,schwarz,0,0,pi/2)
   for(let i=-4;i<=4;i++){
     const x=.411*i,h=.173+.078*((i+4)%4)
     f.box(x,1.306+h/2,-.246,.408,h,.055,[0xc69a6a,milch,0xf5dfae][(i+4)%3])
     f.box(x,1.327+h,-.246,.441,.108,.064,i%2?dunkel:rot)
   }
   f.sign('HUTTWIL',.436,2.461,-.167,1.642,.296,weiss,0x384e30)
 }
 f.block(5.429,.521)
}

function musterwand(r,x,d,a,txt,farbe){
 const f=stand(r,x,d,a)
 f.box(0,1.863,0,4.656,2.298,.156,farbe)
 for(let i=-6;i<=6;i++){
   const u=i*.326
   f.box(u,1.373,-.13,.301,1.054,.107,farben[5][(i+7)%7])
   f.box(u,1.031,-.192,.105,.053,.019,weiss)
 }
 f.sign(txt,0,2.414,-.105,3.884,.396,weiss,farbe)
 f.block(4.677,.399)
}
