// Alle Masse in Metern. Die Oberseite einer Platte ist waagerecht,
// die einzelnen Füsse reichen jeweils bis in den örtlichen Boden.
const dunkel=0x393d3c,stahl=0x909a99,sand=0xccad70,creme=0xf0e2bf,erde=0x634b33
const holz=[0x96633b,0xb58852,0x77533e,0xaf7040,0x966f50]
const stoff=[0x922d24,0xeab242,0x3b7970,0x485e82,0xd38238,0x719944,0x8074a3]
const blatt=[0x829f47,0x4d6b38,0x607f3c,0x3f6849,0x769f4e]
const lamellen=0x9a774d

function rahmen({height,kit:k},{x,z,dx,dz,seed,low,high}){
 const a=-Math.atan2(dz,dx)
 const p=(u,h,v)=>[x+u*dx-v*dz,high+h,z+u*dz+v*dx]
 const boden=(u,v)=>height(x+u*dx-v*dz,z+u*dz+v*dx)-high
 const box=(u,h,v,w,H,d,c,m=0,kippen=0,rollen=0)=>k.box(...p(u,h,v),w,H,d,c,m,kippen,a,rollen)
 const rund=(u,h,v,w,H,c,kipp=0)=>k.cyl(...p(u,h,v),w,H,w,c,0,kipp,a)
 const kugel=(u,h,v,w,H,d,c,m=0)=>k.ell(...p(u,h,v),w,H,d,c,m,0,a)
 const stab=(A,B,w,c)=>k.wire(...p(...A),...p(...B),w,c,'box')
 const bein=(u,v,h,w,c)=>{
   const y=boden(u,v)-.047
   box(u,(y+h)/2,v,w,h-y,w,c)
 }
 return {k,a,p,box,rund,kugel,stab,bein,boden,seed,delta:high-low,
   farbe:stoff[(seed>>>14)%stoff.length],brett:holz[(seed>>>4)%holz.length]}
}

function gefaess(s,u,h,v,c,key){
 const {rund,kugel}=s
 rund(u,h+.117,v,.24,.228,c)
 rund(u,h+.215,v,.278,.062,c)
 rund(u,h+.247,v,.209,.026,erde)
 kugel(u,h+.328,v,.237,.244,.242,blatt[key%5],32)
 for(let i=-1;i<=1;i+=2)kugel(u+i*.075,h+.413,v+i*.037,.098,.113,.092,key%2?0xc84631:creme)
}

function beet(s,klein){
 const {box,kugel,delta,seed,brett}=s
 const w=klein?1.571:1.948,d=klein?.64:.968,h=klein?.464:.689,b=delta+.052
 box(0,(h-b)/2,0,w,h+b,d,brett,19)
 box(0,h+.005,0,w-.086,.052,d-.089,erde,4)
 for(const i of [-1,1]){
   box(0,h+.033,i*d/2,w+.11,.068,.096,lamellen)
   box(i*w/2,h+.033,0,.096,.068,d-.082,lamellen)
   for(const j of [-1,1])box(i*(w/2-.063),(h-b)/2,j*d/2,.076,h+b,.091,dunkel)
 }
 for(let i=0;i<5;i++){
   const x=w*.171*(i-2),g=(seed+i)%5
   const v=klein?.062*Math.sin(i*2):-.213
   const R=.202+.023*g
   kugel(x,h+.091,v,R,.144+.023*g,R,blatt[g],32)
   kugel(x+.013,h+.173+.025*g,v,R*.68,.114,R*.74,blatt[(g+3)%5],32)
   if(klein)continue
   if((seed>>>5)%2){
     box(x,h+.448,.213,.023,.91,.023,lamellen)
     for(const j of [-1,1]){
       const y=h+.423+.153*j
       kugel(x+.045*j,y,.217,.185,.269,.166,blatt[(i+2)%5],32)
       kugel(x+.069*j,y-.064,.122,.078,.081,.079,g===1?0xd89c35:0xc7482d)
     }
   }else{
     kugel(x,h+.162,.184,.289,.237,.284,blatt[(i+2)%5],32)
     kugel(x,h+.248,.184,.155,.154,.164,g%2?creme:0xa9b36b)
   }
 }
}

