// Industriestrasse 9. Grüne Werkbank, Büro mit roten Stahlträgern und
// Kommunaltraktor nach Simon Keller / neo1, Einweihung am 6. Mai 2024.
// https://www.neo1.ch/artikel/neuer-werkhof-in-huttwil-eingeweiht
// Aufteilung, Möbel und Fahrzeuge sind eigene Modelle für den Rundgang.
const weiss=0xfffbed,licht=0xfff7cf,hell=0xe3e3d8,putz=0xe6e2d3,grau=0xa7b2b5,
 alu=0xbfc5c3,stahl=0x566269,anthrazit=0x2b353a,gummi=0x1e2126,kohle=0x363b3f,
 rot=0xa72f2a,rost=0x842822,gruen=0x4c7860,blatt=0x377146,gelb=0xf7bf29,
 orange=0xe96520,blau=0x27689c,meer=0x325776,grauglas=0x99b4b7,
 eiche=0x996d43,buche=0xe4ba87,nuss=0x70533b
const seiten=[-1,1],pi=Math.PI,q=pi/2

// Leuchtbalken mit Seilabspannung und Unterzug.
function lampe(r,x,d,b,h){
 const y=r.h-h
 for(const s of seiten)r.box(x+s*b*.39,r.h-h*.5,d,.013,h,.013,stahl)
 r.box(x,y,d,b,.102,.151,stahl)
 r.box(x,y-.058,d,b-.086,.023,.116,licht,12)
}

function zeit(r,x,y,d){
 r.cyl(x,y,d,.236,.061,.236,stahl,0,0,q)
 r.cyl(x,y,d-.03,.216,.021,.216,weiss,0,0,q)
 for(let i=0;i<12;i++){
   const a=i*pi/6
   r.box(x+.081*Math.cos(a),y+.081*Math.sin(a),d-.043,.021,.006,.008,anthrazit,0,0,0,a)
 }
 r.wire(x+.002,y+.004,d-.054,x-.046,y+.049,d-.054,.011,anthrazit)
 r.wire(x,y,d-.054,x+.072,y+.032,d-.054,.007,anthrazit)
 r.cyl(x,y,d-.056,.024,.012,.024,rot,0,0,q)
}

// An der gelblichen Werkzeugwand sitzen Schlüsselsatz, Zangen und Sägen
// in separaten Haltern. Rechts stehen Kleinteileschrank und Kappsäge.
function werkbank(r,x,d){
 const {box,cyl,wire,halo,block}=r
 block(x,d-.498,3.946,.993)
 box(x,.924,d-.461,3.772,.088,.904,eiche,19)
 for(const u of [-1.761,.146,1.77]){
   for(const a of [-.093,-.818])box(x+u,.44,d+a,.084,.88,.084,gruen)
   box(x+u,.142,d-.455,.069,.081,.722,gruen)
 }
 for(let i=0;i<2;i++){
   const a=x-.403+i*1.357
   box(a,.666,d-.443,.981,.462,.73,kohle)
   for(let j=0;j<3;j++){
     box(a,.505+.153*j,d-.821,.977,.145,.033,gruen)
     box(a,.534+.153*j,d-.843,.798,.026,.038,alu)
   }
   box(a,.19,d-.472,.728,.378,.689,grau)
   box(a,.251,d-.816,.252,.054,.033,stahl)
 }
 cyl(x-1.282,.399,d-.651,.431,.797,.431,blau)
 cyl(x-1.282,.788,d-.651,.392,.021,.392,meer)
 box(x,1.746,d-.061,3.706,1.387,.084,buche,19)
 for(const a of [-1.815,1.821])for(const y of [1.121,2.373])
   cyl(x+a,y,d-.105,.031,.014,.031,stahl,0,0,q)
 // Schraubstock am vorderen Rand.
 box(x-1.582,1.033,d-.774,.335,.134,.292,stahl)
 for(const s of seiten){
   box(x-1.58+s*.109,1.115,d-.795,.079,.191,.229,stahl)
   box(x-1.58+s*.098,1.225,d-.795,.099,.045,.231,alu)
 }
 wire(x-1.815,1.064,d-.816,x-1.314,1.064,d-.816,.032,alu)
 wire(x-1.815,.954,d-.915,x-1.815,1.174,d-.717,.017,alu)
 // Griff und Blatt der beiden Sägen.
 for(let i=0;i<2;i++){
   const u=x-1.611+i*.216
   box(u,1.941,d-.131,.075,.667,.027,i?orange:stahl,0,0,0,-.091)
   box(u-.022,1.677,d-.15,.107,.145,.057,i?orange:anthrazit,0,0,0,-.091)
 }
 for(let i=0;i<8;i++){
   const u=x-1.162+.101*i,len=.314-i*.021
   box(u,1.919-len*.5,d-.13,.033,len,.033,alu)
   for(const y of [1.919,1.919-len])halo(u,y,d-.148,.082,.082,.193,stahl)
 }
 box(x-.806,1.909,d-.116,.847,.032,.037,stahl)
 box(x-.827,2.149,d-.129,.694,.052,.068,stahl)
 box(x-.537,2.164,d-.139,.221,.088,.076,meer)
 for(let i=0;i<4;i++){
   const u=x-.207+i*.159
   for(const s of seiten){
     wire(u,1.969,d-.162,u+.046*s,2.061,d-.162,.024,stahl)
     wire(u,1.969,d-.162,u+.051*s,1.789,d-.162,.03,i===2?orange:rot)
   }
 }
 box(x+.039,1.336,d-.131,.641,.034,.082,stahl)
 for(let i=0;i<8;i++){
   const u=x-.177+.066*i
   box(u,1.432,d-.133,.046,.156,.057,i<3?anthrazit:rot)
   box(u,1.245,d-.128,.014,.206,.021,stahl)
 }
 for(let i=0;i<4;i++){
   const u=x-1.594+i*.3,y=1.489-.097*(i%2)
   box(u,y-.131,d-.142,.035,.356,.046,i%2?nuss:rot)
   box(u,y,d-.156,.196,.064,.068,anthrazit)
 }
 for(const u of [.583,.853]){
   for(let j=0;j<4;j++)halo(x+u+j*.012,2.104,d-.17-.018*j,.226,.27+.019*j,.127,u<.6?gummi:alu)
   wire(x+u,2.097,d-.198,x+u+.051,1.564,d-.173,.019,gummi)
 }
 box(x+1.139,1.489,d-.244,.372,1.026,.281,anthrazit)
 for(let i=0;i<3;i++)for(let j=0;j<12;j++){
   box(x+1.025+.114*i,1.041+j*.08,d-.399,.104,.071,.049,stahl)
   box(x+1.025+.114*i,1.041+j*.08,d-.425,.068,.026,.007,hell)
 }
 zeit(r,x+1.59,2.25,d-.174)
 // Kappsäge mit Schutzhaube.
 box(x+1.587,.999,d-.57,.473,.064,.418,rot)
 wire(x+1.558,1.031,d-.393,x+1.512,1.323,d-.55,.071,anthrazit)
 cyl(x+1.57,1.234,d-.574,.313,.027,.313,alu,0,0,q)
 cyl(x+1.57,1.234,d-.604,.069,.039,.069,gummi,0,0,q)
 box(x+1.57,1.367,d-.594,.335,.098,.105,stahl,0,0,0,.12)
 box(x+1.655,1.42,d-.566,.278,.037,.089,rot,0,0,0,.12)
 box(x,2.526,d-.222,3.89,.127,.412,hell)
 box(x,2.451,d-.28,3.52,.028,.188,licht,12)
}

