// Die beiden Lager unter der Schlosserei (1964) und der Kesselbauhalle
// (1969) sind belegt. Einrichtung und Wege sind ein Entwurf für FEHLDRUCK.
// https://www.lanz-metallbau.ch/ueber-uns/geschichte
const stahl=0x68727b,eisen=0x373e47,guss=0x252c35,alu=0xbfc6c4,beton=0x9fa09a
const blau=0x21548c,rot=0xa0372d,petrol=0x32686c,gelb=0xefb142,gruen=0x32705b
const licht=0xfff4d9,holz=0xb27c49,braun=0x805137,kupfer=0xb96a49
const pi=Math.PI,q=pi/2,seiten=[-1,1]

function stahlbeton(r){
 const {box,wire,cyl,block,sign,h}=r
 // Die Querträger liegen oberhalb der Leitertrassen und Lüftungsrohre.
 for(let j=0;j<4;j++){
   const d=4.42+j*10.137
   box(-19.428,h-.115,d,46.101,.23,.413,beton)
   for(let i=0;i<5;i++){
     const x=-37.86+i*9.492
     block(x,d,.633,.633)
     box(x,h/2,d,.481,h,.481,beton)
     box(x,h-.266,d,.825,.419,.828,beton)
     box(x,.609,d,.512,1.187,.514,blau)
     box(x,.141,d,.635,.282,.635,eisen)
     for(const y of [.864,1.091])box(x,y,d,.537,.09,.527,gelb)
     for(const s of seiten)sign('ABCDE'[4-i]+(j+1),x,1.691,d+s*.25,.411,.327,licht,blau,s===1?pi:0)
   }
 }
 for(const x of [-39.15,-18.04,1.72]){
   cyl(x,2.909,22.62,.352,44.424,.352,alu,0,0,q)
   for(let j=0;j<11;j++){
     const d=1.601+j*4.091
     cyl(x,2.913,d,.379,.056,.379,stahl,0,0,q)
     box(x,3.204,d,.066,.311,.065,eisen)
     if(j%2===1){
       box(x,2.765,d,.38,.216,.592,stahl)
       for(let k=-2;k<=2;k++)box(x,2.652,d+k*.101,.343,.033,.036,guss)
     }
   }
 }
 for(const x of [-40.571,-34.341,-29.377,-23.156,-16.006,-10.511,-5.863,.881]){
   for(let j=0;j<6;j++){
     const d=3.446+j*7.44
     box(x,3.011,d,.27,.138,3.764,stahl)
     for(const s of seiten){
       wire(x,3.069,d+s*1.519,x,h,d+s*1.519,.033,eisen)
       box(x+s*.068,2.918,d,.069,.078,3.598,0xfffae9,12)
     }
   }
 }
 for(const d of [6.58,22]){
   for(const s of seiten){
     for(let k=0;k<20;k++)box(-40.484+k*2.197,.007,d+s*1.097,1.796,.014,.088,gelb)
   }
 }
 for(const x of [-16,-36])for(const s of seiten){
   box(x+s*.714,.012,22.525,.074,.024,43.162,eisen)
   box(x+s*.714,.028,22.525,.044,.011,43.157,alu)
 }
 // Wegweiser an den zwei nach Baujahren benannten Hallen.
 for(const [d,x,label] of [[8.635,-16,'1964    SCHLOSSEREI'],[24.057,-36,'1969    KESSELBAU'],[24.057,-16,'BLECHE   /   ROHRE']]){
   for(const s of seiten)wire(x+s*.796,2.749,d,x+s*.796,h,d,.025,eisen)
   sign(label,x,2.539,d,2.589,.409,licht,blau)
   sign('←   TREPPENHAUS',x,2.539,d+.109,2.589,.409,licht,gruen,pi)
 }
}

