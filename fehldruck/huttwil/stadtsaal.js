// Stadthaus an der Marktgasse. Rundbogen, Holztäfer, Luftbild und
// Tischgedecke nach den Ortsaufnahmen von https://stadthaus-daluca.ch/pages/galerie.php
// Die Raumfolge mit offenen Verbindungen ist fürs Spiel entworfen.
const pi=Math.PI,quer=pi/2,beide=[-1,1]
const rahmen=0x392d29,schwarz=0x26242a,granit=0x80796c,messing=0xd2a256,stahl=0xa8b4b3
const eiche=0xba8754,tanne=0x496648,nuss=0x76472f,tabak=0x986c51,gruen=0x425455
const ziegel=0xab4935,creme=0xf5e3c2,weiss=0xfffbf2,rot=0x993630,licht=0xfff2b7

// Beim Blick auf die Vorderseite zeigt u nach rechts, v in die Tiefe.
function ort(r,x,d,a=0){
 const c=Math.cos(a),s=Math.sin(a)
 const X=(u,v)=>x+c*u-s*v,D=(u,v)=>d+s*u+c*v
 const form=f=>(u,y,v,w,h,t,b,m=0,j=0,rx=0,rz=0)=>r[f](X(u,v),y,D(u,v),w,h,t,b,m,a+j,rx,rz)
 const draht=(u,y,v,U,Y,V,b,f,art)=>r.wire(X(u,v),y,D(u,v),X(U,V),Y,D(U,V),b,f,art)
 const schild=(text,u,y,v,w,h,f,b)=>r.sign(text,X(u,v),y,D(u,v),w,h,f,b,a)
 const sperre=(u,v,w,t)=>r.block(X(u,v),D(u,v),w,t,a)
 return {box:form('box'),ell:form('ell'),cyl:form('cyl'),draht,schild,sperre}
}

function bogen(f,u,y,v,b,h,breite,farbe){
 for(let j=0;j<12;j++){
   const a=j*pi/12,t=a+pi/12
   f.draht(u+b*Math.cos(a),y+h*Math.sin(a),v,u+b*Math.cos(t),y+h*Math.sin(t),v,breite,farbe,'box')
 }
}

// Über dem tiefen Fenstersims geht das eiserne Gitter in den Bogen über.
function schluessel(f,y,v,s){
 const blau=0x284b7c
 for(const i of beide){
   const t=v-i*.008
   f.draht(-.28*i*s,y-.288*s,t,.366*i*s,y+.325*s,t,.056*s,weiss,'box')
   f.ell(-.277*i*s,y-.273*s,t-.011,.239*s,.244*s,.035,weiss)
   f.ell(-.277*i*s,y-.273*s,t-.034,.165*s,.167*s,.028,blau)
   for(const x of [.231,.283,.34])f.draht(x*i*s,y+(x-.054)*s,t,(x+.089)*i*s,y+(x-.148)*s,t,.043*s,weiss,'box')
 }
 for(const a of [0,pi/3,-pi/3])f.box(0,y+.272*s,v,.042*s,.207*s,.037,messing,0,0,0,a)
}

// Die farbigen Felder der Rundbogenfenster folgen den Huttwiler
// Burgerwappen. Die Glasmalerei ist in kleine Reliefs übersetzt.
// https://www.huttwil.ch/portrait/burgergemeinde/burger-namenwappen.html/50
function wappenglas(f,i){
 const blau=0x284b7c
 if(i<0){
   f.box(0,2.827,-.212,.674,.646,.048,rahmen)
   f.box(0,2.846,-.241,.592,.512,.04,blau)
   schluessel(f,2.844,-.286,.506)
   f.schild('HUTTWIL',0,2.571,-.286,.512,.089,rahmen,messing)
   return
 }
 const n=i===4?5:4
 f.box(0,2.793,-.191,1.582,.414,.064,rahmen)
 for(let j=0;j<n;j++){
   const k=i*4+j,x=(j-(n-1)/2)*1.56/n,b=[rot,blau,rot,messing,tanne][k%5]
   const c=k%5===3?rot:k%2?messing:weiss
   f.box(x,2.819,-.235,1.478/n,.295,.04,b)
   f.box(x,2.639,-.24,1.429/n,.037,.027,messing)
   if(k%4===0){
     f.box(x,2.811,-.266,.241,.047,.024,c,0,0,0,.444)
     f.ell(x-.076,2.883,-.264,.059,.059,.023,c)
   }else if(k%4===1){
     for(const s of beide)f.box(x,2.813,-.261,.052,.246,.023,c,0,0,0,s*.658)
   }else if(k%4===2){
     f.box(x,2.813,-.266,.171,.126,.033,c)
     for(let a=-1;a<=1;a++)f.box(x+.069*a,2.895,-.268,.033,.066,.03,c)
   }else for(const s of beide)f.ell(x+.057*s,2.819,-.268,.087,.084,.025,c)
 }
}