function pflanztisch(s){
 const {box,bein,brett,seed}=s
 for(const i of [-1,1])for(const j of [-1,1])bein(.707*i,.318*j,j>0?1.39:.89,.077,brett)
 box(0,.89,0,1.593,.074,.742,lamellen,19)
 box(0,.253,0,1.462,.057,.612,brett)
 box(0,1.223,.306,1.43,.262,.056,brett,19)
 box(0,1.35,.224,1.57,.051,.24,lamellen)
 for(let i=0;i<3;i++)gefaess(s,.451*i-.503,.925,i%2?.091:-.114,i===1?0xb46646:0x885138,seed+i)
 box(-.189,.381,0,.646,.199,.456,0x597253)
 for(const j of [-1,1])box(-.189,.42,.229*j,.217,.055,.022,dunkel)
}

function gasgrill(s){
 const {box,rund,bein,farbe,boden}=s
 for(const i of [-1,1])for(const j of [-1,1])bein(.365*i,.239*j,.779,.046,dunkel)
 box(0,.445,0,.759,.581,.484,dunkel)
 for(const i of [-1,1]){
   box(i*.184,.456,-.25,.354,.509,.033,stahl)
   box(i*.051,.531,-.277,.025,.174,.048,dunkel)
   box(i*.546,.81,0,.281,.062,.478,stahl)
   box(i*.676,.779,0,.062,.098,.518,dunkel)
   rund(-.365,boden(-.365,i*.273)+.108,i*.273,.222,.063,dunkel,Math.PI/2)
 }
 box(0,.783,0,.824,.191,.61,stahl)
 for(let i=-1;i<=1;i++)rund(i*.257,.793,-.333,.098,.072,dunkel,Math.PI/2)
 box(0,.985,0,.797,.227,.573,farbe)
 box(0,1.122,.039,.801,.108,.415,farbe)
 box(0,1.109,-.222,.799,.093,.178,farbe,0,-.565)
 for(const i of [-1,1])box(i*.259,1.043,-.317,.04,.054,.097,stahl)
 box(0,1.04,-.364,.604,.039,.053,dunkel)
}

function kugelgrill(s){
 const {kugel,box,rund,stab,boden,farbe}=s
 for(let j=0;j<3;j++){
   const a=(j/3+.087)*Math.PI*2,x=.313*Math.cos(a),z=.313*Math.sin(a)
   stab([x,boden(x,z)-.034,z],[x*.53,.687,z*.53],.035,stahl)
 }
 rund(0,.438,0,.265,.126,dunkel)
 kugel(0,.75,0,.677,.508,.677,farbe)
 rund(0,.755,0,.688,.043,dunkel)
 rund(.098,.98,.083,.101,.026,stahl)
 box(0,1.028,0,.042,.109,.051,stahl)
 box(0,1.076,0,.227,.049,.066,dunkel)
 box(.337,.728,0,.111,.042,.214,dunkel)
}

function bank(s){
 const {box,bein,brett,farbe,seed}=s
 const eisen=(seed>>>13)%2?dunkel:farbe
 for(const j of [-1,1]){
   for(const i of [-1,1])bein(j*.768,i*.248,i<0?.454:.943,.065,eisen)
   box(j*.768,.408,0,.069,.076,.676,eisen)
   box(j*.768,.676,-.023,.081,.053,.639,eisen)
   box(j*.768,.545,-.243,.051,.232,.056,eisen)
 }
 for(let i=0;i<4;i++)box(0,.468,.172-i*.12,1.708,.063,.111,brett)
 for(let i=0;i<3;i++)box(0,.633+i*.127,.188,1.699,.107,.063,brett)
}

