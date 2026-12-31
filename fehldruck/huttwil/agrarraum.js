// LANDI Schwarzenbach und Biofarm Huttwil. Spielräume mit individuell
// gesetzten Waren, Ausstellung und Lager. Die Wege sind frei entworfen.
const schwarz=0x272b2e,kohle=0x393b3b,creme=0xfff4da,licht=0xfff8e0,papier=0xe8dac0,glas=0x93bec4,
 stahl=0x9ea8ac,zink=0xc5ccca,schiefer=0x505962,eiche=0xd1a16d,esche=0xe6c490,
 kiefer=0xf1deb5,nuss=0x795038,erde=0x50362b,oliv=0x647244,moos=0x96af48,
 tanne=0x345348,landiGruen=0x18704a,rot=0xb73b30,blau=0x315a84,orange=0xe46a27,
 gelb=0xf4ba33,bordeaux=0x753c3e,pi=Math.PI,q=pi/2,beide=[-1,1]

// Ein lokales Achsenpaar für Regale und Auslagen, die auch um die Ecke
// weitergehen. Die Beschriftung und die Laufgrenze drehen sich mit.
function platz(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u-s*v,D=(u,v)=>d+c*v+s*u
 const teil=n=>(u,y,v,b,h,t,f,m=0,w=0,rx=0,rz=0)=>r[n](X(u,v),y,D(u,v),b,h,t,f,m,w+a,rx,rz)
 return {
   box:teil('box'),cyl:teil('cyl'),ell:teil('ell'),ring:teil('halo'),
   block:(b,t)=>r.block(x,d,b,t,a),
   schild:(text,u,y,v,b,h,fg=creme,bg=schwarz)=>r.sign(text,X(u,v),y,D(u,v),b,h,fg,bg,a),
   stange:(u,y,v,U,Y,V,b,f,form)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),b,f,form)
 }
}
function kasse(p,x,y,d){
 p.box(x,y+.026,d,.428,.052,.264,schwarz)
 p.cyl(x,y+.235,d,.058,.414,.058,schiefer)
 p.box(x,y+.419,d,.579,.387,.067,schwarz)
 p.box(x,y+.415,d-.036,.541,.329,.014,0xbad7d7)
 for(let j=0;j<4;j++)p.box(x-.082,y+.527-.049*j,d-.046,.228+.056*(j%2),.017,.01,schiefer)
 p.box(x+.133,y+.321,d-.046,.157,.067,.01,oliv)
 p.box(x+.423,y+.127,d,.156,.254,.206,schwarz)
 p.box(x+.423,y+.258,d-.019,.115,.024,.011,creme)
}

// Direktverkauf mit schwarzer Stromschiene und warmen Holzmöbeln.
// https://biofarm.ch/de/neubau/neuigkeiten-vom-bau/unser-herzstuck-ist-eroffnet
const etiketten=[0xd5be71,0xb79167,0x819542,0x773f42,0xda9345,0xa6572a]
function beutel(p,x,y,v,i){
 const h=.18+i%3*.026
 p.box(x,y+h/2,v,.139,h,.117,i%2?0xd0a675:0xa67951)
 p.box(x,y+h,v,.134,.028,.037,nuss)
 p.box(x,y+.096,v-.061,.104,.091,.011,i%5?creme:oliv)
 p.box(x,y+.093,v-.07,.079,.029,.01,etiketten[i%6])
}
function glasware(p,x,y,d,i){
 const oel=i%3===0,farbe=oel?0x474c2d:i%2?0x83412d:0xb58944
 const h=oel?.191:.123,b=oel?.089:.117
 p.cyl(x,y+h/2,d,b,h,b,farbe)
 if(oel)p.cyl(x,y+.225,d,.037,.09,.037,farbe)
 p.cyl(x,y+(oel?.274:.129),d,oel?.038:.125,.021,oel?.038:.125,oel?schwarz:0xd7bd7a)
 p.cyl(x,y+h*.452,d,b+.009,.076,b+.009,i%4?papier:moos)
}
function ladenwand(r,x,d,a,n,j){
 const p=platz(r,x,d,a),w=1.726*n
 p.block(w+.05,.637)
 p.box(0,.224,0,w,.448,.607,esche,19)
 p.box(0,1.422,.241,w,2.039,.04,erde)
 for(let k=0;k<=n;k++){
   const u=w*(k/n-.5)
   p.box(u,1.211,.008,.048,2.416,.603,k%2?kiefer:esche,19)
   if(k===n)continue
   p.box(u+.855,.193,-.305,1.636,.313,.028,k%2?kiefer:esche,19)
   for(let i=0;i<5;i++){
     const y=.47+i*.401
     p.box(u+.859,y,0,1.697,.051,.578,schwarz)
     p.box(u+.859,y+.018,-.291,1.681,.043,.019,nuss)
     p.box(u+.862,y+.357,-.247,1.619,.018,.042,0xffdfa0,12)
     for(let z=0;z<8;z++){
       const xx=u+.207+z*.188,i1=i*3+k+j+Math.floor(z/4)
       if(i1%4===1||i1%5===2)glasware(p,xx,y+.026,-.148,i1)
       else beutel(p,xx,y+.026,-.127,i1+z%2)
     }
   }
 }
 p.box(0,2.427,0,w+.038,.075,.624,kiefer,19)
}
function insel(r,x,d,a,i){
 const p=platz(r,x,d,a)
 p.block(3.69,1.12)
 for(let j=0;j<3;j++){
   const u=1.231*(j-1)
   p.box(u,.075,0,1.084,.15,.964,nuss)
   p.box(u,.479,0,1.208,.845,1.1,j===1?esche:kiefer,19)
   p.box(u,.929,0,1.223,.061,1.117,papier)
   if(j===0){
     for(let row=0;row<2;row++)for(let k=0;k<6;k++)glasware(p,u-.458+.183*k,.96,-.362+.261*row,3*(k+i))
     p.box(u,1.044,.313,1.038,.163,.368,esche,19)
     for(let k=0;k<6;k++)beutel(p,u-.442+.176*k,1.126,.295,i+k)
     p.cyl(u+.439,1.377,.44,.025,.564,.025,kohle)
     p.schild(i?'Kaltgepresst':'Aus Huttwil',u+.439,1.628,.41,.673,.179)
     p.schild(i?'RAPSÖL':'BAUMNUSSÖL',u,.847,-.566,.777,.117)
   }else if(j===1){
     for(let row=0;row<3;row++)for(let k=0;k<6;k++)beutel(p,u-.442+.176*k,.96,-.265+.278*row,k+i+row*2)
   }else{
     p.box(u,1.064,.042,1.12,.199,.875,tanne)
     for(let z=0;z<4;z++)for(let k=0;k<6;k++){
       const g=k*3+z+i
       p.ell(u-.436+k*.174,1.182,-.257+z*.192,.172,.152,.173,
         [0x8e4130,0xc7a43d,0xa0422c,0x9ca246,0xba5530][g%5])
     }
     p.schild('Kochäpfel',u,1.1,-.404,.527,.142)
   }
 }
}
function kraut(p,x,y,d,i){
 p.cyl(x,y+.095,d,.228,.192,.228,0xb35f3c)
 p.cyl(x,y+.164,d,.258,.052,.258,0xcb7651)
 p.cyl(x,y+.197,d,.201,.014,.201,erde)
 for(let j=0;j<5;j++){
   const a=j*1.256+i
   p.ell(x+.082*Math.cos(a),y+.273,d+.082*Math.sin(a),.071,.245,.131,[oliv,tanne,moos][(j+i)%3],0,a,0,-.854)
 }
}
function tisch(r,x,d){
 const p=platz(r,x,d)
 p.block(3.711,2.271)
 p.box(0,.765,0,3.714,.091,1.19,esche,19)
 for(const s of beide){
   p.box(s*1.282,.393,0,.141,.786,1.014,nuss,19)
   p.box(0,.422,s*.973,3.607,.102,.324,eiche,19)
   for(const k of beide)p.box(k*1.275,.194,s*.973,.117,.386,.268,tanne)
 }
 kraut(p,0,.811,0,1)
 for(const s of beide){
   p.box(s*.846,.84,0,.837,.064,.402,nuss,19)
   for(let i=0;i<4;i++)glasware(p,s*(.555+i*.188),.873,0,i+1)
   p.cyl(s*1.44,.857,-.277,.152,.104,.151,papier)
   p.cyl(s*1.44,.91,-.277,.124,.012,.124,erde)
 }
}
function kornbild(r,x,d,a,titel,bg){
 const p=platz(r,x,d,a)
 p.box(0,1.701,0,1.365,1.902,.061,eiche,19)
 p.box(0,1.704,-.037,1.268,1.788,.027,bg)
 p.schild(titel,0,1.083,-.072,1.067,.231,creme,bg)
 for(const s of beide){
   p.stange(0,1.335,-.076,s*.281,2.263,-.076,.025,esche)
   for(let k=0;k<5;k++)for(const j of beide)
     p.ell(s*(.184+.027*k)+j*.062,1.936+.089*k,-.101,.069,.196,.057,esche,0,0,0,-j*.699)
 }
}
function laden(r){
 ladenwand(r,-13.605,7.64,q,5,1)
 ladenwand(r,-9.155,13.078,0,5,4)
 insel(r,-6.48,6.68,-.024,0)
 insel(r,-8.74,9.695,0,1)
 const p=platz(r,3.98,4.216)
 p.block(4.224,1.139)
 p.box(0,.091,0,4.11,.182,.918,schwarz)
 p.box(0,.522,0,4.164,.939,1.109,kiefer,19)
 p.box(0,1.015,0,4.232,.066,1.134,eiche,19)
 p.schild('biofarm',-.482,.618,-.574,2.131,.562,creme,erde)
 kasse(p,-1.158,1.051,0)
 kraut(p,1.598,1.051,0,3)
 for(let i=0;i<5;i++)glasware(p,.51+i*.165,1.051,-.212,2+i)
 kornbild(r,-13.916,1.662,q,'DINKEL',oliv)
 r.sign('biofarm',-8.962,2.817,13.458,3.781,.545,creme,erde)
 r.sign('DEGUSTATION',13.932,2.197,3.524,4.427,.497,creme,tanne,-q)
 const tische=[[10.18,3.59],[4.246,8.712]]
 for(const [x,d] of tische)tisch(r,x,d)
 for(const x of [-11.75,-8.303,-4.854,-1.423,2.012,5.464]){
   r.box(x,3.371,6.535,.095,.126,11.882,schwarz)
   for(let k=0;k<5;k++){
     const d=1.925+k*2.318
     r.cyl(x,3.239,d,.063,.151,.064,schwarz)
     r.cyl(x,3.101,d,.145,.231,.145,schwarz,0,0,.161,k%2?.271:-.271)
     r.cyl(x,2.992,d+.021,.125,.025,.125,0xffecac,12)
   }
 }
 for(const [mitte,d] of tische){
   for(const x of [mitte-1.102,mitte+1.102]){
     r.cyl(x,3.041,d,.035,.815,.035,schwarz)
     r.cyl(x,2.593,d,.911,.127,.911,creme)
     r.cyl(x,2.529,d,.876,.039,.876,licht,12)
   }
 }
 // Zwei Glasfelder beidseits der Schiebetüren verbinden den Laden
 // optisch mit der höheren Halle. In beiden Öffnungen bleibt Platz.
 for(const [a,b] of [[-4,-1.742],[1.742,6.4],[9.7,14]]){
   const x=(a+b)/2,w=b-a,n=Math.ceil(w/1.68),d=a>8?13.585:13.418
   r.block(x,d,w,.149)
   r.box(x,.493,d,w,.986,.138,papier)
   r.box(x,1.785,d,w,1.608,.033,glas,8)
   for(let i=0;i<=n;i++)r.box(a+i*w/n,1.366,d,.069,2.732,.158,schiefer)
   r.box(x,1.079,d,w,.061,.071,moos)
 }
 r.box(2.85,3.003,13.432,13.7,.886,.118,schiefer)
 r.box(11.85,3.003,13.585,4.3,.886,.118,schiefer)
 for(const [x,t] of [[0,'ABFÜLLUNG'],[8.05,'LAGER']]){
   r.sign(t,x,2.948,13.338,2.162,.342,creme,tanne)
   r.sign('LADEN',x,2.943,13.542,1.472,.319,creme,tanne,pi)
 }
}

