// Remise Huttwil. Westtore und Gleisachsen aus der Vermessung wie
// in bahnanlagen.js. Tragwerk nach «Fachwerk» 2017, S. 38–39.
// Fahrzeuge, Werkplätze und Wartungsgang sind eigene Spielmodelle.
const eisen=0x393d40,rad=0x23282b,russ=0x1e2226,stahl=0x6b7274,zinn=0xb8b7ae
const ocker=0xd79934,gelb=0xf1c155,glas=0x88acb9,gruen=0x305547,rot=0xad372d
const licht=0xfff3d2,holz=0xb88757,braun=0x744836,el=0x376e72,lampe=0xfff9e6
const seiten=[-1,1],pi=Math.PI,q=pi/2,sohle=.15
const gleise=[-4.792,0,4.802]

// Die Spurkränze laufen in den Rinnen neben den Schienenköpfen.
// Die Schienen bündig zu den .755 m aus ways.js durch das mittlere Tor führen.
function boden(r,x,i){
 const {box,wire,block}=r
 const anfang=i===1?-.76:.337,ende=46.962
 for(const s of seiten){
   const a=x+s*.755
   for(const [u,b,h,y,f] of [[-.066,.253,.018,.009,eisen],[0,.15,.048,.041,stahl],
     [0,.033,.062,.091,braun],[0,.075,.035,.1325,zinn]]){
     box(a+s*u,y,(anfang+ende)/2,b,h,ende-anfang,f)
   }
   for(let j=0;j<46;j++){
     const d=.886+j
     box(a,.026,d,.322,.034,.213,stahl)
     box(a+.116*s,.065,d,.072,.064,.128,eisen)
     box(a-.103*s,.062,d,.05,.054,.101,eisen)
   }
   for(let j=0;j<15;j++)box(x+1.738*s,.009,2.018+3.045*j,.068,.018,2.647,gelb)
   const d=47.231
   wire(a,.053,d-1.204,a,1.033,d,.147,eisen,'box')
   wire(a,.052,d+.49,a,1.033,d,.134,stahl,'box')
   box(a,.128,d-.371,.243,.204,1.879,eisen)
   box(x+.493*s,1.081,d-.122,.171,.238,.055,licht,0,0,0,-.6)
 }
 box(x,1.09,47.23,2.332,.323,.281,rot)
 box(x,1.362,47.212,.507,.262,.136,eisen)
 block(x,46.965,2.324,1.985)
}

function tore(r,x,i){
 const {box,sign}=r
 const tor=i===1
 if(!tor){
   for(const s of seiten){
     box(x+s*1.039,2.64,.315,2.066,5.181,.104,0x496656,6)
     for(let k=0;k<7;k++)box(x+s*1.034,.47+k*.737,.382,2.055,.053,.05,eisen)
     box(x+s*.045,2.64,.39,.077,5.141,.054,eisen)
     for(let m=0;m<2;m++)for(let j=0;j<2;j++){
       const u=x+s*(.548+j*.985),y=2.169+m*.691
       box(u,y,.413,.976,.657,.067,eisen)
       box(u,y,.455,.888,.569,.027,0xb3cfd0)
       box(u-.184,y,.476,.039,.556,.011,licht,0,0,0,.306)
     }
     box(x+s*.182,1.274,.463,.046,.353,.098,zinn)
   }
 }
 for(const s of seiten)box(x+s*2.147,2.662,.333,.142,5.338,.147,eisen)
 box(x,5.319,.326,4.427,.193,.189,stahl)
 sign(String(i+1),x,5.672,.449,.872,.46,licht,0x19283b,pi)
}

function fenster(r,s,d){
 const {box}=r,x=s>0?r.r:r.l
 box(x-s*.043,3.257,d,.076,3.428,4.223,stahl)
 for(let k=-2;k<=2;k++){
   const z=d+k*.819
   box(x-s*.093,3.257,z,.058,3.239,.773,k<0?0xa9c3c4:0xc3d6d1)
   box(x-s*.134,1.922,z,.027,.546,.772,0x93a894)
   box(x-s*.153,3.259,z-.118,.025,3.224,.059,0xe4e6da,0,0,.173)
 }
 for(let j=-1;j<=1;j++)box(x-s*.176,3.246+j*.826,d,.085,.067,4.213,stahl)
 box(x-s*.153,1.531,d,.291,.117,4.337,zinn)
}