// Die Metallgestelle wechseln von Sichtlagerkästen zu Rohrbunden.
function regal(r,x,d,b,n,art){
 const {box,block,cyl}=r,h=n*.531
 block(x,d,b,.82)
 for(const s of seiten)for(const t of seiten)box(x+s*(b/2-.036),h*.5,d+t*.359,.072,h,.072,gruen)
 for(let i=0;i<n;i++){
   const y=.12+i*.531
   box(x,y,d,b,.079,.795,gruen)
   if(i>=n-2&&art){
     for(let j=0;j<3;j++)cyl(x,y+.154,d-.243+j*.246,.217,b-.177,.217,j===1?stahl:anthrazit,0,0,0,q)
   }else{
     const m=Math.floor(b/.56),w=(b-.158)/m
     for(let j=0;j<m;j++){
       const X=x+(j+.5-m/2)*w
       const farbe=[gelb,grau,blau,0x75888a,rost,gruen,orange][(j+3*i+art)%7]
       const a=.273+.058*((i+j)%3)
       box(X,y+.034+a*.5,d,w-.028,a,.66,farbe)
       box(X,y+.241,d-.329,w*.423,.056,.026,hell)
       box(X,y+a+.021,d,w-.015,.035,.675,farbe)
     }
   }
 }
}

function spind(r,x,d){
 const {box,cyl,block}=r
 for(let i=0;i<7;i++){
   const D=d+i*.555
   block(x,D,.554,.549)
   box(x,1.005,D,.526,1.992,.548,stahl)
   box(x+.27,1.046,D,.049,1.851,.514,i%3?grau:0x7a9599)
   for(let j=0;j<5;j++)box(x+.298,1.764+j*.033,D,.011,.014,.26,stahl)
   box(x+.299,1.589,D,.015,.063,.205,hell)
   box(x+.305,1.07,D+.16,.032,.227,.034,anthrazit)
   if(i%2)continue
   for(const s of seiten){
     cyl(x+.546,.208,D+s*.096,.158,.37,.163,0x3c4b39)
     cyl(x+.546,.392,D+s*.096,.159,.025,.16,orange)
     box(x+.599,.078,D+s*.096,.29,.123,.147,anthrazit)
   }
   block(x+.558,D,.383,.398)
 }
}

// Grüne Kompaktmaschine wie auf dem Gruppenbild vom Vorplatz.
// Die Profilblöcke laufen in zwei gegenläufigen Reihen um jeden Reifen.
function rad(r,x,d,a,b,s){
 const {cyl,box}=r
 cyl(x,a,d,a*1.92,b,a*1.92,gummi,0,0,0,q)
 for(const j of seiten){
   cyl(x+b*.502*j,a,d,a*1.076,.049,a*1.076,gelb,0,0,0,q)
   cyl(x+b*.558*j,a,d,a*.655,.071,a*.655,0xc78e27,0,0,0,q)
 }
 for(let i=0;i<18;i++){
   const f=i*pi/9
   for(const j of seiten){
     const c=f+j*.042
     box(x+j*b*.234,a*(1+.958*Math.cos(c)),d-.958*a*Math.sin(c),b*.572,.093*a,.191*a,kohle,0,j*.35,c)
   }
 }
 for(let i=0;i<7;i++){
   const c=i*2*pi/7
   cyl(x+s*b*.647,a+.219*a*Math.cos(c),d+.219*a*Math.sin(c),.063*a,.041,.063*a,stahl,0,0,0,q)
 }
}