function tor(r,x,d,s,label){
 const {box,sign}=r
 box(x,1.387,d+s*.042,4.215,2.768,.09,eisen)
 for(let j=0;j<13;j++)box(x,.159+j*.201,d+s*.097,3.976,.187,.06,j===7?blau:stahl)
 box(x,2.795,d+s*.128,4.404,.235,.25,blau)
 for(const t of seiten){
   box(x+t*2.098,1.431,d+s*.122,.186,2.858,.227,blau)
   box(x+t*2.108,.631,d+s*.167,.216,1.262,.267,gelb)
   for(let j=0;j<4;j++)box(x+t*2.108,.241+j*.244,d+s*.299,.222,.083,.027,eisen)
 }
 box(x+2.435*s,1.152,d+s*.063,.324,.621,.126,eisen)
 for(let j=0;j<2;j++)box(x+2.436*s,1.012+j*.252,d+s*.136,.112,.119,.051,j?gruen:rot)
 sign(label,x,1.571,d+s*.145,1.807,.182,licht,blau,s===1?pi:0)
}

// Ein Kragarmregal fasst mehrere Lose, auch wenige Meter lange Reststücke.
// Flansche, Stege und die Öffnungen der Rundrohre bleiben von der Stirnseite sichtbar.
function regal(r,x,d,n,len){
 const {box,cyl,block,sign,wire}=r
 block(x,d,2.171,len+.266)
 const b=(len-.711)/3
 for(let k=0;k<4;k++){
   const z=d+(k-1.5)*b
   box(x,1.344,z,.194,2.688,.182,blau)
   box(x,.091,z,2.17,.182,.231,blau)
   for(let j=0;j<4;j++){
     const y=.298+.644*j
     box(x,y,z,2.123,.097,.109,gelb)
     for(const s of seiten)box(x+s*1.009,y+.067,z,.083,.162,.099,gelb)
   }
   if(k<3)wire(x,k%2?2.438:.363,z,x,k%2?.363:2.438,z+b,.075,stahl,'box')
 }
 for(const s of seiten){
   const z=d+s*(1.5*b+.11)
   sign('P '+String(n+1).padStart(2,'0'),x,2.51,z,.786,.26,licht,blau,s>0?pi:0)
   for(let j=0;j<4;j++){
     const a=x+s*.529,y=.346+.644*j,i=n+j+(s===1?1:0)
     const lang=len-[0,.438,1.786,.776,2.263][i%5]
     const farbe=[stahl,0x8d644d,alu,0x859596][i%4]
     if(i%4===1){
       for(let k=-1;k<=1;k++){
         const u=a+k*.239
         cyl(u,y+.107,d,.214,lang,.214,farbe,0,0,q)
         for(const t of seiten)cyl(u,y+.107,d+t*lang/2,.172,.014,.172,guss,0,0,q)
       }
     }else if(i%4===0){
       for(let k=-1;k<=1;k++){
         const u=a+k*.274
         box(u,y+.148,d,.041,.285,lang,stahl)
         for(const h of [.02,.292])box(u,y+h,d,.251,.036,lang,farbe)
       }
     }else{
       for(let k=0;k<i%3+2;k++)box(a,y+.045+.087*k,d,.714,.084,lang,farbe)
       for(const t of seiten)box(a,y+.043*(i%3+2),d+t*lang*.341,.743,.09*(i%3+2),.046,i%2?rot:blau)
     }
   }
 }
}

function gestelle(r){
 for(const [i,x] of [-31.863,-25.109,-21.195,-13.08,-7.966].entries()){
   regal(r,x,14.302,i,[9.936,8.466,9.226,8.833,7.717][i])
   if(i!==0&&i!==4)regal(r,x,30.719,5+i,[0,9.069,10.584,8.629][i])
 }
}