function binder(r,d){
 const {box,wire,h}=r
 for(const s of seiten){
   const x=7.127*s
   box(x,2.876,d,.302,5.747,.234,0x898b83,19)
   box(x,.497,d,.356,.984,.486,0xa29c8e)
   r.block(x,d,.356,.482)
   box(x,5.17,d,.556,.457,.267,0x777974,19)
   // Gekrümmtes Untergurtprofil der grauen Leimbinder.
   for(let j=0;j<8;j++){
     const u=.896*(j+.5),a=h-.08-.57-u*u*.0207
     box(s*u,(a+h)/2,d,.901,h-a,.263,0x86877f,19)
     wire(s*(u-.448),h-.651-(u-.448)**2*.0207,d,s*(u+.448),h-.651-(u+.448)**2*.0207,d,.103,0x676a65,'box')
   }
   for(const t of seiten)box(x,4.896,d+t*.135,.263,.468,.038,stahl)
   for(const z of [-.17,.17])box(x,4.91+z,d,.148,.071,.347,eisen)
 }
}

function tragwerk(r){
 const {box,wire,h}=r
 for(let k=0;k<10;k++){
   const d=2.7+4.904*k
   for(const s of seiten)fenster(r,s,d)
   if(k<9)binder(r,d+2.452)
   for(const x of [-2.33,2.33]){
     for(const s of seiten)wire(x,5.365,d+s*1.419,x,h,d+s*1.419,.033,eisen)
     box(x,5.303,d,.403,.138,3.763,stahl)
     for(const s of seiten)box(x+s*.093,5.216,d,.114,.068,3.612,lampe,12)
   }
 }
 for(let j=-5;j<=5;j++)box(j*1.204,h-.067,24.986,.115,.145,49.377,0x6a726a,19)
 for(const s of seiten){
   box(s*6.655,4.611,24.998,.282,.355,49.128,stahl)
   box(s*6.655,4.411,24.998,.461,.08,49.194,eisen)
   box(s*6.655,4.821,24.998,.146,.089,49.173,zinn)
   box(s*7.057,1.069,24.998,.093,.137,49.192,0x718581)
 }
}

function kran(r,d){
 const {box,cyl,wire,sign,halo}=r
 const x=1.423
 for(const s of seiten){
   const z=d+s*.49
   box(6.616*s,4.981,d,.511,.239,2.118,eisen)
   box(0,4.712,z,12.804,.364,.192,ocker)
   for(const y of [4.489,4.905])box(0,y,z,12.943,.076,.422,gelb)
   for(let j=-5;j<=5;j++)box(j*1.132,4.709,z,.059,.386,.329,0xb2762b)
   for(let j=0;j<6;j++)box(s*(6.096-j*.287),4.703,z+.105*s,.102,.393,.026,russ,0,0,0,.515)
   box(s*6.438,4.832,d,.292,.51,1.286,ocker)
   wire(x+s*.158,4.261,d,x+s*.158,2.928,d,.028,eisen)
   wire(x+s*.158,4.261,d+.167,x+s*.158,2.928,d+.167,.029,stahl)
 }
 box(x,4.351,d,.944,.363,1.336,rot)
 cyl(x,4.203,d,.321,.838,.321,eisen,0,0,0,q)
 box(x,2.909,d+.075,.456,.378,.274,ocker)
 for(let i=-1;i<=1;i++)box(x+i*.126,2.905,d-.07,.066,.316,.031,eisen,0,0,0,.36)
 halo(x,2.582,d+.075,.323,.37,.578,eisen)
 sign('5 t',-1.697,4.704,d-.659,.645,.292,russ,gelb)
 sign('HUTTWIL',3.044,4.704,d-.663,1.713,.32,licht,rot)
}