function traktor(r,x,d){
 const {box,ell,cyl,wire,block}=r,c=0x2f8149
 block(x,d-.267,2.209,4.537)
 box(x,.704,d,1.142,.464,3.447,anthrazit)
 for(const D of [d-1.343,d+1.115])cyl(x,D<d?.434:.689,D,.21,1.812,.21,stahl,0,0,0,q)
 box(x,1.156,d-1.066,1.242,.771,1.671,c)
 box(x,1.54,d-1.116,1.162,.163,1.54,c)
 box(x,1.178,d-1.926,1.047,.587,.068,anthrazit)
 for(let i=0;i<7;i++)box(x,.993+i*.072,d-1.968,.592,.031,.039,stahl)
 box(x,.668,d-2.1,.86,.334,.395,stahl)
 for(let j=-3;j<4;j++)box(x+j*.086,.683,d-2.315,.048,.388,.447,anthrazit)
 box(x,1.281,d+.605,1.426,.33,1.774,c)
 box(x,1.494,d+1.031,.632,.163,.585,anthrazit)
 box(x,1.76,d+1.302,.613,.586,.169,anthrazit,0,0,-.128)
 box(x,1.756,d-.135,1.266,.176,.17,anthrazit)
 box(x,1.884,d-.135,.471,.12,.143,stahl)
 wire(x,1.371,d+.023,x,1.927,d+.25,.067,stahl)
 r.halo(x,1.928,d+.251,.393,.393,.31,anthrazit,0,0,1.152)
 // Grüne Kabinenhaube mit seitlichen Arbeitsscheinwerfern.
 box(x,2.708,d+.592,1.649,.194,1.95,c)
 box(x,2.787,d+.629,1.498,.106,1.739,0x408c46)
 for(const s of seiten){
   rad(r,x+.811*s,d+1.115,.685,.49,s)
   rad(r,x+.819*s,d-1.343,.434,.337,s)
   box(x+.844*s,1.455,d+1.119,.541,.118,1.275,c)
   box(x+.843*s,1.557,d+1.666,.282,.111,.08,rot)
   box(x+.431*s,1.31,d-1.979,.209,.172,.065,licht,12)
   box(x+.634*s,1.433,d-1.087,.076,.106,1.302,gelb)
   box(x+.627*s,1.159,d-1.21,.044,.269,1.085,anthrazit)
   for(let j=0;j<11;j++)box(x+.654*s,1.159,d-1.704+j*.096,.029,.223,.026,stahl,0,0,-.194)
   box(x+.651*s,1.424,d-.894,.031,.147,.598,gelb)
   r.sign('WERKHOF',x+.704*s,1.425,d-.889,.536,.104,gruen,gelb,q*s)
   // Stufen, Griff und Schutzblech sind auf der Achsseite verschraubt.
   for(const j of seiten){
     const D=d-.17+j*.211
     wire(x+.733*s,.408,D,x+.733*s,1.17,D,.058,anthrazit,'box')
     wire(x+.733*s,1.17,D,x+.539*s,1.17,D,.058,anthrazit,'box')
   }
   wire(x+.788*s,1.365,d-.169,x+.788*s,1.951,d-.169,.041,anthrazit)
   wire(x+.788*s,1.951,d-.169,x+.696*s,1.951,d-.169,.041,anthrazit)
   wire(x+.788*s,1.365,d-.169,x+.701*s,1.365,d-.169,.041,anthrazit)
   box(x+.727*s,1.66,d+.686,.043,.065,.219,anthrazit)
   box(x+.818*s,.986,d-1.343,.391,.086,.704,c)
   wire(x+.616*s,.676,d-1.144,x+.65*s,.979,d-1.222,.067,stahl)
   wire(x+.914*s,1.421,d+1.55,x+.699*s,1.254,d+1.432,.083,stahl)
   for(let j=0;j<3;j++){
     box(x+.779*s,.46+.252*j,d-.169,.392,.043,.532,stahl)
     for(let k=0;k<4;k++)box(x+(.661+.081*k)*s,.485+.252*j,d-.169,.031,.015,.487,gummi)
   }
   for(const k of seiten){
     const D=d+.614+k*.827
     box(x+.708*s,2.04,D,.084,1.225,.076,anthrazit)
     box(x+.512*s,2.656,D+k*.113,.187,.133,.067,hell)
   }
   box(x+.696*s,2.038,d+.611,.032,1.158,1.541,grauglas,8)
   box(x,2.034,d+.618+s*.828,1.319,1.189,.029,grauglas,8)
   wire(x+.725*s,2.529,d-.156,x+1.031*s,2.574,d-.245,.042,stahl)
   box(x+1.031*s,2.432,d-.251,.172,.267,.075,anthrazit)
 }
 // Scheibenwischer, Blinkleuchte und Auspuff.
 wire(x-.48,2.597,d-.244,x+.253,2.108,d-.244,.025,kohle)
 wire(x+.109,1.841,d-.244,x+.386,2.398,d-.244,.031,anthrazit)
 box(x+.59,2.864,d+1.201,.136,.228,.112,kohle)
 cyl(x+.59,3.019,d+1.201,.179,.196,.179,orange,12)
 cyl(x-.592,1.993,d-.453,.128,1.355,.128,anthrazit)
 cyl(x-.592,2.541,d-.453,.094,.623,.094,stahl)
 r.sign('HUTTWIL',x,1.569,d-1.916,.659,.09,weiss,c)
}