// Die hellen Betonwände, blaue Regalstützen, orangefarbenen Traversen
// und die frei geführten Leitungen folgen den Fotos der Einweihung.
// https://biofarm.ch/de/neubau/tag-der-offenen-tur
// https://biofarm.ch/fr/mwdownloads/download/link/id/77#page=9
function lagerreihe(r,x,d,s){
 const p=platz(r,x,d,q)
 p.block(13.041,1.792)
 for(let i=0;i<=4;i++){
   const u=(i-2)*3.216
   for(const z of beide){
     p.box(u,2.891,z*.758,.127,5.78,.111,blau)
     p.box(u,.268,z*.763,.175,.536,.214,gelb)
   }
   for(let j=0;j<4;j++){
     const y=.138+1.411*j,v=j%2?.746:-.746
     p.stange(u,y,v,u,y+1.317,-v,.056,schiefer,'box')
   }
 }
 for(let j=0;j<4;j++){
   const y=.138+j*1.411
   for(const z of beide)p.box(0,y,z*.805,12.928,.14,.108,orange)
   for(let i=0;i<8;i++){
     const n=(i*3+j*7+s*11)%19
     if(n===2||n===17&&j>0)continue
     const u=(i-3.5)*1.608
     p.box(u,y+.145,0,1.364,.15,1.545,eiche,19)
     p.box(u,y+.17,0,1.296,.052,1.562,nuss)
     const h=.741+.119*(n%4)
     if(n%7===0){
       for(const z of beide){
         p.cyl(u+z*.318,y+.697,0,.584,.956,.584,0xb58354)
         p.cyl(u+z*.318,y+1.176,0,.598,.04,.598,papier)
       }
     }else{
       p.box(u,y+.22+h/2,0,1.326,h,1.501,[0xa0774d,0xc29463,0xd4b487,0xd8c8ab,0xa47652][n%5])
       if(n%3)p.box(u,y+.18+h*.54,0,1.344,.021,1.512,nuss)
       p.box(u-.346,y+.22+h/2,0,.042,h+.023,1.519,n%4?schiefer:moos)
       for(const z of beide)p.box(u+.239,y+.197+h*.689,z*.755,.332,.276,.023,creme)
     }
   }
 }
 p.schild('0'+(s+1),-6.302,1.783,-.853,.351,.262,schwarz,gelb)
 r.box(x,2.616,d-6.472,1.642,.181,.181,blau)
 r.sign('0'+(s+1),x,2.614,d-6.567,.991,.486,creme,blau)
}
function stapler(r,x,d){
 const p=platz(r,x,d,-.15)
 p.block(1.51,3.582)
 for(const u of beide){
   for(const v of [-.54,1.35]){
     p.cyl(.608*u,.267,v,.516,.234,.516,schwarz,0,0,0,q)
     p.cyl(.731*u,.267,v,.245,.036,.245,stahl,0,0,0,q)
   }
   p.box(.393*u,.116,-1.156,.16,.061,1.244,schiefer)
   p.box(.393*u,.443,-.624,.166,.703,.084,schiefer)
   p.box(.513*u,2.073,-.461,.133,4.045,.167,schwarz)
   p.box(.337*u,2.163,-.437,.078,3.825,.097,schiefer)
   p.box(.583*u,1.542,1.378,.071,1.913,.071,schwarz)
   p.box(.546*u,1.487,-.161,.069,1.956,.087,schwarz)
 }
 for(const y of [.702,1.199,3.973])p.box(0,y,-.472,1.098,.143,.155,schwarz)
 p.box(0,.378,.542,1.326,.474,2.268,orange)
 p.box(0,.812,1.183,1.327,.556,1.174,orange)
 p.box(0,.921,1.673,1.122,.209,.273,schwarz)
 p.box(0,.875,.406,.631,.133,.534,schwarz)
 p.box(0,1.144,.673,.631,.522,.158,schwarz)
 p.stange(0,.539,-.13,0,1.15,.021,.072,schwarz)
 p.ring(0,1.174,.046,.41,.41,.31,schwarz,0,0,1.219)
 p.box(0,2.489,.604,1.377,.097,1.817,schwarz)
 p.cyl(.442,2.62,1.16,.135,.179,.135,orange)
 p.schild('E 16',0,.392,-.626,.493,.158)
}
function portionieren(r,x,d,i){
 const p=platz(r,x,d,i?pi:0)
 p.block(7.651,3.03)
 // Waagrechtes Förderband mit Stützen, Rollen und Abnahmekasten.
 for(const u of [-3.395,-.663,2.736])for(const v of [-1.131,-.432]){
   p.box(u,.444,v,.091,.888,.095,schiefer)
   p.box(u,.043,v,.175,.086,.185,zink)
 }
 p.box(0,.852,-.781,7.621,.186,.837,stahl)
 for(let j=0;j<38;j++)p.cyl(-3.614+.195*j,.976,-.781,.128,.781,.128,zink,0,0,q)
 for(const s of beide)p.box(0,1.019,-.781+s*.417,7.619,.166,.043,schiefer)
 for(const u of [-3.237,-2.214,2.606,3.074]){
   p.box(u,1.301,-.784,.407,.524,.446,esche)
   p.box(u,1.307,-1.016,.251,.137,.019,papier)
   p.box(u,1.573,-.789,.058,.026,.45,eiche)
 }
 for(const s of beide){
   const u=s*1.102
   p.box(u,.448,.072,1.842,.895,2.652,stahl)
   p.box(u,1.822,1.041,1.842,2.36,.679,zink)
   p.box(u,2.941,.073,1.947,.376,2.678,schiefer)
   for(const k of beide)p.box(u+.868*k,1.867,-1.256,.085,1.982,.082,stahl)
   p.box(u,1.882,-1.253,1.655,1.719,.035,glas,8)
   p.box(u,1.873,-1.286,.088,1.741,.054,schiefer)
   p.cyl(u,3.655,-.141,1.289,1.074,1.289,zink)
   for(const h of [3.155,3.822,4.191])p.cyl(u,h,-.141,1.353,.102,1.353,stahl)
   p.cyl(u,4.911,-.141,.274,1.436,.274,stahl)
   p.stange(u,5.624,-.141,u,5.624,1.09,.265,stahl)
   p.cyl(u,6.212,1.09,.251,1.176,.251,stahl)
   for(let j=0;j<4;j++){
     p.cyl(u,2.64-j*.179,-.569,1.051-j*.209,.187,1.051-j*.209,zink)
   }
   p.cyl(u,1.69,-.569,.184,.673,.184,schiefer)
   p.box(u,1.18,-.556,.236,.288,.183,papier)
   p.box(u,1.174,-.663,.18,.088,.026,moos)
   p.box(u,2.732,-.428,1.54,.026,.21,licht,12)
 }
 p.box(.539,1.815,-1.367,.766,.548,.136,schiefer)
 p.box(.54,1.822,-1.443,.578,.364,.027,0x84b2bc)
 for(let u=0;u<4;u++)p.box(.351+.122*u,1.746+u*.018,-1.463,.073,.124+u*.035,.019,tanne)
 p.schild(i?'HAFER':'DINKEL',0,2.942,-1.3,1.361,.231,creme,tanne)
}
function probentisch(r){
 const p=platz(r,-3.269,20.923,q)
 p.block(5.69,1.231)
 p.box(0,.454,0,5.649,.907,1.153,stahl,6)
 p.box(0,.933,0,5.682,.067,1.199,creme)
 for(let k=0;k<6;k++){
   const u=(k-2.5)*.931
   p.box(u,.457,-.584,.901,.856,.033,zink)
   p.box(u,.78,-.623,.308,.045,.074,schiefer)
 }
 // Tischwaage und volle bzw. noch unbeschriftete Muster.
 p.box(-1.946,1.052,-.042,1.242,.167,.846,schiefer)
 p.box(-1.946,1.149,-.042,1.137,.055,.794,zink)
 p.box(-1.946,1.064,-.475,.355,.083,.028,glas)
 p.cyl(-1.977,1.362,-.037,.507,.384,.507,esche)
 p.cyl(-1.977,1.529,-.037,.517,.071,.517,tanne)
 p.box(-1.977,1.34,-.291,.221,.117,.022,creme)
 for(let j=0;j<2;j++)for(let k=0;k<8;k++){
   const u=-.914+k*.219,v=j?.257:-.162
   p.cyl(u,1.136,v,.163,.337,.163,j?esche:papier)
   p.cyl(u,1.316,v,.167,.045,.167,k<3?oliv:bordeaux)
   if(k<5)p.box(u,1.151,v-.078,.102,.135,.014,creme)
 }
 kasse(p,1.693,.967,.114)
 p.schild('Muster',0,2.326,.679,2.371,.376,creme,tanne)
}
function logistik(r){
 probentisch(r)
 for(let i=0;i<5;i++)lagerreihe(r,-2.863+i*5.568,36.785,i)
 stapler(r,5.507,33.276)
 const b=platz(r,8.5,27.167)
 for(const [x,w] of [[-11.557,1.886],[-2.36,6.712],[8.01,8.98]]){
   b.box(x,2.378,0,w,4.756,.155,0xcac7ba)
   for(const z of beide){
     b.box(x,.211,.084*z,w,.422,.055,schiefer)
     for(const k of beide)b.box(x+k*(w/2-.114),2.388,.094*z,.236,4.779,.096,creme)
   }
   r.block(8.5+x,27.167,w,.259)
 }
 b.box(0,5.775,0,25,2.05,.15,0xcdcabd)
 for(const [x,w] of [[-8.165,4.902],[2.258,2.53]]){
   b.box(x,4.854,0,w+.447,.291,.416,schiefer)
   b.schild('LAGER',x,5.409,-.139,1.876,.41,creme,blau)
   r.sign('ABFÜLLUNG',x+8.5,5.406,27.301,2.177,.37,creme,tanne,pi)
 }
 portionieren(r,5.418,18.585,0)
 portionieren(r,14.434,23.022,1)
 // Installationswand mit blauem Druckbehälter.
 for(let j=0;j<3;j++){
   const x=20.041,d=15.981+2.141*j
   r.cyl(x,1.894,d,1.361,3.283,1.361,j?stahl:blau)
   for(const h of [.332,3.496])r.ell(x,h,d,1.364,.651,1.364,j?stahl:blau)
   r.cyl(x,4.176,d,.219,1.165,.219,schiefer)
   r.wire(x,4.728,d,20.876,4.728,d,.226,schiefer)
   r.box(20.922,4.728,d,.156,.336,.336,stahl)
   r.cyl(19.356,1.673,d,.423,.127,.423,schwarz,0,0,0,q)
   r.cyl(19.289,1.673,d,.346,.033,.346,creme,0,0,0,q)
   r.box(19.264,1.716,d,.022,.186,.025,rot,0,0,-.475)
   r.block(x,d,1.689,1.427)
 }
 for(const d of [14.835,20.415,24.834,30.931,36.86,42.96]){
   r.box(8.5,6.557,d,24.976,.412,.426,0xcec7b9)
   for(const x of [.189,5.474,11.166,16.74]){
     r.box(x,6.235,d,.266,.176,d===14.835?2.58:3.99,zink)
     r.box(x,6.139,d,.191,.046,d===14.835?2.492:3.89,licht,12)
   }
 }
}
export function biofarm(r){
 laden(r)
 fenster(platz(r,-7.75,.285,pi),12.28,.658,2.407,8)
 fenster(platz(r,7.38,.285,pi),12.15,.658,2.407,8)
 logistik(r)
}