// Ed 3/4 Nr. 11 des VHE. 9.02 m über Puffer, 5.05 m Gesamtradstand.
// https://www.vhe-emmental.ch/verein/rollmaterial/dampflokomotiven
function radpaar(r,x,d,dia,anzahl,offset){
 const {wire,cyl,halo}=r
 const y=sohle+dia/2
 cyl(x,y,d,.15,1.756,.15,stahl,0,0,0,q)
 for(const s of seiten){
   const u=x+s*.755
   halo(u,y,d,dia,dia,1.271,zinn,0,q)
   halo(u-s*.059,y,d,dia+.031,dia+.031,.333,stahl,0,q)
   cyl(u,y,d,.234,.189,.234,eisen,0,0,0,q)
   for(let j=0;j<anzahl;j++){
     const a=j*2*pi/anzahl,b=.45*dia
     wire(u,y,d,u,y+b*Math.sin(a),d+b*Math.cos(a),.061,rad)
   }
   if(offset){
     cyl(u+s*.091,y,d,.148,.166,.148,stahl,0,0,0,q)
     const a=s>0?.326:.326+q
     wire(u+s*.117,y,d,u+s*.117,y+.251*Math.sin(a),d+.251*Math.cos(a),.143,eisen)
     cyl(u+s*.232,y+.251*Math.sin(a),d+.251*Math.cos(a),.148,.301,.148,stahl,0,0,0,q)
   }
 }
}

function puffer(r,x,d,s,f){
 const {cyl,box,wire,halo}=r
 box(x,1.204,d-s*.604,2.566,.308,.174,f)
 for(const t of seiten){
   const u=x+t*.88
   cyl(u,1.209,d-s*.369,.219,.39,.219,rad,0,0,q)
   cyl(u,1.209,d-s*.155,.143,.197,.143,stahl,0,0,q)
   cyl(u,1.209,d-s*.047,.386,.094,.386,eisen,0,0,q)
   wire(x+t*.426,1.081,d-s*.57,x+t*.426,.632,d-s*.401,.052,rad)
   wire(x+t*.426,.632,d-s*.401,x+t*.426,.579,d-s*.26,.06,stahl)
   box(u,.819,d-s*.621,.171,.579,.149,rad)
 }
 box(x,1.194,d-s*.323,.164,.134,.518,rad)
 halo(x,1.041,d-s*.21,.19,.277,.486,stahl)
}