function liege(s){
 const {box,stab,boden,rund,farbe,seed}=s
 for(const j of [-1,1]){
   const v=j*.327+.315
   for(const i of [-1,1]){
     const x=.667*i
     stab([x,boden(x,v)-.027,v],[x*.795,.292,v],.044,dunkel)
   }
   box(0,.292,v,1.877,.059,.049,dunkel)
 }
 box(.32,.33,.315,1.196,.083,.67,farbe)
 box(-.567,.52,.315,.726,.079,.67,farbe,0,0,-.55)
 for(const j of [-1,1]){
   const z=.315+j*.256
   box(.32,.373,z,1.196,.016,.057,creme)
   box(-.549,.556,z,.728,.016,.057,creme,0,0,-.55)
 }
 box(-.711,.699,.315,.186,.081,.525,creme,0,0,-.55)
 rund(-.534,.432,-.36,.519,.053,creme)
 const low=boden(-.534,-.36)-.03
 rund(-.534,(.432+low)/2,-.36,.069,.432-low,dunkel)
 rund(-.553,.563,-.367,.103,.209,(seed>>>11)%2?0x597343:0x397e8d)
}

function tisch(s){
 const {box,brett,stab,boden,rund,farbe}=s
 for(const j of [-1,1]){
   const x=.691*j
   for(const i of [-1,1])stab([x,boden(x,i*.659)-.04,i*.659],[x,.727,-i*.287],.086,dunkel)
   box(x,.342,0,.105,.121,1.704,dunkel)
 }
 for(let i=-2;i<=2;i++)box(0,.747,i*.147,2.069,.056,.136,brett)
 for(const j of [-1,1])for(const i of [-1,1])box(0,.432,j*.708+i*.079,2.064,.058,.149,brett)
 rund(-.338,.893,.022,.174,.237,farbe)
 for(const j of [-1,1])rund(j*.439,.824,j*.185,.103,.095,creme)
}

function kasten(s){
 const {box,delta,rund,kugel,farbe,brett}=s
 box(0,.068-delta*.5,0,1.563,.254+delta,1.388,sand,4)
 for(const j of [-1,1]){
   box(0,.091-delta*.5,j*.688,1.59,.327+delta,.073,brett,19)
   box(0,.264,j*.673,1.726,.059,.174,lamellen)
   box(j*.769,.091-delta*.5,0,.073,.321+delta,1.324,brett,19)
   box(j*.775,.264,0,.17,.059,1.171,lamellen)
 }
 kugel(-.34,.173,-.135,.576,.235,.439,0xd8b878,4)
 rund(.18,.309,.125,.229,.228,farbe)
 rund(.18,.423,.125,.257,.038,farbe)
 rund(.18,.448,.125,.215,.017,0x6a533b)
 box(.446,.216,-.165,.146,.024,.183,0xb3382d)
 box(.446,.225,-.326,.036,.036,.187,0xe8b64a)
}

function schaukel(s){
 const {stab,boden,box,brett,farbe,k,p,a,seed}=s
 for(const sign of [-1,1]){
   const x=sign*1.054
   for(const v of [-.862,.862]){
     stab([x,boden(x,v)-.063,v],[x,2.21,0],.111,brett)
     stab([x,boden(x,v)-.045,v],[x,.173,v*.913],.134,dunkel)
   }
   box(x,1.11,0,.082,.094,.944,lamellen)
   box(x,2.19,0,.238,.218,.245,farbe)
 }
 box(0,2.219,0,2.563,.164,.163,brett)
 for(const sign of [-1,1]){
   const x=sign*.483,tire=sign===1&&(seed>>>6)%2===1
   const breite=tire?.174:.22
   for(const side of [-1,1]){
     const u=x+side*breite
     box(u,2.172,0,.052,.271,.19,stahl)
     stab([u,2.124,0],[u,tire?.947:.547,0],.019,dunkel)
   }
   if(tire)k.halo(...p(x,.711,0),.61,.61,1.16,dunkel,0,0,a)
   else box(x,.523,0,.533,.049,.212,sign===1?0xc86e28:farbe)
 }
}