function arkade(f,i){
 const tuer=i<0
 const {box,ell}=f,y=tuer?.08:.787,h=2.57-y
 box(0,y+h/2,-.043,2.317,h,.067,tuer?rahmen:0xc3dce1)
 ell(0,2.539,-.057,2.274,1.816,.058,0xdcebea)
 if(!tuer){
   box(0,1.007,-.091,2.268,.333,.036,0xafa592)
   for(let i=-1;i<=1;i++){
     box(.716*i,1.256,-.094,.663,.454,.031,i===0?0xbfa481:0xf1d297)
     box(.716*i,1.502,-.101,.696,.096,.029,i===0?0x884f37:0x964234)
   }
   box(0,1.724,-.127,2.229,1.816,.016,0x99b8b8,8)
   box(0,.766,-.128,2.482,.114,.247,0xcea986)
 }else for(const s of beide){
   box(s*.554,1.762,-.09,.934,1.572,.035,0x5e7883)
   box(s*.166,1.134,-.148,.048,.426,.083,messing)
 }
 for(const i of [-1,0,1])box(i*1.121,y+h/2,-.154,.076,h+.05,.078,rahmen)
 for(const j of [2.352,2.572])box(0,j,-.157,2.261,.059,.071,rahmen)
 bogen(f,0,2.563,-.143,1.127,.901,.088,rahmen)
 for(let i=-3;i<=3;i++){
   const h=.91*Math.sqrt(1-(i*.253)**2)
   box(i*.285,2.559+h/2,-.149,.034,h,.044,rahmen)
 }
 box(0,2.873,-.142,2.083,.04,.054,rahmen)
 box(0,3.176,-.142,1.594,.041,.051,rahmen)
 wappenglas(f,i)
}

function fenster(f,y,h,w=.926){
 f.box(0,y+h/2,-.045,w,h,.081,0xb3d5dd)
 f.box(0,y+h*.178,-.094,w,.351*h,.035,0x8fa8a3)
 f.box(-w*.16,y+h*.099,-.117,w*.629,h*.175,.025,0xd6af85)
 f.box(-w*.16,y+h*.194,-.128,w*.671,.097,.03,0xa35036)
 f.box(0,y+h/2,-.152,w,h,.014,0xb5d9dc,8)
 for(const i of [-1,0,1])f.box(i*w*.478,y+h/2,-.171,.054,h+.043,.066,weiss)
 for(const t of [1,.691])f.box(0,y+h*t,-.17,w+.024,.067,.065,weiss)
 f.box(0,y-.023,-.134,w+.157,.088,.266,eiche,19)
}

function pflanze(r,x,d,h=1.43){
 r.block(x,d,.51,.498)
 r.cyl(x,.255,d,.474,.508,.474,0xaa5d45)
 r.cyl(x,.462,d,.524,.108,.524,0xc9744f)
 r.cyl(x,.521,d,.439,.021,.439,rahmen)
 for(let j=0;j<8;j++){
   const a=j*2.4,t=h*(.686+(j%3)*.143),X=x+.267*Math.cos(a),D=d+.267*Math.sin(a)
   r.wire(x,.519,d,X,t,D,.019,tanne)
   r.ell(X,t,D,.184,.519,.093,[tanne,0x6a8b42,0x46664c][j%3],0,-a,.531)
 }
}

function lampe(r,x,d,y){
 r.cyl(x,(r.h+y)/2,d,.023,r.h-y,.023,schwarz)
 r.cyl(x,y+.077,d,.18,.191,.18,messing)
 r.ell(x,y-.145,d,.472,.384,.472,licht,12)
 r.cyl(x,y-.067,d,.481,.044,.481,messing)
}

// Drei Reihen Hausdächer und die Kirchturmuhr ergeben das gerahmte
// Ortsbild. Wie an den Tischen ist die lange Leiste darunter honigfarben.
function ortsbild(f,y,b){
 const {box,ell,draht}=f
 box(0,y,-.07,b,1.797,.096,rahmen,19)
 box(0,y,-.128,b-.133,1.663,.038,0x8eb2bb)
 for(let k=-2;k<=2;k++)ell(k*b*.199,y-.125,-.148,b*.206,.962,.031,k%2?0x82977b:0x6e8677)
 for(let i=-1;i<=1;i++)for(let j=-4;j<=4;j++){
   const x=j*b*.107,t=y-.453+i*.213+.038*((j+6)%3),v=-.197+i*.036
   box(x,t,v,b*.102,.227,.033,(i+j)%2?0xbf9867:0xe5d0aa)
   box(x,t+.145,v-.006,b*.106,.09,.047,(i+j)%3?0x875441:0x693e35)
 }
 box(.312,y-.145,-.283,.316,.959,.071,creme)
 for(const s of beide)draht(.312,y+.688,-.314,.312+.217*s,y+.29,-.314,.091,0x465859,'box')
 ell(.312,y+.126,-.338,.236,.236,.047,gruen)
 draht(.312,y+.206,-.371,.312,y+.125,-.371,.022,messing)
 draht(.372,y+.098,-.371,.312,y+.125,-.371,.022,messing)
}

function stuhl(f,u,v,s,farbe,einfach=false){
 for(const i of beide){
   f.draht(u+i*.207,.036,v+.207*s,u+i*.201,.828,v+.246*s,.037,schwarz)
   f.draht(u+i*.203,.023,v-.207*s,u+i*.201,.445,v-.187*s,.038,schwarz)
 }
 f.box(u,.47,v,.522,.105,.468,farbe)
 f.box(u,.745,v+s*.211,.541,.417,.107,farbe,0,0,s*.111)
 if(!einfach){
   f.box(u,.751,v+s*.165,.024,.37,.026,nuss,0,0,s*.111)
   f.box(u,.744,v+s*.162,.522,.029,.024,nuss)
   f.box(u,.95,v+s*.236,.463,.033,.099,farbe)
 }
}