function dampflok(r,x,d){
 const {box,wire,ell,cyl,halo,sign}=r
 const z=d+4.51
 r.block(x,z,2.871,9.02)
 puffer(r,x,d,-1,eisen)
 puffer(r,x,d+9.02,1,eisen)
 box(x,1.424,z,2.692,.143,7.884,stahl)
 box(x,1.16,z,1.283,.444,7.662,rad)
 for(let i=0;i<4;i++)radpaar(r,x,d+[1.722,3.772,5.272,6.772][i],i?1.13:.75,i?12:9,i)
 for(const s of seiten){
   const u=x+s*1.201
   box(x+s*.589,1.053,z,.079,.398,7.309,eisen)
   // Versetzte Achskurbeln, Kuppelstangen und Kolben.
   const a=s>0?.326:.326+q,h=.715+.251*Math.sin(a),b=.251*Math.cos(a)
   const p=x+s*1.086
   box(p,h,d+5.272+b,.089,.112,3.146,zinn)
   for(const n of [3.772,5.272,6.772]){
     cyl(p,h,d+n+b,.192,.097,.192,stahl,0,0,0,q)
     cyl(p+s*.056,h,d+n+b,.113,.05,.113,zinn,0,0,0,q)
   }
   cyl(x+s*1.012,.882,d+2.553,.539,.813,.539,russ,0,0,q)
   for(const v of [2.129,2.977])cyl(x+s*1.012,.882,d+v,.568,.061,.568,stahl,0,0,q)
   cyl(p,.882,d+3.364,.083,.94,.083,zinn,0,0,q)
   wire(p+s*.084,.882,d+3.729,p+s*.084,h,d+5.272+b,.084,zinn,'box')
   wire(p+s*.099,1.169,d+3.01,p+s*.099,.873,d+4.81,.05,stahl)
   wire(p+s*.092,.658,d+3.786,p+s*.092,1.378,d+3.388,.048,stahl)
   box(u,1.954,d+5.299,.311,.951,2.368,eisen)
   for(const y of [1.553,2.355])box(u+s*.159,y,d+5.298,.024,.023,2.298,ocker)
   for(let j=0;j<12;j++)box(u+s*.166,2.274,d+4.252+j*.189,.023,.027,.032,stahl)
   box(u,1.507,d+6.937,.421,.105,.788,eisen)
   for(let i=0;i<3;i++)box(u,1.166-i*.284,d+6.948,.391,.064,.558,stahl)
   for(const v of [6.59,7.295]){
     box(u,.948,d+v,.069,1.119,.056,rad)
     cyl(x+s*1.387,2.095,d+v,.047,1.233,.047,gelb)
   }
 }
 // Kesselringe und gewölbter Rauchkammerdeckel
 cyl(x,2.354,d+4.191,1.401,5.169,1.401,russ,0,0,q)
 for(const v of [1.679,2.421,3.549,4.781,5.92,6.521])cyl(x,2.354,d+v,1.434,.057,1.434,stahl,0,0,q)
 cyl(x,2.354,d+1.624,1.455,.104,1.455,eisen,0,0,q)
 ell(x,2.354,d+1.549,1.236,1.237,.243,rad)
 halo(x,2.354,d+1.534,1.245,1.245,.359,eisen)
 for(let j=0;j<10;j++){
   const a=j*pi/5
   box(x+.557*Math.sin(a),2.354+.557*Math.cos(a),d+1.462,.065,.115,.064,stahl,0,0,0,-a)
 }
 cyl(x,2.354,d+1.364,.138,.231,.138,stahl,0,0,q)
 for(const v of [-.24,.24])wire(x,2.354,d+1.442,x+.543,2.354+v,d+1.486,.049,stahl)
 for(const [v,dia,h] of [[2.043,.453,4.121],[3.388,.644,3.673],[4.703,.418,3.451]]){
   cyl(x,(h+2.808)/2,d+v,dia,h-2.808,dia,eisen)
   cyl(x,h-.035,d+v,dia+.064,.082,dia+.064,stahl)
   if(v>3)ell(x,h,d+v,dia,.198,dia,eisen)
 }
 for(const s of seiten){
   const u=x+s*.77
   for(const y of [2.029,2.75])wire(u,y,d+1.989,u,y,d+6.523,.037,y>2.2?0xab7148:stahl)
   for(const v of [2.088,3.621,5.911])wire(x+s*.557,2.753,d+v,u,2.753,d+v,.037,zinn)
   cyl(x+s*.897,2.231,d+2.67,.193,1.064,.193,0x704131)
   for(const y of [1.729,2.124,2.386,2.713])cyl(x+s*.897,y,d+2.67,.243,.041,.243,stahl)
   wire(x+s*.899,2.718,d+2.67,u,2.757,d+2.388,.058,stahl)
 }
 for(const [u,y,v] of [[-.916,1.768,.847],[.916,1.768,.847],[0,2.834,1.399]]){
   cyl(x+u,y,d+v,.296,.24,.296,eisen,0,0,q)
   cyl(x+u,y,d+v-.122,.226,.042,.226,0xfadd98,12,0,q)
   halo(x+u,y,d+v-.139,.288,.288,.426,0xb6904b)
   if(u)box(x+u,1.593,d+v,.079,.224,.142,rad)
 }
 sign('L H B     11',x,1.253,d+.496,.981,.181,gelb,rad)
 // Führerstand mit seitlichem Einstieg, Kohlekasten und Armaturen
 for(const s of seiten){
   const u=x+s*1.295
   box(u,2.08,d+7.773,.061,1.197,1.128,rad)
   box(u,3.479,d+7.411,.069,.271,1.977,eisen)
   box(u,3.001,d+7.794,.027,.714,1.068,glas,8)
   for(const v of [6.506,7.247,7.869,8.297])box(u,3.057,d+v,.077,1.007,.056,eisen)
   sign('11',u+s*.098,2.224,d+7.769,.509,.371,gelb,russ,q*s)
   sign('L H B',u+s*.104,1.834,d+7.769,.823,.188,gelb,russ,q*s)
   box(x+s*.862,2.966,d+6.539,.714,.781,.036,glas,8)
   box(x+s*.545,2.986,d+6.547,.129,.817,.102,eisen)
   cyl(x+s*.521,2.883,d+6.767,.254,.176,.254,zinn,0,0,q)
   cyl(x+s*.521,2.883,d+6.867,.2,.041,.2,licht,0,0,q)
   wire(x+s*.521,2.883,d+6.895,x+s*.58,2.934,d+6.895,.012,rad)
   halo(x+s*.749,2.181,d+6.871,.235,.235,.348,rot)
   wire(x+s*.768,2.191,d+6.837,x+s*.768,2.191,d+6.583,.029,eisen)
   box(x+s*.816,3.634,d+7.465,1.281,.116,2.289,rad,0,0,0,-s*.112)
 }
 box(x,2.073,d+6.522,2.58,1.148,.112,rad)
 box(x,3.482,d+6.517,2.599,.272,.116,eisen)
 box(x,2.552,d+8.308,2.594,2.108,.118,eisen)
 box(x,3.711,d+7.465,.49,.104,2.3,rad)
}