// LANDI Schwarzenbach, Bernstrasse 62. Der grüne Eingangsbereich ist
// dem Blumenangebot am Standort und dem Gartenmarkt gewidmet.
// https://www.landi.ch/places/de/landi-schwarzenbach
// https://www.bluemigx.ch/verkaufsstandorte/landi-topshop-huttwil-huttwil/
const blueten=[0xf5bd34,0xd93c49,0xc25b83,0xfff6c3,0x8f6098,0xed6a37]
function blume(p,x,y,d,i){
 kraut(p,x,y,d,i)
 for(let j=0;j<3;j++){
   const u=x+.09*Math.cos(i+2*j),v=d+.085*Math.sin(i+2*j),h=y+.414+.038*((i+j)%3)
   p.stange(x,y+.207,d,u,h,v,.013,tanne)
   p.ell(u,h,v,.159,.129,.151,blueten[i%6])
   p.ell(u,h+.048,v,.073,.058,.071,gelb)
 }
}
function pflanztisch(r,x,d,a,i){
 const p=platz(r,x,d,a)
 p.block(3.758,1.792)
 for(const u of [-1.592,0,1.592]){
   for(const s of beide)p.box(u,.328,.732*s,.106,.656,.11,nuss,19)
   p.box(u,.203,0,.119,.118,1.694,eiche,19)
 }
 p.box(0,.658,0,3.724,.153,1.771,eiche,19)
 p.box(0,.741,0,3.697,.026,1.746,erde)
 for(const s of beide)p.box(0,.679,.87*s,3.741,.192,.048,landiGruen)
 for(let k=0;k<4;k++)for(let j=0;j<9;j++){
   const z=9*i+k+Math.floor(j/3),u=(j-4)*.394,v=(k-1.5)*.415
   if(z===11&&j===4)continue
   if(i===0||k<2)blume(p,u,.756,v,z)
   else kraut(p,u,.756,v,z)
 }
 p.schild(i?'Küchenkräuter':'Sommerflor',0,.706,-.911,1.279,.198,creme,landiGruen)
}
function terrasse(r){
 const p=platz(r,8.913,7.753,-.196)
 p.block(4.39,3.323)
 for(let j=0;j<14;j++)p.box(-2.043+.314*j,.037,0,.307,.074,3.319,eiche,19)
 for(let i=0;i<6;i++)p.box(0,.827,(i-2.5)*.177,2.635,.059,.171,nuss,19)
 for(const u of beide)for(const s of beide){
   p.box(u*1.195,.43,s*.383,.089,.721,.095,schwarz)
   // Zwei Bankpaare mit Stahlgestell und grünen Polstern.
   for(const v of beide)for(const z of beide)
     p.box(.739*u+v*.276,.275,s*1.073+.23*z,.059,.401,.047,schwarz)
   p.box(.739*u,.488,s*1.073,.694,.133,.556,oliv)
   p.box(.739*u,.83,s*1.35,.695,.69,.105,schiefer,6,0,-s*.129)
   p.box(.739*u,.835,s*1.312,.598,.496,.073,oliv,0,0,-s*.129)
 }
 blume(p,.879,.856,0,3)
 p.cyl(0,.172,0,.698,.213,.698,schiefer)
 p.cyl(0,1.514,0,.082,2.88,.082,nuss)
 // Acht einzelne Schirmsegmente mit unterseitigen Speichen.
 for(let j=0;j<8;j++){
   const a=j*pi/4,c=Math.cos(a),s=Math.sin(a)
   p.box(.939*c,2.408,.939*s,1.332,.097,1.247,j%2?0xca6041:0xe99764,0,a,0,-.265)
   p.box(1.536*c,2.171,1.536*s,.075,.185,1.266,j%2?0xbd5038:0xdc8456,0,a)
   p.stange(0,2.591,0,c*1.522,2.195,s*1.522,.039,nuss)
 }
 p.cyl(0,2.575,0,1.077,.131,1.077,0xc55539)
 p.cyl(0,2.687,0,.154,.157,.154,nuss)
}
function spaliere(r){
 for(let k=0;k<4;k++){
   const p=platz(r,13.367,3.07+k*2.663,-q)
   p.block(2.521,1.142)
   for(const u of beide)p.box(1.193*u,1.34,.394,.099,2.679,.113,nuss,19)
   for(let j=0;j<9;j++){
     p.box(0,.359+j*.27,.393,2.304,.144,.053,k%2?eiche:esche,19)
     p.box(-1.035+.257*j,1.414,.321,.074,2.367,.041,nuss,19)
   }
   p.box(0,.282,-.166,2.513,.564,.794,k%2?schiefer:nuss,6)
   p.box(0,.571,-.166,2.426,.036,.727,erde)
   for(let j=0;j<5;j++){
     const u=(j-2)*.454,h=.748+.431*((j+k*3)%3)
     p.cyl(u,.585+h/2,-.133,.062,h,.062,nuss)
     p.ell(u,h+.452,-.133,.535,.997,.53,[oliv,tanne,moos][(k+j)%3])
     p.ell(u-.098,h+.162,-.186,.517,.512,.409,oliv)
   }
 }
}
function gartentopf(p,u,y,v,i){
 const f=i%3===0?schiefer:0xaf5935
 p.cyl(u,y+.18,v,.397,.36,.397,f)
 for(let j=0;j<1+i%4;j++)p.cyl(u,y+.34+.043*j,v,.445,.044,.445,f)
 p.cyl(u,y+.364+.043*(i%4),v,.396,.012,.396,erde)
}
function giesskanne(p,u,y,v,i){
 const f=[0x3c7756,0x5e833d,0x438589,0xb0422f][i%4]
 p.cyl(u,y+.158,v,.328,.316,.328,f)
 p.cyl(u,y+.32,v,.24,.018,.24,tanne)
 p.ring(u,y+.321,v,.296,.292,.279,f)
 p.ring(u+.188,y+.196,v,.244,.293,.217,f)
 p.stange(u-.078,y+.065,v,u-.411,y+.315,v,.081,f)
 p.ell(u-.422,y+.334,v,.118,.139,.154,schwarz)
}
function farbeimer(p,u,y,v,i){
 const f=[0xdeae61,rot,0x418697,stahl,moos,esche][i%6]
 p.cyl(u,y+.206,v,.426,.412,.426,creme)
 p.cyl(u,y+.413,v,.452,.031,.452,f)
 p.cyl(u,y+.227,v,.435,.224,.435,f)
 p.box(u,y+.224,v+Math.sign(v)*.216,.231,.147,.022,creme)
 p.box(u,y+.201,v+Math.sign(v)*.229,.135,.027,.019,schwarz)
 p.ring(u,y+.314,v,.481,.493,.302,schiefer,0,0,q)
}
function eisenwaren(p,u,y,v,i){
 const f=[rot,stahl,blau,schwarz,0xdb6a2a][i%5]
 if(i%3){
   p.box(u,y+.184,v,.555,.356,.299,f,6)
   p.box(u,y+.227,v,.563,.043,.314,schwarz)
   for(const s of beide){
     p.box(u+s*.158,y+.236,v-.166,.041,.093,.023,zink)
     p.box(u+s*.093,y+.38,v,.029,.083,.056,schwarz)
   }
   p.box(u,y+.428,v,.217,.04,.058,schwarz)
 }else{
   p.cyl(u,y+.186,v,.426,.372,.426,zink)
   p.cyl(u,y+.375,v,.438,.031,.438,f)
   p.cyl(u,y+.19,v,.435,.193,.435,f)
   p.box(u,y+.19,v-.219,.189,.107,.021,creme)
 }
}
function sortiment(r,x,d,n,typ,titel){
 const p=platz(r,x,d,q),w=n*1.636
 p.block(w+.114,1.167)
 for(let j=0;j<=n;j++){
   const u=(j-n/2)*1.636
   for(const s of beide)p.box(u,1.036,s*.514,.069,2.072,.072,schiefer)
   if(j===n)continue
   for(let i=0;i<3;i++){
     const y=.193+i*.62
     for(const s of beide){
       const v=s*.249
       for(let k=0;k<(typ===gartentopf?3:2);k++){
         const z=i*11+k+j*3+(s<0?3:1)
         if(k===0&&z%19===0)continue
         typ(p,u+(typ===gartentopf?.311+.511*k:(typ===giesskanne?.561:.452)+.711*k),y+.043,v,z)
       }
       p.box(u+.402,y-.013,.566*s,.221,.069,.025,creme)
     }
   }
 }
 for(let i=0;i<3;i++){
   const y=.193+i*.62
   p.box(0,y,0,w,.079,1.116,stahl)
   for(const s of beide)p.box(0,y,.556*s,w,.09,.034,landiGruen)
 }
 p.box(0,1.031,0,w,1.919,.047,zink,6)
 p.box(0,2.031,0,w+.083,.119,1.132,schiefer)
 r.sign(titel,x,2.087,d-w/2-.075,1.137,.285,creme,landiGruen)
}
function geraete(r,x,d,a){
 const p=platz(r,x,d,a)
 p.block(6.465,.929)
 p.box(0,.138,0,6.43,.276,.906,tanne)
 for(const u of beide)p.box(3.126*u,1.188,0,.09,2.376,.091,schiefer)
 for(const y of [.592,1.731])p.box(0,y,0,6.271,.089,.129,schiefer)
 p.box(0,2.191,0,6.328,.305,.117,landiGruen)
 p.schild('Gartengeräte',0,2.195,-.074,2.417,.263)
 for(let j=0;j<13;j++){
   const u=(j-6)*.468,f=j%4===0?rot:j%3===1?landiGruen:schwarz
   if(j<4){
     p.box(u,.477,-.169,.279,.379,.071,stahl)
     p.cyl(u,1.053,-.144,.058,1.221,.058,esche)
     p.ring(u,1.757,-.144,.225,.231,.252,f)
   }else if(j<9){
     p.box(u,.353,-.159,.423,.096,.088,f)
     for(let k=0;k<7;k++)p.box(u-.183+k*.059,.339,-.229,.027,.126,.167,f)
     p.cyl(u,1.181,-.149,.067,1.632,.067,eiche)
   }else{
     p.cyl(u,1.161,-.149,.061,1.413,.061,esche)
     p.box(u,.692,-.158,.293,.065,.083,schiefer)
     for(let k=0;k<4;k++)p.box(u-.122+k*.081,.491,-.151,.022,.389,.048,schiefer)
     p.cyl(u,1.905,-.149,.09,.206,.09,f)
   }
 }
}
function rasentraktor(r,x,d,a,f){
 const p=platz(r,x,d,a)
 p.block(1.52,2.425)
 p.box(0,.295,0,.994,.187,2.171,schwarz)
 p.cyl(0,.197,-.04,1.462,.166,1.046,f)
 for(const s of beide){
   for(const v of [-.78,.687]){
     const h=v<0?.219:.315
     p.cyl(s*.516,h,v,2*h,.227,2*h,schwarz,0,0,0,q)
     p.cyl(s*.634,h,v,h*1.14,.032,h*1.14,stahl,0,0,0,q)
     p.cyl(s*.658,h,v,.128,.026,.128,schiefer,0,0,0,q)
   }
   p.box(s*.521,.68,.707,.338,.114,.843,f)
   p.box(s*.515,.365,.01,.293,.06,.518,schiefer)
   p.box(s*.262,.721,-1.119,.179,.101,.058,creme)
 }
 p.box(0,.627,-.663,.738,.484,.879,f)
 p.box(0,.566,-1.106,.58,.202,.047,schwarz,6)
 p.box(0,.558,.681,.722,.378,.836,f)
 p.box(0,.835,.579,.579,.142,.562,schwarz)
 p.box(0,1.044,.833,.559,.437,.12,schwarz,0,0,-.123)
 p.stange(0,.633,-.322,0,1.094,.016,.093,schwarz)
 p.ring(0,1.094,.007,.452,.452,.37,schwarz,0,0,1.042)
 p.schild('GARDEN',0,.557,-1.138,.381,.119)
}
function schlauchwagen(r,x,d,f){
 const p=platz(r,x,d,.201)
 p.block(1.025,1.246)
 for(const s of beide){
   p.cyl(.401*s,.172,.327,.342,.154,.342,schwarz,0,0,0,q)
   p.cyl(.406*s,.172,.327,.161,.173,.161,f,0,0,0,q)
   p.cyl(.324*s,.533,0,.778,.049,.778,schiefer,0,0,0,q)
   p.stange(.354*s,.017,-.426,.354*s,.551,0,.045,stahl)
   p.stange(.354*s,.173,.342,.354*s,.551,0,.045,stahl)
   p.stange(.354*s,.551,0,.354*s,1.283,.506,.042,stahl)
 }
 p.box(0,.043,-.426,.759,.068,.104,schwarz)
 p.cyl(0,1.282,.506,.088,.731,.088,f,0,0,0,q)
 for(let j=0;j<13;j++)p.ring((j-6)*.046,.533,0,.656,.656,.391,f,0,q)
}
function markt(r){
 const p=platz(r,3.239,5.602,-q)
 p.block(4.022,1.448)
 p.box(0,.431,0,3.998,.861,1.424,schiefer)
 p.box(0,.913,0,4.024,.105,1.438,zink)
 p.box(.784,.974,0,2.139,.045,1.204,schwarz)
 for(const s of beide)p.box(.753,1.014,.651*s,2.34,.108,.068,schiefer)
 kasse(p,-.712,.966,.148)
 p.schild('KASSE',-1.127,.586,-.729,1.329,.364,creme,landiGruen)
 p.cyl(-1.633,1.744,.482,.075,1.628,.075,schiefer)
 p.box(-1.633,2.586,.482,.58,.571,.555,landiGruen)
 r.sign('1',3.721,2.586,6.941,.413,.482,creme,landiGruen)
 const k=platz(r,4.371,12.361)
 k.block(4.684,1.71)
 k.box(0,.274,0,4.618,.547,1.677,nuss,19)
 k.box(0,.565,0,4.672,.096,1.701,esche,19)
 for(let j=0;j<5;j++){
   const u=(j-2)*.881
   k.box(u,.738,0,.846,.251,1.379,[schiefer,eiche,oliv][j%3])
   for(let z=0;z<4;z++)for(let i=0;i<3;i++){
     const xx=u+(i-1)*.242,v=(z-1.5)*.266
     k.box(xx,.974,v,.21,.31,.055,creme,0,0,.17)
     k.box(xx,.971,v-.034,.174,.157,.035,blueten[(j+z)%6],0,0,.17)
     k.box(xx,1.085,v-.055,.168,.032,.021,landiGruen)
   }
 }
 k.schild('Blumen- und Gemüsesamen',0,.334,-.851,3.488,.361,creme,landiGruen)
}
function futter(r,x,d,a,n){
 const p=platz(r,x,d,a)
 p.block(n*1.576,1.396)
 for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*1.576,f=[0xc6ab76,0xe5dcca,0xdfc25c,0xb09d7f][j%4]
   p.box(u,.084,0,1.502,.163,1.324,eiche,19)
   for(const k of beide)p.box(u,.081,.663*k,1.302,.067,.021,nuss)
   for(let h=0;h<4+(j+1)%4;h++)for(const k of beide){
     const X=u+k*.369+(h%2?-.026:.019),y=.276+.214*h
     p.ell(X,y,0,.841,.33,1.426,f)
     p.box(X,y,0,.696,.185,1.392,f)
     p.box(X,y,0,.263,.166,1.404,[landiGruen,rot,blau,oliv][j%4])
   }
 }
}
function stall(r,x,d,a){
 const p=platz(r,x,d,a)
 p.block(4.635,3.718)
 for(const s of beide){
   for(const z of beide)p.box(1.798*s,.699,1.326*z,.136,1.394,.137,nuss,19)
   p.box(1.799*s,.861,0,.091,.923,2.613,schiefer)
   for(let j=0;j<12;j++)p.box(1.849*s,.86,-1.17+.213*j,.056,.922,.042,stahl)
   for(let j=0;j<4;j++)p.box(1.84*s,.572+j*.221,0,.071,.036,2.546,stahl)
 }
 p.box(0,.451,0,3.589,.153,2.649,nuss,19)
 p.box(0,1.633,.826,3.699,1.328,1.205,eiche,6)
 p.box(0,1.182,-1.347,3.603,.119,.14,nuss,19)
 for(let j=0;j<14;j++)p.box(-1.59+j*.246,.795,-1.331,.051,.903,.047,stahl)
 p.box(.016,1.219,.206,.471,.536,.066,erde)
 p.box(.015,.762,-.43,.439,.059,1.366,esche,19,0,.343)
 for(let j=0;j<5;j++)p.box(.016,.647+.074*j,-.872+.206*j,.426,.055,.041,nuss)
 for(const s of beide){
   p.box(1.172*s,1.604,.185,.83,.621,.071,schiefer)
   for(let j=0;j<4;j++)p.box(1.172*s-.285+.188*j,1.604,.149,.048,.618,.081,esche)
 }
 p.box(0,2.234,0,4.043,.142,3.264,tanne,6,0,-.127)
 p.schild('Kleintierstall',0,1.204,-1.431,1.689,.273)
}
function landwirtschaft(r){
 stall(r,4.601,34.433,.166)
 futter(r,-3.884,33.389,q,3)
 futter(r,-3.151,40.187,q,3)
 futter(r,5.171,39.673,0,4)
 for(let i=0;i<4;i++){
   const x=-4.067+4.922*i
   const p=platz(r,x,47.202)
   p.block(4.281,3.265)
   for(const s of beide)for(const z of beide){
     p.box(2.031*s,1.531,1.447*z,.145,3.066,.141,schiefer)
     p.box(2.031*s,.234,1.444*z,.21,.474,.208,gelb)
   }
   for(let j=0;j<2;j++){
     const y=.193+1.396*j
     p.box(0,y,0,4.231,.165,3.102,eiche,19)
     p.box(0,y,-1.567,4.231,.161,.063,landiGruen)
     if(i===0||i===3){
       for(let u=0;u<3;u++)for(const v of beide){
         const xx=(u-1)*1.212
         p.cyl(xx,y+.711,v*.707,1.22,1.303,1.205,i?0xeed697:0xb6974e,6,0,q)
         for(const z of beide)p.cyl(xx,y+.711,v*.707+z*.433,1.246,.041,1.236,nuss,0,0,q)
       }
     }else{
       for(let u=0;u<5;u++)for(const v of beide){
         const xx=(u-2)*.741
         p.box(xx,y+.621,v*.711,.704,.992,1.376,i===1?papier:esche)
         p.box(xx,y+1.132,v*.711,.706,.061,1.38,nuss)
         p.box(xx,y+.632,v*.711,.102,1.067,1.401,i===1?oliv:blau)
         p.box(xx+.111,y+.787,v*1.411,.298,.136,.022,creme)
       }
     }
   }
   p.box(0,2.832,-1.518,4.133,.147,.148,landiGruen)
   p.schild(['Einstreu','Raufutter','Weidezaun','Stroh'][i],0,2.831,-1.597,2.778,.364,creme,landiGruen)
 }
 for(let i=0;i<3;i++){
   const p=platz(r,11.582,33.293+3.745*i,-q)
   p.block(2.958,2.456)
   for(const s of beide){
     for(const v of beide)p.box(s*1.26,.874,v*.975,.101,1.746,.105,schiefer)
     for(let k=0;k<4;k++)p.box(s*1.256,.294+k*.442,0,.076,.082,2.01,zink)
     for(let k=0;k<3;k++)p.box(0,.321+k*.511,s*.986,2.579,.093,.114,nuss,19)
     p.box(0,1.695,s*.986,2.66,.128,.163,nuss,19)
   }
   p.box(0,.123,0,2.733,.241,2.194,esche,19)
   for(let j=0;j<5;j++)for(let z=0;z<2;z++){
     const u=(j-2)*.455,v=z?.373:-.382,h=.47+.268*((j+i+z)%3)
     p.cyl(u,h/2+.247,v,.394,h,.394,[blau,tanne,oliv][i],6)
     p.cyl(u,h+.24,v,.393,.044,.392,[stahl,rot,creme][i])
   }
   p.schild(['Wasser','Weide','Saatgut'][i],0,1.478,-1.09,1.394,.268,schwarz,gelb)
 }
}
function marktlicht(r){
 for(let i=0;i<10;i++){
   const d=2.031+i*4.895
   r.box(3.75,3.609,d,20.48,.361,.247,esche,19)
   for(const x of [-6.375,13.871]){
     if(x>0&&i<3)continue
     r.box(x,1.746,d,.212,3.487,.226,eiche,19)
     r.block(x,d,.24,.24)
   }
 }
 for(const x of [-4.811,-.226,4.138,8.274,12.411]){
   r.box(x,3.39,24.493,.096,.089,47.791,schiefer)
   for(let i=0;i<16;i++){
     const d=2.411+i*2.968
     r.box(x,3.318,d,.216,.096,2.464,zink)
     r.box(x,3.254,d,.17,.038,2.381,licht,12)
   }
 }
 for(const [x,d,t] of [[.13,9.315,'GARTEN'],[7.219,14.332,'GERÄTE'],[.481,22.785,'WERKSTATT'],[5.718,30.23,'TIERHALTUNG'],[.034,37.62,'LANDWIRTSCHAFT']]){
   for(const s of beide)r.cyl(x+1.559*s,3.232,d,.031,.969,.031,schiefer)
   r.box(x,2.752,d,4.006,.708,.126,landiGruen)
   r.box(x,2.444,d,4.026,.091,.14,moos)
   r.sign(t,x,2.794,d-.075,3.236,.426,creme,landiGruen)
   r.sign('KASSE  /  AUSGANG',x,2.794,d+.075,3.217,.379,creme,landiGruen,pi)
 }
 r.sign('LANDI',-3.971,3.094,.382,3.968,.502,creme,landiGruen,pi)
}
export function landi(r){
 marktlicht(r)
 marktfenster(r)
 markt(r)
 pflanztisch(r,-3.624,4.783,.116,0)
 pflanztisch(r,-3.478,10.568,q-.123,1)
 terrasse(r)
 spaliere(r)
 sortiment(r,-3.674,18.241,4,gartentopf,'Töpfe')
 sortiment(r,3.347,18.424,4,giesskanne,'Wasser')
 for(let i=0;i<4;i++)schlauchwagen(r,6.594,15.675+i*1.752,[gelb,moos,blau,orange][i])
 rasentraktor(r,10.532,15.719,-.373,orange)
 rasentraktor(r,10.726,19.939,.286,landiGruen)
 geraete(r,13.208,18.013,-q)
 sortiment(r,3.393,26.715,4,eisenwaren,'Werkzeug')
 sortiment(r,7.683,26.732,4,farbeimer,'Farben')
 geraete(r,-3.441,26.413,q)
 geraete(r,12.231,26.719,-q)
 landwirtschaft(r)
}