// Holztrommeln mit Bund und Wicklung, abgestützt auf Keilen.
function leitung(r,x,d,a,b,farbe){
 const {box,cyl,block}=r
 block(x,d,b+.14,2*a)
 for(const s of seiten){
   box(x,.072,d+s*a*.696,b+.127,.145,.19,eiche,19)
   cyl(x+s*b*.5,a,d,a*2,.084,a*2,buche,19,0,0,q)
   cyl(x+s*b*.566,a,d,.274,.036,.274,stahl,0,0,0,q)
   cyl(x+s*b*.59,a,d,.144,.039,.144,gummi,0,0,0,q)
   for(let j=0;j<8;j++){
     const t=j*pi*.25
     cyl(x+s*(b*.5+.053),a+.771*a*Math.cos(t),d+.771*a*Math.sin(t),.034,.036,.034,anthrazit,0,0,0,q)
   }
 }
 const n=Math.ceil(b/.06)
 for(let i=1;i<n;i++)cyl(x+(i/n-.5)*b,a,d,1.655*a,b/n-.005,1.655*a,farbe,0,0,0,q)
}

function konus(r,x,d,n){
 const {box,cyl,block}=r
 block(x,d,.396,.396)
 for(let j=0;j<n;j++)box(x,.035+j*.104,d,.392,.066,.392,gummi,0,.13*j)
 for(let i=0;i<16;i++){
   const b=.319-.016*i
   cyl(x,.074+(n-1)*.104+i*.04,d,b,.04,b,i===3||i===4||i===5||i===9||i===10?weiss:orange)
 }
}

// Grün und Gelb wie im Gerätegestell auf den Aufnahmen vom Werkhof.
function rohrlager(r){
 const {box,block,halo,cyl,wire,sign}=r
 regal(r,5.335,11.211,3.61,5,1)
 regal(r,10.158,11.211,4.21,5,2)
 sign('IBH    /    MATERIAL',7.758,2.62,10.68,2.348,.256,weiss,meer)
 for(let i=0;i<3;i++){
   const x=4.681+i*2.385,y=1.05
   block(x,7.92,2.365,.901)
   for(const s of seiten)for(const t of seiten)box(x+s*1.078,.459,7.92+t*.339,.091,.92,.091,gruen)
   box(x,.942,7.92,2.377,.093,.899,eiche,19)
   box(x,1.381,8.283,2.366,.786,.065,gruen)
   box(x,1.807,8.283,2.377,.073,.147,i===1?0x527f81:0x678762)
   for(let j=0;j<6;j++){
     const u=x-.94+j*.365
     box(u,1.131,8.156,.328,.247,.274,j%3?grau:gelb)
     box(u,1.132,8.015,.194,.061,.02,hell)
     box(u,.335,7.912,.325,.629,.638,stahl)
     box(u,.586,7.592,.236,.031,.026,alu)
     if(i===0){
       const b=.162-.013*(j%3)
       cyl(u,y+.079,7.711,b,.132,b,blau)
       cyl(u,y+.152,7.711,b+.036,.036,b+.036,stahl)
       cyl(u,y+.176,7.711,b-.052,.032,b-.052,anthrazit)
     }
     if(i===1){
       wire(u,1.301,8.223,u-.023,1.621,8.223,.048,alu)
       halo(u,1.621,8.179,.108,.108,.254,stahl)
     }
     if(i===2)for(let k=0;k<4;k++)halo(u,1.511,8.184+k*.015,.245,.278,.243,[blau,orange,anthrazit][j%3])
   }
 }
 // Genutete Führungsschiene über der Ausgabe.
 for(const d of [4.381,9.669]){
   box(7.784,2.702,d,9.251,.15,.11,rot)
   for(const s of seiten)box(7.784,2.702+s*.085,d,9.251,.021,.203,rot)
 }
 for(const X of [4.635,7.934,11.226]){
   lampe(r,X,6.022,2.716,.294)
   lampe(r,X,9.46,2.719,.382)
   lampe(r,X,2.124,2.621,.267)
 }
 leitung(r,9.124,2.072,.57,.858,orange)
 leitung(r,10.358,2.201,.718,1.026,gummi)
 leitung(r,11.66,1.882,.464,.823,blau)
 // Rotes Feldtor innen mit Lichtschlitzen und Griff.
 box(5.602,1.396,.31,3.766,2.759,.076,anthrazit)
 box(5.602,1.364,.356,3.575,2.68,.069,rot,6)
 for(let i=0;i<4;i++){
   const u=4.337+i*.857
   box(u,1.709,.411,.773,.495,.065,gummi)
   box(u,1.71,.432,.707,.412,.052,grauglas)
   box(u,1.812,.462,.707,.069,.018,0xc7ddd7)
 }
 box(5.62,.751,.454,.473,.058,.077,anthrazit)
}