// Wartungsgang über den verschlossenen Werkzeugschränken, mit je einem
// Treppenlauf am Anfang und Ende des hinteren Werkstattabschnitts.
function galerie(r){
 const {box,wire,block,lauf,sign}=r
 const l=5.87,b=7.35,x=(l+b)/2,h=2.16,d=37.91
 lauf(l,29.5,b,33.66,0,h,13)
 lauf(l,33.66,b,42.16,h,h)
 lauf(l,42.16,b,46.32,h,0,13)
 block(l,d,.1,16.82)
 box(x,h/2,d,b-l,h,8.5,eisen)
 box(x,h-.036,d,b-l+.042,.072,8.5,stahl)
 for(let j=0;j<8;j++){
   const z=d+(j-3.5)*1.053
   box(l-.021,1.08,z,.042,1.889,1.023,j===5?0x905337:el)
   for(const y of [.541,1.233,1.284,1.335,1.386,1.437])box(l-.048,y,z,.018,.017,.581,eisen)
   box(l-.064,1.116,z-.358,.089,.334,.043,zinn)
   sign('W '+(31+j),l-.069,1.758,z,.437,.168,licht,eisen,-q)
   box(l,h+.48,z-.527,.068,1.082,.072,stahl)
 }
 box(l,h+.48,42.16,.068,1.082,.072,stahl)
 box(l,h+.056,d,.101,.144,8.5,gelb)
 for(const y of [.52,1.021])box(l,h+y,d,.061,.066,8.5,ocker)
 for(const s of seiten){
   const start=d+s*8.41
   for(let i=0;i<13;i++){
     const z=start-s*(i+.5)*.32,y=h*(i+1)/13
     box(x,y/2,z,b-l,y,.32,stahl)
     box(x,y-.01,z+s*.143,b-l,.028,.045,i%6?zinn:gelb)
     if(i%3===0)box(l,y+.467,z,.065,1.073,.06,stahl)
   }
   for(const y of [.52,1.021]){
     wire(l,y+.159,start-s*.16,l,y+h,start-s*4,.065,ocker)
     wire(l,y+h,start-s*4,l,y+h,start-s*4.16,.065,ocker)
   }
 }
}