function decken(f,u,s,weisswein){
 const v=s*.255
 f.box(u,.818,v,.564,.012,.375,0xbc9c79)
 for(const i of beide)f.box(u+.226*i,.836,v,.028,.021,.216,stahl)
 // Zwei gefaltete Serviettenseiten laufen auf eine hohe Spitze zu.
 for(const i of beide)f.box(u+i*.043,.956,v,.028,.277,.151,weiss,0,0,0,i*.337)
 f.cyl(u+.176,.878,s*.118,.018,.098,.018,0xd8eeea)
 f.cyl(u+.176,.835,s*.118,.081,.012,.081,stahl)
 f.ell(u+.176,.968,s*.118,.083,.115,.083,weisswein?0xf7e5ba:0x8d4641)
}

function gedeck(r,x,d,n,i,a=0){
 const f=ort(r,x,d,a),w=n*.777+.223
 f.sperre(0,0,w,2.136)
 f.box(0,.765,0,w,.094,.981,nuss,19)
 for(const s of beide){
   f.cyl(s*w*.285,.373,0,.081,.747,.081,schwarz)
   f.box(s*w*.285,.046,0,.518,.078,.729,schwarz)
   for(let j=0;j<n;j++){
     const u=(j-(n-1)*.5)*.777
     stuhl(f,u,s*(.769+.025*((j+i)%3)),s,tabak)
     decken(f,u,s,i%2)
   }
 }
 f.cyl(0,.935,0,.059,.248,.059,eiche)
 f.ell(0,1.084,0,.093,.093,.093,eiche)
 f.box(.232,.938,0,.214,.233,.042,creme)
 f.box(.232,.873,-.024,.183,.056,.011,rot)
 lampe(r,x,d,2.703)
}

function kies(f){
 f.sperre(0,0,1.67,.321)
 f.box(0,.403,0,1.66,.806,.297,nuss,19)
 for(const s of beide)f.box(0,.813,s*.141,1.67,.085,.029,eiche,19)
 for(let j=0;j<22;j++)f.ell((j%11-5)*.141,.817+.012*(j%3),j<11?-.058:.058,.163,.101,.136,j%3?creme:weiss)
}

function flasche(f,u,y,v,b){
 f.cyl(u,y+.104,v,.095,.208,.095,b)
 f.cyl(u,y+.247,v,.041,.098,.041,b)
 f.cyl(u,y+.295,v,.046,.038,.046,messing)
 f.cyl(u,y+.097,v,.098,.087,.098,creme)
}

function bar(r){
 const f=ort(r,.136,11.472),{box,cyl,ell}=f
 f.sperre(0,0,5.724,.791)
 box(0,.531,0,5.602,1.057,.667,rahmen)
 box(0,1.074,0,5.721,.1,.797,0xd8b77f,19)
 for(let k=-27;k<=27;k++)box(k*.101,.552,-.337,.063,.891,.072,nuss,19)
 f.schild('STADTHAUS',0,.718,-.4,1.484,.233,creme,gruen)
 f.schild('Da Luca',0,.394,-.4,1.096,.336,weiss,gruen)
 for(const s of beide){
   cyl(s*2.516,1.453,.113,.108,.67,.108,messing)
   ell(s*2.516,1.795,.113,.258,.259,.258,licht,12)
 }
 box(1.781,1.248,0,.108,.221,.106,schwarz)
 box(1.781,1.496,0,.512,.314,.088,schwarz,0,0,-.095)
 f.schild('CASSA',1.781,1.513,-.061,.366,.104,creme,rahmen)
 cyl(-1.712,1.382,0,.084,.517,.084,messing)
 f.draht(-2.043,1.648,0,-1.379,1.648,0,.107,messing)
 for(const x of [-1.939,-1.711,-1.487]){
   f.draht(x,1.512,-.117,x,1.64,0,.04,stahl)
   cyl(x,1.761,0,.061,.207,.061,rahmen)
 }
 for(const x of [-1.534,-.536,.462,1.46]){
   f.sperre(x,-.855,.483,.503)
   f.cyl(x,.048,-.855,.481,.091,.481,schwarz)
   f.cyl(x,.39,-.855,.083,.69,.083,stahl)
   f.cyl(x,.746,-.855,.461,.119,.461,tabak)
   f.draht(x-.184,.259,-1.064,x+.184,.259,-1.064,.035,messing)
   f.draht(x,.259,-1.064,x,.259,-.846,.037,messing)
 }
 for(const x of [-1.932,.113,2.144])lampe(r,x,11.456,2.674)
 const g=ort(r,.136,14.213)
 g.sperre(0,0,5.813,.738)
 g.box(0,.516,0,5.788,1.032,.7,eiche,19)
 g.box(0,1.052,0,5.831,.088,.737,granit)
 g.box(0,1.946,.261,5.773,1.742,.176,rahmen,19)
 g.schild('PIZZERIA',0,2.145,.134,1.716,.363,creme,rahmen)
 for(const s of beide){
   for(let i=0;i<3;i++){
     const y=1.349+.486*i
     g.box(s*1.912,y,0,1.739,.078,.338,eiche,19)
     for(let k=0;k<7;k++)flasche(g,s*1.91+(k-3)*.206,y+.041,-.066,[tanne,0x73322c,0xb17b34][(k+i)%3])
   }
   g.box(s*.531,1.412,.076,.963,.627,.189,stahl)
   g.cyl(s*.364,1.307,-.183,.164,.184,.164,weiss)
 }
 g.box(0,1.186,-.107,2.032,.178,.457,schwarz)
 g.box(0,1.647,-.124,2.032,.266,.395,rot)
 for(let k=-4;k<=4;k++)g.cyl(k*.199,1.858,-.057,.136,.158,.136,creme)
}