function rutsche(s){
 const {box,bein,stab,boden,farbe,brett}=s
 for(const sign of [-1,1]){
   bein(-.841,sign*.302,1.369,.069,brett)
   bein(-.53,sign*.302,1.309,.067,brett)
   stab([-1.251,boden(-1.251,.264*sign)-.046,.264*sign],[-.834,1.091,.264*sign],.069,brett)
   box(-.685,1.348,sign*.302,.398,.114,.091,farbe)
   stab([-.495,1.109,.293*sign],[.895,.251,.293*sign],.106,farbe)
 }
 for(let i=1;i<=4;i++)box(-1.251+.083*i,.206*i,0,.116,.056,.521,brett)
 box(-.693,1.005,0,.426,.093,.628,brett)
 box(.192,.614,0,1.642,.079,.594,farbe,0,0,-.551)
 box(1.051,.186,0,.419,.09,.592,farbe)
 bein(1.012,0,.182,.146,dunkel)
}

function sprungtuch(s){
 const {box,rund,stab,bein,farbe,seed}=s
 const n=12,R=1.454
 const pt=(i,h,r=R)=>[Math.sin(i*2*Math.PI/n)*r,h,-Math.cos(i*2*Math.PI/n)*r]
 const ring=(i,j,h,r,w,c)=>stab(pt(i,h,r),pt(j,h,r),w,c)
 // Durchgehende, gespannte Maschen von der Polsterung bis zum Ring.
 const netz=(i,t,h,r)=>{
   const [x,,z]=pt(i,h,r),[a,,b]=pt(i+1,h,r)
   return [x+t*(a-x),h,z+t*(b-z)]
 }
 const rahmen=[0x3f717d,0x477847,0x2a4e79][(seed>>>5)%3]
 rund(0,.721,0,2.892,.165,rahmen)
 rund(0,.803,0,2.523,.042,0x2a3338)
 for(let i=0;i<n;i++){
   const [u,,v]=pt(i,0)
   bein(u,v,.729,.048,stahl)
   if(i%2===0){
     stab(pt(i,.688),pt(i,2.397),.054,dunkel)
     stab(pt(i,.887),pt(i,2.41),.069,rahmen)
     rund(u,2.435,v,.082,.078,farbe)
     ring(i,i+1,.091,R,.042,stahl)
   }
   ring(i,i+1,2.384,R,.032,dunkel)
   if(i===0)continue
   for(let j=0;j<5;j++)stab(netz(i,j/5,.795,1.42),netz(i,j/5,2.384,R),.008,dunkel)
   for(let j=1;j<=3;j++)ring(i,i+1,.795+.39725*j,1.42+(R-1.42)*j/4,.008,dunkel)
 }
 // Am offenen Feld steht eine schräge Leiter.
 for(const x of [.162,.527])stab([x,-.123,-1.527],[x,.814,-1.322],.031,stahl)
 for(let i=1;i<4;i++)box(.344,.213*i,-1.5+.048*i,.394,.037,.059,stahl)
}

// Je zwei Bauweisen teilen sich die überprüfte Stellfläche. Gerade bei
// niedrigen Gegenständen gehören Sockel, Kanten und Standfüsse zum Modell.
function spalier(s){
 const {box,kugel,brett,delta,seed}=s
 const h=.519,b=delta+.053
 box(0,(h-b)/2,0,1.948,h+b,.959,brett,19)
 box(0,h+.006,0,1.862,.05,.854,erde,4)
 for(const sign of [-1,1]){
   box(0,h+.026,sign*.475,2.019,.052,.071,lamellen)
   box(sign*.967,h+.026,0,.072,.052,.913,lamellen)
   box(sign*.856,h+.611,.309,.065,1.293,.057,brett)
   box(sign*.897,(h-b)/2,-.476,.071,h+b,.053,dunkel)
 }
 for(let i=0;i<4;i++)box(0,h+.242+i*.312,.317,1.845,.039,.031,lamellen)
 for(let i=-2;i<=2;i++){
   const x=i*.346,c=blatt[(i+2+seed)%5]
   box(x,h+.625,.299,.038,1.229,.033,lamellen)
   kugel(x,h+.119,-.209,.27,.247,.273,c,32)
   for(let j=0;j<3;j++){
     const t=x+(j===1?-.056:.054),y=h+.245+j*.261
     kugel(t,y,.183,.296,.334,.245,c,32)
     kugel(t+.012,y+.018,.074,.089,.099,.088,(i+j)%3?0xb33e26:0xdc9636)
   }
 }
}