// Historischer Zweiachser mit offenen Einstiegsplattformen, filigranen
// Geländern, Holzsitzbänken und einem mittig gespannten Sprengwerk.
function wagen(r,x,d){
 const {box,cyl,sign,wire}=r
 const z=d+6.74
 r.block(x,z,2.922,13.48)
 box(x,1.353,z,2.717,.183,12.273,eisen)
 box(x,3.666,z,2.856,.179,12.267,stahl)
 for(const s of seiten){
   puffer(r,x,z+s*6.74,s,eisen)
   radpaar(r,x,z+s*3.748,.966,10,false)
   const u=x+s*1.35
   box(u,1.988,z,.095,1.136,10.29,gruen)
   box(u,3.485,z,.103,.26,10.298,gruen)
   for(const y of [1.463,2.505,3.492])box(u+s*.056,y,z,.027,.03,10.245,y<2?eisen:0xe1c899)
   box(x+s*.968,1.157,z,.115,.267,11.754,eisen)
   box(x+s*.973,.643,z,.091,.095,3.202,stahl)
   for(const t of seiten){
     box(x+s*.968,.87,z+t*1.583,.104,.516,.073,eisen)
     wire(x+s*.969,.64,z+t*1.583,x+s*.969,1.167,z+t*3.26,.066,stahl)
     box(x+s*.975,.73,z+t*3.748,.386,.281,.369,rad)
     for(let j=0;j<3;j++)box(x+s*.98,.91+j*.055,z+t*3.748,.226,.051,.971-.1*j,eisen)
     for(let j=0;j<3;j++)box(u,1.138-j*.319,z+t*5.597,.286,.079,.722,stahl)
     for(const v of [5.205,5.991]){
       cyl(u,1.821,z+t*v,.062,2.218,.062,stahl)
       box(u,.897,z+t*v,.079,.951,.056,eisen)
     }
     box(x+s*.568,2.414,z+t*6.03,1.136,.065,.069,stahl)
     for(let j=0;j<5;j++)box(x+s*(.257+j*.224),1.927,z+t*6.03,.04,.981,.042,eisen)
     sign('2',u+s*.082,2.013,z+t*4.195,.469,.494,licht,gruen,q*s)
   }
   for(let j=0;j<8;j++){
     const w=z+(j-3.5)*1.232
     box(u,3.351,w,.074,.066,1.178,holz)
     box(u,2.558,w,.074,.066,1.178,holz)
     for(const t of seiten)box(u,2.954,w+t*.554,.071,.796,.063,holz)
     box(u+s*.043,2.955,w,.019,.727,1.079,glas,8)
     box(u+s*.068,3.133,w,.022,.04,1.09,zinn)
     box(u,2.934,w-.594,.111,.886,.089,gruen)
     box(x+s*.791,1.875,w,.948,.099,.475,braun)
     box(x+s*.791,2.11,w+.216,.947,.562,.071,holz)
   }
   for(const t of seiten){
     box(x+t*.879,2.498,z+s*5.099,.929,2.136,.126,gruen)
     box(x+t*.896,2.921,z+s*5.171,.701,.779,.036,glas)
   }
   box(x,2.483,z+s*5.147,.867,2.133,.098,braun,19)
   box(x,2.918,z+s*5.211,.621,.768,.033,glas)
   box(x+.315,2.359,z+s*5.231,.154,.039,.053,zinn)
   sign('V H E',u+s*.084,2.028,z,1.519,.316,licht,gruen,q*s)
   sign('Bi   538',u+s*.082,1.715,z,1.416,.171,licht,gruen,q*s)
 }
 for(let j=-3;j<=3;j++){
   const u=j*.427
   box(x+u,3.931-u*u*.123,z,.457,.116,12.332,0x7b8383,0,0,0,-.239*u)
 }
 for(const j of [-3,-1,1,3])cyl(x,4.003,z+j*1.234,.348,.184,.348,eisen)
}