function ofen(r){
 const f=ort(r,-3.32,20.719)
 f.sperre(0,0,3.376,1.946)
 f.box(0,.586,0,3.3,1.17,1.812,ziegel)
 f.box(0,.581,-.926,2.872,.852,.084,rahmen)
 for(let i=0;i<21;i++){
   const x=(i%7-3)*.368,y=.312+Math.floor(i/7)*.254
   f.cyl(x,y,-.989,.259,.212,.266,nuss,0,0,quer)
   f.cyl(x,y,-1.098,.203,.054,.211,eiche,0,0,quer)
 }
 f.box(0,1.19,0,3.366,.11,1.945,granit)
 f.ell(0,1.414,.126,3.217,2.433,1.677,0xca6c47)
 f.cyl(0,3.108,.398,.572,1.582,.572,schwarz)
 f.box(0,1.612,-.478,2.057,.769,.64,ziegel)
 f.ell(0,1.964,-.566,2.057,.923,.461,ziegel)
 f.ell(0,1.562,-.813,1.711,1.024,.084,rahmen)
 f.box(0,1.394,-.811,1.69,.351,.073,rahmen)
 bogen(f,0,1.515,-.876,.936,.673,.141,0xffc487)
 for(let i=0;i<9;i++){
   f.ell((i-4)*.156,1.291,-.891,.177,.176+.145*(i%3),.087,0xf5792d,12)
   f.ell((i-4)*.156,1.296,-.932,.131,.131+.064*(i%3),.065,licht,12)
 }
 for(const s of beide)f.box(.318*s,2.394,-.416,.042,.049,.484,rahmen)
 f.schild('PIZZA',0,2.395,-.66,.976,.233,creme,nuss)
 const g=ort(r,-3.279,17.226)
 g.sperre(0,0,3.552,1.146)
 g.box(0,.48,0,3.434,.945,1.064,stahl,6)
 g.box(0,.981,0,3.552,.086,1.146,creme)
 for(const s of beide)g.box(s*.849,.51,-.549,1.511,.624,.069,granit)
 for(let i=0;i<5;i++){
   g.cyl(-1.384+i*.174,1.17,.237,.121,.292,.121,i%2?ziegel:gruen)
   g.ell(.019-i*.194,1.082,-.24,.185,.117,.166,0xe6bf84)
 }
 g.cyl(.817,1.053,0,.728,.056,.728,0xd99b47)
 g.cyl(.817,1.085,0,.656,.031,.656,ziegel)
 for(let j=0;j<13;j++)g.ell(.817+.288*Math.sin(j*2.4)*(j%2?.6:1),1.117,.236*Math.cos(j*2.4),
   .09,.038,.093,j%3?weiss:tanne)
 for(const s of beide)g.draht(1.376*s,2.464,0,1.376*s,r.h,0,.024,schwarz)
 g.box(0,2.414,0,3.425,.18,.273,schwarz)
 g.box(0,2.312,0,3.268,.047,.167,licht,12)
 const p=ort(r,.546,19.34,-quer)
 p.sperre(0,0,3.918,.759)
 p.box(0,.502,0,3.918,1,.759,stahl,6)
 for(let i=-1;i<2;i++){
   p.box(i*1.234,1.017,0,1.174,.059,.69,rahmen)
   p.cyl(i*1.234,1.166,0,.478,.258,.478,stahl)
   p.cyl(i*1.234,1.315,0,.5,.054,.5,schwarz)
   p.cyl(i*1.234,1.397,0,.064,.112,.064,stahl)
 }
 p.box(0,2.471,0,3.773,.274,.977,stahl)
 p.box(0,3.246,0,1.737,1.307,.565,granit)
}

function garderobe(r,x,d){
 const f=ort(r,x,d,-quer)
 f.sperre(0,0,3.398,.694)
 f.box(0,.152,0,3.377,.188,.569,rahmen)
 f.box(0,1.952,0,3.398,.087,.681,eiche,19)
 for(const s of beide)f.box(s*1.624,1.013,0,.086,1.927,.681,nuss,19)
 for(let j=-7;j<=7;j++){
   const u=j*.202
   f.box(u,1.094,.18,.172,1.701,.114,eiche,19)
   f.draht(u,1.734,.129,u,1.793,-.118,.026,messing)
 }
 f.schild('GARDEROBE',0,2.194,.137,1.588,.221,creme,gruen)
}

export function stadthaus(r){
 for(const [j,i] of [-2,-1,1,2].entries())arkade(ort(r,i*2.976,.273,pi),j)
 for(let i=0;i<7;i++)arkade(ort(r,r.l+.006,1.822+i*3.072,quer),i>4?-1:i+4)
 for(let i=0;i<3;i++){
   gedeck(r,-5.262,2.484+i*3.421,2,i)
   gedeck(r,5.132,2.494+i*3.567,2,i+1)
 }
 gedeck(r,-2.446,5.56,3,2,quer)
 gedeck(r,2.397,5.54,3,1,quer)
 gedeck(r,-5.246,12.735,2,4)
 for(const x of [-5.248,5.144])kies(ort(r,x,4.205))
 const f=ort(r,r.r-.012,6.931,-quer)
 f.box(0,.937,-.046,12.967,.151,.085,0xd79b52,19)
 f.box(3.527,1.532,-.065,5.284,.913,.083,stahl)
 f.box(3.527,1.532,-.121,5.188,.833,.037,0xa2b8bc)
 f.box(3.527,1.542,-.161,5.113,.785,.013,0xc6e3e1,8)
 ortsbild(ort(r,r.r-.011,9.113,-quer),2.073,5.622)
 pflanze(r,-2.548,9.369)
 pflanze(r,6.611,13.394)
 pflanze(r,-6.533,14.867)
 pflanze(r,1.598,2.053,1.552)
 pflanze(r,-1.596,2.042,1.683)
 bar(r)
 ofen(r)
 garderobe(r,6.831,18.829)
 r.sign('GEMEINDE  ↑',5.886,2.84,21.824,2.443,.275,weiss,gruen)
 for(const d of [13.21,19.234])lampe(r,5.612,d,2.728)
}