function stufenbeet({box,kugel,brett,delta,seed}){
 for(let j=0;j<2;j++){
   const v=j?.166:-.178,h=j?.638:.338
   box(0,(h-delta)/2-.025,v,1.612,h+delta+.05,.337,brett,19)
   box(0,h,v,1.518,.047,.243,erde,4)
   for(const sign of [-1,1])box(.759*sign,h*.5,v,.066,h+.052,.364,lamellen)
   for(let k=-2;k<=2;k++){
     const x=k*.282
     kugel(x,h+.107,v,.258,.249,.24,blatt[(k+seed+2*j+2)%5],32)
     if((k+j)%2)kugel(x,h+.216,v,.148,.085,.136,(seed>>>5)%2?0xddce7e:0x9678a5)
   }
 }
}

function regal(s){
 const {box,bein,rund,brett,farbe,seed}=s
 for(const i of [-1,1])for(const j of [-1,1])bein(i*.677,j*.255,j>0?1.947:1.789,.063,brett)
 box(0,1.856,0,1.579,.057,.844,farbe,0,-.291)
 for(let j=0;j<3;j++){
   const h=.157+j*.545
   box(0,h,0,1.481,.056,.638,lamellen,19)
   if(j===0)box(-.225,h+.177,0,.736,.296,.522,brett,19)
   else gefaess(s,-.42,h+.028,-.039,0xb35b3a,seed+j)
   if(j===1)gefaess(s,.174,h+.028,.031,0x778a6f,seed)
   else{
     rund(.37,h+.156,0,.326,.273,j?0x9b603e:0x637b6b)
     rund(.37,h+.289,0,.36,.046,j?0x723c2d:stahl)
     rund(.37,h+.314,0,.291,.014,erde)
   }
 }
}

function smoker({box,bein,stab,rund,k,p,a,boden,brett}){
 const walze=(x,h,d,w,c)=>k.cyl(...p(x,h,0),d,w,d,c,0,0,a,Math.PI*.5)
 const eisen=0x303638
 for(const sign of [-1,1]){
   bein(.361,.174*sign,.753,.042,eisen)
   const y=boden(-.397,.212*sign)+.13
   stab([-.397,y,.212*sign],[-.331,.782,.167*sign],.046,eisen)
   rund(-.397,y,.212*sign,.266,.058,eisen,Math.PI/2)
   rund(-.397,y,.213*sign,.122,.066,stahl,Math.PI/2)
   box(0,.318,sign*.184,.812,.054,.05,eisen)
   walze(-.117+sign*.415,.859,.53,.038,stahl)
   box(-.117+sign*.208,.922,-.295,.025,.044,.111,stahl)
 }
 walze(-.117,.859,.511,.859,eisen)
 walze(.491,.687,.346,.356,dunkel)
 box(-.117,.928,-.344,.494,.045,.045,brett)
 rund(-.459,1.197,0,.079,.376,eisen)
 rund(-.459,1.403,0,.141,.039,dunkel)
 rund(-.113,1.017,-.191,.103,.048,creme,Math.PI/2)
 box(-.11,1.018,-.221,.041,.011,.013,eisen,0,0,-.714)
}

function feuerstelle({stab,bein,rund,kugel,seed}){
 const c=(seed>>>13)%2?0x78452e:dunkel
 for(let j=0;j<3;j++)bein(.225*Math.sin(j*2.094),.225*Math.cos(j*2.094),.225,.046,c)
 kugel(0,.267,0,.677,.27,.677,c)
 rund(0,.347,0,.711,.115,c)
 rund(0,.402,0,.638,.028,0x211e1b)
 for(const j of [-1,1])stab([-.18,.442,.121*j],[.18,.442,.121*j],.077,0x875a37)
 for(let i=-3;i<=3;i++){
   const v=.084*i,w=Math.sqrt(.335**2-v*v)
   stab([-w,.497,v],[w,.497,v],.015,stahl)
 }
 for(const j of [-1,1]){
   stab([.131*j,.482,-.304],[.131*j,.482,.304],.022,dunkel)
   for(const t of [-1,1])bein(.131*j,.292*t,.496,.023,dunkel)
 }
}