function tor(r,x,b){
 const {box}=r
 box(x,2.316,.32,b+.35,4.634,.103,stahl)
 for(let j=0;j<8;j++){
   const y=.304+.57*j
   box(x,y,.424,b,.561,.11,0x929ea1,6)
   if(j===3)for(let i=0;i<5;i++){
     const u=x+(i-2)*b*.189
     box(u,y,.49,b*.159,.416,.096,anthrazit)
     box(u,y,.554,b*.145,.348,.055,0xbacecc)
     box(u,y+.081,.585,b*.145,.054,.023,hell)
   }
 }
 for(const s of seiten){
   const X=x+(b*.5+.065)*s
   box(X,2.367,.563,.079,4.746,.113,anthrazit)
   box(X,4.755,2.986,.12,.094,4.969,anthrazit)
   for(const d of [.853,5.37])box(X,5.236,d,.082,1,.094,stahl)
 }
}

function fahrzeuge(r){
 const {box,block,sign,wire,cyl}=r
 tor(r,16.59,5.498)
 traktor(r,16.628,5.774)
 for(const s of seiten){
   box(16.628+1.546*s,.006,5.559,.091,.013,6.617,gelb)
   box(16.628+1.202*s,.006,8.82,.606,.013,.091,gelb)
   box(16.628+1.202*s,.006,2.299,.606,.013,.091,gelb)
 }
 for(let i=0;i<3;i++){
   const d=1.523+i*4.403
   box(16.553,5.57,d,8.142,.273,.154,rot)
   box(16.553,5.425,d,8.142,.037,.257,rot)
   for(const X of [12.663,20.455]){
     // Die beiden Durchgänge bleiben über die ganze Breite frei.
     if(X<13&&i===1)continue
     box(X,2.702,d,.14,5.431,.231,rot)
     block(X,d,.151,.23)
     wire(X,4.486,d,X+(X<13?1:-1),5.361,d,.133,rot,'box')
   }
 }
 for(const D of [2.564,4.414,7.224,9.449])lampe(r,16.61,D,5.696,.573)
 for(let i=0;i<5;i++){
   const d=2.862+i*1.074
   box(20.591,3.579,d,.089,1.524,1.061,stahl)
   box(20.54,3.579,d,.038,1.414,.956,grauglas)
   box(20.511,4.021,d,.032,.051,1.013,hell)
   box(20.491,2.838,d,.219,.077,1.069,alu)
 }
 // Die Front der Strassenbaken ist rot-weiss, die Rückseiten grau.
 for(let i=0;i<5;i++){
   const x=18.95+.218*i
   block(x,2.501,.219,.483)
   box(x,.088,2.501,.203,.171,.483,gummi)
   box(x,.794,2.501,.201,1.347,.074,grau)
   for(let j=0;j<6;j++)box(x,.274+.212*j,2.456,.2,.213,.036,j%2?rot:weiss)
   cyl(x,1.569,2.5,.198,.14,.198,gelb,0,0,q)
 }
 for(let i=0;i<4;i++)konus(r,19.165+(i%2)*.531,3.456+.598*Math.floor(i/2),i+1)
 // Räumschild in der Halterung. Die Blätter bilden einen leichten Bogen.
 block(15.325,10.744,3.647,1.614)
 for(const s of seiten){
   box(15.32+s*1.051,.146,10.744,.174,.289,1.47,stahl)
   wire(15.32+s*.795,.289,10.236,15.32+s*.378,1.156,11.147,.14,stahl,'box')
 }
 for(let i=-4;i<=4;i++){
   const a=i*.069,x=15.322+i*.388,d=10.277-.0133*i*i
   box(x,.676,d,.409,1.099,.147,orange,0,-a)
   box(x,.208,d-.091,.408,.156,.098,kohle,0,-a)
   box(x,1.235,d,.412,.077,.167,gelb,0,-a)
   for(const h of [.206,.359])cyl(x,h,d-.145,.042,.082,.042,alu,0,0,q)
 }
 regal(r,18.948,11.24,2.94,6,1)
 sign('WERKHOF    HUTTWIL',16.56,4.146,11.634,4.777,.571,weiss,rot)
}

// Gesteckte Wochenübersicht mit Papierstreifen und farbigen Magneten.
function tafel(r,x,d,s){
 const {box,cyl,sign}=r
 const y=1.523
 box(x,y,d,.067,1.176,2.356,stahl)
 box(x+s*.044,y,d,.031,1.102,2.291,hell)
 const titel=s>0?'STRASSENUNTERHALT':'WERKHOF  /  JAHRESZEITEN'
 sign(titel,x+s*.092,y+.424,d,1.899,.159,weiss,s>0?meer:gruen,s*q)
 for(let i=0;i<4;i++){
   const z=d+(i-1.5)*.546
   box(x+s*.075,y-.094,z,.021,.719,.462,weiss)
   box(x+s*.093,y+.144,z,.023,.166,.401,[gruen,gelb,rost,meer][s>0?i:3-i])
   for(let j=0;j<5;j++){
     const b=.321-.057*((j+i)%3)
     box(x+s*.096,y-.056-.063*j,z-s*(.163-b*.5),.017,.017,b,grau)
   }
   cyl(x+s*.109,y+.246,z,.054,.032,.054,i%2?meer:rot,0,0,0,q)
 }
 box(x+s*.061,y-.58,d,.154,.041,2.399,alu)
}

function durchgang(r,x,felder,enden){
 const {box,block}=r
 for(const [a,b] of felder){
   box(x,1.436,(a+b)*.5,.132,2.872,b-a,putz)
   box(x,.129,(a+b)*.5,.181,.258,b-a,stahl)
   block(x,(a+b)*.5,.164,b-a)
 }
 for(const [a,b] of enden){
   box(x,2.595,(a+b)*.5,.152,.55,b-a,putz)
   box(x,2.31,(a+b)*.5,.199,.116,b-a+.124,rot)
   for(const d of [a,b]){
     box(x,1.15,d,.187,2.301,.106,rot)
     block(x,d,.185,.104)
   }
 }
}