// Der erste Werkstattbetrieb von 1929 fertigte auch Kochherde.
// Ein eigener emaillierter Sparherd mit herausnehmbaren Herdplatten
// und kupfernem Wasserschiff steht als Schaustück beim Treppenhaus.
function gruendung(r){
 const {box,cyl,sign,halo,block}=r
 const x=-9.011,d=1.582
 block(x,1.267,5.27,1.837)
 box(x,.082,1.265,5.27,.164,1.831,eisen)
 box(x,.189,1.265,5.219,.068,1.804,holz,19)
 box(x,1.55,.449,5.082,2.698,.172,blau)
 sign('A. LANZ    ·    1929',x,2.393,.59,3.599,.566,licht,blau,pi)
 for(const s of seiten){
   for(const t of seiten)box(x+s*.723,.321,d+t*.32,.109,.243,.104,guss)
   box(x+s*.858,.713,d,.071,.712,.854,alu)
   box(x+s*1.072,.944,d+.305,.108,.095,.443,alu)
 }
 box(x,.741,d,1.692,.694,.837,0xe1e0c9)
 box(x,1.106,d,1.924,.113,.984,guss)
 cyl(x,.974,d+.533,.049,2.204,.049,alu,0,0,0,q)
 for(const [u,y,w,h] of [[.464,.754,.654,.416],[-.394,.808,.606,.277],[-.394,.551,.606,.182]]){
   box(x+u,y,d+.421,w,h,.043,eisen)
   box(x+u,y,d+.461,w-.058,h-.057,.051,guss)
   box(x+u-.179,y,d+.526,.229,.042,.066,alu)
   for(const s of seiten)box(x+u+w*.422,y+s*h*.316,d+.494,.085,.051,.038,stahl)
 }
 for(const [u,v] of [[-.292,.192],[.219,.153],[.607,-.137]]){
   for(const dia of [.397,.292,.187,.086])halo(x+u,1.17,d+v,dia,dia,.313,stahl,0,0,q)
 }
 cyl(x+.838,1.535,d-.319,.163,.961,.163,stahl)
 cyl(x+.838,2.003,d-.647,.164,.683,.164,stahl,0,0,q)
 cyl(x+.838,2.003,.602,.325,.173,.325,eisen,0,0,q)
 box(x-.681,1.286,d,.407,.251,.592,kupfer)
 box(x-.681,1.419,d,.442,.042,.652,alu)
 cyl(x-.681,1.467,d,.128,.061,.128,guss)
 for(const s of seiten){
   const u=x+1.748*s
   box(u,.583,d,.756,.72,.678,stahl)
   cyl(u,1.272,d,.588,.654,.588,s<0?kupfer:alu)
   for(const y of [.976,1.558])cyl(u,y,d,.622,.064,.622,eisen)
   cyl(u,1.639,d,.208,.09,.208,stahl)
   sign(s>0?'KESSELBAU':'SCHLOSSEREI',u,.674,d+.356,.737,.14,licht,blau,pi)
 }
}

// Doppeltes Transportgestell mit senkrecht stehenden Glas- bzw. Türrahmen.
function rahmen(r,x,d,n){
 const {box,block,wire}=r
 block(x,d,1.908,3.621)
 box(x,.126,d,1.902,.251,3.616,blau)
 for(const s of seiten){
   for(const k of seiten){
     wire(x+s*.466,.174,d+k*1.142,x,2.145,d+k*1.142,.117,stahl,'box')
     box(x+s*.827,.259,d+k*1.429,.127,.427,.116,gelb)
   }
   for(let j=0;j<2;j++){
     const u=x+s*(.341+j*.164),a=s*.174
     const f=[alu,blau,0x463e36,stahl,petrol][(n+j+s+2)%5]
     for(const t of seiten){
       box(u,1.296,d+t*1.474,.109,2.133,.093,f,0,0,0,a)
       box(u-s*.167*t,1.296+t*.968,d,.109,.094,2.913,f,0,0,0,a)
     }
     box(u,1.296,d,.108,2.08,.116,f,0,0,0,a)
     if(n===1||j)box(u,1.296,d,.043,1.953,2.89,0x689199,8,0,0,a)
   }
 }
}

function stahlrolle(r,x,d,n){
 const {box,block,halo,cyl,wire}=r
 const h=1.191
 block(x,d,2.036,2.597)
 for(const s of seiten){
   box(x+s*.682,.173,d,.29,.346,2.57,holz,19)
   box(x,.357,d+s*.936,1.971,.204,.263,braun,19)
   wire(x-.959,.195,d+s*.936,x-.959,.582,d+s*.609,.136,holz,'box')
 }
 // Blechcoil, gewickelte Stirnlagen und Spannbänder.
 const farbe=[alu,stahl,0xb7846c,0x8a9697][n]
 cyl(x,h,d,1.705,1.812,1.705,farbe,0,0,0,q)
 for(const s of seiten){
   cyl(x+s*.614,h,d,1.732,.056,1.732,eisen,0,0,0,q)
   cyl(x+s*.909,h,d,.633,.02,.633,guss,0,0,0,q)
   for(const u of [.658,.704,1.326,1.552,1.662])halo(x+s*.914,h,d,u,u,.154,stahl,0,q)
 }
}