function sofa({box,bein,rund,brett,farbe,seed}){
 const kissen=[creme,0x8b958f,0x56636e,0xb5a484][seed>>>9&3]
 for(const i of [-1,1]){
   for(const j of [-1,1])bein(.866*i,.239+.329*j,.487,.098,brett)
   box(.863*i,.514,.238,.118,.117,.801,brett)
   box(.403*i,.385,.161,.784,.159,.658,kissen)
   box(.403*i,.656,.455,.783,.427,.159,kissen,0,.167)
   box(.57*i,.603,.269,.312,.313,.113,i<0?farbe:creme,0,.223,0)
 }
 box(0,.28,.232,1.836,.112,.736,brett,19)
 box(0,.609,.581,1.788,.565,.066,brett,19)
 const x=seed%2?.544:-.544
 bein(x,-.46,.332,.136,brett)
 rund(x,.337,-.46,.429,.056,brett)
 rund(x,.433,-.46,.092,.136,farbe)
}

function blumenbank(s){
 const {box,bein,brett,farbe,seed}=s
 for(const j of [-1,1]){
   for(const i of [-1,1])bein(.592*j,i*.236,i<0?.416:.849,.071,farbe)
   box(j*.728,.39,0,.339,.067,.578,brett)
   gefaess(s,j*.78,.422,0,0xa46a51,seed+1+j)
 }
 box(0,.442,0,1.262,.087,.543,brett,19)
 box(0,.838,.237,1.294,.095,.079,farbe)
 for(let i=-5;i<=5;i++)box(i*.098,.634,.253,.055,.381,.044,brett)
}

function bistro({rund,box,stab,boden,brett,farbe}){
 const low=boden(0,0)-.045
 rund(0,(.734+low)/2,0,.088,.734-low,dunkel)
 rund(0,.724,0,.754,.064,brett)
 for(const i of [-1,1]){
   const x=i*.726
   for(const j of [-1,1]){
     const z=j*.216
     stab([x+i*.217,boden(x+i*.217,z)-.041,z],[x-i*.176,.446,z],.038,dunkel)
     stab([x-i*.22,boden(x-i*.22,z)-.041,z],[x+i*.204,.452,z],.038,dunkel)
     stab([x+i*.204,.446,z],[x+i*.259,.903,z],.041,dunkel)
   }
   box(x,.449,0,.437,.043,.512,farbe)
   for(const h of [.687,.831])box(x+i*.243,h,0,.047,.12,.508,brett)
   rund(.215*i,.817,.027,.119,.129,creme)
 }
 rund(0,.917,-.071,.072,.326,0x426966)
}

function spielhaus({box,bein,farbe,brett}){
 for(const j of [-1,1]){
   for(const i of [-1,1])bein(.666*i,.568*j,1.163,.083,brett)
   box(j*.666,.641,0,.066,1.105,1.132,brett,19)
   box(j*.454,.636,-.574,.391,1.086,.073,farbe,19)
   box(j*.362,1.338,0,.919,.083,1.445,farbe,0,0,-.477*j)
 }
 box(0,.119,0,1.372,.098,1.257,brett,19)
 box(0,.593,.576,1.37,1.149,.073,brett,19)
 box(0,1.121,-.56,1.394,.095,.139,creme)
 box(0,1.245,0,.866,.194,1.156,brett,19)
 box(0,1.396,0,.473,.127,1.156,brett,19)
 box(0,1.551,0,.123,.085,1.483,dunkel)
}

