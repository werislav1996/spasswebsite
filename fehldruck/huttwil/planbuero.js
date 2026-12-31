// A. Lanz AG, Friedhofweg 40. Nach der Modernisierung von 2016
// mit abgehängter Gipsdecke, Akustiktrennwänden, Teppich und Stehleuchten.
// https://www.lanz-metallbau.ch/ueber-uns/geschichte
// Werkstattmuster und Raumaufteilung sind ein eigener Spielentwurf.
const blau=0x1c4683,stahl=0x8e9ba1,alu=0xb9c6c8,hell=0xfff9eb,licht=0xfffce0,
 glas=0x94bfc5,nacht=0x25303a,holz=0xc28c54,eiche=0xd9b47b,grau=0x58626b,
 grauhell=0xd8d9d2,gruen=0x5a7544,orange=0xd67e32,rot=0xad3433,himmel=0xc8dfdb,
 pi=Math.PI,quer=pi/2,beide=[-1,1]

function achse(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a),X=(u,v)=>x+c*u-s*v,D=(u,v)=>d+s*u+c*v
 const ort=art=>(u,y,v,w,h,t,f,m=0,k=0,rx=0,rz=0)=>
   r[art](X(u,v),y,D(u,v),w,h,t,f,m,a+k,rx,rz)
 const block=(u,v,w,t)=>r.block(X(u,v),D(u,v),w,t,a)
 const schild=(text,u,y,v,w,h,f=hell,b=blau)=>r.sign(text,X(u,v),y,D(u,v),w,h,f,b,a)
 const draht=(u,y,v,U,Y,V,b,f)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),b,f)
 return {box:ort('box'),cyl:ort('cyl'),ell:ort('ell'),draht,schild,block}
}
function fenster(r){
 // Die zehn Achsen entsprechen metalworks() in friedhofweg.js.
 // Die drei mittleren Felder sind vom geschlossenen Werbeträger besetzt.
 for(let i=0;i<10;i++){
   if(i>=6&&i<=8)continue
   const x=1.174+i*2.469-18.62,f=achse(r,x,.326,pi)
   f.box(0,1.643,-.058,2.411,1.761,.112,blau)
   f.box(0,1.651,-.127,2.286,1.624,.044,himmel,12)
   f.box(0,1.112,-.16,2.26,.501,.036,0xabbfa5)
   for(let j=-2;j<=2;j++){
     const u=j*.421,h=.262+.061*((i+j+4)%4)
     f.ell(u,.932+.42*h,-.183,.317,h,.026,j%2?0x74855c:0x81966e)
   }
   f.box(0,1.649,-.214,2.297,1.582,.037,glas,8)
   for(const s of [-1,0,1])f.box(1.139*s,1.643,-.252,.068,1.648,.074,alu)
   for(const y of [.827,2.452])f.box(0,y,-.268,2.374,.076,.097,stahl)
   if(i%3!==1)for(let k=0;k<6;k++)f.box(0,2.383-k*.148,-.303,2.217,.059,.099,alu,6,0,.482)
   f.box(0,.763,-.184,2.429,.075,.369,grauhell)
   f.box(0,.396,-.101,2.081,.443,.173,hell)
   for(let j=-11;j<=11;j++)f.box(j*.087,.392,-.196,.022,.395,.017,grauhell)
 }
}
function lichtband(r,x,d,w){
 r.box(x,r.h-.155,d,w,.251,.314,grauhell)
 r.box(x,r.h-.293,d,w-.114,.037,.222,licht,12)
}
function zimmerwand(r,x,d,w,a=0){
 const f=achse(r,x,d,a),n=Math.ceil(w/1.404)
 f.block(0,0,w,.14)
 f.box(0,r.h-.313,0,w,.623,.139,hell)
 f.box(0,.427,0,w,.854,.128,grauhell)
 f.box(0,1.749,0,w,1.871,.043,glas,8)
 for(let i=0;i<=n;i++)f.box((w-.061)*(i/n-.5),1.344,0,.063,2.689,.147,nacht)
 for(const y of [.123,.823,2.649])f.box(0,y,0,w,.075,.151,nacht)
 for(const y of [1.272,1.346])f.box(0,y,0,w,.029,.078,blau)
}
function pflanze(f,u,y,v,k){
 f.cyl(u,y+k*.17,v,.391*k,.336*k,.391*k,grauhell)
 f.cyl(u,y+k*.343,v,.391*k,.048*k,.391*k,stahl)
 for(let i=0;i<9;i++){
   const a=i*2.394
   f.ell(u+k*Math.cos(a)*.124,y+k*.604,v+k*Math.sin(a)*.124,.167*k,k*(.49+.201*(i%3)),k*.037,i%3?gruen:0x778944,0,a,.324+.13*(i%3))
 }
}
function drehsitz(f,u,v,s,c){
 f.cyl(u,.264,v,.074,.407,.074,stahl)
 for(let i=0;i<5;i++){
   const a=2*pi*i/5,x=u+.311*Math.cos(a),z=v+.311*Math.sin(a)
   f.draht(u,.117,v,x,.088,z,.041,nacht)
   f.ell(x,.059,z,.094,.118,.074,nacht)
 }
 f.box(u,.47,v,.52,.117,.518,c)
 f.box(u,.619,v+.228*s,.212,.312,.048,stahl)
 f.box(u,.89,v+.254*s,.503,.524,.099,c,0,0,.134*s)
 for(const i of beide){
   f.box(u+i*.274,.582,v,.047,.226,.141,nacht)
   f.box(u+i*.274,.679,v,.064,.043,.329,nacht)
 }
}
function plattentisch(f,w,t){
 f.box(0,.763,0,w,.068,t,hell)
 for(const s of beide){
   const x=s*(w*.5-.159)
   f.box(x,.393,0,.104,.716,.293,stahl)
   f.box(x,.066,0,.117,.114,t-.119,nacht)
 }
 f.box(0,.624,0,w-.173,.146,.157,alu)
}
function monitor(f,x,d,i){
 f.box(x,.819,d,.308,.046,.226,nacht)
 f.box(x,1.039,d+.024,.077,.428,.066,grau)
 f.box(x,1.231,d,.668,.427,.069,nacht)
 f.box(x,1.231,d-.042,.621,.383,.018,0x213648)
 f.box(x,1.387,d-.057,.601,.041,.017,blau)
 for(let k=0;k<4;k++)f.box(x-.232,1.304-.061*k,d-.063,.111-.014*k,.019,.014,k===1?orange:stahl)
 // Ansicht, Querschnitt und eine axonometrische Treppenskizze.
 if(i%2){
   for(let j=0;j<6;j++){
     const u=x-.106+j*.057,y=1.089+j*.038
     f.box(u,y,d-.068,.061,.012,.014,hell)
     f.box(u+.029,y+.018,d-.068,.009,.041,.011,himmel)
   }
   f.draht(x-.128,1.174,d-.07,x+.159,1.354,d-.07,.012,orange)
 }else{
   for(const u of [-.102,.071,.232])f.box(x+u,1.222,d-.068,.015,.223,.011,himmel)
   for(const y of [1.116,1.256,1.327])f.box(x+.063,y,d-.066,.342,.014,.016,hell)
   f.draht(x-.094,1.123,d-.076,x+.062,1.25,d-.076,.011,orange)
   f.draht(x+.074,1.253,d-.076,x+.222,1.129,d-.076,.011,orange)
 }
}
function rechner(r,x,d,a,j){
 const f=achse(r,x,d,a)
 f.block(0,-.334,2.056,1.797)
 plattentisch(f,2.043,1.082)
 for(const s of beide)monitor(f,s*.353,.132,j+(s===1?1:0))
 f.box(0,.819,-.298,.461,.035,.159,nacht)
 for(let i=-2;i<=2;i++)f.box(i*.086,.841,-.292,.069,.009,.113,grau)
 f.ell(.396,.837,-.284,.081,.064,.139,nacht)
 f.box(-.699,.811,-.231,.291,.019,.347,j%2?blau:orange,0,.144)
 f.box(-.698,.823,-.232,.253,.012,.329,hell,0,.157)
 f.cyl(.771,.876,-.314,.099,.153,.099,hell)
 f.cyl(.771,.954,-.314,.086,.009,.086,0x654026)
 drehsitz(f,-.027,-.833,-1,j%2?blau:nacht)
 // Stehleuchte mit Fühler an der Unterseite des Lichtkopfs.
 f.box(-.964,.028,.363,.103,.048,.277,stahl)
 f.cyl(-.964,1.084,.363,.044,2.144,.044,grau)
 f.box(-.594,2.193,.363,.831,.085,.356,grau)
 f.box(-.556,2.147,.363,.673,.036,.291,licht,12)
 f.ell(-.231,2.132,.363,.043,.069,.043,nacht)
}
function zeichnung(f,u,y,v){
 f.box(u,y,v,1.417,.016,.916,hell)
 f.box(u,y+.011,v+.381,1.302,.012,.021,blau)
 f.box(u+.494,y+.012,v-.348,.376,.013,.143,stahl)
 for(let i=-3;i<=3;i++){
   f.box(u+i*.168,y+.018,v+.056,.013,.011,.428,grau)
   if(i<3)f.box(u+(i+.5)*.168,y+.023,v+.054,.017,.009,.443,stahl,0,i%2?-.336:.336)
 }
 for(const s of beide)f.box(u,y+.023,v+.047+s*.219,1.038,.012,.018,nacht)
}
function planstand(r,x,d){
 const f=achse(r,x,d)
 f.block(0,0,2.874,1.224)
 f.box(0,.509,0,2.738,.978,1.153,grauhell)
 f.box(0,1.019,0,2.879,.073,1.224,eiche,19)
 for(let j=0;j<7;j++){
   f.box(0,.121+.123*j,-.574,2.721,.102,.054,j===6?blau:alu)
   for(const s of beide)f.box(s*.751,.121+.123*j,-.609,.289,.035,.037,grau)
 }
 zeichnung(f,-.558,1.066,0)
 for(let j=0;j<5;j++){
   const u=.528+j*.167
   f.cyl(u,1.136,.093,.128,.839,.128,j%2?hell:grauhell,0,0,quer)
   f.cyl(u,1.136,-.328,.086,.013,.086,grau,0,0,quer)
 }
}
function ablage(r,x,d,a,n){
 const f=achse(r,x,d,a),w=n*.936
 f.block(0,-.246,w,.473)
 f.box(0,1.021,-.224,w,2.042,.394,grauhell)
 for(let j=0;j<n;j++){
   const u=.936*(j+.5-n/2)
   f.box(u,.439,-.432,.909,.803,.042,j%2?blau:grauhell)
   f.box(u,.689,-.469,.181,.034,.039,stahl)
   for(let k=0;k<3;k++){
     const h=.852+.376*k
     f.box(u,h,-.372,.892,.05,.178,stahl)
     for(let i=0;i<8;i++){
       const p=u+(i-3.5)*.1
       f.box(p,h+.187,-.402,.082,.301,.119,[blau,nacht,grau,orange,blau,gruen][(k+i+5*j)%6])
       f.box(p,h+.21,-.465,.054,.121,.018,hell)
     }
   }
 }
}