function tafel(r,x,d,a,name,zeilen){
 const f=ort(r,x,d,a)
 f.box(0,1.597,-.046,2.449,1.465,.089,nuss,19)
 f.box(0,1.597,-.105,2.365,1.382,.052,gruen)
 f.schild(name,0,2.037,-.155,2.008,.22,creme,gruen)
 for(let i=0;i<zeilen.length;i++){
   const u=(i-1)*.711
   f.box(u,1.428,-.139,.536,.668,.019,i%2?weiss:creme)
   f.schild(zeilen[i],u,1.656,-.163,.47,.074,nuss,i%2?weiss:creme)
   for(let k=0;k<5;k++)f.box(u,1.529-.065*k,-.158,.326+.048*(k%3),.023,.014,granit)
 }
}

function wand(r,x,d,w,a=0){
 const f=ort(r,x,d,a)
 f.sperre(0,0,w,.147)
 f.box(0,r.h/2,0,w,r.h,.142,0xf2e7d1)
 for(const i of beide){
   f.box(i*(w*.5-.046),r.h/2,0,.093,r.h,.188,nuss)
   f.box(0,.128,.076*i,w,.242,.055,eiche,19)
 }
}

function durchgang(r,x,d,w,name){
 r.box(x,(r.h+2.26)/2,d,w+.027,r.h-2.26,.143,creme)
 r.box(x,2.294,d,w+.042,.132,.19,nuss)
 r.sign(name,x,2.539,d+.112,w*.813,.194,creme,gruen,pi)
}

function buero(r,x,d,a,c){
 const f=ort(r,x,d,a)
 f.sperre(0,.435,2.749,1.91)
 f.box(0,.747,0,2.738,.075,1.017,c,19)
 for(const s of beide)f.box(s*1.216,.352,0,.101,.704,.94,stahl)
 f.box(-.833,.352,0,.543,.663,.844,granit)
 for(let j=0;j<3;j++)f.box(-.833,.142+j*.209,.426,.504,.188,.043,stahl)
 stuhl(f,.134,1.074,1,gruen,true)
 for(const s of beide){
   const u=.185+s*.343
   f.box(u,.803,-.154,.281,.037,.209,schwarz)
   f.box(u,.993,-.154,.081,.365,.075,schwarz)
   f.box(u,1.204,-.154,.631,.411,.051,schwarz)
   f.box(u,1.204,-.121,.567,.341,.021,s<0?0x669297:0x52617a)
 }
 f.box(.16,.812,.222,.494,.033,.167,rahmen)
 f.ell(.557,.813,.187,.082,.043,.107,schwarz)
 for(let j=0;j<4;j++)f.box(-.923,.81+.056*j,-.202,.313,.05,.432,[gruen,creme,eiche,weiss][j],0,j*.033)
 f.cyl(.914,.872,.181,.148,.174,.148,rot)
 f.cyl(.914,.961,.181,.125,.009,.125,rahmen)
}

function ordner(r,x,d,a,n){
 const f=ort(r,x,d,a),w=n*.162+.166
 f.sperre(0,0,w,.586)
 f.box(0,1.108,.206,w,2.216,.143,eiche,19)
 for(const s of beide)f.box(s*(w/2-.042),1.108,0,.09,2.216,.574,nuss,19)
 f.box(0,.433,0,w-.171,.799,.519,eiche,19)
 for(const s of beide)f.box(s*.132,.554,-.281,.141,.037,.042,messing)
 for(let j=0;j<4;j++){
   const y=.834+j*.442
   f.box(0,y,0,w,.061,.583,nuss,19)
   if(j===3)break
   for(let k=0;k<n;k++){
     const u=(k-n/2+.541)*.161,typ=(j+Math.floor(k*.427))%5
     f.box(u,y+.212,-.057,.154,.362,.367,[rot,gruen,schwarz,tanne,0x845b47][typ])
     f.box(u,y+.283,-.249,.117,.153,.019,creme)
     f.ell(u,y+.111,-.249,.066,.066,.024,granit)
   }
 }
}

function bank(r,x,d){
 const f=ort(r,x,d,-quer)
 f.sperre(0,0,2.883,.662)
 f.box(0,.318,.182,2.829,.621,.254,nuss,19)
 for(const s of beide)f.box(s*1.211,.245,0,.108,.49,.624,nuss)
 for(let j=-2;j<=2;j++){
   f.box(.566*j,.456,-.061,.543,.103,.544,gruen)
   f.box(.566*j,.758,.211,.546,.484,.098,gruen,0,0,.106)
 }
}

function bueroleuchte(r,x,d){
 r.box(x,r.h-.083,d,2.854,.158,.366,granit)
 r.box(x,r.h-.176,d,2.732,.04,.292,licht,12)
}