// Orangefarbener Rangiertraktor mit seitlichen Trittbrettern.
function traktor(r,x,d){
 const {box,cyl,sign,wire}=r
 const orange=0xd96529,z=d+3.749
 r.block(x,z,2.876,7.498)
 for(const s of seiten){
   puffer(r,x,z+s*3.749,s,rot)
   radpaar(r,x,z+s*1.681,.949,9,false)
   const u=x+s*1.304
   box(u,1.068,z,.236,.526,6.164,eisen)
   box(u+s*.137,1.305,z,.03,.076,6.173,licht)
   box(u+s*.131,1.18,z,.047,.102,6.172,rot)
   for(const t of seiten){
     const w=z+t*1.681
     box(u,.917,w,.28,.557,.422,stahl)
     cyl(u+s*.11,.632,w,.267,.126,.267,eisen,0,0,0,q)
     wire(x+s*.78,1.463,z+t*3.015,x+s*.78,2.385,z+t*3.015,.047,gelb)
     wire(x+s*.78,2.385,z+t*3.015,u,2.385,z+t*3.015,.05,gelb)
     wire(u,1.459,z+t*3.015,u,2.385,z+t*3.015,.052,gelb)
     cyl(x+s*.956,1.611,z+t*2.829,.241,.399,.241,eisen,0,0,q)
     cyl(x+s*.956,1.611,z+t*3.043,.191,.042,.191,lampe,12,0,q)
   }
   box(u,2.038,z+.81,.07,1.247,2.518,orange)
   box(u,3.405,z+.81,.081,.317,2.527,orange)
   box(u,2.952,z+.81,.03,.786,2.505,glas,8)
   for(const v of [-.419,.341,1.254,2.03])box(u,2.93,z+v,.091,.903,.097,orange)
   for(const v of [2.071,2.819])box(u,1.265,z+v,.072,1.628,.053,eisen)
   for(let k=0;k<3;k++)box(u,1.139-k*.318,z+2.428,.26,.076,.714,stahl)
   box(u,2.558,z+.81,.099,.123,2.52,licht)
   box(x+s*.826,2.012,z-1.531,.064,.796,1.831,orange)
   for(let j=0;j<7;j++)box(x+s*.866,1.812+j*.067,z-1.632,.038,.034,1.381,eisen)
   sign('Tm III   9527',u+s*.044,2.227,z+.918,1.441,.248,licht,eisen,q*s)
   box(x,1.977,z+.796+s*1.222,2.593,1.111,.092,orange)
   box(x,2.923,z+.796+s*1.223,2.579,1.013,.055,glas,8)
   box(x,2.959,z+.796+s*1.224,.086,1.116,.086,eisen)
   box(x,3.456,z+.796+s*1.221,2.639,.243,.121,orange)
 }
 box(x,1.317,z,2.727,.262,6.207,stahl)
 box(x,2.046,z-1.578,1.622,1.242,2.316,orange)
 box(x,2.066,z-2.757,1.152,.748,.075,rad)
 for(let i=-4;i<=4;i++)box(x+i*.123,2.066,z-2.8,.045,.749,.048,stahl)
 box(x,3.586,z+.817,2.876,.162,2.818,zinn)
 cyl(x+.688,3.742,z+.913,.2,.229,.2,ocker)
 cyl(x+.532,2.964,z-.749,.159,.678,.159,stahl)
 box(x-.554,2.407,z-.149,.896,.311,.467,rad)
 wire(x-.554,1.473,z-.149,x-.554,2.415,z-.149,.121,eisen)
 box(x-.554,2.178,z+.635,.515,.159,.553,eisen)
 box(x-.554,2.468,z+.916,.515,.679,.098,eisen)
}