function konferenz(r){
 const f=achse(r,-14.226,11.262)
 f.block(0,0,5.284,3.417)
 plattentisch(f,5.284,1.572)
 zeichnung(f,.386,.808,.016)
 for(const s of beide)for(let i=0;i<4;i++){
   const x=(i-1.5)*1.239
   drehsitz(f,x,s*1.242,s,blau)
   f.cyl(x+.398,.896,s*.579,.079,.196,.079,glas,8)
   f.box(x,.822,s*.597,.304,.042,.238,blau)
 }
 const g=achse(r,-14.217,14.524)
 g.box(0,1.753,-.073,4.577,2.184,.129,nacht)
 g.box(0,1.759,-.15,4.451,2.072,.038,0x233852)
 g.schild('LANZ',-1.196,2.112,-.206,1.559,.412,hell,blau)
 g.schild('METALLBAU',-1.206,1.735,-.207,1.603,.169,hell,blau)
 // Fassadenansicht der konstruierten Pfosten-Riegel-Elemente.
 for(let i=0;i<7;i++){
   const u=-.142+.367*i
   g.box(u,1.729,-.203,.024,1.516,.033,himmel)
   if(i<6)g.draht(u,1.017,-.208,u+.367,1.818,-.208,.022,i===3?orange:stahl)
 }
 for(const h of [1.009,1.826,2.469])g.box(.957,h,-.207,2.227,.026,.036,hell)
 lichtband(r,-14.226,11.232,4.663)
}
function profile(r){
 const f=achse(r,-.134,.348,pi)
 f.box(0,1.592,-.056,7.007,3.144,.102,blau)
 f.schild('LANZ',0,2.532,-.191,4.102,.587,hell,blau)
 f.schild('METALLBAU',0,1.986,-.192,4.022,.314,hell,blau)
 f.block(0,-.589,6.288,.919)
 f.box(0,.508,-.543,6.237,.952,.866,nacht)
 f.box(0,1.001,-.547,6.291,.058,.957,grauhell)
 for(let j=-4;j<=4;j++){
   const u=j*.677,h=.373+.081*Math.abs(j%3),c=[stahl,blau,0x544b45,alu,0x334242][(j+4)>>1]
   // L-, U- und Doppel-T-Profile, Buntmetallmuster und Verglasung.
   f.box(u,1.056,-.535,.461,.043,.613,alu,6)
   f.box(u+(j%3?.194:0),1.079+h/2,-.524,.041,h,.499,c,6)
   f.box(u,1.079,-.526,.386,.034,.531,c,6)
   if(j%3===0)f.box(u,1.08+h,-.527,.402,.034,.511,c)
   else if(j%2){
     f.box(u-.157,1.086+h/2,-.528,.041,h,.508,c,6)
     f.box(u+.019,1.094+h/2,-.464,.309,h,.061,glas,8)
   }
   f.box(u,.816,-.994,.45,.067,.051,[orange,blau,0xb43735,grauhell,gruen][(j+4)%5])
   f.box(u,.743,-.998,.211,.049,.044,grauhell)
 }
}
function treppenmodell(r,x,d){
 const f=achse(r,x,d,-quer)
 f.block(0,0,3.467,1.37)
 f.box(0,.175,0,3.465,.348,1.333,grau)
 f.box(0,.358,0,3.477,.055,1.358,stahl)
 for(const s of beide){
   f.draht(-1.359,.394,s*.382,1.334,1.547,s*.382,.079,nacht)
   f.box(1.307,.956,s*.382,.082,1.156,.084,nacht)
   f.box(1.307,.401,s*.382,.251,.042,.211,alu)
   f.draht(-.486,.387,s*.381,1.307,1.496,s*.381,.047,stahl)
   for(let i=0;i<11;i++){
     const x=-1.36+.271*i,h=.411+.115*i
     if(s>0)f.box(x,h,0,.281,.051,.852,holz,19)
     if(i%2===0)f.box(x,h+.312,s*.411,.026,.632,.034,stahl)
   }
   for(const y of [.665,1.041])f.draht(-1.36,y,s*.411,1.35,y+1.15,s*.411,.039,alu)
 }
 f.schild('TREPPEN',0,.182,-.691,1.465,.193)
}
function kaffee(r){
 // Der ältere Bürobau enthielt auch eine Abwartwohnung. Im Spiel
 // öffnet sich hier eine Küche mit kleinem Aufenthaltsbereich.
 const f=achse(r,3.077,14.53)
 f.block(0,-.411,7.962,.784)
 f.box(0,.473,-.369,7.91,.933,.729,blau)
 f.box(0,.964,-.409,7.968,.074,.78,eiche,19)
 for(let i=-5;i<=5;i++){
   const x=i*.716
   f.box(x,.504,-.742,.695,.806,.046,grauhell)
   f.box(x,.781,-.778,.224,.034,.039,nacht)
   f.box(x,2.137,-.202,.695,.825,.398,i%5?grauhell:blau)
 }
 f.box(0,1.697,-.312,7.672,.034,.095,licht,12)
 f.box(.228,1.02,-.394,.794,.043,.501,stahl)
 f.ell(.228,1.046,-.409,.617,.023,.405,grau)
 f.cyl(.228,1.176,-.148,.034,.349,.034,stahl)
 f.box(.228,1.344,-.273,.038,.043,.288,stahl)
 f.box(-2.448,1.301,-.337,.712,.596,.563,nacht)
 f.box(-2.451,1.346,-.631,.643,.369,.04,stahl)
 f.box(-2.451,1.374,-.656,.328,.127,.039,blau)
 for(let i=0;i<6;i++)f.cyl(-1.727+.164*i,1.071,-.387,.106,.14,.106,hell)
 pflanze(f,3.237,1.012,-.471,.642)
 const g=achse(r,3.214,10.549)
 g.block(0,0,3.316,2.767)
 plattentisch(g,3.317,1.124)
 for(const s of beide)for(let i=-1;i<=1;i++){
   drehsitz(g,i*1.116,s*1.027,s,i===0?gruen:grau)
   g.cyl(i*1.113,.828,s*.33,.231,.036,.231,hell)
 }
 pflanze(g,0,.81,0,.584)
 const giebelfeld=achse(r,7.533,10.579,-quer)
 giebelfeld.box(0,1.735,-.043,3.479,1.723,.081,nacht)
 giebelfeld.box(0,1.735,-.097,3.339,1.569,.047,blau)
 giebelfeld.schild('A. LANZ  AG    /    HUTTWIL',0,1.228,-.143,2.91,.221,hell,blau)
 for(let j=-1;j<=1;j++){
   const u=.984*j
   giebelfeld.draht(u-.477,1.989,-.147,u,2.309,-.147,.021,hell)
   giebelfeld.draht(u+.477,1.989,-.147,u,2.309,-.147,.021,hell)
   for(let i=-2;i<=2;i++)giebelfeld.box(u+i*.229,1.745,-.149,.017,.54,.017,hell)
   for(const h of [1.471,1.821,1.993])giebelfeld.box(u,h,-.149,.951,.02,.017,himmel)
 }
 lichtband(r,3.196,10.577,2.738)
 lichtband(r,3.267,13.145,4.21)
}