// Die Teilung der Fensterbänder folgt den Fassaden aus westplaetze.js
// und werkhallen.js. Hinter dem Glas bleibt ein abgeblendeter Ausblick.
function fenster(p,w,y,h,n){
 const b=w/n
 p.box(0,y+h/2,0,w,h,.031,0xbacfd0,12)
 p.box(0,y+h*.171,-.024,w,.343*h,.021,0x799393)
 for(let j=0;j<n;j++){
   const u=b*(j-.5*n+.5)
   // Unterschiedliche Höhen der Hügel und Baumgruppen pro Fensterfeld.
   const k=(j*7+Math.round(y*19))%11
   p.ell(u,y+.314*h,-.039,b*.999,h*(.153+.022*k),.014,0x8b9f95)
   if(k%3!==2){
     const z=y+.37*h+.043*h*(k%5)
     p.box(u-.143*b,(y+z)/2,-.051,.045,z-y,.012,0x687f75)
     p.ell(u-.143*b,z,-.062,.43*b,.327*h,.016,0x657f72)
     p.ell(u+.128*b,z-.073*h,-.073,.413*b,.278*h,.013,0x758c78)
   }
   p.box(u,y+.071*h,-.086,b,.143*h,.015,0x909c85)
   p.box(u,y+h/2,-.097,b-.054,h,.016,glas,8)
   if(j%4===2)p.box(u,y+h*.754,-.127,b,.052,.077,schiefer)
 }
 for(let j=0;j<=n;j++)p.box(b*(j-n/2),y+h/2,-.113,.065,h,.093,schiefer)
 p.box(0,y+h,-.118,w+.066,.068,.136,schiefer)
 p.box(0,y,-.119,w+.094,.077,.203,schiefer)
}
function marktfenster(r){
 fenster(platz(r,-3.971,.287,pi),4.528,.332,2.451,4)
 fenster(platz(r,6.57,.287,pi),9.22,.403,2.466,6)
 for(let i=0;i<4;i++){
   const p=platz(r,-6.471,4.68+i*9.19,q)
   fenster(p,8.84,.674,2.55,6)
   const bogen=u=>3.649-.456*Math.pow(u/4,2)
   for(let j=-4;j<4;j++)p.stange(1.105*j,bogen(j),-.139,1.105*(j+1),bogen(j+1),-.139,.094,schiefer)
 }
}