// Unter den Sprossenfenstern stehen abwechselnd Ständerbohrmaschinen,
// Werkzeugbänke und Ölfässer mit eigener Auffangwanne.
function werkplatz(r,s,d,typ){
 const {box,wire,cyl,halo,sign}=r,x=6.66*s
 r.block(x,d,1.135,3.372)
 box(x,.132,d,1.118,.243,3.362,stahl)
 if(typ===2){
   for(let j=-1;j<=1;j++){
     const z=d+j*1.031
     cyl(x,.756,z,.854,1.012,.854,j===1?rot:el)
     cyl(x,1.266,z,.859,.041,.859,stahl)
     cyl(x-.168*s,1.303,z+.239,.109,.045,.109,ocker)
     for(const y of [.304,.505,1.085,1.231])cyl(x,y,z,.873,.036,.873,eisen)
     sign(j?'ÖL':'FETT',x-.432*s,.794,z,.304,.177,russ,licht,-q*s)
   }
   return
 }
 box(x,.538,d,1.036,.807,3.252,el)
 box(x,.989,d,1.132,.116,3.361,holz,19)
 for(let k=0;k<3;k++)for(let j=-1;j<=1;j++){
   const z=d+j*1.047,y=.32+.239*k
   box(x-.527*s,y,z,.046,.222,1.027,0x699390)
   box(x-.568*s,y+.051,z,.072,.036,.571,stahl)
 }
 box(x+.486*s,1.632,d,.095,1.179,3.273,braun,19)
 for(let k=0;k<8;k++){
   const z=d-1.4+k*.179,h=.248+k*.048,u=x+.406*s
   halo(u,1.976,z,.126,.126,.389,zinn,0,q)
   box(u,1.925-h/2,z,.049,h,.044,zinn)
   for(const a of seiten)wire(u,1.95-h,z,u,1.857-h,z+a*.046,.041,zinn)
 }
 if(typ){
   cyl(x+.159*s,1.606,d+.716,.092,1.093,.092,zinn)
   box(x-.046*s,2.053,d+.721,.673,.239,.334,el)
   cyl(x-.294*s,1.83,d+.721,.088,.311,.088,stahl)
   cyl(x-.294*s,1.648,d+.721,.021,.089,.021,eisen)
   box(x-.166*s,1.344,d+.722,.521,.098,.454,stahl)
   wire(x-.186*s,2.036,d+.546,x-.252*s,1.838,d+.371,.042,stahl)
 }else{
   box(x-.234*s,1.159,d+.884,.412,.224,.531,rot)
   for(const t of seiten)box(x-.232*s,1.302,d+.884+t*.21,.397,.199,.114,stahl)
   cyl(x-.238*s,1.165,d+.517,.046,.375,.046,zinn,0,0,q)
   cyl(x-.238*s,1.144,d+.331,.04,.412,.04,stahl)
 }
}

function werkstatt(r){
 const {box,wire,sign}=r
 for(const [s,d,k] of [[1,7.604,0],[1,12.508,1],[-1,32.124,1],[-1,37.028,0],[-1,41.932,2]])werkplatz(r,s,d,k)
 // Aufgebockte Ersatzradsätze und rollbare Montageböcke.
 for(const [x,d,k] of [[0,30.751,1],[-4.792,35.175,2],[0,39.813,0]]){
   for(const s of seiten){
     const u=x+.485*s
     box(u,.222,d,.198,.214,1.144,ocker)
     for(const t of seiten)wire(u,.216,d+t*.473,u,.687,d,.137,eisen,'box')
     box(u,.641,d,.257,.128,.284,ocker)
   }
   radpaar(r,x,d,1.077,10+k,false)
   r.block(x,d,1.869,1.162)
 }
 for(let i=0;i<3;i++){
   const x=gleise[i]
   sign(['ZWEIACHSER','WERKSTATT','DIENSTFAHRZEUGE'][i],x,3.837,49.655,3.279,.388,licht,gruen)
   for(let j=-2;j<=2;j++){
     const u=x+j*.773
     box(u,2.436,49.646,.736,1.926,.133,stahl)
     for(const s of seiten)box(u,2.437+.465*s,49.568,.66,.884,.025,glas)
   }
 }
}

export function remise(r){
 gleise.forEach((x,i)=>{boden(r,x,i);tore(r,x,i)})
 tragwerk(r)
 kran(r,16.86)
 dampflok(r,gleise[0],5.34)
 wagen(r,gleise[0],15.5)
 traktor(r,gleise[2],16.42)
 galerie(r)
 werkstatt(r)
}