function geruest({box,bein,stab,k,p,a,farbe,brett}){
 for(const i of [-1,1]){
   for(const j of [-1,1]){
     bein(1.036*i,.507*j,1.885,.084,brett)
     box(1.036*i,1.834,.507*j,.127,.164,.118,farbe)
   }
   box(0,1.848,.507*i,2.211,.122,.105,brett)
   for(let n=1;n<=5;n++)box(1.036*i,n*.294,0,.054,.052,1.024,stahl)
   stab([.281*i,1.856,-.052],[.281*i,1.211,-.052],.022,dunkel)
   k.halo(...p(.281*i,1.11,-.052),.229,.229,.239,farbe,0,0,a)
 }
 for(let i=-3;i<=3;i++)box(i*.281,1.854,0,.052,.057,1.025,stahl)
}

function wippe({box,bein,rund,farbe,brett}){
 for(const j of [-1,1]){
   bein(0,j*.142,.561,.096,brett)
   box(j*1.043,.563-j*.144,0,.33,.083,.351,farbe,0,0,-.139)
   box(j*.731,.628-j*.101,0,.042,.298,.041,dunkel)
   box(j*.731,.772-j*.101,0,.056,.048,.373,farbe)
   box(j*1.086,.291-j*.15,0,.085,.365,.083,dunkel)
   rund(j*1.086,.127-j*.15,0,.194,.071,dunkel)
 }
 box(0,.481,0,2.478,.117,.162,brett,0,0,-.139)
 rund(0,.481,0,.117,.435,stahl,Math.PI/2)
}

function sprungrahmen({box,bein,stab,farbe,seed}){
 const rand=seed%2?0x435963:0x356f53
 box(0,.608,0,2.794,.156,2.318,rand)
 box(0,.682,0,2.478,.071,2.002,0x302e32)
 for(const i of [-1,1]){
   for(const j of [-1,1]){
     for(const v of [.99,.48])bein(1.286*i,j*v,.579,.052,stahl)
     box(1.302*i,1.449,1.076*j,.019,1.527,.019,dunkel)
     stab([1.302*i,.682,1.076*j],[1.413*i,1.605,1.177*j],.076,rand)
     stab([1.413*i,1.605,1.177*j],[1.302*i,2.261,1.076*j],.076,rand)
   }
   box(1.302*i,2.223,0,.044,.068,2.156,dunkel)
   box(0,2.223,1.076*i,2.604,.068,.044,dunkel)
   for(let n=0;n<3;n++){
     box(1.302*i,.995+.412*n,0,.013,.013,2.152,dunkel)
     if(i>0)box(0,.995+.412*n,1.076,2.601,.013,.013,dunkel)
     else for(const j of [-1,1])box(.812*j,.995+.412*n,-1.076,.981,.013,.013,dunkel)
   }
   for(let n=-5;n<=5;n++){
     box(1.302*i,1.449,n*.202,.012,1.527,.012,dunkel)
     if(i===1||Math.abs(n)>1)box(n*.241,1.449,1.076*i,.012,1.527,.012,dunkel)
   }
 }
 box(0,.708,-1.063,.641,.059,.144,farbe)
 for(const j of [-1,1])stab([.248*j,-.139,-1.485],[.248*j,.719,-1.113],.038,stahl)
 for(let j=1;j<3;j++)box(0,.221*j,-1.42+.109*j,.543,.044,.052,stahl)
}

const objekte={
 Spalierbeet:spalier,Stufenbeet:stufenbeet,Setzlingsregal:regal,
 Smoker:smoker,Feuerschale:feuerstelle,Gartensofa:sofa,Blumenbank:blumenbank,Bistrogruppe:bistro,
 Turngerüst:geruest,Spielhaus:spielhaus,Wippe:wippe,Rechtecktrampolin:sprungrahmen,
 Hochbeet:s=>beet(s,false),Kräuterkasten:s=>beet(s,true),Pflanztisch:pflanztisch,
 Gasgrill:gasgrill,Kugelgrill:kugelgrill,Gartenbank:bank,Liegestuhl:liege,Picknicktisch:tisch,
 Sandkasten:kasten,Schaukel:schaukel,Rutschbahn:rutsche,Trampolin:sprungtuch
}
export function ausstattung(model,record){
 objekte[record.motiv](rahmen(model,record))
}