// Die Marktgasse 2 ist zugleich die Adresse der Gemeindeverwaltung.
// Empfang, Warten, Büros und das Regal für die öffentlichen Auflagen.
function verwaltung(r){
 for(const s of beide){
   wand(r,4.132*s-.035,6.617,6.415)
   buero(r,3.917*s,4.615,pi,eiche)
   bueroleuchte(r,3.917*s,3.368)
 }
 durchgang(r,-.035,6.617,1.85,'BÜROS')
 for(const s of beide){
   const f=ort(r,1.524*s,9.286,pi)
   f.sperre(0,0,3.046,1.01)
   f.box(0,.507,0,3.04,.992,.936,eiche,19)
   f.box(0,1.015,0,3.043,.076,1.012,creme)
   f.box(0,.489,-.476,2.781,.682,.052,gruen)
   f.schild(s<0?'EINWOHNER':'INFORMATION',0,.497,-.522,2.263,.218,weiss,gruen)
   f.box(0,1.209,0,.115,.317,.091,stahl)
   f.box(0,1.448,.021,.565,.35,.079,schwarz)
   f.box(.851,1.111,-.193,.372,.111,.29,gruen)
   f.box(.851,1.184,-.193,.347,.037,.261,weiss)
   f.cyl(-.921,1.119,-.253,.156,.137,.156,messing)
   stuhl(f,0,1.059,1,gruen,true)
   r.block(1.524*s,8.227,.568,.583)
   r.wire(s*1.526,2.261,9.275,s*1.526,r.h,9.275,.022,schwarz)
 }
 r.sign('GEMEINDE   HUTTWIL',0,2.318,9.319,3.822,.328,creme,gruen,pi)
 for(const d of [3.53,11.074,18.931])bank(r,6.768,d)
 tafel(r,7.295,11.094,-quer,'ANSCHLAGBRETT',['MÄRIT','KULTUR','VEREINE'])
 ordner(r,-6.968,9.322,quer,9)
 ordner(r,5.843,21.512,0,11)
 wand(r,-3.701,14.225,7.33)
 wand(r,.039,14.937,1.526,quer)
 durchgang(r,.039,16.627,1.88,'PLANUNG')
 wand(r,.039,19.738,4.303,quer)
 tafel(r,-3.694,14.141,0,'AUS DER GEMEINDE',['AGENDA','NEUES','BAU'])
 buero(r,-3.787,16.098,0,eiche)
 buero(r,-3.787,19.238,pi,nuss)
 ordner(r,-3.614,21.486,0,13)
 for(const [x,d] of [[-4.069,11.234],[3.55,11.088],[-3.444,17.899],[5.812,19.124],[1.306,14.187]])
   bueroleuchte(r,x,d)
 for(const [x,d] of [[-6.627,5.877],[6.321,5.886],[5.994,15.453],[-6.684,13.49],[-6.683,21.256],[4.972,7.512]])
   pflanze(r,x,d,1.263)
}

// Sitzungstisch mit Einlegeplatten, zwei geschnitzten Reliefs und
// Deckenprojektor nach Pressebildern des Huttwiler Gemeinderats.
function ratszimmer(r){
 const f=ort(r,-3.192,21.876)
 f.box(0,2.018,-.046,8.319,4.035,.079,eiche,19)
 f.box(0,1.994,-.114,4.832,2.847,.072,0x976343,19)
 f.box(0,1.996,-.169,4.628,2.644,.071,0xffebce)
 for(let j=0;j<4;j++){
   const u=(j%2-.5)*1.738,y=1.428+Math.floor(j*.5)*1.151
   f.box(u,y,-.234,1.642,1.094,.097,eiche,19)
   for(let k=0;k<7;k++){
     const x=u+(k-3)*.205,h=.338+.141*((k+j)%3)
     f.box(x,y-.479+h/2,-.317,.196,h,.091,0xc49459,19)
     f.box(x,y-.43+h,-.318,.228,.102,.097,nuss)
     f.box(x,y-.548+h,-.374,.072,.085,.038,nuss)
   }
 }
 const t=ort(r,-3.174,17.976,quer)
 t.sperre(0,0,4.769,3.594)
 for(let i=-2;i<=2;i++){
   const u=i*.939
   t.box(u,.766,0,.932,.092,1.89,creme,19)
   t.box(u,.819,0,.763,.032,.188,nuss)
   for(const s of beide){
     stuhl(t,u,s*1.362,s,0x985467,true)
     t.box(u,.836,s*.643,.327,.044,.409,gruen)
     t.box(u,.866,s*.643,.301,.027,.378,weiss)
     t.cyl(u-.25,.927,s*.519,.09,.217,.09,stahl)
   }
 }
 for(const u of [-1.864,0,1.864])t.box(u,.358,0,.109,.718,1.646,rahmen)
 r.box(-3.193,3.762,15.911,.099,.629,.151,granit)
 r.box(-3.193,3.458,15.911,.64,.213,.485,weiss)
 r.cyl(-3.369,3.453,16.169,.14,.148,.14,schwarz,0,0,quer)
 r.ell(-3.369,3.453,16.246,.102,.102,.053,0x6ca6b9)
 for(const x of [-5.236,-1.613])bueroleuchte(r,x,18.047)
}