function lore(r,x,d,n){
 const {box,cyl,block,sign}=r
 block(x,d,2.216,3.336)
 box(x,.505,d,2.169,.237,3.327,n?rot:gelb)
 for(const t of seiten){
   cyl(x,.246,d+t*1.139,.159,1.623,.159,eisen,0,0,0,q)
   for(const s of seiten){
     cyl(x+s*.713,.249,d+t*1.139,.436,.181,.436,stahl,0,0,0,q)
     box(x+s*.969,.472,d+t*1.139,.206,.437,.406,eisen)
     box(x+s*.904,1.051,d+t*1.074,.107,1.124,.107,gelb)
   }
   box(x+t*.872,.736,d,.119,.126,3.202,eisen)
   sign('H '+(n+1),x+t*1.09,.499,d,.449,.178,licht,eisen,t*q)
 }
 if(n){
   for(let i=0;i<4;i++)box(x,.735+i*.168,d,1.384,.143,2.688,i%2?holz:stahl)
   for(const s of seiten)box(x,1.003,d+s*.854,1.424,.702,.073,blau)
 }else{
   for(let i=-2;i<=2;i++){
     cyl(x+i*.31,.792,d,.284,3.221,.284,alu,0,0,q)
     for(const s of seiten)cyl(x+i*.31,.792,d+s*1.61,.224,.03,.224,guss,0,0,q)
   }
 }
}

// E-Stapler mit eingefahrenem Hubgerüst. Die Gabel liegt im Schatten
// der Last, so dass sich am Boden kein unsichtbarer Fussfänger ergibt.
function stapler(r,x,d){
 const {box,wire,cyl,halo,block,sign}=r
 block(x,d-.336,1.649,4.192)
 box(x,.454,d+.163,1.317,.417,2.812,eisen)
 box(x,.769,d+.552,1.387,.477,2.057,gelb)
 box(x,.982,d+1.19,1.223,.436,.838,gelb)
 for(const s of seiten){
   for(const j of [-.608,1.069]){
     const u=x+s*.627
     cyl(u,.356,d+j,.71,.351,.71,guss,0,0,0,q)
     cyl(u+s*.047,.354,d+j,.418,.286,.418,stahl,0,0,0,q)
     cyl(u+s*.173,.354,d+j,.214,.065,.214,alu,0,0,0,q)
   }
   box(x+s*.567,1.507,d+.823,.082,1.462,.094,eisen)
   wire(x+s*.567,.688,d-.779,x+s*.567,2.191,d-.592,.083,eisen,'box')
   box(x+s*.489,2.136,d-.657,.154,.094,.102,licht,12)
   box(x+s*.466,1.324,d-1.047,.167,2.317,.182,eisen)
   box(x+s*.338,1.316,d-1.058,.079,2.223,.144,alu)
   box(x+s*.346,.529,d-1.22,.122,.941,.08,guss)
   box(x+s*.346,.091,d-1.815,.129,.082,1.231,eisen)
   box(x+s*.598,.983,d+1.612,.142,.129,.069,rot)
   sign('E 25',x+s*.701,.913,d+.368,.591,.173,eisen,gelb,q*s)
 }
 box(x,2.268,d+.131,1.344,.145,1.576,eisen)
 for(const y of [.361,1.063,2.404])box(x,y,d-1.053,.889,.104,.185,stahl)
 box(x,1.053,d+.283,.716,.168,.591,guss)
 box(x,1.337,d+.584,.699,.59,.14,guss)
 wire(x,.511,d-.57,x,1.219,d-.279,.093,eisen)
 halo(x,1.27,d-.273,.415,.415,.362,guss,0,0,1.11)
 cyl(x+.453,2.417,d+.528,.174,.201,.174,gelb)
 box(x,.22,d-1.807,1.397,.172,1.122,holz,19)
 box(x,.652,d-1.807,1.285,.717,1.037,petrol)
 for(let j=0;j<8;j++)box(x-.554+j*.157,.662,d-2.33,.046,.709,.052,0x508885)
 box(x,1.043,d-1.807,1.345,.091,1.101,stahl)
}