export function planbuero(r){
 // Der textile Belag endet an der Treppenkante.
 r.box(-11.89,.008,7.435,13.88,.015,14.25,0x9da8b1)
 r.box(-3.235,.008,3.795,3.43,.015,6.97,0x9da8b1)
 r.box(-3.235,.008,13.8,3.43,.015,1.52,0x9da8b1)
 r.box(3.015,.008,7.435,9.07,.015,14.25,0x9da8b1)
 fenster(r)
 profile(r)
 // Sechs Arbeitsplätze mit Blick auf die sieben verglasten Achsen.
 for(const [j,x] of [-15.738,-11.692,-7.424].entries()){
   rechner(r,x,2.851,pi,2*j)
   rechner(r,x,5.508,0,2*j+1)
   lichtband(r,x,4.148,2.827)
 }
 ablage(r,-18.794,4.332,quer,5)
 zimmerwand(r,-16.403,7.819,4.826)
 zimmerwand(r,-10.867,7.819,2.464)
 zimmerwand(r,-9.641,11.192,6.671,quer)
 konferenz(r)
 planstand(r,-7.252,11.644)
 ablage(r,-7.322,14.524,0,4)
 lichtband(r,-7.318,10.914,3.116)
 treppenmodell(r,6.368,4.459)
 lichtband(r,3.21,4.755,3.4)
 lichtband(r,-1.949,3.218,3.306)
 zimmerwand(r,.024,7.363,2.741)
 zimmerwand(r,5.811,7.363,3.406)
 r.sign('PAUSE',2.733,2.533,7.291,1.444,.266)
 r.box(2.733,2.527,7.391,1.539,.381,.081,blau)
 for(const x of [2.022,3.431])r.wire(x,2.597,7.408,x,r.h,7.408,.029,nacht)
 kaffee(r)
 for(const [x,d] of [[-18.08,1.08],[-13.576,1.182],[-5.73,8.219],[-17.846,13.795],[7,8.348],[4.121,1.364]]){
   r.block(x,d,.582,.581)
   pflanze(achse(r,x,d),0,0,0,1.418)
 }
}