// Der Stadthaussaal im 2. Stock wird für eine Veranstaltung mit
// kurzer Präsentation, Stellwänden und einem Apéro eingerichtet.
function versammlung(r){
 for(const x of [-5.447,5.168])wand(r,x,12.986,x<0?3.82:4.246)
 wand(r,-.314,12.986,2.694)
 durchgang(r,-2.593,12.986,1.919,'RATSZIMMER')
 durchgang(r,2.036,12.986,2.018,'SAAL')
 wand(r,.37,17.446,8.821,quer)
 ratszimmer(r)
 // Die Leinwand hängt vor den hohen Fenstern an zwei Stahlseilen.
 for(const s of beide){
   r.wire(s*1.841,3.214,1.435,s*1.841,r.h,1.435,.027,schwarz)
   const f=ort(r,s*3.164,1.46,pi)
   f.sperre(0,0,.677,.604)
   f.cyl(0,.071,0,.666,.14,.59,granit)
   f.cyl(0,1.812,0,.064,3.513,.064,messing)
   f.ell(0,3.622,0,.126,.154,.126,messing)
   f.box(0,2.281,-.027,.773,2.267,.061,s>0?rot:0x284b7c)
   if(s>0){
     f.box(0,2.282,-.074,.546,.16,.033,weiss)
     f.box(0,2.281,-.079,.165,.539,.038,weiss)
   }else schluessel(f,2.346,-.079,.798)
 }
 r.box(0,2.117,1.431,4.206,2.415,.104,schwarz)
 r.box(0,2.119,1.512,4.104,2.306,.059,0xefe9d4)
 r.block(0,1.431,4.206,.133)
 r.sign('Städtliwerkstatt',0,2.368,1.587,3.264,.452,gruen,0xefe9d4,pi)
 r.sign('H U T T W I L',0,1.773,1.587,2.131,.267,ziegel,0xefe9d4,pi)
 r.block(-2.864,3.235,1.078,.694)
 r.box(-2.864,.594,3.235,.953,1.184,.628,nuss,19)
 r.box(-2.864,1.198,3.235,1.064,.119,.693,eiche,19,0,.116)
 r.wire(-3.101,1.229,3.431,-2.807,1.594,3.161,.037,schwarz)
 r.ell(-2.807,1.594,3.161,.141,.108,.168,schwarz)
 r.sign('HUTTWIL',-2.864,.847,3.608,.815,.166,weiss,gruen,pi)
 for(const s of beide){
   for(let k=0;k<4;k++){
     const f=ort(r,s*2.876,5.315+k*1.624)
     f.sperre(0,0,3.933,.604)
     for(let i=0;i<6;i++)stuhl(f,(i-2.5)*.661,0,1,gruen,true)
   }
   for(const d of [3.243,7.413,11.019]){
     const x=3.245*s
     r.cyl(x,3.648,d,.048,.855,.048,messing)
     r.cyl(x,3.214,d,1.321,.163,1.321,0xc3a060)
     r.cyl(x,3.144,d,1.255,.083,1.255,licht,12)
     for(let i=0;i<6;i++){
       const a=2*pi*i/6
       r.ell(x+.62*Math.sin(a),3.164,d+.62*Math.cos(a),.186,.189,.191,licht,12)
     }
   }
 }
 for(const d of [4.413,8.247,12.087]){
   r.box(0,3.959,d,14.652,.23,.251,eiche,19)
   for(const s of beide)r.box(s<0?-7.28:7.222,1.971,d,.155,3.946,.239,eiche,19)
 }
 ortsbild(ort(r,7.302,6.631,-quer),1.842,3.316)
 garderobe(r,6.832,19.291)
 const buffet=ort(r,6.218,10.837,-quer)
 buffet.sperre(0,0,3.484,.871)
 buffet.box(0,.512,0,3.423,1.024,.816,creme)
 buffet.box(0,1.041,0,3.484,.067,.871,nuss,19)
 for(let j=-7;j<=7;j++){
   if(j<0)flasche(buffet,j*.217,1.076,.128,j%2?rot:tanne)
   else buffet.cyl(j*.206,1.154,-.077,.096,.158,.096,stahl)
 }
 for(const [x,d] of [[-6.58,1.102],[6.63,1.157],[-6.583,12.332],[6.589,13.762],[-6.658,20.877],[5.597,16.032]])pflanze(r,x,d)
 lampe(r,5.796,16.663,3.021)
}

// Der rückspringende Dachraum wird zur Sammlung. Alte Anlässe,
// aufgehängte Plakate und ein Holzmodell illustrieren die Geschichte.
function modell(r,x,d){
 const f=ort(r,x,d,pi)
 f.sperre(0,0,2.786,1.995)
 for(const s of beide)f.box(.877*s,.398,0,.139,.795,1.729,nuss,19)
 f.box(0,.832,0,2.779,.133,1.988,eiche,19)
 f.box(0,.914,0,2.674,.046,1.904,granit)
 f.box(0,1.339,0,1.705,.792,1.175,creme)
 for(const s of beide){
   for(let j=-3;j<=3;j++){
     f.ell(.233*j,1.128,.589*s,.189,.199,.043,rahmen)
     f.box(.233*j,1.041,.589*s,.186,.168,.041,rahmen)
   }
   for(let j=0;j<14;j++)for(let i=0;i<2;i++)
     f.box(.118*(j-6.5),1.355+.234*i,.587*s,.083,.167,.029,gruen)
   for(let j=0;j<5;j++){
     const z=(j-2)*.229
     f.ell(.852*s,1.121,z,.043,.203,.181,rahmen)
     f.box(.852*s,1.036,z,.043,.165,.177,rahmen)
     for(const i of [1.355,1.589])f.box(.852*s,i,z,.031,.149,.117,gruen)
   }
 }
 for(let i=0;i<6;i++)f.box(0,1.752+i*.047,0,1.898-.113*i,.052,1.374-.197*i,0x864538)
 for(const s of beide)for(const j of [-2,-1,0,1,2])f.box(j*.313,1.855,.459*s,.131,.152,.153,nuss)
 f.schild('STADTHAUS   1934',0,.837,-1.011,1.042,.099,creme,gruen)
}