function tafelstapel(r,x,d,n){
 const {box,block,sign}=r,h=.169+n*.045
 block(x,d,4.127,2.218)
 for(let i=0;i<3+n;i++){
   const y=.051+i*(h+.104)
   for(let k=-1;k<=1;k++)box(x+1.478*k,y,d,.169,.102,2.217,holz,19)
   box(x,y+.051+h/2,d,4.069,h,2.078,[stahl,alu,0xa67256,0x566465][(i+n)%4])
   for(let j=0;j<3;j++)box(x,y+.048+h*.25*(1+j),d,4.077,.011,2.082,eisen)
 }
 const top=(3+n)*(h+.104)
 for(const s of seiten)box(x+1.012*s,top/2,d,.091,top+.011,2.104,blau)
 sign(['VERZINKT','INOX','S235','ALU'][n],x,top-.108,d-1.057,.737,.148,eisen,licht)
}

function schraubwand(r,d,n){
 const {box,block,sign}=r,x=3.084
 block(x,d,1.06,4.631)
 box(x,.144,d,1.046,.288,4.617,eisen)
 for(let j=-2;j<=2;j++){
   const z=d+j*.915
   box(x,1.19,z,.981,1.917,.896,blau)
   for(let k=0;k<8;k++){
     const y=.376+k*.222
     box(x-.496,y,z,.038,.203,.838,(k+j+n)%4?stahl:petrol)
     box(x-.528,y+.035,z,.082,.046,.43,alu)
     box(x-.522,y-.036,z+.296,.022,.071,.146,licht)
   }
 }
 box(x,2.197,d,1.057,.103,4.609,blau)
 sign(['SCHRAUBEN','BESCHLÄGE','DICHTUNGEN'][n],x-.532,2.183,d,2.002,.228,licht,blau,-q)
}

function haspel(r,x,d,n){
 const {block,box,cyl,halo,wire}=r
 block(x,d,1.638,1.792)
 for(const s of seiten){
   box(x+s*.641,.095,d,.321,.19,1.766,stahl)
   for(const t of seiten)wire(x+s*.666,.161,d+t*.691,x+s*.666,.941,d,.101,blau,'box')
   const u=x+s*.498
   cyl(u,.932,d,1.416,.116,1.416,holz,0,0,0,q)
   cyl(u+s*.059,.932,d,.533,.055,.533,braun,0,0,0,q)
   halo(u+s*.074,.932,d,1.321,1.321,.379,stahl,0,q)
   for(let j=0;j<6;j++)cyl(u+s*.064,.932+Math.sin(j*pi/3)*.443,d+Math.cos(j*pi/3)*.443,.066,.052,.066,eisen,0,0,0,q)
 }
 cyl(x,.932,d,.132,1.629,.132,stahl,0,0,0,q)
 for(let k=-5;k<=5;k++)cyl(x+k*.079,.932,d,.986,.077,.986,[guss,kupfer,petrol][n],0,0,0,q)
}

export function metalllager(r){
 stahlbeton(r)
 gestelle(r)
 gruendung(r)
 for(const [x,d,n] of [[-40.201,10.433,0],[-40.201,16.462,1],[-32.153,27.361,2],[-32.153,32.703,0],[-7.741,26.61,1],[-7.741,33.316,2]])rahmen(r,x,d,n)
 for(const [x,d,n] of [[-22.151,2.64,1],[-25.707,2.64,0],[-32.661,2.64,2],[-40.364,26.404,0],[-40.364,30.383,1],[-40.364,34.371,2],[-40.364,38.379,3]])stahlrolle(r,x,d,n)
 lore(r,-16,42.017,1)
 lore(r,-36,2.403,0)
 stapler(r,-2.614,30.237)
 for(const [x,d,n] of [[-31.374,39.325,1],[-31.374,42.462,0],[-23.45,39.143,2],[-23.45,42.619,1],[-10.811,39.631,3],[-10.811,42.941,1],[-3.082,17.881,1]])tafelstapel(r,x,d,n)
 for(const [n,d] of [10.717,28.857,39.748].entries())schraubwand(r,d,n)
 for(const [x,d,n] of [[-2.39,2.028,1],[.321,2.028,0],[-3.746,37.76,2],[-3.746,40.657,1],[-40.218,2.32,1],[-40.218,5.023,0]])haspel(r,x,d,n)
 tor(r,-16,.34,1,'MATERIAL')
 tor(r,-36,44.899,-1,'ROLLTOR')
 tor(r,-2.51,44.899,-1,'AUSGABE')
}