export function werkhofraum(r){
 const {box,sign,block}=r
 // Die Eingangstür liegt zwischen Garderobe und Materialannahme.
 durchgang(r,3.246,[[.263,1.89],[4.21,7.802],[9.919,11.788]],[[1.89,4.21],[7.802,9.919]])
 durchgang(r,12.45,[[.266,3.403],[6.506,8.226],[10.342,11.78]],[[3.403,6.506],[8.226,10.342]])
 tafel(r,3.153,5.993,-1)
 sign('IBH   /   MATERIAL',3.107,2.53,3.047,1.754,.241,weiss,meer,-q)
 sign('FAHRZEUGE',12.307,2.539,4.937,1.73,.248,weiss,rot,-q)
 sign('WERKSTATT',-3.637,2.5,6.59,1.848,.251,weiss,rot)
 box(-3.637,2.687,6.669,2.96,.118,.13,rot)
 for(const s of seiten)box(-3.637+.761*s,2.694,6.645,.026,.361,.036,stahl)
 spind(r,-6.254,1.12)
 werkbank(r,-4.216,11.634)
 for(const D of [2.855,5.551,8.872])lampe(r,-4.118,D,3.05,.263)
 for(const D of [2.153,4.784])lampe(r,.165,D,3.437,.264)
 // Glasband am linken Rand der Werkstatt.
 for(const d of [6.198,7.244,8.29,9.336]){
   box(-6.616,1.588,d,.087,1.417,1.042,hell)
   box(-6.561,1.588,d,.032,1.286,.959,grauglas)
   box(-6.525,1.814,d,.04,.042,.989,hell)
   box(-6.588,.868,d,.317,.063,1.044,alu)
 }
 // Das schmale Eckgestell trägt zwei Gerätekoffer, ein Sprechfunkregal
 // und geordnete, von der Werkbank aus erreichbare Normschalen.
 regal(r,-1.935,11.211,.772,5,0)
 for(const y of [1.016,1.699]){
   box(-6.297,y,11.309,.577,.056,.446,buche,19)
   for(const s of seiten)box(-6.297+.189*s,y-.078,11.479,.031,.144,.367,stahl)
 }
 for(const s of seiten){
   box(-6.291+s*.136,1.751,11.278,.114,.052,.132,anthrazit)
   box(-6.291+s*.136,1.813,11.278,.074,.123,.078,gummi)
   box(-6.291+s*.136,1.94,11.278,.016,.131,.021,kohle)
 }
 // Mobile Werkzeugkiste in der schmalen Nische beim Treppenhaus.
 block(2.543,10.891,.956,1.305)
 box(2.543,.487,10.891,.946,.851,1.305,rot)
 for(let i=0;i<5;i++){
   box(2.543,.174+.143*i,10.229,.908,.128,.027,rost)
   box(2.543,.194+.143*i,10.207,.799,.031,.038,alu)
 }
 box(2.543,.935,10.891,.993,.061,1.337,anthrazit)
 rohrlager(r)
 fahrzeuge(r)
}

// Büro. Die vier Fenstergruppen sind von innen unterschiedlich weit
// verschattet. Die Rahmen des Gebäudes stehen bereits im Aussenmodell.
function fenster(r,x,b,n,j){
 const {box}=r
 box(x,1.559,.332,b,1.345,.104,hell)
 const w=(b-.074)/n
 for(let i=0;i<n;i++){
   const u=x+(i+.5-n*.5)*w
   box(u,1.55,.399,w-.057,1.222,.064,grauglas)
   box(u,1.818,.436,w-.066,.604,.021,0xc5dede)
   box(u,1.174,.442,w-.066,.097,.026,0x8da9a7)
   box(u+w*.316,1.468,.478,.033,.179,.063,stahl)
   const m=[5,13,8,11,7][(i+2*j)%5]
   for(let k=0;k<m;k++)box(u,2.132-.061*k,.472,w-.047,.064,.031,0xd6cbbb,0,0,.16)
   box(u,2.133-.061*m,.477,w-.058,.045,.049,hell)
 }
 box(x,.898,.432,b+.058,.077,.313,weiss)
 box(x,.541,.414,b-.23,.526,.206,hell,6)
}

// Hortensien auf der Theke des Quartieramts.
function topf(r,x,y,d){
 const {cyl,wire,ell}=r
 cyl(x,y+.114,d,.303,.228,.303,hell,6)
 cyl(x,y+.229,d,.26,.027,.26,nuss)
 for(let i=0;i<9;i++){
   const a=i*2.39,X=x+.151*Math.sin(a),D=d+.149*Math.cos(a)
   const h=y+.522+(i%4)*.028
   wire(x,y+.19,d,X,h,D,.011,gruen)
   ell(X,y+.396,D,.123,.062,.193,blatt,0,a,.48)
   if(i>4)continue
   for(let j=0;j<8;j++){
     const b=j*2.394,k=j/8
     ell(X+.063*k*Math.sin(b),h+.041*(1-k),D+.072*k*Math.cos(b),.069,.059,.067,
       [0x785699,0x9880b9,0x756caa,0xb1a8d9][(i+j)%4])
   }
 }
}