function kiste(r,x,d,n){
 const f=ort(r,x,d)
 f.sperre(0,0,1.166,.806)
 for(let j=0;j<n;j++){
   const y=.586*j
   f.box(0,y+.294,0,1.127,.547,.749,j%2?eiche:nuss,19)
   for(const v of beide)f.box(.433*v,y+.294,0,.058,.582,.788,rahmen)
   f.box(0,y+.569,0,1.164,.034,.794,j%2?nuss:eiche,19)
   f.schild(['PLÄNE','FOTOS','MÄRIT'][j],0,y+.298,-.394,.393,.117,rahmen,creme)
 }
}

function sammlung(r){
 const h=r.h
 for(const d of [3.994,7.711,11.433,15.116,18.786]){
   const hinten=d>16
   r.box(hinten?-1.697:0,h-.113,d,hinten?5.433:8.844,.217,.191,nuss,19)
   for(const s of beide){
     if(hinten&&s>0)continue
     r.box(s*4.274,h*.5,d,.233,h,.236,nuss,19)
     r.wire(s*4.263,1.347,d,s*3.379,h-.113,d,.153,nuss,'box',19)
     r.block(s*4.207,d,.404,.264)
   }
 }
 for(const x of [-2.521,0,2.521])fenster(ort(r,x,2.481,pi),.722,1.432,1.331)
 for(const s of beide){
   fenster(ort(r,s*4.401,5.826,-s*quer),.756,1.371,1.573)
   fenster(ort(r,s*4.401,13.275,-s*quer),.756,1.371,1.573)
   for(const d of [5.964,9.359,13.489]){
     r.box(s*2.66,h-.061,d,.246,.115,1.633,schwarz)
     r.box(s*2.66,h-.128,d,.213,.044,1.572,licht,12)
   }
 }
 ortsbild(ort(r,-4.407,9.432,quer),1.337,3.034)
 const motive=['ZIBELEMÄRIT','STÄDTLIFEST','WIEHNACHTSMÄRIT']
 for(let j=0;j<3;j++){
   const f=ort(r,4.391,8.404+j*1.134,-quer)
   const b=[ziegel,gruen,tanne][j]
   f.box(0,1.397,0,1.049,1.629,.064,nuss,19)
   f.box(0,1.397,-.052,.957,1.47,.047,b)
   f.schild(motive[j],0,1.986,-.119,.872,.133,creme,b)
   f.schild('HUTTWIL',0,.812,-.119,.679,.137,creme,b)
   f.ell(.027,1.438,-.099,.724,.728,.032,creme)
   for(let i=-2;i<=2;i++){
     f.box(.111*i,1.343,-.149,.104,.263+.071*(i%2),.034,b)
     f.box(.111*i,1.484+.035*(i%2),-.149,.093,.093,.031,b,0,0,0,pi/4)
   }
   f.box(0,1.539,-.157,.072,.337,.032,b)
 }
 modell(r,.017,6.114)
 kiste(r,-3.395,3.178,2)
 kiste(r,3.436,3.227,1)
 kiste(r,-3.324,10.292,3)
 kiste(r,-3.361,11.292,2)
 kiste(r,3.387,12.018,2)
 kiste(r,-2.764,21.292,1)
 kiste(r,-1.41,21.327,3)
 kiste(r,.031,21.337,2)
 ordner(r,-4.047,17.297,quer,12)
 ordner(r,.627,18.191,-quer,14)
 bueroleuchte(r,-1.656,17.212)
 const t=ort(r,-.275,11.884,pi)
 t.sperre(0,0,2.578,1.209)
 for(const s of beide)t.box(.894*s,.393,0,.137,.786,1.061,nuss)
 t.box(0,.831,0,2.574,.092,1.198,eiche,19)
 t.box(.18,.887,0,1.553,.02,.889,creme)
 for(let i=-4;i<=4;i++){
   t.box(.138*i+.17,.901,.062,.013,.012,.62,granit)
   t.box(.139*i+.214,.904,i%3*.147,.058,.014,.091,ziegel)
 }
 for(let i=0;i<4;i++)t.cyl(-.786-.093*i,.939,.036,.099,.984,.099,i%3?creme:weiss,0,0,quer)
 for(const s of beide)t.box(0,1.354,.548*s,2.484,.941,.019,0x95bbbb,8)
 for(const s of beide)for(const j of beide)t.box(1.227*s,1.354,.548*j,.052,.967,.041,messing)
 t.box(0,1.825,0,2.497,.025,1.125,0x95bbbb,8)
}

export function stadtsaal(r){
 if(r.nr===3)return sammlung(r)
 const y=.696,h=r.nr===1?1.89:2.45
 for(let j=0;j<10;j++)fenster(ort(r,(j-4.5)*1.491,r.v+.008,pi),y,h)
 for(let j=0;j<14;j++)fenster(ort(r,r.l+.01,1.06+j*1.542,quer),y,h)
 if(r.nr===1)verwaltung(r)
 else versammlung(r)
}