// Büros, Schauküche und Cafeteria. Die Nutzungen auf den einzelnen
// Etagen sind für das Spiel gewählt. Holz, Einbauten und Stühle folgen
// den Aufnahmen bei https://biofarm.ch/de/biofarm-entdecken/unser-neubau
// und https://biofarm.ch/de/neubau/tag-der-offenen-tur.
const salbei=0x909c68,graugruen=0x487073
function holzdecke(r){
 fenster(platz(r,-7.78,.286,pi),11.2,.866,1.49,9)
 if(r.nr<3)fenster(platz(r,7.17,.286,pi),12.3,.866,1.49,9)
 else fenster(platz(r,4.09,.286,pi),6.14,.866,1.49,5)
 for(let j=0;j<9;j++){
   const x=-12.316+j*2.948
   const ende=x>10.5?6.6:13.474
   r.box(x,2.951,(.294+ende)/2,.202,.196,ende-.294,esche,19)
   for(const d of [2.084,5.201,8.569,11.637]){
     if(x>=10.5&&d>6.1)continue
     if(r.nr===3&&x>-8.592&&x<.886&&d===8.569)continue
     r.cyl(x-.91,2.972,d,.337,.135,.337,kohle)
     r.cyl(x-.91,2.899,d,.313,.031,.313,licht,12)
   }
 }
}
function stuhl(p,u,v,s,f){
 for(const k of beide)for(const z of beide)
   p.stange(u+k*.222,.019,v+z*.218,u+k*.179,.45,v+z*.161,.043,eiche)
 p.box(u,.457,v,.499,.087,.481,f)
 p.box(u,.653,v+.217*s,.474,.376,.077,f,0,0,-s*.102)
 p.ell(u,.823,v+.237*s,.472,.118,.077,f)
}
function monitor(p,u,v,s,j){
 p.box(u,.808,v,.327,.034,.2,kohle)
 p.box(u,.949,v,.069,.248,.057,schiefer)
 p.box(u,1.199,v,.671,.389,.042,kohle)
 p.box(u,1.204,v+s*.026,.624,.351,.018,0xabbfc0)
 for(let i=0;i<4;i++)p.box(u-.217+i*.115,1.177,v+s*.04,.031,.079+.042*((i+j)%5),.013,i%2?oliv:graugruen)
 p.box(u,.806,v+.277*s,.441,.04,.157,schiefer,6)
 p.ell(u+.316,.812,v+.297*s,.071,.042,.092,kohle)
}
function arbeitsplatz(r,x,d,a,j){
 const p=platz(r,x,d,a)
 p.block(3.336,3.176)
 for(const s of beide){
   p.box(0,.754,s*.422,3.327,.074,.811,kiefer,19)
   for(const u of beide){
     p.box(u*1.531,.378,s*.427,.069,.716,.692,stahl)
     monitor(p,u*.784,s*.252,s,j+(u===1?2:0))
     stuhl(p,u*.798,s*1.258,s,kohle)
     p.box(u*1.319,.807,s*.543,.277,.024,.367,(u+j)%2?papier:esche,0,-s*.212)
   }
 }
 p.box(0,.979,0,3.226,.554,.048,j?salbei:graugruen)
 kraut(p,.06,.791,.427,1)
}
function trennwand(r,x,d,a,b){
 const p=platz(r,x,d,a)
 p.block(b,.141)
 p.box(0,.276,0,b,.552,.138,esche,19)
 p.box(0,1.674,0,b,2.247,.032,glas,8)
 p.box(0,2.821,0,b,.425,.125,eiche,19)
 const n=Math.ceil(b/1.504)
 for(let i=0;i<=n;i++)p.box((i/n-.5)*(b-.061),1.553,0,.061,2.941,.141,schiefer)
 p.box(0,1.203,0,b,.082,.041,salbei)
}
function schrank(r,x,d,a,n){
 const p=platz(r,x,d,a)
 p.block(n*1.112,.611)
 p.box(0,1.089,.24,n*1.112,2.178,.067,nuss)
 for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*1.112
   for(const s of beide)p.box(u+.528*s,1.114,0,.052,2.211,.594,eiche,19)
   p.box(u,.398,0,1.049,.796,.566,esche,19)
   p.box(u,.661,-.294,.281,.057,.03,schwarz)
   for(let k=0;k<4;k++){
     const y=.824+k*.449
     p.box(u,y,0,1.044,.066,.609,eiche,19)
     if(k===3)continue
     if(k===2&&i%3===0){kraut(p,u,y+.035,0,1);continue}
     for(let j=0;j<9-(k+i)%4;j++){
       const xx=u-.444+j*.105
       p.box(xx,y+.202,-.07,.093,.334,.324,[graugruen,oliv,bordeaux,schiefer][(k+Math.floor(j/4)+i)%4])
       p.box(xx,y+.235,-.239,.063,.173,.021,papier)
     }
   }
 }
}
function besprechung(r){
 kornbild(r,-13.927,6.314,q,'BIOFARM',oliv)
 kornbild(r,-13.927,8.293,q,'HUTTWIL',erde)
 trennwand(r,-6.412,2.331,q,3.82)
 trennwand(r,-6.412,10.282,q,6.393)
 r.sign('SITZUNG',-6.328,2.541,3.249,1.366,.265,creme,tanne,q)
 const p=platz(r,-10.224,7.282,q)
 p.block(5.725,3.033)
 p.box(0,.751,0,5.711,.09,1.623,esche,19)
 for(const s of beide){
   p.box(s*2.016,.374,0,.117,.747,1.317,kohle)
   for(let k=0;k<5;k++){
     const u=(k-2)*1.138
     stuhl(p,u,s*1.172,s,k%3?salbei:graugruen)
     p.box(u,.811,s*.533,.298,.031,.358,papier)
     p.cyl(u+.346,.836,s*.519,.085,.081,.085,creme)
   }
 }
 kraut(p,0,.796,0,3)
 for(const s of beide)glasware(p,s*1.47,.796,0,3)
 r.box(-10.325,1.648,13.409,4.907,2.079,.137,kohle)
 r.box(-10.325,1.648,13.328,4.747,1.919,.027,0xd4d8cb)
 r.sign('Ernteplanung',-11.145,2.258,13.281,2.509,.333,creme,tanne)
 for(let j=0;j<10;j++){
   const h=.262+.119*((j*7+3)%8)
   r.box(-12.156+.403*j,.836+h/2,13.295,.226,h,.038,j%2?oliv:salbei)
 }
}
function buero(r){
 besprechung(r)
 arbeitsplatz(r,-2.903,3.879,0,0)
 arbeitsplatz(r,2.653,3.879,0,1)
 arbeitsplatz(r,7.883,3.879,0,0)
 arbeitsplatz(r,-2.746,9.251,0,1)
 arbeitsplatz(r,2.574,9.251,0,0)
 schrank(r,-2.919,13.126,0,5)
 schrank(r,4.859,13.126,0,5)
 const p=platz(r,9.67,9.664,-q)
 p.block(1.385,1.157)
 p.box(0,.462,0,1.307,.924,1.081,stahl,6)
 p.box(0,.96,.307,1.282,.153,.489,kohle)
 p.box(0,1.122,.068,1.261,.172,.804,zink)
 p.box(0,1.057,-.391,.444,.212,.192,schwarz)
 p.box(0,1.097,-.486,.321,.123,.026,glas)
 for(let i=0;i<3;i++)p.box(0,.196+.196*i,-.546,.614,.054,.047,kohle)
}
function spuele(p,u,y,d){
 p.box(u,y+.018,d,1.254,.033,.624,stahl)
 p.box(u-.201,y+.035,d-.02,.724,.02,.498,schiefer)
 for(let j=0;j<6;j++)p.box(u+.257+j*.055,y+.043,d,.022,.021,.463,zink)
 p.cyl(u-.218,y+.218,d+.254,.049,.412,.049,schiefer)
 p.stange(u-.218,y+.423,d+.254,u-.218,y+.423,d-.021,.05,schiefer)
 p.cyl(u-.218,y+.379,d-.021,.05,.116,.05,schiefer)
}
function herd(p,u,y,d){
 p.box(u,y+.018,d,1.187,.038,.776,kohle)
 for(const s of beide)for(const z of beide)
   p.ring(u+.278*s,y+.039,d+.181*z,.317,.317,.156,stahl,0,0,q)
 p.cyl(u-.278,y+.191,d-.181,.342,.303,.342,stahl)
 p.cyl(u-.278,y+.344,d-.181,.367,.044,.367,zink)
 p.cyl(u-.278,y+.373,d-.181,.09,.076,.09,kohle)
 for(const s of beide)p.box(u-.278+.204*s,y+.263,d-.181,.164,.059,.098,kohle)
}
function rueckwand(r,x,n){
 const p=platz(r,x,12.981)
 p.block(n*1.018,.965)
 p.box(0,1.481,.431,n*1.018,2.961,.092,kohle)
 p.box(0,.51,0,n*1.018,.826,.883,esche,19)
 p.box(0,.946,0,n*1.018,.059,.932,papier)
 for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*1.018
   if(i===1||i===2||i===n-1){
     p.box(u,1.298,0,.997,2.474,.952,kiefer,19)
     if(i===2){
       p.box(u,1.269,-.479,.847,.783,.058,schwarz)
       p.box(u,1.212,-.511,.702,.506,.031,schiefer)
       p.box(u,1.48,-.556,.743,.065,.088,stahl)
       for(const s of beide)p.cyl(u+.293*s,1.579,-.53,.073,.064,.073,stahl,0,0,q)
     }else p.box(u-.37,1.18,-.52,.047,.428,.087,schiefer)
   }else{
     for(let k=0;k<3;k++){
       p.box(u,.207+k*.276,-.441,.988,.257,.047,kiefer,19)
       p.box(u,.302+k*.276,-.477,.4,.031,.031,nuss)
     }
     for(let k=0;k<2;k++){
       p.box(u,1.67+k*.38,.129,1.018,.042,.438,schiefer)
       for(let j=0;j<5;j++)glasware(p,u-.372+.184*j,1.693+k*.38,.133,i+j+k)
     }
     if(i===3)kraut(p,u,.976,0,2)
     if(i===5)spuele(p,u-.291,.976,0)
   }
 }
}
function tafel(r,x,d,n,kurs=false){
 const p=platz(r,x,d)
 p.block(n*1.011+.317,kurs?1.967:2.561)
 p.box(0,.771,kurs?.31:0,n*1.011+.304,.068,kurs?1.169:1.281,kiefer,19)
 for(const s of beide)for(const z of beide)
   p.box((n*.504-.126)*s,.368,(kurs?.31:0)+.426*z,.076,.736,.076,nuss,19)
 for(let k=0;k<n;k++){
   const u=(k+.5-.5*n)*1.011
   stuhl(p,u,kurs?-.613:-.946,-1,k%2?salbei:oliv)
   if(kurs){
     p.box(u,.819,.259,.308,.023,.379,papier,0,-.116)
     p.box(u+.219,.824,.231,.023,.028,.203,kohle,0,-.131)
     glasware(p,u-.263,.805,.647,k)
   }else{
     stuhl(p,u,.946,1,k%3?salbei:oliv)
     if(k===1)blume(p,u,.805,0,1)
     else if(k===2)glasware(p,u,.805,.117,3)
     if(k%2){
       p.cyl(u-.145,.861,-.329,.089,.112,.089,creme)
       p.cyl(u-.145,.919,-.329,.075,.013,.075,erde)
       p.ring(u-.104,.867,-.329,.076,.087,.072,creme)
     }
   }
 }
}
function haenger(r,x,d,n){
 for(let j=0;j<n;j++){
   const u=x+1.753*(j+.5-n/2)
   r.cyl(u,2.705,d,.021,.69,.021,schwarz)
   r.cyl(u,2.328,d,.312,.079,.312,kohle)
   r.cyl(u,2.288,d,.28,.033,.28,licht,12)
 }
}
function schaukueche(r){
 kornbild(r,-13.927,3.48,q,'ROGGEN',erde)
 kornbild(r,-13.927,6.113,q,'DINKEL',graugruen)
 kornbild(r,-13.927,8.746,q,'HAFER',oliv)
 rueckwand(r,4.845,8)
 tafel(r,-9.958,3.027,4,true)
 tafel(r,-9.958,6.294,4,true)
 tafel(r,-4.162,3.027,3,true)
 tafel(r,-4.162,6.294,3,true)
 // Schautisch mit Kochfeld vor den Sitzreihen.
 const p=platz(r,-7.467,9.873)
 p.block(7.812,1.624)
 p.box(0,.417,0,7.684,.834,1.547,graugruen)
 p.box(0,.879,0,7.808,.089,1.618,papier)
 spuele(p,1.981,.925,0)
 herd(p,-1.214,.925,0)
 p.schild('Vom Korn zum Brot',0,.472,-.786,3.474,.484,creme,tanne)
 for(let j=0;j<8;j++)beutel(p,-3.613+j*.187,.924,-.272,j)
 for(const s of beide)kraut(p,3.388*s,.924,.166,2)
 r.box(-7.43,1.889,13.412,6.69,2.103,.145,schiefer)
 r.box(-7.43,1.889,13.341,6.534,1.969,.031,0x3b564a)
 r.sign('Roggen    Dinkel    Hafer',-7.43,2.47,13.278,4.839,.387,papier,tanne)
 for(let i=0;i<3;i++){
   const x=-9.141+1.694*i
   for(let j=0;j<5;j++)r.box(x-.254+j%2*.105,2.04-j*.153,13.314,.843-.114*(j%2),.018,.013,papier)
 }
 for(const d of [3.957,8.644]){
   const k=platz(r,4.634,d)
   k.block(6.373,1.741)
   k.box(0,.461,0,6.256,.871,1.591,esche,19)
   k.box(0,.94,0,6.369,.088,1.734,creme)
   for(const s of beide){
     for(let j=0;j<6;j++){
       k.box(-2.59+j*1.035,.492,s*.798,.997,.816,.038,kiefer,19)
       k.box(-2.59+j*1.035,.826,s*.835,.387,.045,.055,schiefer)
     }
     if(d>5)herd(k,1.714*s,.984,.021)
     else{
       spuele(k,1.671*s,.984,.221)
       k.box(2.667*s,1.01,-.348,.614,.052,.611,eiche,19)
       for(let j=0;j<4;j++)k.ell(2.667*s,1.117,-.541+j*.118,.374,.157,.144,0xbf813d)
     }
   }
   for(let j=0;j<3;j++)beutel(k,-.238+j*.223,.984,.176,j)
   haenger(r,4.69,d,3)
 }
}
function cafeteria(r){
 kornbild(r,-13.927,8.523,q,'ERNTE',erde)
 kornbild(r,-13.927,10.631,q,'SAAT',tanne)
 rueckwand(r,-5.422,11)
 const p=platz(r,-5.716,8.569)
 p.block(8.388,1.548)
 p.box(0,.476,0,8.218,.953,1.482,kohle)
 p.box(0,.978,0,8.378,.066,1.542,esche,19)
 p.box(0,.94,-.746,8.36,.048,.023,kiefer)
 p.schild('biofarm',1.758,.561,-.758,2.088,.421,creme,erde)
 spuele(p,-2.893,1.012,.029)
 // Buffet, Kaffeemaschine mit zwei Ausläufen, Sirup und Most.
 p.box(-1.721,1.279,.091,.678,.534,.652,stahl)
 p.box(-1.721,1.246,-.251,.601,.372,.061,kohle)
 p.box(-1.721,1.466,-.282,.643,.166,.137,schiefer)
 for(const s of beide){
   p.cyl(-1.721+.137*s,1.369,-.316,.054,.122,.054,zink)
   p.cyl(-1.721+.137*s,1.105,-.321,.135,.164,.135,creme)
 }
 for(let k=0;k<3;k++){
   const u=1.177+k*.962
   p.box(u,1.044,-.269,.87,.052,.604,nuss,19)
   for(let j=0;j<4;j++)for(let z=0;z<2;z++){
     p.ell(u-.304+j*.202,1.142,-.389+z*.256,.201,.133,.251,k===1?nuss:0xd49b53)
     p.box(u-.304+j*.202,1.202,-.389+z*.256,.029,.017,.137,esche,0,.488)
   }
 }
 for(let j=0;j<16;j++){
   const u=-.902+.222*j
   p.cyl(u,1.171,.266,.147,.317,.147,j%4?0x463c2c:0xb58442)
   p.cyl(u,1.372,.266,.069,.169,.069,j%4?0x463c2c:0xb58442)
   p.cyl(u,1.159,.266,.151,.143,.151,j%3?creme:salbei)
   p.cyl(u,1.458,.266,.075,.065,.075,j%4?bordeaux:gelb)
 }
 blume(p,3.802,1.014,0,4)
 haenger(r,-5.747,8.569,5)
 for(const x of [-10.777,-5.727,-.655,4.606])tafel(r,x,3.479,3)
 for(const x of [2.664,7.127])for(const d of [7.678,11.354])tafel(r,x,d,3)
 const bar=platz(r,-7.704,.959)
 bar.block(10.793,.837)
 bar.box(0,.885,0,10.787,.081,.814,esche,19)
 for(let k=0;k<6;k++){
   const u=(k-2.5)*1.921
   bar.box(u,.434,0,.089,.868,.677,eiche,19)
   if(k%2)kraut(bar,u,.925,.022,k)
   else for(let j=0;j<3;j++)glasware(bar,u-.223+j*.178,.926,.027,3*j)
 }
 r.sign('KAFISTUBE',-12.786,2.272,13.416,2.123,.386,creme,erde)
}
export function bioOben(r){
 holzdecke(r)
 if(r.nr===1)buero(r)
 else if(r.nr===2)schaukueche(r)
 else cafeteria(r)
}