function tisch(r,x,d,b,t,farbe){
 const {box,block}=r
 block(x,d,b,t)
 for(const s of seiten)for(const a of seiten){
   const u=x+(b/2-.086)*s,D=d+(t/2-.081)*a
   box(u,.37,D,.059,.728,.058,anthrazit)
   box(u,.037,D,.081,.074,.081,stahl)
 }
 box(x,.709,d,b-.048,.053,t-.043,anthrazit)
 box(x,.755,d,b,.045,t,farbe,farbe===buche?19:0)
}

function buerostuhl(r,x,d){
 const {box,block,cyl,wire}=r
 block(x,d,.672,.676)
 cyl(x,.264,d,.101,.402,.101,stahl)
 for(let i=0;i<5;i++){
   const a=i*2*pi/5,X=x+.284*Math.sin(a),D=d+.284*Math.cos(a)
   wire(x,.151,d,X,.089,D,.036,anthrazit)
   cyl(X,.047,D,.069,.092,.069,gummi)
 }
 box(x,.469,d,.503,.114,.52,anthrazit)
 box(x,.779,d+.239,.484,.594,.084,stahl,6,0,-.088)
 for(const s of seiten){
   box(x+s*.275,.534,d,.043,.242,.058,stahl)
   box(x+s*.275,.674,d,.068,.059,.301,anthrazit)
 }
}

function arbeitsplatz(r,x,d,n){
 const {box,block,ell}=r
 tisch(r,x,d,2.127,.952,hell)
 buerostuhl(r,x+.128,d+.848)
 block(x-.799,d,.459,.662)
 box(x-.799,.367,d,.459,.591,.659,hell)
 for(let i=0;i<3;i++){
   box(x-.799,.192+.182*i,d+.331,.462,.163,.03,0xd7d4cc)
   box(x-.799,.216+.182*i,d+.353,.212,.028,.031,stahl)
 }
 box(x,1.018,d-.45,2.078,.574,.055,n%2?0x6c3859:0x424552)
 for(let i=0;i<(n%2?1:2);i++){
   const X=x+.137-.328*(1-(n%2))+.669*i
   box(X,.798,d-.128,.251,.031,.202,anthrazit)
   box(X,.984,d-.168,.058,.316,.066,anthrazit)
   box(X,1.167,d-.135,.617,.387,.061,gummi)
   box(X,1.167,d-.099,.571,.344,.018,0x7e9faa)
   box(X-.139,1.158,d-.083,.259,.303,.019,hell)
   for(let j=0;j<6;j++)box(X-.146,1.28-j*.043,d-.07,.176+j*.007,.015,.013,j===0?meer:grau)
   box(X+.152,1.167,d-.084,.205,.271,.019,0x446074)
   for(let j=0;j<4;j++)box(X+.089+j*.036,1.115+j*.018,d-.065,.025,.068+j*.036,.018,0x78c1ac)
 }
 box(x+.111,.804,d+.224,.471,.043,.152,anthrazit)
 for(let j=0;j<4;j++)box(x+.108,.827,d+.174+j*.033,.418,.01,.021,stahl)
 ell(x+.46,.811,d+.252,.067,.04,.113,kohle)
 for(let i=0;i<n+3;i++)box(x-.818,.789+.024*i,d+.09,.34,.022,.472,i%2?weiss:grau,0,.021*i)
 topf(r,x+.828,.778,d-.115)
}

function schiebetuer(r,x,d){
 const {box,block}=r
 block(x,d,1.576,.524)
 box(x,1.106,d,1.569,2.207,.523,hell)
 for(let j=0;j<2;j++){
   const y=.578+1.062*j
   for(const s of seiten){
     box(x+s*.377,y,d-.272,.739,1.028,.031,0xd9dbd4)
     box(x+s*.061,y+.018,d-.293,.024,.153,.039,stahl)
   }
   for(let i=0;i<18;i++)box(x+(i-8.5)*.079,y,d-.29,.009,.988,.013,0xc5c9c5)
 }
}

function rapport(r){
 const {box,cyl,sign,wire,block}=r,x=7.78,d=4.786
 tisch(r,x,d,5.721,1.433,buche)
 for(const s of seiten)for(let i=0;i<5;i++){
   const u=x+(i-2)*1.081,D=d+s*1.082
   block(u,D,.536,.547)
   box(u,.449,D,.478,.057,.462,meer)
   box(u,.829,D+s*.21,.466,.272,.056,meer,0,0,-.121*s)
   for(const a of seiten){
     box(u+a*.213,.439,D+s*.203,.037,.877,.038,stahl)
     box(u+a*.213,.214,D-s*.198,.037,.428,.038,stahl)
   }
   box(u,.791,d+s*.449,.367,.018,.386,hell,0,i*.022*s)
   for(let j=0;j<5;j++)box(u,.805,d+s*(.512-.036*j),.191+.03*(j%3),.011,.009,j?grau:gruen,0,i*.022*s)
   cyl(u+.307,.853,d+s*.391,.094,.151,.094,weiss)
   cyl(u+.307,.93,d+s*.391,.082,.009,.082,nuss)
 }
 for(const u of [6.191,9.658]){
   cyl(u,.932,d,.113,.304,.113,gruen)
   cyl(u,1.129,d,.049,.093,.049,gruen)
   cyl(u,1.189,d,.057,.028,.057,alu)
 }
 // In der Besprechungsecke hängt eine stilisierte Ortsübersicht.
 box(12.32,1.42,d,.074,1.806,3.43,meer)
 box(12.27,1.42,d,.041,1.682,3.292,hell)
 for(let i=0;i<4;i++){
   const D=d-1.406+i*.791
   box(12.247,1.26+i*.101,D,.021,.504,.401,0xb5c59b,0,0,.122-i*.129)
 }
 for(let i=0;i<10;i++){
   const D=d-1.363+i*.318
   const h=1.403+.234*Math.sin(i*.688)
   wire(12.22,h,D,12.22,1.403+.234*Math.sin((i+1)*.688),D+.318,.05,0x7da2b2,'box')
   wire(12.211,.897,D+.21,12.211,1.945,D-.206,.028,0xb7a792,'box')
   box(12.193,h+.056,D,.06,.086,.083,i%2?rot:meer)
 }
 sign('HUTTWIL',12.16,2.059,d+1.045,.836,.172,weiss,meer,-q)
}

function pause(r){
 const {box,cyl,wire,block,sign}=r
 for(let j=0;j<6;j++){
   const u=5.761+j*.934
   block(u,11.229,.936,.824)
   box(u,.477,11.229,.928,.863,.794,gruen)
   for(const s of seiten){
     box(u+s*.231,.477,10.822,.453,.795,.041,0x627b73)
     box(u+s*.091,.813,10.78,.093,.024,.055,alu)
   }
   if(j>1){
     box(u,1.974,11.472,.922,.732,.502,hell)
     box(u,1.704,11.205,.183,.026,.038,stahl)
   }
 }
 box(8.096,.937,11.211,5.65,.074,.874,buche,19)
 box(6.192,1.257,11.216,.653,.569,.546,anthrazit)
 box(6.192,1.403,10.924,.599,.182,.053,stahl)
 box(6.192,1.398,10.895,.161,.083,.027,0x75b694)
 box(6.192,1.002,10.98,.665,.054,.301,stahl)
 cyl(6.192,1.118,10.913,.103,.17,.103,weiss)
 for(let i=0;i<6;i++){
   const x=6.817+.156*i
   cyl(x,1.027,10.99,.102,.121,.102,i%2?hell:meer)
   r.halo(x+.062,1.04,10.99,.053,.072,.087,i%2?hell:meer)
 }
 box(9.31,.982,11.175,1.051,.024,.577,alu)
 box(9.309,.995,11.177,.785,.015,.474,stahl)
 wire(9.31,.996,11.51,9.31,1.311,11.51,.042,alu)
 wire(9.31,1.311,11.51,9.31,1.311,11.216,.042,alu)
 topf(r,10.53,.985,11.16)
 sign('PAUSE',7.127,1.84,11.551,.888,.242,weiss,gruen)
}

export function hofEtage(r){
 const {box,block,sign}=r
 for(const [j,x] of [-4.563,-.183,5.01,9.89].entries())fenster(r,x,j?3.111:3.723,j?3:5,j)
 for(let i=0;i<7;i++){
   const x=-6.44+i*3.077
   const t=x>-1.49&&x<1.85?6.089:11.44
   box(x,2.531,.286+t*.5,.101,.188,t,rot)
   box(x,2.434,.286+t*.5,.178,.035,t,rot)
   box(x,1.221,.433,.139,2.443,.118,rot)
 }
 for(const d of [2.067,5.553,8.621]){
   lampe(r,-4.067,d,4.434,.318)
   lampe(r,7.48,d,6.279,.318)
 }
 for(const [a,b] of [[.283,2.647],[4.899,8.34],[10.079,11.769]]){
   const m=(a+b)*.5,t=b-a
   block(3.137,m,.147,t)
   box(3.137,.452,m,.141,.899,t,hell)
   box(3.137,1.625,m,.06,1.462,t,grauglas,8)

   for(const y of [.946,2.316])box(3.137,y,m,.153,.079,t,alu)
   for(const D of [a,m,b])box(3.137,1.635,D,.132,1.374,.054,alu)
 }
 box(3.137,2.438,6.026,.131,.384,11.484,hell)
 sign('RAPPORT',3.011,2.345,3.767,1.235,.185,weiss,gruen,-q)
 arbeitsplatz(r,-4.599,1.719,0)
 arbeitsplatz(r,-1.828,1.719,1)
 arbeitsplatz(r,-4.393,5.973,2)
 tafel(r,-6.597,3.944,1)
 // Blaugrüne Akustikfilze dämpfen die lange Seitenwand des Büros.
 for(let i=0;i<5;i++){
   const h=1.016+.16*(i%3)
   box(-6.59,1.389,6.103+i*.661,.08,h,.585,[0x41687b,0x85a09a,0xc5bdaa][i%3],6)
 }
 schiebetuer(r,-5.478,11.357)
 schiebetuer(r,-3.863,11.357)
 zeit(r,-2.586,2.039,11.618)
 // Theke beim Zugang mit Ablagefächern, Ordnern und Hortensien.
 block(1.916,1.395,1.907,.704)
 box(1.916,.598,1.395,1.907,1.196,.702,hell)
 box(1.916,1.212,1.395,2.042,.049,.738,weiss)
 for(let i=0;i<8;i++){
   box(1.337+.081*i,1.404,1.444,.075,.326,.291,i%2?0x6e3f5a:rost)
   box(1.337+.081*i,1.44,1.601,.058,.141,.024,hell)
 }
 topf(r,2.451,1.237,1.307)
 sign('Werkhof    ·    Huttwil',1.913,.839,1.824,1.638,.196,weiss,rot,pi)
 rapport(r)
 pause(r)
}
